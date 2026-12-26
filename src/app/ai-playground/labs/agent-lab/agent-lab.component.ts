import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { rng } from '../../core/sampling';
import { AiLabPageComponent } from '../../shared/ai-lab-page.component';
import { labPairs } from '../../shared/ai-text';
import { SNIPPETS } from './agent-lab.snippets';
import { CODE, EDUCATION, STATE_NAMES, TEXT } from './agent.content';
import { AgentConfig, AgentRun, CYCLE, LIMITS, StepStatus, createRun, isFinished, plan, runToEnd, step } from './agent.engine';
import { SCENARIOS, Scenario, display } from './agent.scenarios';
import { TOOLS, ToolId, DOCUMENTS } from './agent.tools';
import { COMPLETIONS, CUSTOM_LIMITS, Completion, CustomStep, DATA_PRESETS, buildCustomScenario, LLM_ATTEMPTS, LlmAttempt, parseLlmPlan, planPrompt, validatePlan } from './agent.custom';
import { ModelManagerService } from '../../core/runtime/model-manager.service';
import { ModelPanelComponent, runtimeErrorText } from '../../shared/model-panel.component';
import { AiStorageService } from '../../shared/ai-storage.service';
import { L } from '../../../i18n/i18n';
import { NumberValueDirective } from '../../../shared/editor/number-value.directive';

const isStep = (v: unknown): v is CustomStep => typeof v === 'object' && v !== null && typeof (v as CustomStep).tool === 'string' && typeof (v as CustomStep).input === 'string';
const isStepList = (v: unknown): v is CustomStep[] => Array.isArray(v) && v.length <= CUSTOM_LIMITS.steps && v.every(isStep) && !validatePlan(v).errors.length;

const DEFAULT_STEPS: CustomStep[] = [
  { tool: 'data', input: 'pending-points' },
  { tool: 'data', input: 'team-capacity' },
  { tool: 'calculator', input: '{2} * 0.9 - {1}' },
];

const AUTO_MS = 650;

