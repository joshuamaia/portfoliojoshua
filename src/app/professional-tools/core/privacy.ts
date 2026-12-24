/**
 * Data Privacy Studio — identificação por regras e tratamento local de informações
 * potencialmente sensíveis. Tudo é heurístico: há falsos positivos e falsos negativos,
 * e mascarar/pseudonimizar não equivale a anonimizar.
 */
import { cleanCnpj, generateCnpj, generateCpf, isValidCnpj, isValidCpf, onlyDigits } from './br-docs';
import { Rng, seededRng, uuidV4 } from './random';

export type PiiType = 'cpf' | 'cnpj' | 'email' | 'phone' | 'cep' | 'ipv4' | 'ipv6' | 'card' | 'uuid' | 'date' | 'jwt' | 'secret' | 'custom' | 'property';
export const PII_TYPES: PiiType[] = ['cpf', 'cnpj', 'email', 'phone', 'cep', 'ipv4', 'ipv6', 'card', 'uuid', 'date', 'jwt', 'secret', 'custom', 'property'];
/** Tipos detectados pelas regras embutidas (custom e property dependem de configuração) */
export const BUILTIN_TYPES: PiiType[] = PII_TYPES.filter((t) => t !== 'custom' && t !== 'property');

export type Strategy = 'partial' | 'full' | 'remove' | 'fake' | 'pseudonym' | 'hash' | 'keep';
export const STRATEGIES: Strategy[] = ['partial', 'full', 'remove', 'fake', 'pseudonym', 'hash', 'keep'];

export const PRIVACY_TEXT_LIMIT = 5 * 1024 * 1024;
export const MAX_DETECTIONS = 100_000;
export const CUSTOM_PATTERN_LIMIT = 500;

export interface CustomRule {
  name: string;
  pattern: string;
  ignoreCase: boolean;
}

export interface Detection {
  type: PiiType;
  start: number;
  end: number;
  /** Regra específica: tipo de segredo, nome da regra personalizada ou propriedade */
  rule?: string;
  /** Para CPF/CNPJ formatados: os dígitos verificadores não conferem */
  unchecked?: boolean;
}

/** Ordem de prioridade quando duas regras disputam o mesmo trecho (maior primeiro) */
const PRIORITY: Record<PiiType, number> = {
  property: 100,
  secret: 90,
  jwt: 85,
  custom: 80,
  email: 70,
  card: 60,
  cnpj: 55,
  cpf: 50,
  uuid: 45,
  ipv6: 40,
  ipv4: 35,
  phone: 30,
  cep: 25,
  date: 20,
};

interface Candidate extends Detection {
  priority: number;
}

// ---------- validadores ----------

