import { Lang } from '../../../i18n/i18n';
import { PUBLIC_COMMANDS, PublicCommand, SECRET_COMMANDS, TerminalText } from './terminal.content';
import { TerminalData } from './terminal.data';
import { CommandResult, TERMINAL_THEMES, TerminalLine, TerminalTheme } from './terminal.model';

/** Limites defensivos: a entrada é texto livre do visitante */
export const MAX_INPUT = 200;
export const MAX_HISTORY = 50;

export interface TerminalEnv {
  lang: Lang;
  text: TerminalText;
  data: TerminalData;
  history: readonly string[];
  now: Date;
}

// #region snippet:tokenize
/**
 * Divide a entrada em tokens, respeitando aspas simples e duplas ("projects order flow"
 * vira 3 tokens; 'projects "order flow"' vira 2). Só texto: nada é avaliado ou executado.
 */
export function tokenize(input: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let quote: '"' | "'" | null = null;
  let has = false;
  for (const ch of input.slice(0, MAX_INPUT)) {
    if (quote) {
      if (ch === quote) quote = null;
      else current += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      has = true;
    } else if (/\s/.test(ch)) {
      if (has || current) tokens.push(current);
      current = '';
      has = false;
    } else {
      current += ch;
      has = true;
    }
  }
  if (has || current) tokens.push(current);
  return tokens;
}
// #endregion

// #region snippet:levenshtein
/** Distância de edição (inserção, remoção, substituição) com duas linhas da matriz: O(m·n) tempo, O(n) espaço */
export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  let curr = new Array<number>(b.length + 1);
  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    [prev, curr] = [curr, prev];
  }
  return prev[b.length];
}

/** Comandos públicos mais parecidos (distância ≤ 2, ou prefixo), do mais próximo ao mais distante */
export function suggest(input: string, commands: readonly string[] = PUBLIC_COMMANDS, limit = 3): string[] {
  const word = input.toLowerCase();
  if (!word) return [];
  return commands
    .map((c) => ({ c, d: c.startsWith(word) ? 0.5 : levenshtein(word, c) }))
    .filter((x) => x.d <= Math.max(1, Math.min(2, Math.floor(word.length / 3) + 1)))
    .sort((x, y) => x.d - y.d || x.c.localeCompare(y.c))
    .slice(0, limit)
    .map((x) => x.c);
}
// #endregion

// #region snippet:autocomplete
/** Opções de autocompletar para o primeiro token (só comandos públicos) */
export function completions(input: string): string[] {
  if (/\s/.test(input.trimStart()) || input.length > MAX_INPUT) return [];
  const word = input.trim().toLowerCase();
  return PUBLIC_COMMANDS.filter((c) => c.startsWith(word));
}

/** Maior prefixo comum entre as opções (o que o Tab pode completar sem ambiguidade) */
export function commonPrefix(options: readonly string[]): string {
  if (!options.length) return '';
  let prefix = options[0];
  for (const o of options) while (!o.startsWith(prefix)) prefix = prefix.slice(0, -1);
  return prefix;
}
// #endregion

// #region snippet:history
/**
 * Histórico navegável com ↑/↓, como em um shell: o rascunho digitado é preservado e
 * volta quando o cursor passa do comando mais recente.
 */
export class HistoryCursor {
  private index: number;
  private draft = '';

  constructor(private readonly entries: readonly string[]) {
    this.index = entries.length;
  }

  up(current: string): string {
    if (this.index === this.entries.length) this.draft = current;
    if (this.index > 0) this.index--;
    return this.entries[this.index] ?? current;
  }

  down(): string {
    if (this.index < this.entries.length) this.index++;
    return this.index === this.entries.length ? this.draft : this.entries[this.index];
  }
}

/** Acrescenta ao histórico sem repetir o último comando e com tamanho máximo */
export function pushHistory(history: readonly string[], command: string): string[] {
  const cmd = command.trim().slice(0, MAX_INPUT);
  if (!cmd || history[history.length - 1] === cmd) return [...history];
  return [...history, cmd].slice(-MAX_HISTORY);
}
// #endregion

const line = (kind: Exclude<TerminalLine['kind'], 'command' | 'kv' | 'link'>, text: string): TerminalLine => ({ kind, text });
const kv = (key: string, value: string): TerminalLine => ({ kind: 'kv', key, value });
const link = (text: string, href: string, external = true): TerminalLine => ({ kind: 'link', text, href, external });
const asset = (path: string) => (path.startsWith('/') ? path : `/${path}`);

// #region snippet:dispatch
type Handler = (args: string[], env: TerminalEnv) => CommandResult;

