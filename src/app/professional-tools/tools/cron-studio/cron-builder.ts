import { CronDialect, CronFieldName } from '../../core/cron';

/** Modo de um campo no construtor visual */
export type BuilderMode = 'any' | 'none' | 'step' | 'list' | 'range' | 'last';

export interface BuilderField {
  name: CronFieldName;
  mode: BuilderMode;
  step: number;
  start: number;
  list: string;
  from: number;
  to: number;
}

export interface FieldLimits {
  min: number;
  max: number;
}

export function fieldsFor(dialect: CronDialect): CronFieldName[] {
  if (dialect === 'unix') return ['minute', 'hour', 'dayOfMonth', 'month', 'dayOfWeek'];
  if (dialect === 'spring') return ['second', 'minute', 'hour', 'dayOfMonth', 'month', 'dayOfWeek'];
  return ['second', 'minute', 'hour', 'dayOfMonth', 'month', 'dayOfWeek', 'year'];
}

export function limits(name: CronFieldName, dialect: CronDialect): FieldLimits {
  switch (name) {
    case 'second':
    case 'minute':
      return { min: 0, max: 59 };
    case 'hour':
      return { min: 0, max: 23 };
    case 'dayOfMonth':
      return { min: 1, max: 31 };
    case 'month':
      return { min: 1, max: 12 };
    case 'dayOfWeek':
      return dialect === 'quartz' ? { min: 1, max: 7 } : { min: 0, max: 6 };
    case 'year':
      return { min: 1970, max: 2099 };
  }
}

/** Campos iniciais: todo minuto (segundo 0), com o "?" obrigatório do Quartz no dia da semana */
export function defaultFields(dialect: CronDialect): BuilderField[] {
  return fieldsFor(dialect).map((name) => {
    const lim = limits(name, dialect);
    const mode: BuilderMode = name === 'second' ? 'list' : name === 'dayOfWeek' && dialect === 'quartz' ? 'none' : 'any';
    return { name, mode, step: 5, start: lim.min, list: name === 'second' ? '0' : String(lim.min), from: lim.min, to: lim.max };
  });
}

/** Valores da lista: só números dentro do limite, sem repetição, em ordem */
export function cleanList(list: string, lim: FieldLimits): number[] {
  const out = new Set<number>();
  for (const p of list.split(/[,\s]+/)) {
    if (!/^\d+$/.test(p)) continue;
    const n = Number(p);
    if (n >= lim.min && n <= lim.max) out.add(n);
  }
  return [...out].sort((a, b) => a - b);
}

export function fieldExpr(f: BuilderField, dialect: CronDialect): string {
  const lim = limits(f.name, dialect);
  const clamp = (n: number) => Math.min(lim.max, Math.max(lim.min, Math.round(n) || lim.min));
  switch (f.mode) {
    case 'any':
      return '*';
    case 'none':
      return '?';
    case 'last':
      return 'L';
    case 'step': {
      const step = Math.max(1, Math.min(lim.max, Math.round(f.step) || 1));
      const start = clamp(f.start);
      if (start === lim.min && dialect === 'unix') return `*/${step}`;
      return dialect === 'unix' ? `${start}-${lim.max}/${step}` : `${start}/${step}`;
    }
    case 'list': {
      const vals = cleanList(f.list, lim);
      return vals.length ? vals.join(',') : String(lim.min);
    }
    case 'range': {
      const a = clamp(f.from);
      const b = clamp(f.to);
      return a === b ? String(a) : `${Math.min(a, b)}-${Math.max(a, b)}`;
    }
  }
}

export function buildExpression(fields: BuilderField[], dialect: CronDialect): string {
  const parts = fields.map((f) => fieldExpr(f, dialect));
  if (dialect === 'quartz') {
    // Quartz exige "?" em exatamente um dos campos de dia
    const dom = fields.findIndex((f) => f.name === 'dayOfMonth');
    const dow = fields.findIndex((f) => f.name === 'dayOfWeek');
    const domQ = parts[dom] === '?';
    const dowQ = parts[dow] === '?';
    if (domQ && dowQ) parts[dow] = '*';
    if (!domQ && !dowQ) {
      if (parts[dow] === '*') parts[dow] = '?';
      else parts[dom] = '?';
    }
    // ano "*" é o mesmo que omitir
    if (parts[parts.length - 1] === '*') parts.pop();
  }
  return parts.join(' ');
}
