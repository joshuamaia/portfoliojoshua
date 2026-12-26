import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { TokenizerService } from '../../core/tokenizer.service';
import { asyncValue } from '../../shared/async-value';
import { AiLabPageComponent } from '../../shared/ai-lab-page.component';
import { labPairs } from '../../shared/ai-text';
import { SNIPPETS } from './context-lab.snippets';
import { CODE, CONVERSATION, DOCUMENTS, EDUCATION, FACTS, ROLE_NAMES, STRATEGY_TEXT, SUMMARY_HEADER, SYSTEM, TEXT } from './context.content';
import { CAPACITIES, CAPACITY_LIMITS, CTX_LIMITS, ContextItem, Fact, FitResult, LARGE_CAPACITIES, MESSAGE_OVERHEAD, Measured, Role, STRATEGIES, Strategy, TURN_PRESETS, factsKept, fit, longHistory, summaryLine } from './context.engine';
import { ModelManagerService } from '../../core/runtime/model-manager.service';
import { ModelPanelComponent, runtimeErrorText } from '../../shared/model-panel.component';
import { NumberValueDirective } from '../../../shared/editor/number-value.directive';

type Segment = { key: Role | 'summary' | 'reserve' | 'free'; tokens: number };

@Component({
  selector: 'app-context-lab',
  imports: [NumberValueDirective, AiLabPageComponent, ModelPanelComponent],
  templateUrl: './context-lab.component.html',
  styleUrl: './context-lab.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContextLabComponent {
  readonly i18n = inject(I18nService);
  private readonly tokenizer = inject(TokenizerService);
  readonly t = labPairs(TEXT);
  readonly roles = labPairs(ROLE_NAMES);
  readonly education = EDUCATION;
  readonly code = CODE;
  readonly snippets = SNIPPETS;
  readonly capacities = CAPACITIES;
  readonly strategies = STRATEGIES;
  readonly strategyText = STRATEGY_TEXT;
  readonly documents = DOCUMENTS;
  readonly limits = CTX_LIMITS;
  readonly capacityLimits = CAPACITY_LIMITS;
  readonly largeCapacities = LARGE_CAPACITIES;
  readonly turnPresets = TURN_PRESETS;
  readonly manager = inject(ModelManagerService);
  readonly llm = this.manager.activeLlm;
  readonly turns = signal<number>(1_000);
  readonly genBusy = signal(false);
  readonly genError = signal('');
  readonly genSummary = signal<{ text: string; tokens: number; model: string; facts: { kept: Fact[]; lost: Fact[] }; source: string } | null>(null);

  readonly capacity = signal<number>(512);
  readonly reserve = signal(128);
  readonly strategy = signal<Strategy>('none');
  readonly messages = signal<ContextItem[]>(this.preset());
  readonly attached = signal<string[]>([DOCUMENTS[0].id]);
  readonly newRole = signal<'user' | 'assistant'>('user');
  readonly newText = signal('');
  readonly addError = signal(false);
  private nextId = 1;

  /** Sistema, documentos anexados e conversa, na ordem em que iriam ao modelo */
  readonly items = computed<ContextItem[]>(() => {
    const [system, ...conversation] = this.messages();
    const docs = DOCUMENTS.filter((d) => this.attached().includes(d.id)).map((d) => ({ id: d.id, role: 'document' as const, text: this.i18n.t(d.text) }));
    return [system, ...docs, ...conversation];
  });
  readonly facts = computed<Fact[]>(() => FACTS.map((f) => ({ id: f.id, label: this.i18n.t(f.label), needle: this.i18n.t(f.needle) })));
  private readonly header = computed(() => this.i18n.t(SUMMARY_HEADER));

  readonly counts = asyncValue({
    params: () => ({ items: this.items(), header: this.header(), docs: DOCUMENTS.map((d) => ({ id: d.id, text: this.i18n.t(d.text) })) }),
    loader: async (params) => {
      const texts = [...params.items.map((m) => m.text), ...params.items.map((m) => `${summaryLine(m)}\n`), params.header, ...params.docs.map((d) => d.text)];
      const counts = await this.tokenizer.count(texts);
      const n = params.items.length;
      return {
        items: params.items.map<Measured>((m, i) => ({ ...m, tokens: counts[i], summaryTokens: counts[n + i] })),
        header: { text: params.header, tokens: counts[2 * n] },
        docs: new Map(params.docs.map((d, i) => [d.id, counts[2 * n + 1 + i]])),
      };
    },
  });

  readonly result = computed<FitResult | null>(() => {
    const c = this.counts.value();
    if (!c) return null;
    return fit(c.items, this.capacity(), this.reserve(), this.strategy(), c.header);
  });
  readonly before = computed<FitResult | null>(() => {
    const c = this.counts.value();
    if (!c) return null;
    return fit(c.items, this.capacity(), this.reserve(), 'none', c.header);
  });
  readonly tokensById = computed(() => {
    const c = this.counts.value();
    return new Map([...(c?.docs ?? []), ...(c?.items ?? []).map((m) => [m.id, m.tokens] as const)]);
  });
  readonly factStatus = computed(() => {
    const r = this.result();
    const b = this.before();
    if (!r || !b) return null;
    return { before: factsKept(this.items(), b, this.facts()), after: factsKept(this.items(), r, this.facts()) };
  });
  readonly keptCount = computed(() => {
    const r = this.result();
    return r ? Object.values(r.status).filter((s) => s === 'kept').length : 0;
  });
  readonly segments = computed<Segment[]>(() => {
    const r = this.result();
    if (!r) return [];
    const order: (Role | 'summary')[] = ['system', 'document', 'summary', 'user', 'assistant'];
    const used = order.map((key) => ({ key, tokens: r.used[key] }));
    const free = Math.max(0, r.budget - r.total);
    return [...used, { key: 'free' as const, tokens: free }, { key: 'reserve' as const, tokens: this.reserve() }].filter((s) => s.tokens > 0);
  });
  /** Escala da barra: capacidade ou o total (quando há estouro) */
  readonly scale = computed(() => Math.max(this.capacity(), (this.result()?.total ?? 0) + this.reserve()));
  readonly usage = computed(() => {
    const r = this.result();
    return r && r.budget ? r.total / r.budget : 0;
  });
  readonly comparison = computed(() => {
    const c = this.counts.value();
    if (!c) return [];
    return CAPACITIES.map((capacity) => {
      const reserve = Math.min(this.reserve(), capacity / 2);
      const r = fit(c.items, capacity, reserve, this.strategy(), c.header);
      const f = factsKept(this.items(), r, this.facts());
      return { capacity, reserve, total: r.total, overflow: r.overflow, kept: Object.values(r.status).filter((s) => s === 'kept').length, facts: f.kept.length };
    });
  });

  /** Comparação de todas as estratégias na capacidade atual */
  readonly strategyRows = computed(() => {
    const c = this.counts.value();
    if (!c) return [];
    return STRATEGIES.map((s) => {
      const r = fit(c.items, this.capacity(), this.reserve(), s, c.header);
      const status = Object.values(r.status);
      const f = factsKept(this.items(), r, this.facts());
      return { strategy: s, total: r.total, overflow: r.overflow, kept: status.filter((x) => x === 'kept').length, compacted: status.filter((x) => x === 'compacted').length, dropped: status.filter((x) => x === 'dropped').length, facts: f.kept.length, lost: f.lost };
    });
  });
  /** Itens removidos ou compactados pela estratégia atual (o que o modelo deixa de ver na íntegra) */
  readonly removed = computed(() => {
    const r = this.result();
    if (!r) return [];
    return this.items().filter((m) => r.status[m.id] !== 'kept').map((m) => ({ ...m, status: r.status[m.id] }));
  });
  /** Perfil de um turno (a conversa de exemplo) medido com o tokenizador, para o histórico sintético */
  readonly profile = computed(() => {
    const c = this.counts.value();
    if (!c) return null;
    const conversation = c.items.filter((m) => m.role === 'user' || m.role === 'assistant');
    const fixed = c.items.filter((m) => m.role === 'system' || m.role === 'document').reduce((s, m) => s + m.tokens + MESSAGE_OVERHEAD, 0);
    return {
      turn: {
        perTurn: conversation.reduce((s, m) => s + m.tokens + MESSAGE_OVERHEAD, 0),
        important: conversation.filter((m) => m.important).reduce((s, m) => s + m.tokens + MESSAGE_OVERHEAD, 0),
        summary: conversation.reduce((s, m) => s + m.summaryTokens, 0),
      },
      fixed,
      header: c.header.tokens + MESSAGE_OVERHEAD,
      messages: conversation.length,
    };
  });
  readonly long = computed(() => {
    const p = this.profile();
    return p ? longHistory(p.turn, p.fixed, p.header, this.capacity(), this.reserve(), this.turns()) : [];
  });
  /** Validação contra o modelo carregado: a capacidade simulada não é a do modelo */
  readonly modelCheck = computed(() => {
    const m = this.llm();
    const r = this.result();
    if (!m || !r) return null;
    return { name: m.name, limit: m.contextTokens, capacityOk: this.capacity() <= m.contextTokens, fitsModel: r.total + this.reserve() <= m.contextTokens };
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      if (this.genBusy()) this.manager.interrupt();
    });
  }

  setCustomCapacity(raw: string): void {
    const v = Math.trunc(Number(raw));
    if (!Number.isFinite(v)) return;
    this.setCapacity(Math.max(CAPACITY_LIMITS.min, Math.min(CAPACITY_LIMITS.max, v)));
  }

  reserveStep(): number {
    return Math.max(16, Math.round(this.capacity() / 512 / 16) * 16);
  }

  fmtN(n: number): string {
    return n.toLocaleString(this.i18n.lang() === 'en' ? 'en-US' : 'pt-BR');
  }

  fill(text: string, values: Record<string, string | number>): string {
    return Object.entries(values).reduce((s, [key, v]) => s.replace(`{${key}}`, String(v)), text);
  }

  // #region snippet:generative-summary
  /** Resumo gerativo opcional (LLM local) das mensagens que saíram; o resumo extrativo continua sendo o usado no encaixe */
  async summarizeWithLlm(): Promise<void> {
    const model = this.llm();
    const gone = this.removed().filter((m) => m.role !== 'document');
    if (!model || !gone.length || this.genBusy()) return;
    const source = gone.map((m) => `${m.role}: ${m.text}`).join('\n');
    this.genBusy.set(true);
    this.genError.set('');
    try {
      const res = await this.manager.generate(
        model.id,
        [{ role: 'user', content: `${this.t().genInstruction}\n\n${source.slice(0, 6000)}` }],
        { temperature: 0, topP: 1, maxNewTokens: 160, repetitionPenalty: 1.1 },
      );
      const text = res.text.trim();
      const [tokens] = await this.tokenizer.count([text]);
      const facts = this.facts();
      const kept = facts.filter((f) => text.includes(f.needle));
      this.genSummary.set({ text, tokens, model: model.name, facts: { kept, lost: facts.filter((f) => !kept.includes(f)) }, source });
    } catch (e) {
      this.genError.set(runtimeErrorText(e instanceof Error ? e.message : String(e), (x) => this.i18n.t(x)));
    } finally {
      this.genBusy.set(false);
    }
  }
  // #endregion

  preset(): ContextItem[] {
    return [{ id: 'system', role: 'system', text: this.i18n.t(SYSTEM) }, ...CONVERSATION.map((m, i) => ({ id: `m${i + 1}`, role: m.role, text: this.i18n.t(m.text), important: m.important }))];
  }

  restore(): void {
    this.messages.set(this.preset());
    this.attached.set([DOCUMENTS[0].id]);
  }

  setCapacity(value: number): void {
    this.capacity.set(value);
    this.reserve.update((r) => Math.min(r, value / 2));
  }

  toggleDoc(id: string): void {
    this.attached.update((list) => (list.includes(id) ? list.filter((d) => d !== id) : [...list, id]));
  }

  toggleImportant(id: string): void {
    this.messages.update((list) => list.map((m) => (m.id === id ? { ...m, important: !m.important } : m)));
  }

  remove(id: string): void {
    this.messages.update((list) => list.filter((m) => m.id !== id || m.role === 'system'));
  }

  add(): void {
    const text = this.newText().trim();
    if (!text || text.length > CTX_LIMITS.chars || this.messages().length >= CTX_LIMITS.messages) {
      this.addError.set(true);
      return;
    }
    this.messages.update((list) => [...list, { id: `n${this.nextId++}`, role: this.newRole(), text }]);
    this.newText.set('');
    this.addError.set(false);
  }

  pct(x: number): string {
    return `${(x * 100).toFixed(0)}%`;
  }
}
