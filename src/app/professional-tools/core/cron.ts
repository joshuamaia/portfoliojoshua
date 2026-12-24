/**
 * Núcleo do Cron Studio: análise de expressões Unix (5 campos), Quartz (6 ou 7 campos) e Spring
 * (6 campos, CronExpression do Spring 5.3+), e cálculo das próximas execuções em qualquer fuso
 * horário IANA via Intl. Horários inexistentes (adiantamento do horário de verão) são pulados e
 * horários ambíguos (atraso) executam uma vez, na primeira ocorrência; os resultados próximos de
 * transições são marcados, porque cada agendador real trata esses casos de um jeito.
 */

export type CronDialect = 'unix' | 'quartz' | 'spring';

export type CronFieldName = 'second' | 'minute' | 'hour' | 'dayOfMonth' | 'month' | 'dayOfWeek' | 'year';

export interface CronError {
  field: CronFieldName | 'expression';
  code: 'field-count' | 'syntax' | 'range' | 'step' | 'question' | 'both-days' | 'unsupported' | 'macro' | 'empty';
  token: string;
  /** Limites aceitos, quando aplicável */
  min?: number;
  max?: number;
}

/** Restrição especial do dia do mês (Quartz/Spring) */
export type DomSpecial = { kind: 'last'; offset: number } | { kind: 'weekday'; day: number } | { kind: 'last-weekday' };

/** Restrição especial do dia da semana: último X do mês (5L) ou n-ésimo X (5#3); dia 0 = domingo */
export type DowSpecial = { kind: 'last'; day: number } | { kind: 'nth'; day: number; n: number };

export interface CronSchedule {
  dialect: CronDialect;
  source: string;
  seconds: number[];
  minutes: number[];
  hours: number[];
  /** Dias do mês 1–31 (vazio quando só há regras especiais) */
  dom: Set<number>;
  domSpecial: DomSpecial[];
  domAny: boolean;
  months: Set<number>;
  /** Dias da semana 0–6 (0 = domingo) */
  dow: Set<number>;
  dowSpecial: DowSpecial[];
  dowAny: boolean;
  years: Set<number> | null;
  /** true = o dia casa se dom OU dow casarem (Unix, quando os dois são restritos) */
  dayOr: boolean;
  /** Quartz: o dia do mês é "?" e vale o dia da semana */
  useDow: boolean;
}

export type CronParse = { ok: true; schedule: CronSchedule } | { ok: false; errors: CronError[] };

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

const MACROS: Record<string, string> = {
  '@yearly': '0 0 1 1 *',
  '@annually': '0 0 1 1 *',
  '@monthly': '0 0 1 * *',
  '@weekly': '0 0 * * 0',
  '@daily': '0 0 * * *',
  '@midnight': '0 0 * * *',
  '@hourly': '0 * * * *',
};

interface FieldSpec {
  name: CronFieldName;
  min: number;
  max: number;
  names?: string[];
  /** Deslocamento aplicado ao índice do nome (JAN=1; SUN=0 no Unix/Spring, 1 no Quartz) */
  nameBase?: number;
}

function specs(d: CronDialect): FieldSpec[] {
  const sec: FieldSpec = { name: 'second', min: 0, max: 59 };
  const min: FieldSpec = { name: 'minute', min: 0, max: 59 };
  const hour: FieldSpec = { name: 'hour', min: 0, max: 23 };
  const dom: FieldSpec = { name: 'dayOfMonth', min: 1, max: 31 };
  const month: FieldSpec = { name: 'month', min: 1, max: 12, names: MONTHS, nameBase: 1 };
  if (d === 'unix') return [min, hour, dom, month, { name: 'dayOfWeek', min: 0, max: 7, names: DAYS, nameBase: 0 }];
  if (d === 'spring') return [sec, min, hour, dom, month, { name: 'dayOfWeek', min: 0, max: 7, names: DAYS, nameBase: 0 }];
  return [sec, min, hour, dom, month, { name: 'dayOfWeek', min: 1, max: 7, names: DAYS, nameBase: 1 }, { name: 'year', min: 1970, max: 2099 }];
}

