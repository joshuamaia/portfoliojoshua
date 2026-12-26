import { DecimalPipe } from '@angular/common';
import { isComposing } from '../../../shared/editor/keyboard';
import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { isArrayOf, isRecord } from '../../../engineering-playground/shared/lab-storage.service';
import { prefersReducedMotion } from '../../../engineering-playground/shared/step-player';
import { ModelManagerService } from '../../core/runtime/model-manager.service';
import { ChatMessage, GenerateResult } from '../../core/runtime/runtime.protocol';
import { TokenizerService } from '../../core/tokenizer.service';
import { AiLabPageComponent } from '../../shared/ai-lab-page.component';
import { AiStorageService } from '../../shared/ai-storage.service';
import { labPairs } from '../../shared/ai-text';
import { ModelPanelComponent, runtimeErrorText } from '../../shared/model-panel.component';
import { CODE, EDUCATION, LLM_LIMITS, TEXT } from './llm.content';
import { DEMO_SPEEDS, chooseDemo } from './llm.demo';
import { SNIPPETS } from './llm-lab.snippets';

export interface ChatMetrics {
  ttftMs: number;
  totalMs: number;
  tokensPerSecond: number;
  promptTokens: number;
  outputTokens: number;
  stop: GenerateResult['stop'];
}

export interface ChatEntry {
  role: 'user' | 'assistant';
  content: string;
  kind: 'real' | 'demo';
  model?: string;
  metrics?: ChatMetrics;
  variant?: { index: number; probs: number[] };
}

const isEntry = (v: unknown): v is ChatEntry =>
  isRecord(v) && (v['role'] === 'user' || v['role'] === 'assistant') && typeof v['content'] === 'string' && v['content'].length <= 8000 && (v['kind'] === 'real' || v['kind'] === 'demo');