export function luhn(digits: string): boolean {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = digits.charCodeAt(digits.length - 1 - i) - 48;
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

/** Prefixos (IIN) das bandeiras mais comuns — reduz falsos positivos de números que passam no Luhn */
export function cardBrand(digits: string): string | null {
  const n = digits.length;
  const p2 = Number(digits.slice(0, 2));
  const p4 = Number(digits.slice(0, 4));
  const p6 = Number(digits.slice(0, 6));
  if (/^4/.test(digits) && [13, 16, 19].includes(n)) return 'visa';
  if (((p2 >= 51 && p2 <= 55) || (p4 >= 2221 && p4 <= 2720)) && n === 16) return 'mastercard';
  if ((p2 === 34 || p2 === 37) && n === 15) return 'amex';
  if ((p4 === 6011 || p2 === 65 || (p6 >= 644000 && p6 <= 649999)) && n >= 16) return 'discover';
  if (/^(4011|4312|4389|4514|4576|5041|5066|5067|509|6277|6362|6363|650|6516|6550)/.test(digits) && n === 16) return 'elo';
  if (/^(606282|3841)/.test(digits) && [13, 16, 19].includes(n)) return 'hipercard';
  if ((p2 === 36 || p2 === 38 || (p4 >= 3000 && p4 <= 3059)) && n === 14) return 'diners';
  if (p4 >= 3528 && p4 <= 3589 && n >= 16) return 'jcb';
  return null;
}

function validDate(y: number, m: number, d: number): boolean {
  if (y < 1000 || y > 2999 || m < 1 || m > 12 || d < 1) return false;
  return d <= new Date(Date.UTC(y, m, 0)).getUTCDate();
}

function validIpv6(s: string): boolean {
  if (!/[0-9a-f]/i.test(s) || (!s.includes('::') && s.split(':').length < 8)) return false;
  try {
    // o próprio parser de URL do navegador valida a notação (incluindo IPv4 embutido)
    return new URL(`http://[${s}]/`).hostname.length > 2;
  } catch {
    return false;
  }
}

// ---------- regras embutidas ----------

interface Rule {
  type: PiiType;
  re: RegExp;
  /** Grupo de captura que delimita o valor (padrão: o trecho inteiro) */
  group?: number;
  rule?: string;
  accept?: (value: string) => boolean | 'unchecked';
}

const RULES: Rule[] = [
  { type: 'secret', rule: 'private-key', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g },
  { type: 'secret', rule: 'aws-access-key', re: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g },
  { type: 'secret', rule: 'github-token', re: /\b(?:gh[pousr]_[A-Za-z0-9]{36,255}|github_pat_\w{22,255})\b/g },
  { type: 'secret', rule: 'slack-token', re: /\bxox[abposr]-[A-Za-z0-9-]{10,}/g },
  { type: 'secret', rule: 'stripe-key', re: /\b[sr]k_(?:live|test)_[A-Za-z0-9]{16,}/g },
  { type: 'secret', rule: 'google-api-key', re: /\bAIza[0-9A-Za-z_-]{35}(?![\w-])/g },
  { type: 'secret', rule: 'url-credential', re: /\b[a-z][a-z0-9+.-]*:\/\/[^\s:@/]+:([^\s@/]+)@/gi, group: 1 },
  { type: 'secret', rule: 'bearer', re: /\bBearer\s+([A-Za-z0-9._~+/-]{16,}=*)/g, group: 1 },
  {
    type: 'secret',
    rule: 'assignment',
    re: /\b(?:password|passwd|pwd|senha|secret|client[_-]?secret|api[_-]?key|apikey|access[_-]?token|auth[_-]?token|private[_-]?key)["']?\s*[:=]\s*["']?([^\s"',;{}<>]{6,})/gi,
    group: 1,
  },
  { type: 'jwt', re: /\beyJ[\w-]{5,}\.eyJ[\w-]{5,}\.[\w-]*/g },
  { type: 'email', re: /(?<![\w.%+-])[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}(?![\w-])/g },
  {
    type: 'card',
    re: /(?<![\w-])(?:\d[ -]?){12,18}\d(?![\w-])/g,
    accept: (v) => {
      const d = onlyDigits(v);
      return d.length >= 13 && d.length <= 19 && !/^(\d)\1+$/.test(d) && luhn(d) && cardBrand(d) !== null;
    },
  },
  {
    type: 'cnpj',
    re: /(?<![\w./-])[0-9A-Z]{2}\.[0-9A-Z]{3}\.[0-9A-Z]{3}\/[0-9A-Z]{4}-\d{2}(?![\w-])|(?<![\w.,-])\d{14}(?![\w.,-])/g,
    accept: (v) => (isValidCnpj(v) ? true : /[./-]/.test(v) && /\d/.test(cleanCnpj(v)) ? 'unchecked' : false),
  },
  {
    type: 'cpf',
    re: /(?<![\w./-])\d{3}\.\d{3}\.\d{3}-\d{2}(?![\w-])|(?<![\w.,/-])\d{11}(?![\w.,-])/g,
    accept: (v) => (isValidCpf(v) ? true : /[.-]/.test(v) ? 'unchecked' : false),
  },
  { type: 'uuid', re: /(?<![\w-])[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}(?![\w-])/g },
  { type: 'ipv6', re: /(?<![\w:.])(?:[0-9A-Fa-f]{0,4}:){2,7}(?:[0-9A-Fa-f]{1,4}|(?:\d{1,3}\.){3}\d{1,3})?(?![\w:.])/g, accept: validIpv6 },
  {
    type: 'ipv4',
    re: /(?<![\w.])(?:\d{1,3}\.){3}\d{1,3}(?![\w]|\.\d)/g,
    accept: (v) => v.split('.').every((o) => Number(o) <= 255 && (o.length === 1 || o[0] !== '0')),
  },
  {
    type: 'phone',
    re: /(?<![\w+])(?:\+55[\s.-]?)?(?:\(\d{2}\)[\s.-]?|\d{2}[\s.-])9?\d{4}[\s.-]?\d{4}(?![\w-])|(?<![\w+])\+55[\s.-]?\d{2}9?\d{8}(?![\w-])|(?<![\w-])9\d{4}-\d{4}(?![\w-])|(?<![\w])\+(?!55)\d{1,3}(?:[\s-]?\(?\d{1,4}\)?){2,5}(?![\w-])/g,
    accept: (v) => {
      const n = onlyDigits(v).length;
      return n >= 8 && n <= 15;
    },
  },
  { type: 'cep', re: /(?<![\w-])\d{5}-\d{3}(?![\w-])/g },
  {
    type: 'date',
    re: /(?<![\w/-])(\d{2})\/(\d{2})\/(\d{4})(?![\w/-])|(?<![\w/-])(\d{4})-(\d{2})-(\d{2})(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?(?![\w/-])/g,
    accept: (v) => {
      const br = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v);
      if (br) return validDate(+br[3], +br[2], +br[1]);
      const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(v);
      return !!iso && validDate(+iso[1], +iso[2], +iso[3]);
    },
  },
];