/** Tabela de comandos: a única forma de executar algo neste terminal */
const HANDLERS: Record<PublicCommand | (typeof SECRET_COMMANDS)[number], Handler> = {
  help: (_, { text }) => ({
    lines: [line('heading', text.helpTitle), ...PUBLIC_COMMANDS.map((c) => kv(c, text.descriptions[c])), line('muted', text.helpFooter)],
  }),
  about: (_, { text, data }) => ({
    lines: [line('heading', data.name), line('accent', data.title), ...data.summary.map((s) => line('text', s)), kv(text.location, data.location), kv(text.availability, data.availability), kv(text.languages, data.languages.map((l) => `${l.name} (${l.level})`).join('; '))],
  }),
  whoami: (_, { text, data }) => ({ lines: [line('accent', `${data.name} — ${data.title}`), line('text', data.subtitle), line('muted', text.years(data.years))] }),
  experience: (args, { text, data }) => {
    const list = data.experiences;
    if (!list.length) return { lines: [line('muted', text.unavailable)] };
    if (args.length) {
      const n = Number(args[0]);
      if (!Number.isInteger(n) || n < 1 || n > list.length) return { lines: [line('error', text.experienceInvalid(list.length))] };
      const e = list[n - 1];
      return {
        lines: [
          line('heading', `${e.company}${e.role ? ` — ${e.role}` : ''}`),
          line('muted', e.period),
          ...(e.client ? [kv(text.client, e.client)] : []),
          line('accent', text.activities),
          ...e.activities.map((a) => line('text', `• ${a}`)),
          kv(text.technologies, e.technologies.join(', ')),
        ],
      };
    }
    return {
      lines: [
        line('heading', text.experienceTitle),
        ...list.map((e, i) => kv(`${i + 1}. ${e.company}`, `${e.role ?? ''}${e.role ? ' · ' : ''}${e.period}${e.current ? ` (${text.current})` : ''}`)),
        line('muted', text.experienceHint),
      ],
    };
  },
  skills: (_, { text, data }) => ({
    lines: data.skills.length ? [line('heading', text.skillsTitle), ...data.skills.map((g) => kv(g.title, g.items.join(', ')))] : [line('muted', text.unavailable)],
  }),
  projects: (args, { text, data }) => {
    if (!data.projects.length) return { lines: [line('muted', text.unavailable)] };
    if (args.length) {
      const q = args.join(' ').toLowerCase();
      const p = data.projects.find((x) => x.id === q || x.name.toLowerCase() === q) ?? data.projects.find((x) => x.name.toLowerCase().includes(q));
      if (!p) return { lines: [line('error', text.projectNotFound(args.join(' '))), line('muted', text.projectsHint)] };
      return {
        lines: [
          line('heading', p.name),
          line('text', p.description),
          kv(text.problem, p.problem),
          line('accent', text.highlights),
          ...p.highlights.map((h) => line('text', `• ${h}`)),
          kv(text.technologies, p.technologies.join(', ')),
          link(`${text.repository}: ${p.repository}`, p.repository),
        ],
      };
    }
    return { lines: [line('heading', text.projectsTitle), ...data.projects.map((p) => kv(p.name, p.description)), line('muted', text.projectsHint)] };
  },
  education: (_, { text, data }) => ({
    lines: [
      line('heading', text.educationTitle),
      ...data.degrees.map((d) => kv(d.title, [d.institution, d.inProgress ? text.inProgress : d.year].filter(Boolean).join(' · '))),
      line('heading', text.coursesTitle),
      ...data.courses.map((c) => kv(c.title, c.provider ?? '')),
    ],
  }),
  certifications: (_, { text, data }) => ({
    lines: data.certifications.length ? [line('heading', text.certificationsTitle), ...data.certifications.map((g) => kv(g.group, g.items.join('; ')))] : [line('muted', text.unavailable)],
  }),
  contact: (_, { text, data }) => {
    const { linkedin, github, website } = data.links;
    return {
      lines: [
        line('heading', text.contactTitle),
        ...(linkedin ? [link(`LinkedIn: ${linkedin}`, linkedin)] : []),
        ...(github ? [link(`GitHub: ${github}`, github)] : []),
        ...(website ? [link(`${text.website}: ${website}`, website)] : []),
        line('muted', text.noEmail),
      ],
    };
  },
  github: (_, { text, data }) => openLink('GitHub', data.links.github, text),
  linkedin: (_, { text, data }) => openLink('LinkedIn', data.links.linkedin, text),
  resume: (args, { text, data }) => {
    const ats = args[0]?.toLowerCase() === 'ats';
    const href = asset(ats ? data.resume.ats : data.resume.visual);
    return { lines: [link(ats ? text.resumeAts : text.resumeVisual, href), line('muted', text.opening('PDF')), line('muted', text.popupBlocked)], effect: { type: 'open', href } };
  },
  games: (_, { text }) => ({ lines: [line('success', text.navigating('Dev Playground'))], effect: { type: 'navigate', path: '/playground' } }),
  labs: (_, { text }) => ({ lines: [line('success', text.navigating('Engineering Playground'))], effect: { type: 'navigate', path: '/engineering-playground' } }),
  date: (_, { text, lang, now }) => ({
    lines: [kv(text.dateLabel, now.toLocaleString(lang, { dateStyle: 'full', timeStyle: 'medium' }))],
  }),
  history: (args, { text, history }) => {
    if (args[0] === '-c') return { lines: [line('success', text.historyCleared)] };
    if (!history.length) return { lines: [line('muted', text.historyEmpty)] };
    const width = String(history.length).length;
    return { lines: history.map((h, i) => line('text', `${String(i + 1).padStart(width, ' ')}  ${h}`)) };
  },
  clear: () => ({ lines: [], effect: { type: 'clear' } }),
  theme: (args, { text }) => {
    const name = args[0]?.toLowerCase() as TerminalTheme | undefined;
    if (!name || !(TERMINAL_THEMES as readonly string[]).includes(name)) return { lines: [line('error', text.themeUsage)] };
    return { lines: [line('success', text.themeSet(text.themes[name]))], effect: { type: 'theme', theme: name } };
  },
  typing: (args, { text }) => {
    const v = args[0]?.toLowerCase();
    if (v !== 'on' && v !== 'off') return { lines: [line('error', text.typingUsage)] };
    return { lines: [line('success', text.typingSet(v === 'on'))], effect: { type: 'typing', enabled: v === 'on' } };
  },
  exit: (_, { text }) => ({ lines: [line('success', text.exiting)], effect: { type: 'navigate', path: '/' } }),
  sudo: (args, { text }) => ({ lines: [line('error', args.join(' ').toLowerCase().includes('hire') ? text.secret.sudoHire : text.secret.sudo)] }),
  coffee: (_, { text }) => ({ lines: [line('accent', text.secret.coffee)] }),
  hello: (_, { text }) => ({ lines: [line('accent', text.secret.hello)] }),
  hi: (_, { text }) => ({ lines: [line('accent', text.secret.hello)] }),
  oi: (_, { text }) => ({ lines: [line('accent', text.secret.hello)] }),
  '42': (_, { text }) => ({ lines: [line('accent', text.secret.answer)] }),
  rm: (_, { text }) => ({ lines: [line('error', text.secret.rm)] }),
  vim: (_, { text }) => ({ lines: [line('accent', text.secret.vim)] }),
  ls: (_, { text }) => ({ lines: [line('text', text.secret.ls)] }),
  cat: (_, { text }) => ({ lines: [line('muted', text.secret.cat)] }),
  ping: (_, { text }) => ({ lines: [line('success', text.secret.ping)] }),
  git: (_, { text }) => ({ lines: [line('text', text.secret.git)] }),
};