@Component({
  selector: 'app-llm-lab',
  imports: [AiLabPageComponent, ModelPanelComponent, DecimalPipe],
  templateUrl: './llm-lab.component.html',
  styleUrl: './llm-lab.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LlmLabComponent {
  readonly i18n = inject(I18nService);
  readonly manager = inject(ModelManagerService);
  private readonly tokenizer = inject(TokenizerService);
  private readonly storage = inject(AiStorageService);
  readonly t = labPairs(TEXT);
  readonly education = EDUCATION;
  readonly code = CODE;
  readonly snippets = SNIPPETS;
  readonly limits = LLM_LIMITS;
  readonly speeds = DEMO_SPEEDS;

  readonly entries = signal<ChatEntry[]>(this.storage.read('llm', 'chat', isArrayOf(isEntry, LLM_LIMITS.history), []));
  readonly draft = signal('');
  readonly system = signal(this.i18n.t(TEXT.systemDefault));
  readonly temperature = signal(0.7);
  readonly topP = signal(0.9);
  readonly maxTokens = signal(160);
  readonly speed = signal<number>(20);
  readonly modeChoice = signal<'real' | 'demo' | null>(null);
  readonly generating = signal(false);
  readonly demoText = signal('');
  readonly error = signal('');
  readonly note = signal('');
  private seed = 1;
  private timer?: ReturnType<typeof setInterval>;
  private stopDemo?: () => void;

  readonly llm = this.manager.activeLlm;
  /** Real quando há modelo carregado (a não ser que o visitante escolha o demonstrativo) */
  readonly mode = computed(() => (this.llm() ? (this.modeChoice() ?? 'real') : 'demo'));
  readonly streamingText = computed(() => (this.mode() === 'real' ? this.manager.streaming() : this.demoText()));
  readonly tooLong = computed(() => this.draft().length > LLM_LIMITS.prompt);

  constructor() {
    effect(() => {
      this.storage.write('llm', 'chat', this.entries().slice(-LLM_LIMITS.history));
    });
    inject(DestroyRef).onDestroy(() => {
      this.clearTimer();
      if (this.generating() && this.mode() === 'real') this.manager.interrupt();
    });
  }

  fmt = (text: string, n: number) => text.replace('{n}', String(n));
  pcts = (probs: number[]) => probs.map((p) => `${(p * 100).toFixed(0)}%`).join(' / ');

  async send(): Promise<void> {
    const content = this.draft().trim();
    if (!content || this.generating() || this.tooLong()) return;
    this.error.set('');
    this.note.set('');
    this.draft.set('');
    const history = [...this.entries(), { role: 'user', content, kind: this.mode() } as ChatEntry];
    this.entries.set(history);
    this.generating.set(true);
    try {
      const reply = this.mode() === 'real' ? await this.generateReal(history) : await this.generateDemo(content);
      this.entries.update((e) => [...e, reply]);
    } catch (e) {
      this.error.set(runtimeErrorText(e instanceof Error ? e.message : String(e), (x) => this.i18n.t(x)));
    } finally {
      this.generating.set(false);
      this.demoText.set('');
    }
  }

  // #region snippet:llm-chat
  /** Histórico no formato de chat; as mensagens mais antigas saem até caber na janela do modelo */
  private async generateReal(history: ChatEntry[]): Promise<ChatEntry> {
    const model = this.llm();
    if (!model) throw new Error('not-loaded');
    const system: ChatMessage[] = this.system().trim() ? [{ role: 'system', content: this.system().trim().slice(0, LLM_LIMITS.system) }] : [];
    let turns: ChatMessage[] = history.slice(-20).map((e) => ({ role: e.role, content: e.content }));
    let trimmed = false;
    while (turns.length > 1 && (await this.manager.countChat(model.id, [...system, ...turns])) + this.maxTokens() > model.contextTokens) {
      turns = turns.slice(1);
      trimmed = true;
    }
    if (trimmed) this.note.set(this.fmt(this.t().trimmed, model.contextTokens));
    const r = await this.manager.generate(model.id, [...system, ...turns], { temperature: this.temperature(), topP: this.topP(), maxNewTokens: this.maxTokens() });
    return {
      role: 'assistant',
      content: r.text.trim(),
      kind: 'real',
      model: model.name,
      metrics: { ttftMs: r.ttftMs, totalMs: r.totalMs, tokensPerSecond: r.tokensPerSecond, promptTokens: r.promptTokens, outputTokens: r.outputTokens, stop: r.stop },
    };
  }
  // #endregion

  /** Reprodução token a token de uma resposta pré-escrita (simulação identificada) */
  private async generateDemo(prompt: string): Promise<ChatEntry> {
    const choice = chooseDemo(prompt, this.temperature(), this.topP(), this.seed++);
    const text = this.i18n.t(choice.text);
    const [promptTokens] = await this.tokenizer.count([`${this.system()}\n${prompt}`.slice(0, 20000)]);
    const pieces = (await this.tokenizer.tokenize(text)).pieces;
    const limit = Math.min(pieces.length, this.maxTokens());
    const interval = prefersReducedMotion() ? 0 : 1000 / this.speed();
    let shown = 0;
    const stop = await new Promise<GenerateResult['stop']>((resolve) => {
      const tick = () => {
        if (shown >= limit) {
          this.clearTimer();
          resolve(limit < pieces.length ? 'length' : 'eos');
          return;
        }
        this.demoText.update((s) => s + pieces[shown++].text);
      };
      this.stopDemo = () => {
        this.clearTimer();
        resolve('interrupted');
      };
      if (interval === 0) {
        while (shown < limit) tick();
        tick();
      } else this.timer = setInterval(tick, interval);
    });
    // Métricas da reprodução simulada: derivadas da velocidade escolhida (não medem nenhum modelo)
    const perToken = 1000 / this.speed();
    return {
      role: 'assistant',
      content: this.demoText(),
      kind: 'demo',
      variant: { index: choice.variant, probs: choice.probs },
      metrics: {
        ttftMs: Math.round(perToken),
        totalMs: Math.round(shown * perToken),
        tokensPerSecond: shown ? this.speed() : 0,
        promptTokens,
        outputTokens: shown,
        stop,
      },
    };
  }

  stop(): void {
    if (!this.generating()) return;
    if (this.mode() === 'real') this.manager.interrupt();
    else this.stopDemo?.();
  }

  clear(): void {
    if (this.generating()) return;
    this.entries.set([]);
    this.note.set('');
    this.error.set('');
  }

  onKey(event: KeyboardEvent): void {
    // Enter confirma o candidato do IME durante a composição: só envia fora dela
    if (event.key === 'Enter' && !event.shiftKey && !isComposing(event)) {
      event.preventDefault();
      void this.send();
    }
  }

  stopText(stop: GenerateResult['stop']): string {
    const t = this.t();
    return stop === 'eos' ? t.stopEos : stop === 'length' ? t.stopLength : t.stopInterrupted;
  }

  private clearTimer(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
  }
}
