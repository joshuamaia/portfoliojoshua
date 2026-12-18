import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { l } from '../../lab.model';
import { CodeRef } from '../../shared/lab-code.component';
import { LabPageComponent } from '../../shared/lab-page.component';
import { LabStorageService, Validator, isArrayOf, isRecord } from '../../shared/lab-storage.service';
import { labText } from '../../shared/lab-text';
import { QuickDemo } from '../../shared/quick-demo';
import { QuickDemoComponent } from '../../shared/quick-demo.component';
import { ArchChartComponent } from '../architecture-lab/arch-chart.component';
import { DEBUG_GUIDE, DEBUG_TEXT } from './debugging.content';
import { SNIPPETS } from './debugging-lab.snippets';
import { ACHIEVEMENTS, HistoryEntry, Investigation, PANELS, PanelId, achievements, shuffled, statsByCategory, toHistory } from './incident.engine';
import { CATEGORIES, Effect, Incident, LEVELS, Level } from './incident.model';
import { INCIDENTS, incidentNumber } from './incidents';
import { postMortem } from './post-mortem';

const LAB = 'debugging';
const MAX_HISTORY = 100;

const isEntry: Validator<HistoryEntry> = (v): v is HistoryEntry =>
  isRecord(v) &&
  INCIDENTS.some((i) => i.id === v['incident']) &&
  (CATEGORIES as readonly unknown[]).includes(v['category']) &&
  (LEVELS as readonly unknown[]).includes(v['level']) &&
  ['S', 'A', 'B', 'C', 'D'].includes(String(v['rank'])) &&
  ['points', 'seconds', 'attempts', 'hints'].every((k) => Number.isFinite(v[k])) &&
  typeof v['revealed'] === 'boolean';