function value(tok: string, spec: FieldSpec): number | null {
  const up = tok.toUpperCase();
  if (spec.names) {
    const i = spec.names.indexOf(up);
    if (i >= 0) return i + (spec.nameBase ?? 0);
  }
  if (!/^\d+$/.test(tok)) return null;
  return Number(tok);
}

/** Converte uma lista de partes (a, a-b, a/b, a-b/c, *, * /c) em valores */
function expand(part: string, spec: FieldSpec, dialect: CronDialect, errors: CronError[]): number[] | null {
  const err = (code: CronError['code']) => {
    errors.push({ field: spec.name, code, token: part, min: spec.min, max: spec.max });
    return null;
  };
  let [rangePart, stepPart] = part.split('/');
  if (part.split('/').length > 2) return err('syntax');
  let step = 1;
  if (stepPart !== undefined) {
    if (!/^\d+$/.test(stepPart) || Number(stepPart) === 0) return err('step');
    step = Number(stepPart);
  }
  let lo: number;
  let hi: number;
  if (rangePart === '*' || (rangePart === '?' && dialect !== 'unix')) {
    lo = spec.min;
    hi = spec.name === 'dayOfWeek' && spec.max === 7 && spec.min === 0 ? 6 : spec.max;
  } else if (rangePart.includes('-')) {
    const [a, b] = rangePart.split('-');
    const x = value(a, spec);
    const y = value(b, spec);
    if (x === null || y === null) return err('syntax');
    lo = x;
    hi = y;
  } else {
    const x = value(rangePart, spec);
    if (x === null) return err('syntax');
    lo = x;
    // Quartz/Spring: "5/15" = começando em 5, a cada 15, até o máximo
    hi = stepPart !== undefined ? spec.max : x;
  }
  if (lo < spec.min || hi > spec.max || lo > spec.max || hi < spec.min) return err('range');
  const out: number[] = [];
  if (lo <= hi) for (let v = lo; v <= hi; v += step) out.push(v);
  else {
    // intervalo que dá a volta (ex.: FRI-MON = 5-1), aceito pelo Spring e pelo cronie
    let v = lo;
    let wrapped = false;
    for (;;) {
      if (wrapped && v > hi) break;
      out.push(v);
      v += step;
      if (v > spec.max) {
        if (wrapped) break;
        v = spec.min + (v - spec.max - 1);
        wrapped = true;
      }
    }
  }
  return out;
}

function normDow(v: number, dialect: CronDialect): number {
  // Quartz: 1 = domingo … 7 = sábado; Unix/Spring: 0 ou 7 = domingo
  return dialect === 'quartz' ? (v - 1 + 7) % 7 : v % 7;
}