/** Comandos que não aceitam argumentos (avisam quando recebem algum) */
const NO_ARGS = new Set<string>(['help', 'about', 'whoami', 'skills', 'education', 'certifications', 'contact', 'github', 'linkedin', 'games', 'labs', 'date', 'clear', 'exit']);

function openLink(name: string, href: string | undefined, text: TerminalText): CommandResult {
  if (!href) return { lines: [line('muted', text.unavailable)] };
  return { lines: [link(`${name}: ${href}`, href), line('muted', text.opening(name)), line('muted', text.popupBlocked)], effect: { type: 'open', href } };
}

/** Interpreta uma linha digitada. Entrada vazia não produz saída. */
export function execute(input: string, env: TerminalEnv): CommandResult {
  const [first, ...args] = tokenize(input);
  if (first === undefined) return { lines: [] };
  const name = first.toLowerCase();
  const handler = Object.prototype.hasOwnProperty.call(HANDLERS, name) ? HANDLERS[name as keyof typeof HANDLERS] : undefined;
  if (!handler) {
    const similar = suggest(name);
    return {
      lines: [line('error', env.text.notFound(first.slice(0, 40))), line('muted', similar.length ? env.text.didYouMean(similar.join(', ')) : env.text.tryHelp)],
    };
  }
  const result = handler(args, env);
  if (args.length && NO_ARGS.has(name)) return { ...result, lines: [...result.lines, line('muted', env.text.argsIgnored(name))] };
  return result;
}
// #endregion