export type CustomCompile = { ok: true; rules: { name: string; re: RegExp }[] } | { ok: false; index: number; message: string };

export function compileCustomRules(rules: CustomRule[]): CustomCompile {
  const out: { name: string; re: RegExp }[] = [];
  for (let i = 0; i < rules.length; i++) {
    const r = rules[i];
    if (!r.pattern) continue;
    if (r.pattern.length > CUSTOM_PATTERN_LIMIT) return { ok: false, index: i, message: `> ${CUSTOM_PATTERN_LIMIT}` };
    try {
      const re = new RegExp(r.pattern, r.ignoreCase ? 'giu' : 'gu');
      if (re.test('')) return { ok: false, index: i, message: 'empty-match' };
      out.push({ name: r.name.trim() || `regra ${i + 1}`, re });
    } catch (e) {
      return { ok: false, index: i, message: e instanceof Error ? e.message : String(e) };
    }
  }
  return { ok: true, rules: out };
}

export interface DetectOptions {
  types: ReadonlySet<PiiType>;
  custom?: { name: string; re: RegExp }[];
}

/** Ocorrências sem sobreposição, em ordem de posição. `truncated` quando o limite foi atingido. */
export function detect(text: string, o: DetectOptions): { detections: Detection[]; truncated: boolean } {
  const cands: Candidate[] = [];
  let truncated = false;
  const push = (c: Candidate) => {
    if (cands.length >= MAX_DETECTIONS * 2) truncated = true;
    else cands.push(c);
  };
  const scan = (type: PiiType, re: RegExp, group: number | undefined, rule: string | undefined, accept?: Rule['accept']) => {
    const r = new RegExp(re.source, re.flags.includes('d') ? re.flags : re.flags + 'd');
    for (const m of text.matchAll(r)) {
      if (truncated) return;
      const idx = group ? m.indices?.[group] : m.indices?.[0];
      if (!idx || idx[1] <= idx[0]) continue;
      const value = text.slice(idx[0], idx[1]);
      const ok = accept ? accept(value) : true;
      if (!ok) continue;
      push({ type, start: idx[0], end: idx[1], rule, priority: PRIORITY[type], ...(ok === 'unchecked' ? { unchecked: true } : {}) });
    }
  };
  for (const r of RULES) if (o.types.has(r.type)) scan(r.type, r.re, r.group, r.rule, r.accept);
  if (o.types.has('custom')) for (const c of o.custom ?? []) scan('custom', c.re, undefined, c.name);
  // maior prioridade primeiro; empate: o trecho mais longo
  cands.sort((a, b) => b.priority - a.priority || b.end - b.start - (a.end - a.start) || a.start - b.start);
  const taken: Detection[] = [];
  const occupied = new Uint8Array(text.length);
  for (const c of cands) {
    let free = true;
    for (let i = c.start; i < c.end; i++) {
      if (occupied[i]) {
        free = false;
        break;
      }
    }
    if (!free) continue;
    occupied.fill(1, c.start, c.end);
    const { priority: _p, ...d } = c;
    taken.push(d);
    if (taken.length >= MAX_DETECTIONS) {
      truncated = true;
      break;
    }
  }
  return { detections: taken.sort((a, b) => a.start - b.start), truncated };
}