@Component({
  selector: 'app-debugging-lab',
  imports: [LabPageComponent, QuickDemoComponent, ArchChartComponent],
  templateUrl: './debugging-lab.component.html',
  styleUrl: './debugging-lab.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DebuggingLabComponent {
  readonly i18n = inject(I18nService);
  private readonly storage = inject(LabStorageService);
  private readonly destroyRef = inject(DestroyRef);

  readonly t = labText(DEBUG_TEXT);
  readonly guide = DEBUG_GUIDE;
  readonly snippets = SNIPPETS;
  readonly codeRefs: CodeRef[] = [
    { id: 'investigation', title: l('Investigação: hipóteses, ações e séries', 'Investigation: hypotheses, actions and series') },
    { id: 'incident-series', title: l('Como as métricas são calculadas', 'How the metrics are computed') },
    { id: 'incident-score', title: l('Pontuação', 'Scoring') },
    { id: 'post-mortem', title: l('Geração do post-mortem', 'Building the post-mortem') },
  ];
  readonly levels = LEVELS;
  readonly panels = PANELS;
  readonly allAchievements = ACHIEVEMENTS;
  readonly number = incidentNumber;
  readonly total = INCIDENTS.length;

  // Lista e progresso
  readonly level = signal<Level | 'all'>('all');
  readonly list = computed(() => INCIDENTS.filter((i) => this.level() === 'all' || i.level === this.level()));
  readonly history = signal<HistoryEntry[]>(this.storage.read(LAB, 'history', isArrayOf(isEntry, MAX_HISTORY), []));
  readonly saveFailed = signal(false);
  readonly best = computed(() => {
    const best = new Map<string, HistoryEntry>();
    for (const h of this.history()) if (!h.revealed && h.points > (best.get(h.incident)?.points ?? -1)) best.set(h.incident, h);
    return best;
  });
  readonly seen = computed(() => new Set(this.history().map((h) => h.incident)));
  readonly points = computed(() => [...this.best().values()].reduce((s, h) => s + h.points, 0));
  readonly earned = computed(() => new Set(achievements(this.history(), INCIDENTS.length)));
  readonly stats = computed(() => statsByCategory(this.history(), CATEGORIES));

  // Investigação em andamento: o motor muda por dentro e `turn` avisa a tela
  private readonly turn = signal(0);
  private readonly current = signal<Investigation | null>(null);
  readonly inv = computed(() => (this.turn(), this.current()), { equal: () => false });
  readonly seconds = signal(0);
  readonly panel = signal<PanelId>('metrics');
  readonly logLevel = signal('all');
  readonly choice = signal<string | null>(null);
  readonly actionChoice = signal<string | null>(null);
  readonly confirming = signal(false);
  private isDemo = false;
  private timer: ReturnType<typeof setInterval> | undefined;

  readonly hypotheses = computed(() => (this.current() ? shuffled(this.current()!.incident.hypotheses, `${this.current()!.incident.id}:h`) : []));
  readonly actions = computed(() => (this.current() ? shuffled(this.current()!.incident.actions, `${this.current()!.incident.id}:a`) : []));
  readonly logs = computed(() => this.inv()?.incident.logs.filter((x) => this.logLevel() === 'all' || x.level === this.logLevel()) ?? []);
  readonly series = computed(() => (this.inv()?.metrics ?? []).map((s) => ({ ...s, minutes: [...s.minutes], values: [...s.values] })));
  readonly spans = computed(() => {
    const spans = this.inv()?.incident.trace.spans ?? [];
    const end = Math.max(1, ...spans.map((s) => s.start + s.ms));
    return spans.map((s) => ({ ...s, left: (s.start / end) * 100, width: Math.max(0.6, (s.ms / end) * 100) }));
  });

  readonly format = (v: number): string => new Intl.NumberFormat(this.i18n.lang(), { maximumFractionDigits: Math.abs(v) < 10 ? 1 : 0 }).format(v);
  readonly minute = (m: number): string => this.t().minute(m);
  readonly last = (v: string): string => this.t().last(v);

  readonly quick = new QuickDemo(
    {
      title: l('Diagnóstico de um pool de conexões esgotado', 'Diagnosing an exhausted connection pool'),
      intro: l('A latência passou de 3 s e há erros 500. Acompanhe a investigação, da métrica à correção.', 'Latency went above 3 s and there are 500 errors. Follow the investigation from metric to fix.'),
      steps: [
        { text: l('O alerta chega: latência alta e erros intermitentes, com tráfego normal.', 'The alert arrives: high latency and intermittent errors, with normal traffic.'), run: () => this.open('pool-exhausted', true), hot: 'alert', ms: 6500 },
        { text: l('Métricas: o uso de conexões subiu em rampa até 100%, enquanto a CPU ficou baixa.', 'Metrics: connection usage ramped up to 100% while CPU stayed low.'), run: () => this.show('metrics'), hot: 'dashboard', ms: 7500 },
        { text: l('Logs: o pool acusa um vazamento em ReportService.export, código da última implantação.', 'Logs: the pool reports a leak in ReportService.export, code from the latest deploy.'), run: () => this.show('logs'), hot: 'dashboard', ms: 8000 },
        { text: l('Hipótese avaliada: o relatório novo não devolve conexões. As evidências confirmam.', 'Hypothesis evaluated: the new report does not return connections. The evidence confirms it.'), run: () => this.test('leak'), hot: 'hypotheses', ms: 7500 },
        { text: l('Ação: fechar a conexão no código. Aumentar o pool só adiaria a queda.', 'Action: close the connection in the code. A bigger pool would only delay the failure.'), run: () => this.applyAction('fix'), hot: 'report', ms: 8000 },
      ],
      conclusion: l('Métrica, log e trace se completam: a causa raiz é um recurso não liberado, e o relatório registra evidências e prevenção.', 'Metric, log and trace complement each other: the root cause is an unreleased resource, and the report records evidence and prevention.'),
    },
    this.destroyRef,
  );

  constructor() {
    this.destroyRef.onDestroy(() => clearInterval(this.timer));
  }

  open(id: string, demo = false): void {
    const incident = INCIDENTS.find((i) => i.id === id);
    if (!incident) return;
    this.isDemo = demo;
    this.current.set(new Investigation(incident));
    this.seconds.set(0);
    this.choice.set(null);
    this.actionChoice.set(null);
    this.confirming.set(false);
    this.saveFailed.set(false);
    this.logLevel.set('all');
    this.show('metrics');
    clearInterval(this.timer);
    this.timer = setInterval(() => this.tick(), 1000);
  }

  private tick(): void {
    const inv = this.current();
    if (!inv || inv.phase !== 'investigating') return clearInterval(this.timer);
    inv.seconds++;
    this.seconds.set(inv.seconds);
  }

  close(): void {
    clearInterval(this.timer);
    this.current.set(null);
  }

  show(panel: PanelId): void {
    this.panel.set(panel);
    this.current()?.open(panel);
    this.turn.update((n) => n + 1);
  }

  /** Setas, Home e End nas abas (padrão WAI-ARIA) */
  onTabKey(e: KeyboardEvent): void {
    const i = PANELS.indexOf(this.panel());
    const next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? PANELS.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const id = PANELS[(next + PANELS.length) % PANELS.length];
    this.show(id);
    (e.currentTarget as HTMLElement).querySelector<HTMLElement>(`#db-tab-${id}`)?.focus();
  }

  test(id = this.choice()): void {
    if (!id) return;
    this.choice.set(id);
    this.current()?.testHypothesis(id);
    this.turn.update((n) => n + 1);
  }

  applyAction(id = this.actionChoice()): void {
    const inv = this.current();
    if (!id || !inv) return;
    const effect = inv.apply(id);
    if (!effect) return;
    this.actionChoice.set(null);
    if (effect === 'fix') this.finish(inv);
    else this.show('metrics');
    this.turn.update((n) => n + 1);
  }

  hint(): void {
    this.current()?.hint();
    this.turn.update((n) => n + 1);
  }

  reveal(): void {
    const inv = this.current();
    if (!inv) return;
    inv.reveal();
    this.finish(inv);
    this.turn.update((n) => n + 1);
  }

  private finish(inv: Investigation): void {
    clearInterval(this.timer);
    if (this.isDemo) return;
    this.history.update((h) => [toHistory(inv), ...h].slice(0, MAX_HISTORY));
    this.saveFailed.set(!this.storage.write(LAB, 'history', this.history()));
  }

  next(): void {
    const i = INCIDENTS.indexOf(this.current()!.incident);
    this.open(INCIDENTS[(i + 1) % INCIDENTS.length].id);
  }

  clearHistory(): void {
    this.history.set([]);
    this.storage.clear(LAB);
  }

  hypothesisState(inv: Investigation, id: string): 'ok' | 'bad' | null {
    return inv.tested.includes(id) ? (inv.incident.hypotheses.find((h) => h.id === id)!.correct ? 'ok' : 'bad') : null;
  }

  appliedEffect(inv: Investigation, id: string): Effect | null {
    return inv.applied.find((a) => a.id === id)?.effect ?? null;
  }

  actionOf(inv: Investigation, id: string): Incident['actions'][number] {
    return inv.incident.actions.find((a) => a.id === id)!;
  }

  hypothesisOf(inv: Investigation, id: string): Incident['hypotheses'][number] {
    return inv.incident.hypotheses.find((h) => h.id === id)!;
  }

  titleOf(id: string): string {
    const i = INCIDENTS.find((x) => x.id === id)!;
    return this.i18n.t(i.title);
  }

  clock(s: number): string {
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  download(inv: Investigation): void {
    const blob = new Blob([postMortem(inv, this.t(), this.i18n.lang())], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `post-mortem-${inv.incident.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
