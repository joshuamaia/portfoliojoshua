import { Rng } from './random';

/**
 * Análise local de cabeçalhos HTTP colados pelo visitante. Regras baseadas na documentação da MDN,
 * no OWASP Secure Headers Project e nas RFCs/especificações de cada cabeçalho (HSTS: RFC 6797; CSP
 * Level 3; Referrer Policy; Permissions Policy). Nada é buscado na rede.
 */

export interface ParsedHeaders {
  /** nome em minúsculas → valores (cabeçalhos repetidos ficam em ordem) */
  map: Map<string, string[]>;
  /** linhas ignoradas (sem "nome: valor") */
  ignored: number[];
  statusLine: string | null;
}

export function parseHeaders(text: string): ParsedHeaders {
  const map = new Map<string, string[]>();
  const ignored: number[] = [];
  let statusLine: string | null = null;
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  let last: string | null = null;
  lines.forEach((raw, i) => {
    if (!raw.trim()) return;
    if (/^HTTP\/\d/i.test(raw.trim())) {
      statusLine = raw.trim();
      return;
    }
    // continuação (obs-fold) de cabeçalho anterior
    if (/^[ \t]/.test(raw) && last) {
      const list = map.get(last)!;
      list[list.length - 1] += ' ' + raw.trim();
      return;
    }
    const m = /^([!#$%&'*+.^_`|~0-9A-Za-z-]+)\s*:\s*(.*)$/.exec(raw.trim());
    if (!m) {
      ignored.push(i + 1);
      return;
    }
    const name = m[1].toLowerCase();
    last = name;
    map.set(name, [...(map.get(name) ?? []), m[2].trim()]);
  });
  return { map, ignored, statusLine };
}

export type HeaderName = 'content-security-policy' | 'strict-transport-security' | 'x-content-type-options' | 'referrer-policy' | 'permissions-policy' | 'x-frame-options';
export const ANALYZED_HEADERS: HeaderName[] = ['content-security-policy', 'strict-transport-security', 'x-content-type-options', 'referrer-policy', 'permissions-policy', 'x-frame-options'];

export type HeaderGrade = 'good' | 'warn' | 'bad' | 'missing' | 'info';

export type HeaderFindingCode =
  | 'missing'
  | 'duplicate'
  | 'ok'
  | 'csp-report-only'
  | 'csp-unsafe-inline'
  | 'csp-unsafe-eval'
  | 'csp-wildcard'
  | 'csp-http-scheme'
  | 'csp-no-object-src'
  | 'csp-no-base-uri'
  | 'csp-no-frame-ancestors'
  | 'csp-no-default'
  | 'csp-strict-dynamic'
  | 'hsts-short'
  | 'hsts-zero'
  | 'hsts-no-subdomains'
  | 'hsts-preload-incomplete'
  | 'hsts-invalid'
  | 'xcto-invalid'
  | 'referrer-unsafe'
  | 'referrer-weak'
  | 'referrer-invalid'
  | 'pp-wildcard'
  | 'pp-invalid'
  | 'xfo-allow-from'
  | 'xfo-invalid'
  | 'xfo-superseded'
  | 'disclosure'
  | 'cookie-flags';

export interface HeaderFinding {
  code: HeaderFindingCode;
  grade: HeaderGrade;
  detail?: string;
}

export interface HeaderReport {
  header: HeaderName | 'other';
  value: string | null;
  grade: HeaderGrade;
  findings: HeaderFinding[];
}

const worst = (f: HeaderFinding[]): HeaderGrade => {
  const order: HeaderGrade[] = ['missing', 'bad', 'warn', 'info', 'good'];
  for (const g of order) if (f.some((x) => x.grade === g)) return g === 'info' ? 'good' : g;
  return 'good';
};

/** Diretivas da CSP: nome → lista de fontes */
export function parseCsp(value: string): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const part of value.split(';')) {
    const tokens = part.trim().split(/\s+/).filter(Boolean);
    if (!tokens.length) continue;
    const name = tokens[0].toLowerCase();
    // a primeira ocorrência vale (CSP3 §2.2.1)
    if (!out.has(name)) out.set(name, tokens.slice(1));
  }
  return out;
}