// ---------- tratamento ----------

export interface PrivacyState {
  /** Semente da sessão: valores fictícios são determinísticos durante a sessão */
  seed: string;
  /** chave normalizada → substituto já usado (pseudônimos e fictícios) */
  map: Record<string, string>;
  counters: Record<string, number>;
}

export const newState = (seed: string): PrivacyState => ({ seed, map: {}, counters: {} });

/** Chave usada para manter a consistência: o mesmo valor recebe sempre o mesmo substituto */
export function normalizeValue(type: PiiType, v: string): string {
  switch (type) {
    case 'cpf':
    case 'phone':
    case 'card':
    case 'cep':
      return onlyDigits(v);
    case 'cnpj':
      return cleanCnpj(v);
    case 'email':
    case 'uuid':
    case 'ipv6':
      return v.toLowerCase();
    default:
      return v;
  }
}

const isAlnum = (ch: string) => /[\p{L}\p{N}]/u.test(ch);

/** Mascara caracteres alfanuméricos cujo índice (contando só alfanuméricos) não deve ser mantido */
function maskAlnum(v: string, keep: (i: number, total: number) => boolean, mask = '*'): string {
  const total = [...v].filter(isAlnum).length;
  let i = 0;
  let out = '';
  for (const ch of v) {
    if (isAlnum(ch)) {
      out += keep(i, total) ? ch : mask;
      i++;
    } else out += ch;
  }
  return out;
}

export function partialMask(type: PiiType, v: string): string {
  switch (type) {
    case 'cpf':
      return maskAlnum(v, (i) => i >= 3 && i < 9);
    case 'cnpj':
      return maskAlnum(v, (i) => i < 2 || (i >= 8 && i < 12));
    case 'email': {
      const at = v.lastIndexOf('@');
      // quantidade fixa de asteriscos: não revela o tamanho do original
      return `${v[0]}***${v.slice(at)}`;
    }
    case 'phone':
    case 'card':
      return maskAlnum(v, (i, n) => i >= n - 4);
    case 'cep':
      return maskAlnum(v, (i) => i < 5);
    case 'ipv4':
      return v.split('.').map((o, i) => (i < 2 ? o : '*')).join('.');
    case 'ipv6':
      return v.split(':').map((g, i) => (i < 2 || !g ? g : '*')).join(':');
    case 'uuid':
      return maskAlnum(v, (i) => i < 8);
    case 'date':
      return /^\d{4}/.test(v) ? maskAlnum(v, (i) => i < 4) : maskAlnum(v, (i, n) => i >= 4 && i < 8 && n >= 8);
    case 'jwt': {
      const dot = v.indexOf('.');
      return `${v.slice(0, dot)}.***.***`;
    }
    case 'secret':
      return v.length <= 8 ? '*'.repeat(v.length) : v.slice(0, 4) + '*'.repeat(Math.min(v.length - 4, 24));
    default:
      return maskAlnum(v, (i, n) => (n >= 8 ? i < 2 || i >= n - 2 : n >= 4 ? i === 0 : false));
  }
}

export const fullMask = (type: PiiType, v: string) => (type === 'secret' && v.includes('\n') ? '[SEGREDO MASCARADO]' : maskAlnum(v, () => false));

const pad = (n: number, w = 3) => String(n).padStart(w, '0');

function nextCount(state: PrivacyState, bucket: string): number {
  state.counters[bucket] = (state.counters[bucket] ?? 0) + 1;
  return state.counters[bucket];
}