export function parseCron(input: string, dialect: CronDialect): CronParse {
  const errors: CronError[] = [];
  let src = input.trim().replace(/\s+/g, ' ');
  if (!src) return { ok: false, errors: [{ field: 'expression', code: 'empty', token: '' }] };
  if (src.startsWith('@')) {
    const macro = MACROS[src.toLowerCase()];
    if (!macro || dialect === 'quartz') return { ok: false, errors: [{ field: 'expression', code: 'macro', token: src }] };
    src = dialect === 'spring' ? `0 ${macro}` : macro;
  }
  const parts = src.split(' ');
  const fieldSpecs = specs(dialect);
  const expected = dialect === 'quartz' ? [6, 7] : [fieldSpecs.length];
  if (!expected.includes(parts.length)) return { ok: false, errors: [{ field: 'expression', code: 'field-count', token: String(parts.length), min: expected[0], max: expected[expected.length - 1] }] };

  const sched: CronSchedule = {
    dialect,
    source: input.trim(),
    seconds: [0],
    minutes: [],
    hours: [],
    dom: new Set(),
    domSpecial: [],
    domAny: false,
    months: new Set(),
    dow: new Set(),
    dowSpecial: [],
    dowAny: false,
    years: null,
    dayOr: false,
    useDow: false,
  };

  parts.forEach((raw, idx) => {
    const spec = fieldSpecs[idx];
    const lists = raw.split(',');
    const values = new Set<number>();
    const isAny = raw === '*' || raw === '?';
    if (raw === '?' && (dialect === 'unix' || (spec.name !== 'dayOfMonth' && spec.name !== 'dayOfWeek'))) {
      errors.push({ field: spec.name, code: 'question', token: raw });
      return;
    }
    for (const item of lists) {
      if (spec.name === 'dayOfMonth' && dialect !== 'unix') {
        const up = item.toUpperCase();
        if (up === 'L') {
          sched.domSpecial.push({ kind: 'last', offset: 0 });
          continue;
        }
        if (/^L-\d+$/.test(up)) {
          const n = Number(up.slice(2));
          if (n > 30) errors.push({ field: spec.name, code: 'range', token: item, min: 0, max: 30 });
          else sched.domSpecial.push({ kind: 'last', offset: n });
          continue;
        }
        if (up === 'LW') {
          sched.domSpecial.push({ kind: 'last-weekday' });
          continue;
        }
        if (/^\d+W$/.test(up)) {
          const d = Number(up.slice(0, -1));
          if (d < 1 || d > 31) errors.push({ field: spec.name, code: 'range', token: item, min: 1, max: 31 });
          else sched.domSpecial.push({ kind: 'weekday', day: d });
          continue;
        }
      }
      if (spec.name === 'dayOfWeek' && dialect !== 'unix') {
        const up = item.toUpperCase();
        const nth = /^([A-Z]{3}|\d)#([1-5])$/.exec(up);
        if (nth) {
          const v = value(nth[1], spec);
          if (v === null || v < spec.min || v > spec.max) errors.push({ field: spec.name, code: 'range', token: item, min: spec.min, max: spec.max });
          else sched.dowSpecial.push({ kind: 'nth', day: normDow(v, dialect), n: Number(nth[2]) });
          continue;
        }
        const last = /^([A-Z]{3}|\d)?L$/.exec(up);
        if (last) {
          // "L" sozinho no dia da semana = sábado (Quartz); "5L" = última sexta (Quartz) / último 5 (Spring)
          const v = last[1] ? value(last[1], spec) : dialect === 'quartz' ? 7 : 6;
          if (v === null || v < spec.min || v > spec.max) errors.push({ field: spec.name, code: 'range', token: item, min: spec.min, max: spec.max });
          else if (!last[1]) values.add(normDow(v, dialect));
          else sched.dowSpecial.push({ kind: 'last', day: normDow(v, dialect) });
          continue;
        }
      }
      if (/[LW#]/i.test(item) && !/^[A-Z]{3}(-[A-Z]{3})?$/i.test(item)) {
        errors.push({ field: spec.name, code: dialect === 'unix' ? 'unsupported' : 'syntax', token: item });
        continue;
      }
      const vals = expand(item, spec, dialect, errors);
      if (vals) for (const v of vals) values.add(spec.name === 'dayOfWeek' ? normDow(v, dialect) : v);
    }
    const sorted = [...values].sort((a, b) => a - b);
    switch (spec.name) {
      case 'second':
        sched.seconds = sorted;
        break;
      case 'minute':
        sched.minutes = sorted;
        break;
      case 'hour':
        sched.hours = sorted;
        break;
      case 'dayOfMonth':
        sched.dom = values;
        sched.domAny = isAny;
        break;
      case 'month':
        sched.months = values;
        break;
      case 'dayOfWeek':
        sched.dow = values;
        sched.dowAny = isAny;
        break;
      case 'year':
        sched.years = isAny ? null : values;
        break;
    }
  });

  if (dialect === 'quartz' && !errors.length) {
    const domQ = parts[3] === '?';
    const dowQ = parts[5] === '?';
    if (domQ === dowQ) errors.push({ field: domQ ? 'dayOfMonth' : 'dayOfWeek', code: 'both-days', token: `${parts[3]} ${parts[5]}` });
  }
  if (errors.length) return { ok: false, errors };
  sched.useDow = dialect === 'quartz' && parts[3] === '?';
  // Unix: com dia do mês E dia da semana restritos, basta um dos dois casar (comportamento do cron clássico)
  sched.dayOr = dialect === 'unix' && parts[2] !== '*' && parts[4] !== '*' && !parts[2].startsWith('*') && !parts[4].startsWith('*');
  return { ok: true, schedule: sched };
}

// ----- Datas e fusos -----

export interface WallTime {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

const FORMATTERS = new Map<string, Intl.DateTimeFormat>();

function formatter(tz: string): Intl.DateTimeFormat {
  let f = FORMATTERS.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
    FORMATTERS.set(tz, f);
  }
  return f;
}

export function isValidTimeZone(tz: string): boolean {
  try {
    formatter(tz);
    return true;
  } catch {
    return false;
  }
}

/** Hora de parede de um instante em um fuso */
export function wallTime(ms: number, tz: string): WallTime {
  const parts = formatter(tz).formatToParts(new Date(ms));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { year: get('year'), month: get('month'), day: get('day'), hour: get('hour') % 24, minute: get('minute'), second: get('second') };
}

/** Deslocamento do fuso (ms) no instante dado */
export function tzOffset(ms: number, tz: string): number {
  const w = wallTime(ms, tz);
  return Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute, w.second) - Math.floor(ms / 1000) * 1000;
}