function analyzeCsp(value: string, reportOnly: boolean): HeaderFinding[] {
  const f: HeaderFinding[] = [];
  if (reportOnly) f.push({ code: 'csp-report-only', grade: 'warn' });
  const d = parseCsp(value);
  const script = d.get('script-src') ?? d.get('default-src');
  if (!d.has('default-src')) f.push({ code: 'csp-no-default', grade: 'warn' });
  if (script) {
    const lower = script.map((s) => s.toLowerCase());
    const hasNonceOrHash = lower.some((s) => /^'(nonce-|sha(256|384|512)-)/.test(s));
    if (lower.includes("'unsafe-inline'") && !hasNonceOrHash) f.push({ code: 'csp-unsafe-inline', grade: 'bad', detail: d.has('script-src') ? 'script-src' : 'default-src' });
    if (lower.includes("'unsafe-eval'")) f.push({ code: 'csp-unsafe-eval', grade: 'bad' });
    if (lower.some((s) => s === '*' || s === 'https:' || s === 'http:' || s === 'data:')) f.push({ code: 'csp-wildcard', grade: 'bad', detail: lower.filter((s) => ['*', 'https:', 'http:', 'data:'].includes(s)).join(' ') });
    if (lower.some((s) => s.startsWith('http://'))) f.push({ code: 'csp-http-scheme', grade: 'warn' });
    if (lower.includes("'strict-dynamic'")) f.push({ code: 'csp-strict-dynamic', grade: 'info' });
  }
  const objectSrc = d.get('object-src') ?? d.get('default-src');
  if (!objectSrc || !(objectSrc.length === 1 && objectSrc[0].toLowerCase() === "'none'")) f.push({ code: 'csp-no-object-src', grade: 'warn' });
  if (!d.has('base-uri')) f.push({ code: 'csp-no-base-uri', grade: 'info' });
  if (!d.has('frame-ancestors')) f.push({ code: 'csp-no-frame-ancestors', grade: 'info' });
  return f;
}

function analyzeHsts(value: string): HeaderFinding[] {
  const parts = value.split(';').map((p) => p.trim().toLowerCase()).filter(Boolean);
  const maxAge = parts.find((p) => p.startsWith('max-age'));
  const m = maxAge ? /^max-age\s*=\s*"?(\d+)"?$/.exec(maxAge) : null;
  if (!m) return [{ code: 'hsts-invalid', grade: 'bad' }];
  const age = Number(m[1]);
  const f: HeaderFinding[] = [];
  if (age === 0) f.push({ code: 'hsts-zero', grade: 'bad' });
  // 1 ano: mínimo exigido pela lista de preload e recomendado pelo OWASP
  else if (age < 31_536_000) f.push({ code: 'hsts-short', grade: 'warn', detail: String(age) });
  const sub = parts.includes('includesubdomains');
  if (!sub) f.push({ code: 'hsts-no-subdomains', grade: 'info' });
  if (parts.includes('preload') && (!sub || age < 31_536_000)) f.push({ code: 'hsts-preload-incomplete', grade: 'warn' });
  return f;
}

const REFERRER_GOOD = ['no-referrer', 'same-origin', 'strict-origin', 'strict-origin-when-cross-origin'];
const REFERRER_ALL = [...REFERRER_GOOD, 'no-referrer-when-downgrade', 'origin', 'origin-when-cross-origin', 'unsafe-url'];

function analyzeReferrer(value: string): HeaderFinding[] {
  // lista separada por vírgulas: vale o último valor reconhecido
  const tokens = value.split(',').map((t) => t.trim().toLowerCase());
  const known = tokens.filter((t) => REFERRER_ALL.includes(t));
  if (!known.length) return [{ code: 'referrer-invalid', grade: 'bad' }];
  const v = known[known.length - 1];
  if (v === 'unsafe-url') return [{ code: 'referrer-unsafe', grade: 'bad', detail: v }];
  if (!REFERRER_GOOD.includes(v)) return [{ code: 'referrer-weak', grade: 'warn', detail: v }];
  return [];
}

const SENSITIVE_FEATURES = ['camera', 'microphone', 'geolocation', 'payment', 'usb', 'serial', 'bluetooth', 'hid', 'display-capture'];

function analyzePermissions(value: string): HeaderFinding[] {
  const f: HeaderFinding[] = [];
  for (const item of value.split(',').map((s) => s.trim()).filter(Boolean)) {
    const m = /^([a-z0-9-]+)\s*=\s*(\*|\(.*\)|self)$/i.exec(item);
    if (!m) {
      f.push({ code: 'pp-invalid', grade: 'warn', detail: item });
      continue;
    }
    const allow = m[2];
    if ((allow === '*' || /\(\s*\*\s*\)/.test(allow)) && SENSITIVE_FEATURES.includes(m[1].toLowerCase())) f.push({ code: 'pp-wildcard', grade: 'warn', detail: m[1] });
  }
  return f;
}

function analyzeXfo(value: string, csp: Map<string, string[]> | null): HeaderFinding[] {
  const v = value.trim().toUpperCase();
  const f: HeaderFinding[] = [];
  if (v.startsWith('ALLOW-FROM')) f.push({ code: 'xfo-allow-from', grade: 'bad' });
  else if (v !== 'DENY' && v !== 'SAMEORIGIN') f.push({ code: 'xfo-invalid', grade: 'bad', detail: value });
  if (csp?.has('frame-ancestors')) f.push({ code: 'xfo-superseded', grade: 'info' });
  return f;
}

export function analyzeHeaders(text: string): { reports: HeaderReport[]; extra: HeaderFinding[]; parsed: ParsedHeaders } {
  const parsed = parseHeaders(text);
  const get = (n: string) => parsed.map.get(n) ?? null;
  const cspValues = get('content-security-policy');
  const cspRo = get('content-security-policy-report-only');
  const reports: HeaderReport[] = ANALYZED_HEADERS.map((header) => {
    let values = get(header);
    let reportOnly = false;
    if (header === 'content-security-policy' && !values && cspRo) {
      values = cspRo;
      reportOnly = true;
    }
    if (!values) {
      // X-Frame-Options ausente é aceitável quando a CSP define frame-ancestors
      if (header === 'x-frame-options' && cspValues && parseCsp(cspValues[0]).has('frame-ancestors')) return { header, value: null, grade: 'good', findings: [{ code: 'xfo-superseded', grade: 'info' }] };
      return { header, value: null, grade: 'missing', findings: [{ code: 'missing', grade: header === 'permissions-policy' ? 'warn' : 'missing' }] };
    }
    const value = values.join(header === 'content-security-policy' ? ', ' : ', ');
    const findings: HeaderFinding[] = [];
    if (values.length > 1 && header !== 'content-security-policy') findings.push({ code: 'duplicate', grade: 'warn', detail: String(values.length) });
    switch (header) {
      case 'content-security-policy':
        // várias políticas são todas aplicadas; analisamos a primeira e avisamos
        if (values.length > 1) findings.push({ code: 'duplicate', grade: 'info', detail: String(values.length) });
        findings.push(...analyzeCsp(values[0], reportOnly));
        break;
      case 'strict-transport-security':
        findings.push(...analyzeHsts(values[0]));
        break;
      case 'x-content-type-options':
        if (values[0].trim().toLowerCase() !== 'nosniff') findings.push({ code: 'xcto-invalid', grade: 'bad', detail: values[0] });
        break;
      case 'referrer-policy':
        findings.push(...analyzeReferrer(value));
        break;
      case 'permissions-policy':
        findings.push(...analyzePermissions(value));
        break;
      case 'x-frame-options':
        findings.push(...analyzeXfo(values[0], cspValues ? parseCsp(cspValues[0]) : null));
        break;
    }
    if (!findings.some((x) => x.grade !== 'info')) findings.unshift({ code: 'ok', grade: 'good' });
    return { header, value, grade: worst(findings), findings };
  });
  const extra: HeaderFinding[] = [];
  for (const n of ['server', 'x-powered-by', 'x-aspnet-version', 'x-aspnetmvc-version']) {
    const v = get(n);
    if (v && /\d/.test(v[0])) extra.push({ code: 'disclosure', grade: 'info', detail: `${n}: ${v[0]}` });
  }
  for (const c of get('set-cookie') ?? []) {
    const attrs = c.split(';').slice(1).map((a) => a.trim().toLowerCase());
    const missing = [!attrs.includes('secure') && 'Secure', !attrs.includes('httponly') && 'HttpOnly', !attrs.some((a) => a.startsWith('samesite')) && 'SameSite'].filter(Boolean);
    if (missing.length) extra.push({ code: 'cookie-flags', grade: 'warn', detail: `${c.split('=')[0].trim()}: ${missing.join(', ')}` });
  }
  return { reports, extra, parsed };
}

// ---------- Gerador seguro ----------

export interface PasswordOptions {
  length: number;
  lower: boolean;
  upper: boolean;
  digits: boolean;
  symbols: boolean;
  /** remove caracteres parecidos (0 O o 1 l I |) */
  noAmbiguous: boolean;
  /** garante ao menos um caractere de cada conjunto escolhido */
  eachSet: boolean;
}

const SETS = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!#$%&()*+,-./:;<=>?@[]^_{|}~',
};
const AMBIGUOUS = /[0Oo1lI|]/g;