@Component({
  selector: 'app-agent-lab',
  imports: [NumberValueDirective, AiLabPageComponent, ModelPanelComponent],
  templateUrl: './agent-lab.component.html',
  styleUrl: './agent-lab.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AgentLabComponent {
  readonly i18n = inject(I18nService);
  readonly t = labPairs(TEXT);
  readonly stateNames = labPairs(STATE_NAMES);
  readonly education = EDUCATION;
  readonly code = CODE;
  readonly snippets = SNIPPETS;
  readonly scenarios = SCENARIOS;
  readonly tools = TOOLS;
  readonly cycle = CYCLE;
  readonly limits = LIMITS;
  readonly display = display;
  readonly manager = inject(ModelManagerService);
  private readonly storage = inject(AiStorageService);
  readonly completions = COMPLETIONS;
  readonly customLimits = CUSTOM_LIMITS;
  readonly dataPresets = DATA_PRESETS;
  readonly documentIds = Object.keys(DOCUMENTS);
  readonly llm = this.manager.activeLlm;

  /** Plano personalizado (persistido só se for válido) */
  readonly customSteps = signal<CustomStep[]>(this.storage.read('agent', 'custom', isStepList, DEFAULT_STEPS));
  readonly completion = signal<Completion>('all');
  readonly usingCustom = signal(false);
  readonly customCheck = computed(() => validatePlan(this.customSteps()));
  readonly llmRaw = signal('');
  readonly llmBusy = signal(false);
  readonly llmError = signal('');
  readonly llmPlan = signal<{ steps: CustomStep[]; errors: L[] } | null>(null);
  /** Todas as tentativas do LLM, com os motivos de rejeição */
  readonly llmAttempts = signal<LlmAttempt[]>([]);
  /** Fallback acionado quando nenhuma tentativa gerou plano válido: cenário por regras ou nenhum */
  readonly llmFallback = signal<{ scenario: Scenario | null } | null>(null);

  readonly goal = signal(this.i18n.t(SCENARIOS[0].goal));
  readonly failureRate = signal(0);
  readonly retries = signal(2);
  readonly maxIterations = signal(12);
  readonly unavailable = signal<ToolId | null>(null);
  readonly seed = signal(7);
  readonly auto = signal(false);
  readonly run = signal<AgentRun>(this.fresh());
  private random = rng(7);
  private timer?: ReturnType<typeof setInterval>;

  readonly config = computed<AgentConfig>(() => ({ failureRate: this.failureRate(), retries: this.retries(), maxIterations: this.maxIterations(), unavailable: this.unavailable() }));
  readonly finished = computed(() => isFinished(this.run()));
  readonly successRate = computed(() => {
    const m = this.run().metrics;
    return m.toolCalls ? (m.toolCalls - m.failures) / m.toolCalls : 0;
  });
  readonly statusText = computed<Record<StepStatus, string>>(() => {
    const t = this.t();
    return { pending: t.pending, running: t.running, done: t.doneStatus, failed: t.failedStatus, skipped: t.skippedStatus };
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  private fresh(): AgentRun {
    const lang = this.i18n.lang() === 'en' ? 'en' : 'pt';
    const check = validatePlan(this.customSteps());
    const preset = this.usingCustom() && !check.errors.length ? buildCustomScenario(this.goal(), check.steps, this.completion()) : null;
    return createRun(this.goal(), lang, preset);
  }

  // ---------- cenário personalizado ----------
  private setSteps(steps: CustomStep[]): void {
    this.customSteps.set(steps);
    const valid = !validatePlan(steps).errors.length;
    if (valid) this.storage.write('agent', 'custom', steps);
    // Plano inválido nunca roda: volta ao planejador por regras até ser corrigido
    if (!valid) this.usingCustom.set(false);
    if (this.usingCustom() || !valid) this.reset();
  }

  defaultInput(tool: ToolId): string {
    return tool === 'search' ? (this.i18n.lang() === 'en' ? 'connection pool' : 'pool de conexões') : tool === 'calculator' ? '1 + 1' : tool === 'document' ? this.documentIds[0] : DATA_PRESETS[0].id;
  }

  setStepTool(i: number, tool: string): void {
    if (!TOOLS.some((t) => t.id === tool)) return;
    this.setSteps(this.customSteps().map((s, k) => (k === i ? { tool: tool as ToolId, input: this.defaultInput(tool as ToolId) } : s)));
  }

  setStepInput(i: number, input: string): void {
    this.setSteps(this.customSteps().map((s, k) => (k === i ? { ...s, input: input.slice(0, CUSTOM_LIMITS.input) } : s)));
  }

  addStep(): void {
    if (this.customSteps().length < CUSTOM_LIMITS.steps) this.setSteps([...this.customSteps(), { tool: 'search', input: this.defaultInput('search') }]);
  }

  removeStep(i: number): void {
    this.setSteps(this.customSteps().filter((_, k) => k !== i));
  }

  moveStep(i: number, delta: number): void {
    const list = [...this.customSteps()];
    const j = i + delta;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    this.setSteps(list);
  }

  setCompletion(value: string): void {
    if (COMPLETIONS.includes(value as Completion)) this.completion.set(value as Completion);
    if (this.usingCustom()) this.reset();
  }

  useCustom(on: boolean): void {
    this.usingCustom.set(on);
    this.reset();
  }

  // #region snippet:llm-planning
  /** Planejamento opcional por LLM local: a resposta só vira plano depois de passar por validatePlan */
  async planWithLlm(): Promise<void> {
    const model = this.llm();
    if (!model || this.llmBusy()) return;
    this.llmBusy.set(true);
    this.llmError.set('');
    this.llmPlan.set(null);
    this.llmAttempts.set([]);
    this.llmFallback.set(null);
    const goal = this.goal();
    try {
      // Tentativas limitadas: nenhuma ação é executada aqui, só validada
      for (const [i, opts] of LLM_ATTEMPTS.entries()) {
        const res = await this.manager.generate(model.id, [{ role: 'user', content: planPrompt(goal) }], { ...opts, maxNewTokens: 160, repetitionPenalty: 1.1 });
        const parsed = parseLlmPlan(res.text);
        this.llmAttempts.update((list) => [...list, { n: i + 1, temperature: opts.temperature, raw: res.text, ...parsed }]);
        this.llmRaw.set(res.text);
        if (!parsed.errors.length && parsed.steps.length) {
          this.llmPlan.set(parsed);
          return;
        }
      }
      this.fallbackToRules(goal);
    } catch (e) {
      // Falha de inferência não interrompe o laboratório: volta ao planejador determinístico
      this.llmError.set(runtimeErrorText(e instanceof Error ? e.message : String(e), (x) => this.i18n.t(x)));
      this.fallbackToRules(goal);
    } finally {
      this.llmBusy.set(false);
    }
  }

  /** Fallback automático: o planejador por regras assume (o plano inválido do LLM nunca é executado) */
  fallbackToRules(goal: string): void {
    const scenario = plan(goal);
    this.llmFallback.set({ scenario });
    if (scenario && this.usingCustom()) this.useCustom(false);
  }
  // #endregion

  completionName(c: Completion): string {
    const t = this.t();
    return c === 'all' ? t.completion_all : c === 'first' ? t.completion_first : t['completion_best-effort'];
  }

  fmtN(text: string, n: number): string {
    return text.replace('{n}', String(n));
  }

  acceptLlmPlan(): void {
    const p = this.llmPlan();
    if (!p || p.errors.length || !p.steps.length) return;
    this.customSteps.set(p.steps);
    this.storage.write('agent', 'custom', p.steps);
    this.useCustom(true);
  }

  choose(s: Scenario): void {
    this.usingCustom.set(false);
    this.goal.set(this.i18n.t(s.goal));
    this.reset();
  }

  editGoal(value: string): void {
    this.goal.set(value.slice(0, LIMITS.maxGoal));
    this.reset();
  }

  reset(): void {
    this.stop();
    this.random = rng(this.seed());
    this.run.set(this.fresh());
  }

  next(): void {
    this.run.update((r) => step(r, this.config(), this.random));
    if (this.finished()) this.stop();
  }

  finish(): void {
    this.stop();
    this.run.update((r) => runToEnd(r, this.config(), this.random));
  }

  toggleAuto(): void {
    if (this.auto()) {
      this.stop();
      return;
    }
    if (this.finished()) this.reset();
    this.auto.set(true);
    this.timer = setInterval(() => this.next(), AUTO_MS);
  }

  setSeed(value: number): void {
    this.seed.set(Number.isFinite(value) ? Math.max(0, Math.min(999999, Math.trunc(value))) : 0);
    this.reset();
  }

  setUnavailable(value: string): void {
    this.unavailable.set(TOOLS.some((t) => t.id === value) ? (value as ToolId) : null);
  }

  toolName(id: ToolId): string {
    return this.i18n.t(TOOLS.find((t) => t.id === id)!.name);
  }

  private stop(): void {
    clearInterval(this.timer);
    this.timer = undefined;
    this.auto.set(false);
  }
}
