import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { rng } from '../../core/sampling';
import { AiLabPageComponent } from '../../shared/ai-lab-page.component';
import { labPairs } from '../../shared/ai-text';
import { SNIPPETS } from './agent-lab.snippets';
import { CODE, EDUCATION, STATE_NAMES, TEXT } from './agent.content';
import { AgentConfig, AgentRun, CYCLE, LIMITS, StepStatus, createRun, isFinished, runToEnd, step } from './agent.engine';
import { SCENARIOS, Scenario, display } from './agent.scenarios';
import { TOOLS, ToolId } from './agent.tools';

const AUTO_MS = 650;

@Component({
  selector: 'app-agent-lab',
  imports: [AiLabPageComponent],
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
    return { pending: t.pending, running: t.running, done: t.doneStatus, failed: t.failedStatus };
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  private fresh(): AgentRun {
    return createRun(this.goal(), this.i18n.lang() === 'en' ? 'en' : 'pt');
  }

  choose(s: Scenario): void {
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