export function passwordSets(o: PasswordOptions): string[] {
  return (['lower', 'upper', 'digits', 'symbols'] as const).filter((k) => o[k]).map((k) => (o.noAmbiguous ? SETS[k].replace(AMBIGUOUS, '') : SETS[k]));
}

/** Entropia em bits de uma senha sorteada uniformemente do alfabeto combinado */
export function passwordEntropy(o: PasswordOptions): number {
  const n = new Set(passwordSets(o).join('')).size;
  return n > 1 ? o.length * Math.log2(n) : 0;
}

/**
 * Sorteio sem viés (rejeição) com crypto.getRandomValues. Com eachSet, uma posição aleatória de cada
 * conjunto recebe um caractere dele (embaralhamento Fisher-Yates), o que reduz minimamente a entropia.
 */
export function generatePassword(o: PasswordOptions, rng: Rng): string {
  const sets = passwordSets(o);
  if (!sets.length || o.length < 1) return '';
  const all = [...new Set(sets.join(''))].join('');
  const chars = Array.from({ length: o.length }, () => all[rng.int(0, all.length - 1)]);
  if (o.eachSet && o.length >= sets.length) {
    const positions = Array.from({ length: o.length }, (_, i) => i);
    for (let i = positions.length - 1; i > 0; i--) {
      const j = rng.int(0, i);
      [positions[i], positions[j]] = [positions[j], positions[i]];
    }
    sets.forEach((s, k) => (chars[positions[k]] = s[rng.int(0, s.length - 1)]));
  }
  return chars.join('');
}
