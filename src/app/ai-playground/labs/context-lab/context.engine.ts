import { sentences, words } from '../../core/text';

export type Role = 'system' | 'document' | 'user' | 'assistant';
export type Strategy = 'none' | 'drop-oldest' | 'priority' | 'compact';

export const STRATEGIES: Strategy[] = ['none', 'drop-oldest', 'priority', 'compact'];
export const CAPACITIES = [256, 512, 1024, 2048, 4096] as const;
/** Aproximação do formato de chat: tokens extras por mensagem (papel e delimitadores) */
export const MESSAGE_OVERHEAD = 4;
export const CTX_LIMITS = { messages: 30, chars: 2000 } as const;

export interface ContextItem {
  id: string;
  role: Role;
  text: string;
  /** Marcada como importante (estratégia de priorização) */
  important?: boolean;
}

export interface Fact {
  id: string;
  label: string;
  /** Trecho que comprova o fato no texto */
  needle: string;
}

export interface Measured extends ContextItem {
  tokens: number;
  /** Tokens da linha de resumo desta mensagem (compactação) */
  summaryTokens: number;
}

export type ItemStatus = 'kept' | 'dropped' | 'compacted';

export interface FitResult {
  status: Record<string, ItemStatus>;
  summary: string | null;
  summaryTokens: number;
  /** Tokens ocupados por papel, incluindo o resumo */
  used: Record<Role | 'summary', number>;
  total: number;
  budget: number;
  overflow: number;
}

/** Linha de resumo extrativo de uma mensagem: primeira frase, até 14 palavras */
export function summaryLine(item: ContextItem): string {
  const first = sentences(item.text)[0]?.text ?? item.text;
  const w = words(first);
  const short = w.length > 14 ? `${first.split(/\s+/).slice(0, 14).join(' ')}…` : first;
  return `- ${item.role}: ${short}`;
}

export const itemTokens = (m: Measured): number => m.tokens + MESSAGE_OVERHEAD;

// #region snippet:fit
/**
 * Encaixa as mensagens no orçamento (capacidade − reserva para a resposta).
 * Sistema e última mensagem nunca saem. drop-oldest descarta do mais antigo; priority descarta
 * primeiro o que não é importante (e documentos), do mais antigo; compact troca as mais antigas
 * por um resumo extrativo e, se ainda não couber, descarta.
 */
export function fit(items: readonly Measured[], capacity: number, reserve: number, strategy: Strategy, header: { text: string; tokens: number }): FitResult {
  const budget = Math.max(0, capacity - reserve);
  const status: Record<string, ItemStatus> = Object.fromEntries(items.map((m) => [m.id, 'kept' as ItemStatus]));
  const last = [...items].reverse().find((m) => m.role === 'user' || m.role === 'assistant');
  const fixed = (m: Measured) => m.role === 'system' || m === last;
  const conversation = items.filter((m) => !fixed(m) && m.role !== 'document');
  const documents = items.filter((m) => m.role === 'document');
  let summaryLines: Measured[] = [];
  const total = () =>
    items.reduce((s, m) => (status[m.id] === 'kept' ? s + itemTokens(m) : s), 0) +
    (summaryLines.length ? header.tokens + MESSAGE_OVERHEAD + summaryLines.reduce((s, m) => s + m.summaryTokens, 0) : 0);
  const drop = (order: Measured[]) => {
    for (const m of order) {
      if (total() <= budget) return;
      if (status[m.id] === 'compacted') summaryLines = summaryLines.filter((x) => x !== m);
      status[m.id] = 'dropped';
    }
  };

  if (strategy === 'drop-oldest') drop([...conversation, ...documents]);
  if (strategy === 'priority') drop([...conversation.filter((m) => !m.important), ...documents.filter((m) => !m.important), ...conversation.filter((m) => m.important), ...documents.filter((m) => m.important)]);
  if (strategy === 'compact') {
    // As duas mensagens mais recentes ficam íntegras; as anteriores são resumidas, da mais antiga para a mais nova
    const eligible = conversation.slice(0, Math.max(0, conversation.length - 1));
    for (const m of eligible) {
      if (total() <= budget) break;
      status[m.id] = 'compacted';
      summaryLines = [...summaryLines, m];
    }
    drop([...eligible, ...documents, ...conversation]);
  }

  const used: FitResult['used'] = { system: 0, document: 0, user: 0, assistant: 0, summary: 0 };
  for (const m of items) if (status[m.id] === 'kept') used[m.role] += itemTokens(m);
  const summaryTokens = summaryLines.length ? header.tokens + MESSAGE_OVERHEAD + summaryLines.reduce((s, m) => s + m.summaryTokens, 0) : 0;
  used.summary = summaryTokens;
  const t = total();
  return {
    status,
    summary: summaryLines.length ? [header.text, ...summaryLines.map(summaryLine)].join('\n') : null,
    summaryTokens,
    used,
    total: t,
    budget,
    overflow: Math.max(0, t - budget),
  };
}
// #endregion