const PSEUDO_PREFIX: Partial<Record<PiiType, string>> = {
  cpf: 'CPF',
  cnpj: 'CNPJ',
  email: 'EMAIL',
  phone: 'TELEFONE',
  cep: 'CEP',
  ipv4: 'IP',
  ipv6: 'IPV6',
  card: 'CARTAO',
  uuid: 'UUID',
  date: 'DATA',
  jwt: 'JWT',
  secret: 'SEGREDO',
};

function prefixFor(type: PiiType, rule?: string): string {
  const p = PSEUDO_PREFIX[type];
  if (p) return p;
  const s = (rule ?? type)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
    .toUpperCase();
  return s || 'VALOR';
}

/** Troca cada letra e dígito por outro aleatório (mesma caixa), mantendo pontuação e tamanho */
function scramble(v: string, rng: Rng): string {
  let out = '';
  for (const ch of v) {
    if (/[0-9]/.test(ch)) out += String(rng.int(0, 9));
    else if (/[a-z]/.test(ch)) out += String.fromCharCode(97 + rng.int(0, 25));
    else if (/[A-Z]/.test(ch)) out += String.fromCharCode(65 + rng.int(0, 25));
    else if (isAlnum(ch)) out += ch === ch.toUpperCase() ? 'X' : 'x';
    else out += ch;
  }
  return out;
}

/** Números de cartão de teste publicados pelas bandeiras e gateways (nunca gera um número que possa ser real) */
const TEST_CARDS: Record<number, string> = { 13: '4222222222222', 14: '36227206271667', 15: '378282246310005', 16: '4111111111111111', 19: '4000000000000000006' };

/** Reaplica a pontuação do original sobre os dígitos novos quando o tamanho coincide */
function reformat(original: string, digits: string): string {
  if (onlyDigits(original).length !== digits.length) return digits;
  let i = 0;
  return original.replace(/\d/g, () => digits[i++]);
}