export type LocalResolution = { kind: 'ok'; ms: number } | { kind: 'ambiguous'; ms: number; later: number } | { kind: 'gap' };

/** Converte hora de parede em instante; detecta horários inexistentes (gap) e ambíguos */
export function fromWallTime(w: WallTime, tz: string): LocalResolution {
  const guess = Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute, w.second);
  const candidates = [...new Set([guess - tzOffset(guess - 864e5 / 2, tz), guess - tzOffset(guess + 864e5 / 2, tz), guess - tzOffset(guess, tz)])];
  const valid = candidates
    .filter((c) => {
      const x = wallTime(c, tz);
      return x.year === w.year && x.month === w.month && x.day === w.day && x.hour === w.hour && x.minute === w.minute && x.second === w.second;
    })
    .sort((a, b) => a - b);
  if (!valid.length) return { kind: 'gap' };
  if (valid.length > 1) return { kind: 'ambiguous', ms: valid[0], later: valid[valid.length - 1] };
  return { kind: 'ok', ms: valid[0] };
}

function daysInMonth(y: number, m: number): number {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

function weekday(y: number, m: number, d: number): number {
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** Dia útil (seg–sex) mais próximo de "day" sem sair do mês (regra W do Quartz) */
function nearestWeekday(y: number, m: number, day: number): number {
  const last = daysInMonth(y, m);
  const d = Math.min(day, last);
  const wd = weekday(y, m, d);
  if (wd >= 1 && wd <= 5) return d;
  if (wd === 6) return d === 1 ? 3 : d - 1;
  return d === last ? d - 2 : d + 1;
}

function domMatches(s: CronSchedule, y: number, m: number, d: number): boolean {
  if (s.dom.has(d)) return true;
  const last = daysInMonth(y, m);
  for (const sp of s.domSpecial) {
    if (sp.kind === 'last' && d === last - sp.offset) return true;
    if (sp.kind === 'weekday' && d === nearestWeekday(y, m, sp.day)) return true;
    if (sp.kind === 'last-weekday' && d === nearestWeekday(y, m, last)) return true;
  }
  return false;
}

function dowMatches(s: CronSchedule, y: number, m: number, d: number): boolean {
  const wd = weekday(y, m, d);
  if (s.dow.has(wd)) return true;
  for (const sp of s.dowSpecial) {
    if (sp.day !== wd) continue;
    if (sp.kind === 'last' && d + 7 > daysInMonth(y, m)) return true;
    if (sp.kind === 'nth' && Math.ceil(d / 7) === sp.n) return true;
  }
  return false;
}

export function dayMatches(s: CronSchedule, y: number, m: number, d: number): boolean {
  if (!s.months.has(m)) return false;
  if (s.years && !s.years.has(y)) return false;
  const hasDom = s.dom.size > 0 || s.domSpecial.length > 0;
  const hasDow = s.dow.size > 0 || s.dowSpecial.length > 0;
  if (s.dialect === 'quartz') return s.useDow ? dowMatches(s, y, m, d) : domMatches(s, y, m, d);
  if (s.dayOr) return domMatches(s, y, m, d) || dowMatches(s, y, m, d);
  return (!hasDom || domMatches(s, y, m, d)) && (!hasDow || dowMatches(s, y, m, d));
}

export interface CronRun {
  ms: number;
  wall: WallTime;
  /** O horário ocorre duas vezes (atraso do relógio); usado o primeiro */
  ambiguous: boolean;
}

export interface CronSearch {
  runs: CronRun[];
  /** Horários pulados por não existirem no fuso (adiantamento do relógio) */
  skipped: WallTime[];
  /** Busca parou no horizonte sem achar a quantidade pedida */
  exhausted: boolean;
}

/** Horizonte da busca: expressões que nunca casam (30 de fevereiro) param aqui */
export const SEARCH_YEARS = 8;

/** Próximas execuções estritamente depois de "fromMs", na hora de parede do fuso */
export function nextRuns(s: CronSchedule, fromMs: number, count: number, tz: string, untilMs = Infinity): CronSearch {
  const runs: CronRun[] = [];
  const skipped: WallTime[] = [];
  const start = wallTime(fromMs, tz);
  const startDay = Date.UTC(start.year, start.month - 1, start.day);
  const maxDays = SEARCH_YEARS * 366;
  for (let i = 0; i <= maxDays && runs.length < count; i++) {
    const day = new Date(startDay + i * 864e5);
    const y = day.getUTCFullYear();
    const m = day.getUTCMonth() + 1;
    const d = day.getUTCDate();
    if (s.years && ![...s.years].some((yy) => yy >= y)) break;
    if (!dayMatches(s, y, m, d)) continue;
    for (const hour of s.hours) {
      for (const minute of s.minutes) {
        for (const second of s.seconds) {
          const wall = { year: y, month: m, day: d, hour, minute, second };
          const r = fromWallTime(wall, tz);
          if (r.kind === 'gap') {
            if (i > 0 || Date.UTC(y, m - 1, d, hour, minute, second) > Date.UTC(start.year, start.month - 1, start.day, start.hour, start.minute, start.second)) skipped.push(wall);
            continue;
          }
          if (r.ms <= fromMs) continue;
          if (r.ms > untilMs) return { runs, skipped, exhausted: false };
          runs.push({ ms: r.ms, wall, ambiguous: r.kind === 'ambiguous' });
          if (runs.length >= count) return { runs, skipped, exhausted: false };
        }
      }
    }
  }
  return { runs, skipped, exhausted: runs.length < count && untilMs === Infinity };
}

/** Fusos disponíveis no navegador (Intl.supportedValuesOf) ou uma lista curta de reserva */
export function timeZones(): string[] {
  const intl = Intl as unknown as { supportedValuesOf?: (k: string) => string[] };
  try {
    const list = intl.supportedValuesOf?.('timeZone');
    if (list?.length) return list.includes('UTC') ? list : ['UTC', ...list];
  } catch {
    // lista de reserva abaixo
  }
  return ['UTC', 'America/Sao_Paulo', 'America/Manaus', 'America/New_York', 'America/Los_Angeles', 'Europe/Lisbon', 'Europe/London', 'Europe/Berlin', 'Asia/Tokyo', 'Australia/Sydney'];
}