/** Fatos ainda presentes no contexto final (texto das mensagens mantidas + resumo) */
export function factsKept(items: readonly ContextItem[], result: FitResult, facts: readonly Fact[]): { kept: Fact[]; lost: Fact[] } {
  const text = [...items.filter((m) => result.status[m.id] === 'kept').map((m) => m.text), result.summary ?? ''].join('\n');
  const kept = facts.filter((f) => text.includes(f.needle));
  return { kept, lost: facts.filter((f) => !kept.includes(f)) };
}

export const CAPACITY_LIMITS = { min: 64, max: 1_000_000 } as const;
export const LARGE_CAPACITIES = [8_192, 32_768, 128_000, 200_000, 1_000_000] as const;
export const TURN_PRESETS = [1, 10, 100, 1_000, 10_000, 100_000] as const;

export interface TurnProfile {
  /** Tokens de um "turno" = a conversa de exemplo inteira (com overhead por mensagem) */
  perTurn: number;
  /** Parte desses tokens que está em mensagens marcadas como importantes */
  important: number;
  /** Tokens das linhas de resumo extrativo de um turno */
  summary: number;
}

export interface LongRow {
  strategy: Strategy;
  full: number;
  summarized: number;
  importantOnly: number;
  dropped: number;
  total: number;
  overflow: number;
}

// #region snippet:long-history
/**
 * Histórico sintético longo calculado por aritmética: turnos × tokens medidos de um turno.
 * Nada é gerado nem alocado, então 100 mil turnos numa janela de 1M custam o mesmo que 10.
 */
export function longHistory(profile: TurnProfile, fixed: number, header: number, capacity: number, reserve: number, turns: number): LongRow[] {
  const budget = Math.max(0, capacity - reserve);
  const avail = Math.max(0, budget - fixed);
  const { perTurn, important, summary } = profile;
  const nonImportant = perTurn - important;
  const row = (strategy: Strategy, full: number, summarized = 0, importantOnly = 0): LongRow => {
    const total = fixed + full * perTurn + (summarized ? header + summarized * summary : 0) + importantOnly * important;
    return { strategy, full, summarized, importantOnly, dropped: turns - full - summarized - importantOnly, total, overflow: Math.max(0, total - budget) };
  };
  const fitsAll = turns * perTurn <= avail;
  const recent = (space: number, cost: number) => (cost > 0 ? Math.max(0, Math.min(turns, Math.floor(space / cost))) : turns);

  const none = row('none', turns);
  const dropOldest = fitsAll ? row('drop-oldest', turns) : row('drop-oldest', recent(avail, perTurn));
  // priority: primeiro some o que não é importante (dos turnos mais antigos), depois os importantes
  let priority: LongRow;
  if (fitsAll) priority = row('priority', turns);
  // Sem nada marcado como importante, priorizar é o mesmo que remover as mais antigas
  else if (important === 0) priority = { ...dropOldest, strategy: 'priority' };
  else if (important > 0 && turns * important <= avail) {
    const full = nonImportant > 0 ? recent(avail - turns * important, nonImportant) : turns;
    priority = row('priority', full, 0, turns - full);
  } else {
    // O turno mais recente fica íntegro (como a última mensagem no fit); os anteriores, só os importantes que couberem
    const last = avail >= perTurn ? 1 : 0;
    priority = row('priority', last, 0, Math.min(turns - last, important > 0 ? Math.floor((avail - last * perTurn) / important) : 0));
  }
  // compact: K turnos recentes íntegros + resumo dos anteriores; se nem o resumo couber, descarta os mais antigos
  let compact: LongRow;
  if (fitsAll) compact = row('compact', turns);
  else if (header + turns * summary <= avail && perTurn > summary) {
    const full = Math.max(0, Math.min(turns, Math.floor((avail - header - turns * summary) / (perTurn - summary))));
    compact = row('compact', full, turns - full);
  } else {
    const last = avail >= perTurn + header ? 1 : 0;
    compact = row('compact', last, Math.min(turns - last, summary > 0 ? Math.max(0, Math.floor((avail - last * perTurn - header) / summary)) : turns - last));
  }
  return [none, dropOldest, priority, compact];
}
// #endregion