function b64url(s: string): string {
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function fakeValue(type: PiiType, v: string, n: number, rng: Rng): string {
  switch (type) {
    case 'cpf':
      return generateCpf(rng, /[.-]/.test(v));
    case 'cnpj':
      return generateCnpj(rng, { formatted: /[./-]/.test(v), alphanumeric: /[A-Z]/i.test(cleanCnpj(v).slice(0, 12)) });
    case 'email':
      return `pessoa${pad(n)}@example.com`;
    case 'phone': {
      // DDD 00 não existe: o número é inequivocamente fictício
      const d = onlyDigits(v);
      const local = d.length >= 10 ? d.slice(-(d.length >= 11 && d.at(-9) === '9' ? 9 : 8)) : d;
      const fake = (local.length === 9 ? '9' : '') + Array.from({ length: 8 }, () => rng.int(0, 9)).join('');
      const full = (d.startsWith('55') && d.length >= 12 ? '55' : '') + (d.length >= 10 ? '00' : '') + fake;
      return reformat(v, full);
    }
    case 'cep':
      return reformat(v, '00000' + String(rng.int(0, 999)).padStart(3, '0'));
    case 'ipv4': {
      // faixas reservadas para documentação (RFC 5737)
      const nets = ['192.0.2', '198.51.100', '203.0.113'];
      return `${nets[Math.floor((n - 1) / 254) % 3]}.${((n - 1) % 254) + 1}`;
    }
    case 'ipv6':
      return `2001:db8::${n.toString(16)}`; // RFC 3849
    case 'card':
      return reformat(v, TEST_CARDS[onlyDigits(v).length] ?? TEST_CARDS[16]);
    case 'uuid':
      return uuidV4(rng);
    case 'date': {
      const y = rng.int(1950, 2005);
      const m = rng.int(1, 12);
      const d = rng.int(1, 28);
      const iso = /^(\d{4})-(\d{2})-(\d{2})(.*)$/.exec(v);
      return iso ? `${y}-${pad(m, 2)}-${pad(d, 2)}${iso[4]}` : `${pad(d, 2)}/${pad(m, 2)}/${y}`;
    }
    case 'jwt':
      return `${b64url('{"alg":"HS256","typ":"JWT"}')}.${b64url(`{"sub":"ficticio-${pad(n)}"}`)}.assinatura-ficticia`;
    case 'secret':
      return `SEGREDO_FICTICIO_${pad(n)}`;
    default:
      return scramble(v, rng);
  }
}

export interface TreatItem {
  text: string;
  detections: Detection[];
}

export interface TreatOptions {
  strategies: Partial<Record<PiiType, Strategy>>;
  state: PrivacyState;
  /** HMAC-SHA-256 com a chave da sessão; devolve hex */
  hash?: (value: string) => Promise<string>;
}

export interface Replacement {
  item: number;
  start: number;
  end: number;
  type: PiiType;
  rule?: string;
  original: string;
  replacement: string;
}

export async function treat(items: TreatItem[], o: TreatOptions): Promise<{ outputs: string[]; replacements: Replacement[] }> {
  const strategyOf = (t: PiiType): Strategy => o.strategies[t] ?? 'partial';
  // hashes primeiro (assíncronos), uma vez por valor
  const hashes = new Map<string, string>();
  if (o.hash) {
    for (const it of items) {
      for (const d of it.detections) {
        if (strategyOf(d.type) !== 'hash') continue;
        const key = `${d.type}:${normalizeValue(d.type, it.text.slice(d.start, d.end))}`;
        if (!hashes.has(key)) hashes.set(key, '');
      }
    }
    for (const key of hashes.keys()) hashes.set(key, (await o.hash(key)).slice(0, 16));
  }
  const replacements: Replacement[] = [];
  const outputs = items.map((it, item) => {
    let out = '';
    let last = 0;
    for (const d of it.detections) {
      const original = it.text.slice(d.start, d.end);
      const s = strategyOf(d.type);
      const bucket = d.type === 'custom' || d.type === 'property' ? `${d.type}:${d.rule ?? ''}` : d.type;
      const key = `${d.type}:${normalizeValue(d.type, original)}`;
      let replacement: string;
      switch (s) {
        case 'keep':
          replacement = original;
          break;
        case 'partial':
          replacement = partialMask(d.type, original);
          break;
        case 'full':
          replacement = fullMask(d.type, original);
          break;
        case 'remove':
          replacement = '';
          break;
        case 'hash':
          replacement = `hmac:${hashes.get(key) ?? '?'}`;
          break;
        case 'pseudonym': {
          const mk = `p|${bucket}|${key}`;
          replacement = o.state.map[mk] ??= `${prefixFor(d.type, d.rule)}_${pad(nextCount(o.state, `p|${bucket}`))}`;
          break;
        }
        case 'fake': {
          const mk = `f|${bucket}|${key}`;
          replacement = o.state.map[mk] ??= fakeValue(d.type, original, nextCount(o.state, `f|${bucket}`), seededRng(`${o.state.seed}|${mk}`));
          break;
        }
      }
      out += it.text.slice(last, d.start) + replacement;
      last = d.end;
      if (s !== 'keep') replacements.push({ item, start: d.start, end: d.end, type: d.type, rule: d.rule, original, replacement });
    }
    return out + it.text.slice(last);
  });
  return { outputs, replacements };
}

// ---------- propriedades de documentos estruturados ----------

/** Um valor folha extraído de JSON/YAML/CSV/XML, com o nome da propriedade/coluna/elemento */
export interface StructuredItem {
  key: string | null;
  path: string;
  text: string;
}

export function parsePropertyList(s: string): string[] {
  return [
    ...new Set(
      s
        .split(/[,;\n]/)
        .map((x) => x.trim().toLowerCase())
        .filter(Boolean),
    ),
  ];
}

/** Detecções de um item: a propriedade inteira (se listada) ou as regras sobre o texto */
export function detectItem(item: StructuredItem, props: ReadonlySet<string>, o: DetectOptions): { detections: Detection[]; truncated: boolean } {
  if (item.key !== null && props.has(item.key.toLowerCase()) && item.text.length) {
    return { detections: [{ type: 'property', start: 0, end: item.text.length, rule: item.key }], truncated: false };
  }
  return detect(item.text, o);
}

/** Contagem por tipo */
export function countByType(dets: Iterable<{ type: PiiType }>): Partial<Record<PiiType, number>> {
  const out: Partial<Record<PiiType, number>> = {};
  for (const d of dets) out[d.type] = (out[d.type] ?? 0) + 1;
  return out;
}
