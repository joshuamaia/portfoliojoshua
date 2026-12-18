import { rng } from '../architecture-lab/sim.parts';
import { Effect, Incident, IncidentCategory, Level, METRICS, MetricId, MetricSpec } from './incident.model';

/** Painéis que o visitante pode consultar; abrir cada um conta como etapa da investigação */
export const PANELS = ['metrics', 'logs', 'traces', 'timeline', 'services'] as const;
export type PanelId = (typeof PANELS)[number];

export const BEFORE = 30; // minutos de histórico antes do alerta
export const AFTER = 10; // minutos observados depois de cada ação
const PERCENT: readonly MetricId[] = ['cpu', 'memory', 'errors', 'db'];

function seedOf(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

/** Embaralha sempre da mesma forma para o mesmo incidente (a ordem dos dados entregaria a resposta) */
export function shuffled<T>(items: readonly T[], seed: string): T[] {
  const random = rng(seedOf(seed));
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const cap = (id: MetricId, v: number) => Math.max(0, PERCENT.includes(id) ? Math.min(100, v) : v);

// #region snippet:incident-series
/** Valor da métrica no minuto t (-30..0), conforme a forma declarada no cenário */
function shaped(spec: MetricSpec, t: number, noise: number): number {
  const { normal, incident, shape = 'step' } = spec;
  const k =
    shape === 'ramp'
      ? (t + BEFORE) / BEFORE
      : shape === 'spiky'
        ? t < -10 ? 0 : t % 3 === 0 ? 1 : 0.35
        : shape === 'saw'
          ? ((t + BEFORE) % 10) / 9
          : t < -8 ? 0 : 1;
  return (normal + (incident - normal) * k) * (1 + (noise - 0.5) * 0.08);
}

/** Depois de uma ação, o rumo da série vem do efeito dela: nada é sorteado */
function afterAction(effect: Effect, spec: MetricSpec, current: number, minute: number, impact: number): number {
  const progress = Math.min(1, minute / 5);
  const toNormal = current + (spec.normal - current) * progress;
  switch (effect) {
    case 'fix': return toNormal;
    case 'mitigate': return current + (spec.normal - current) * progress * 0.5;
    case 'mask': return minute <= 5 ? toNormal : spec.incident; // melhora e volta
    case 'worse':
    case 'break': return current * (1 + (impact - 1) * progress);
    case 'none': return current;
  }
}
// #endregion

export interface Series {
  id: MetricId;
  minutes: number[];
  values: number[];
}

export type Phase = 'investigating' | 'resolved' | 'revealed';

export interface AppliedAction {
  id: string;
  effect: Effect;
}

export interface Score {
  total: number;
  rank: 'S' | 'A' | 'B' | 'C' | 'D';
  /** Parcelas exibidas no relatório */
  parts: { kind: 'base' | 'wrongHypotheses' | 'wrongActions' | 'harmfulActions' | 'hints' | 'noEvidence' | 'noDiagnosis' | 'time' | 'revealed'; points: number }[];
}

const BASE: Record<Level, number> = { basic: 100, intermediate: 150, advanced: 200 };
/** Segundos sem penalidade de tempo */
export const PAR_SECONDS: Record<Level, number> = { basic: 180, intermediate: 270, advanced: 360 };

// #region snippet:incident-score
export function score(input: { level: Level; wrongHypotheses: number; actions: Effect[]; hints: number; panels: number; diagnosed: boolean; seconds: number; revealed: boolean }): Score {
  const base = BASE[input.level];
  if (input.revealed) return { total: 0, rank: 'D', parts: [{ kind: 'revealed', points: 0 }] };
  const harmful = input.actions.filter((e) => e === 'worse' || e === 'break').length;
  const useless = input.actions.filter((e) => e === 'none' || e === 'mask' || e === 'mitigate').length;
  const late = Math.max(0, input.seconds - PAR_SECONDS[input.level]);
  const parts: Score['parts'] = [
    { kind: 'base', points: base },
    { kind: 'wrongHypotheses', points: -Math.round(base * 0.12) * input.wrongHypotheses },
    { kind: 'wrongActions', points: -Math.round(base * 0.1) * useless },
    { kind: 'harmfulActions', points: -Math.round(base * 0.2) * harmful },
    { kind: 'hints', points: -Math.round(base * 0.1) * input.hints },
    // Acertar sem consultar pelo menos três painéis é palpite, não diagnóstico
    { kind: 'noEvidence', points: input.panels < 3 ? -Math.round(base * 0.15) : 0 },
    { kind: 'noDiagnosis', points: input.diagnosed ? 0 : -Math.round(base * 0.15) },
    { kind: 'time', points: -Math.min(Math.round(base * 0.2), Math.floor(late / 30) * Math.round(base * 0.02)) },
  ];
  const total = Math.max(Math.round(base * 0.1), parts.reduce((s, p) => s + p.points, 0));
  const ratio = total / base;
  const rank = ratio >= 0.95 ? 'S' : ratio >= 0.8 ? 'A' : ratio >= 0.6 ? 'B' : ratio >= 0.4 ? 'C' : 'D';
  return { total, rank, parts: parts.filter((p) => p.points !== 0) };
}
// #endregion

// #region snippet:investigation
/** Uma investigação: guarda o que foi consultado, as hipóteses avaliadas e o efeito de cada ação */
export class Investigation {
  phase: Phase = 'investigating';
  readonly panels = new Set<PanelId>();
  readonly tested: string[] = [];
  readonly applied: AppliedAction[] = [];
  hintsUsed = 0;
  seconds = 0;
  private minute = 0;
  private readonly series = new Map<MetricId, Series>();

  constructor(readonly incident: Incident) {
    const random = rng(seedOf(incident.id));
    for (const id of METRICS) {
      const spec = incident.metrics[id];
      if (!spec) continue;
      const minutes = Array.from({ length: BEFORE + 1 }, (_, i) => i - BEFORE);
      this.series.set(id, { id, minutes, values: minutes.map((t) => cap(id, shaped(spec, t, random()))) });
    }
  }

  get metrics(): Series[] {
    return [...this.series.values()];
  }

  get diagnosed(): boolean {
    return this.tested.some((id) => this.incident.hypotheses.find((h) => h.id === id)?.correct);
  }

  open(panel: PanelId): void {
    this.panels.add(panel);
  }

  hint(): void {
    if (this.hintsUsed < this.incident.hints.length) this.hintsUsed++;
  }

  testHypothesis(id: string): boolean {
    const h = this.incident.hypotheses.find((x) => x.id === id);
    if (!h || this.phase !== 'investigating') return false;
    if (!this.tested.includes(id)) this.tested.push(id);
    return !!h.correct;
  }

  /** Aplica a ação (depois de avaliar ao menos uma hipótese) e prolonga as séries conforme a regra do cenário */
  apply(id: string): Effect | null {
    const action = this.incident.actions.find((a) => a.id === id);
    if (!action || this.phase !== 'investigating' || !this.tested.length || this.applied.some((a) => a.id === id)) return null;
    this.applied.push({ id, effect: action.effect });
    for (const s of this.series.values()) {
      const spec = this.incident.metrics[s.id]!;
      const start = s.values[s.values.length - 1];
      for (let m = 1; m <= AFTER; m++) {
        s.minutes.push(this.minute + m);
        s.values.push(cap(s.id, afterAction(action.effect, spec, start, m, action.impact?.[s.id] ?? 1)));
      }
    }
    this.minute += AFTER;
    if (action.effect === 'fix') this.phase = 'resolved';
    return action.effect;
  }

  /** Mostra a solução a pedido do visitante (encerra sem pontuação) */
  reveal(): void {
    if (this.phase === 'investigating') this.phase = 'revealed';
  }

  get score(): Score {
    const wrong = this.tested.filter((id) => !this.incident.hypotheses.find((h) => h.id === id)?.correct).length;
    return score({ level: this.incident.level, wrongHypotheses: wrong, actions: this.applied.map((a) => a.effect), hints: this.hintsUsed, panels: this.panels.size, diagnosed: this.diagnosed, seconds: this.seconds, revealed: this.phase === 'revealed' });
  }
}
// #endregion

export interface HistoryEntry {
  incident: string;
  category: IncidentCategory;
  level: Level;
  points: number;
  rank: Score['rank'];
  seconds: number;
  attempts: number;
  hints: number;
  revealed: boolean;
}

export function toHistory(i: Investigation): HistoryEntry {
  const s = i.score;
  return {
    incident: i.incident.id,
    category: i.incident.category,
    level: i.incident.level,
    points: s.total,
    rank: s.rank,
    seconds: i.seconds,
    attempts: i.tested.length + i.applied.length,
    hints: i.hintsUsed,
    revealed: i.phase === 'revealed',
  };
}

export const ACHIEVEMENTS = ['first', 'perfect', 'noHints', 'fast', 'advanced', 'categories', 'half', 'all'] as const;
export type AchievementId = (typeof ACHIEVEMENTS)[number];

/** Conquistas derivadas do histórico (nada é guardado à parte) */
export function achievements(history: readonly HistoryEntry[], totalIncidents: number): AchievementId[] {
  const solved = history.filter((h) => !h.revealed);
  const unique = new Set(solved.map((h) => h.incident)).size;
  const rules: Record<AchievementId, boolean> = {
    first: solved.length > 0,
    perfect: solved.some((h) => h.rank === 'S'),
    noHints: solved.filter((h) => h.hints === 0).length >= 5,
    fast: solved.some((h) => h.seconds <= 60),
    advanced: solved.some((h) => h.level === 'advanced'),
    categories: new Set(solved.map((h) => h.category)).size >= 5,
    half: unique >= totalIncidents / 2,
    all: unique >= totalIncidents,
  };
  return ACHIEVEMENTS.filter((a) => rules[a]);
}

export interface CategoryStats {
  category: IncidentCategory;
  played: number;
  solved: number;
  average: number;
}

export function statsByCategory(history: readonly HistoryEntry[], categories: readonly IncidentCategory[]): CategoryStats[] {
  return categories
    .map((category) => {
      const items = history.filter((h) => h.category === category);
      const solved = items.filter((h) => !h.revealed);
      return { category, played: items.length, solved: solved.length, average: solved.length ? Math.round(solved.reduce((s, h) => s + h.points, 0) / solved.length) : 0 };
    })
    .filter((s) => s.played > 0);
}
