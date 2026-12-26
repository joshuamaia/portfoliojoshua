import{n as G,t as F}from"./chunk-C32wltt9.js";import{$n as qc,An as hD,Ar as yD,B as Go,Br as zp,Cn as fD,G as If,Jt as Xp,Kn as mD,Mn as hu,Nn as jD,Sn as ew,T as Ew,V as Gp,Xn as oh,Xt as Yc,_r as uw,f as CD,g as Ci,hr as uh,i as AD,jr as yI,kn as gu,m as Ce$1,nn as Zv,nr as qp,q as Iw,t as $P,ut as Nh,vr as vD,xr as vh,y as D}from"./chunk-Bcj7XRho.js";import{C as e,S as p,n as H,w as t,x as C}from"./main-CLCTYVE5.js";import{n as v}from"./chunk-BAUmhYbs.js";import"./chunk-Bi9VJ6RD.js";import{a as h,i as g,n as S,r as d$1,s as x}from"./chunk-DScWastH.js";import{n as o}from"./chunk-BjNj0fSj.js";import{t as de}from"./chunk-C1I4rFj2.js";import{t as a}from"./chunk-BffRg8nZ.js";import{t as i}from"./chunk-DSuLlc_5.js";import{n as p$1,r as u}from"./chunk-DQH9mI35.js";import{r as m,t as b$1}from"./chunk-CDkC6A5r.js";import{n as t$1,t as e$1}from"./chunk-BT1V0nXV.js";var ye={"typing-effect":{file:`src/app/engineering-playground/labs/dev-terminal/dev-terminal.component.ts`,code:`/** Acrescenta linhas; com o efeito ligado (e sem movimento reduzido) elas aparecem aos poucos */
private print(lines: TerminalLine[], animate: boolean): void {
  const typed = animate && this.typing() && !prefersReducedMotion();
  const rendered = lines.map((line) => ({ id: this.nextId++, line, shown: typed ? 0 : Infinity }));
  this.lines.update((all) => [...all, ...rendered].slice(-MAX_LINES));
  if (typed) this.startTyping();
  this.scrollToEnd();
}

private startTyping(): void {
  cancelAnimationFrame(this.typingFrame);
  const step = () => {
    let pending = false;
    this.lines.update((all) => {
      const i = all.findIndex((r) => r.shown < lengthOf(r.line));
      if (i < 0) return all;
      pending = true;
      const copy = all.slice();
      copy[i] = { ...copy[i], shown: copy[i].shown + TYPE_STEP };
      return copy;
    });
    this.scrollToEnd();
    if (pending) this.typingFrame = requestAnimationFrame(step);
  };
  this.typingFrame = requestAnimationFrame(step);
}

/** Mostra tudo de uma vez (novo comando durante a digita\xE7\xE3o) */
private flushTyping(): void {
  cancelAnimationFrame(this.typingFrame);
  this.lines.update((all) => (all.some((r) => r.shown !== Infinity) ? all.map((r) => ({ ...r, shown: Infinity })) : all));
}`},tokenize:{file:`src/app/engineering-playground/labs/dev-terminal/terminal.engine.ts`,code:`/**
 * Divide a entrada em tokens, respeitando aspas simples e duplas ("projects order flow"
 * vira 3 tokens; 'projects "order flow"' vira 2). S\xF3 texto: nada \xE9 avaliado ou executado.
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
    } else if (/\\s/.test(ch)) {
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
}`},levenshtein:{file:`src/app/engineering-playground/labs/dev-terminal/terminal.engine.ts`,code:`/** Dist\xE2ncia de edi\xE7\xE3o (inser\xE7\xE3o, remo\xE7\xE3o, substitui\xE7\xE3o) com duas linhas da matriz: O(m\xB7n) tempo, O(n) espa\xE7o */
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

/** Comandos p\xFAblicos mais parecidos (dist\xE2ncia \u2264 2, ou prefixo), do mais pr\xF3ximo ao mais distante */
export function suggest(input: string, commands: readonly string[] = PUBLIC_COMMANDS, limit = 3): string[] {
  const word = input.toLowerCase();
  if (!word) return [];
  return commands
    .map((c) => ({ c, d: c.startsWith(word) ? 0.5 : levenshtein(word, c) }))
    .filter((x) => x.d <= Math.max(1, Math.min(2, Math.floor(word.length / 3) + 1)))
    .sort((x, y) => x.d - y.d || x.c.localeCompare(y.c))
    .slice(0, limit)
    .map((x) => x.c);
}`},autocomplete:{file:`src/app/engineering-playground/labs/dev-terminal/terminal.engine.ts`,code:`/** Op\xE7\xF5es de autocompletar para o primeiro token (s\xF3 comandos p\xFAblicos) */
export function completions(input: string): string[] {
  if (/\\s/.test(input.trimStart()) || input.length > MAX_INPUT) return [];
  const word = input.trim().toLowerCase();
  return PUBLIC_COMMANDS.filter((c) => c.startsWith(word));
}

/** Maior prefixo comum entre as op\xE7\xF5es (o que o Tab pode completar sem ambiguidade) */
export function commonPrefix(options: readonly string[]): string {
  if (!options.length) return '';
  let prefix = options[0];
  for (const o of options) while (!o.startsWith(prefix)) prefix = prefix.slice(0, -1);
  return prefix;
}`},history:{file:`src/app/engineering-playground/labs/dev-terminal/terminal.engine.ts`,code:`/**
 * Hist\xF3rico naveg\xE1vel com \u2191/\u2193, como em um shell: o rascunho digitado \xE9 preservado e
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

/** Acrescenta ao hist\xF3rico sem repetir o \xFAltimo comando e com tamanho m\xE1ximo */
export function pushHistory(history: readonly string[], command: string): string[] {
  const cmd = command.trim().slice(0, MAX_INPUT);
  if (!cmd || history[history.length - 1] === cmd) return [...history];
  return [...history, cmd].slice(-MAX_HISTORY);
}`},dispatch:{file:`src/app/engineering-playground/labs/dev-terminal/terminal.engine.ts`,code:`type Handler = (args: string[], env: TerminalEnv) => CommandResult;

/** Tabela de comandos: a \xFAnica forma de executar algo neste terminal */
const HANDLERS: Record<PublicCommand | (typeof SECRET_COMMANDS)[number], Handler> = {
  help: (_, { text }) => ({
    lines: [line('heading', text.helpTitle), ...PUBLIC_COMMANDS.map((c) => kv(c, text.descriptions[c])), line('muted', text.helpFooter)],
  }),
  about: (_, { text, data }) => ({
    lines: [line('heading', data.name), line('accent', data.title), ...data.summary.map((s) => line('text', s)), kv(text.location, data.location), kv(text.availability, data.availability), kv(text.languages, data.languages.map((l) => \`\${l.name} (\${l.level})\`).join('; '))],
  }),
  whoami: (_, { text, data }) => ({ lines: [line('accent', \`\${data.name} \u2014 \${data.title}\`), line('text', data.subtitle), line('muted', text.years(data.years))] }),
  experience: (args, { text, data }) => {
    const list = data.experiences;
    if (!list.length) return { lines: [line('muted', text.unavailable)] };
    if (args.length) {
      const n = Number(args[0]);
      if (!Number.isInteger(n) || n < 1 || n > list.length) return { lines: [line('error', text.experienceInvalid(list.length))] };
      const e = list[n - 1];
      return {
        lines: [
          line('heading', \`\${e.company}\${e.role ? \` \u2014 \${e.role}\` : ''}\`),
          line('muted', e.period),
          ...(e.client ? [kv(text.client, e.client)] : []),
          line('accent', text.activities),
          ...e.activities.map((a) => line('text', \`\u2022 \${a}\`)),
          kv(text.technologies, e.technologies.join(', ')),
        ],
      };
    }
    return {
      lines: [
        line('heading', text.experienceTitle),
        ...list.map((e, i) => kv(\`\${i + 1}. \${e.company}\`, \`\${e.role ?? ''}\${e.role ? ' \xB7 ' : ''}\${e.period}\${e.current ? \` (\${text.current})\` : ''}\`)),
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
          ...p.highlights.map((h) => line('text', \`\u2022 \${h}\`)),
          kv(text.technologies, p.technologies.join(', ')),
          link(\`\${text.repository}: \${p.repository}\`, p.repository),
        ],
      };
    }
    return { lines: [line('heading', text.projectsTitle), ...data.projects.map((p) => kv(p.name, p.description)), line('muted', text.projectsHint)] };
  },
  education: (_, { text, data }) => ({
    lines: [
      line('heading', text.educationTitle),
      ...data.degrees.map((d) => kv(d.title, [d.institution, d.inProgress ? text.inProgress : d.year].filter(Boolean).join(' \xB7 '))),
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
        ...(linkedin ? [link(\`LinkedIn: \${linkedin}\`, linkedin)] : []),
        ...(github ? [link(\`GitHub: \${github}\`, github)] : []),
        ...(website ? [link(\`\${text.website}: \${website}\`, website)] : []),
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
    return { lines: history.map((h, i) => line('text', \`\${String(i + 1).padStart(width, ' ')}  \${h}\`)) };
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

/** Comandos que n\xE3o aceitam argumentos (avisam quando recebem algum) */
const NO_ARGS = new Set<string>(['help', 'about', 'whoami', 'skills', 'education', 'certifications', 'contact', 'github', 'linkedin', 'games', 'labs', 'date', 'clear', 'exit']);

function openLink(name: string, href: string | undefined, text: TerminalText): CommandResult {
  if (!href) return { lines: [line('muted', text.unavailable)] };
  return { lines: [link(\`\${name}: \${href}\`, href), line('muted', text.opening(name)), line('muted', text.popupBlocked)], effect: { type: 'open', href } };
}

/** Interpreta uma linha digitada. Entrada vazia n\xE3o produz sa\xEDda. */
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
}`},"step-player":{file:`src/app/engineering-playground/shared/step-player.ts`,code:`/**
 * Reprodutor de passos: aplica, no ritmo escolhido, os passos j\xE1 calculados por um algoritmo real.
 * Executar, pausar, continuar, avan\xE7ar um passo, reiniciar e velocidade. O tempo de anima\xE7\xE3o \xE9
 * medido \xE0 parte (s\xF3 enquanto toca), separado do tempo do algoritmo.
 */
export class StepPlayer {
  readonly index = signal(0);
  readonly total = signal(0);
  readonly playing = signal(false);
  /** Passos por segundo */
  readonly speed = signal(30);
  readonly animationMs = signal(0);
  readonly done = computed(() => this.total() > 0 && this.index() >= this.total());
  readonly started = computed(() => this.index() > 0);

  private frame = 0;
  private last = 0;
  private carry = 0;

  constructor(
    /** Aplica o passo de n\xFAmero i (0-based) */
    private readonly apply: (i: number) => void,
    destroyRef: DestroyRef,
    private readonly onFinish: () => void = () => {},
  ) {
    destroyRef.onDestroy(() => cancelAnimationFrame(this.frame));
  }

  /** Novo conjunto de passos (o estado visual deve ser restaurado por quem chama) */
  load(total: number): void {
    this.pause();
    this.total.set(total);
    this.index.set(0);
    this.animationMs.set(0);
    this.carry = 0;
  }

  play(): void {
    if (this.playing() || this.done()) return;
    if (prefersReducedMotion()) return this.finish();
    this.playing.set(true);
    this.last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - this.last, 250);
      this.last = now;
      this.animationMs.update((ms) => ms + dt);
      this.carry += (dt * this.speed()) / 1000;
      while (this.carry >= 1 && this.index() < this.total()) {
        this.carry--;
        this.step();
      }
      if (this.done()) {
        this.playing.set(false);
        this.onFinish();
        return;
      }
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  pause(): void {
    cancelAnimationFrame(this.frame);
    this.playing.set(false);
  }

  /** Avan\xE7a um passo (pausa a reprodu\xE7\xE3o) */
  stepOnce(): void {
    this.pause();
    this.step();
    if (this.done()) this.onFinish();
  }

  /** Aplica todos os passos restantes de uma vez */
  finish(): void {
    this.pause();
    while (this.index() < this.total()) this.step();
    this.onFinish();
  }

  private step(): void {
    const i = this.index();
    if (i >= this.total()) return;
    this.apply(i);
    this.index.set(i + 1);
  }
}`}};var L=[`help`,`about`,`whoami`,`experience`,`skills`,`projects`,`education`,`certifications`,`contact`,`github`,`linkedin`,`resume`,`games`,`labs`,`date`,`history`,`clear`,`theme`,`typing`,`exit`];var ve={"pt-BR":{prompt:`visitante@joshuamr:~$`,inputLabel:`Comando do terminal`,outputLabel:`Saída do terminal`,shortcuts:`Atalhos`,typingOn:`Efeito de digitação: ligado`,typingOff:`Efeito de digitação: desligado`,themeLabel:`Tema do terminal`,themes:{dark:`Escuro`,light:`Claro`,matrix:`Matrix`,amber:`Âmbar`},welcome:[`Dev Terminal — o currículo de Joshua Maia Rodrigues como linha de comando.`,`Digite "help" para ver os comandos. Tab completa, ↑/↓ navegam pelo histórico.`],descriptions:{help:`Lista os comandos disponíveis`,about:`Resumo profissional`,whoami:`Identificação profissional`,experience:`Experiências profissionais (experience <n> mostra os detalhes)`,skills:`Competências técnicas por categoria`,projects:`Projetos autorais (projects <nome> mostra os detalhes)`,education:`Formação acadêmica e cursos`,certifications:`Certificações`,contact:`Contatos públicos`,github:`Abre o perfil no GitHub`,linkedin:`Abre o perfil no LinkedIn`,resume:`Abre o currículo em PDF (resume ats = versão ATS)`,games:`Vai para o Dev Playground`,labs:`Vai para o Engineering Playground`,date:`Data e hora locais`,history:`Histórico de comandos (history -c apaga)`,clear:`Limpa o terminal`,theme:`Tema do terminal: theme dark | light | matrix | amber`,typing:`Efeito de digitação: typing on | off`,exit:`Volta ao currículo`},helpTitle:`Comandos disponíveis`,helpFooter:`Também há alguns comandos secretos. Boa caça.`,notFound:n=>`Comando n\xE3o encontrado: ${n}`,didYouMean:n=>`Voc\xEA quis dizer: ${n}?`,tryHelp:`Digite "help" para ver os comandos.`,experienceTitle:`Experiência profissional`,experienceHint:`Use "experience <n>" para ver atividades e tecnologias.`,experienceInvalid:n=>`Informe um n\xFAmero entre 1 e ${n}.`,current:`atual`,activities:`Atividades`,technologies:`Tecnologias`,client:`Cliente`,skillsTitle:`Competências técnicas`,projectsTitle:`Projetos autorais`,projectsHint:`Use "projects <nome>" para ver os destaques. Ex.: projects orderflow`,projectNotFound:n=>`Projeto n\xE3o encontrado: ${n}`,problem:`Problema`,highlights:`Destaques`,repository:`Repositório`,educationTitle:`Formação acadêmica`,coursesTitle:`Cursos complementares`,inProgress:`em andamento`,certificationsTitle:`Certificações`,contactTitle:`Contato`,noEmail:`E-mail e telefone não são publicados neste site; o contato é feito pelo LinkedIn.`,website:`Site`,opening:n=>`Abrindo ${n} em uma nova aba\u2026`,popupBlocked:`Se a aba não abrir, use o link acima.`,resumeVisual:`Currículo (versão visual, PDF)`,resumeAts:`Currículo (versão ATS, PDF)`,navigating:n=>`Indo para ${n}\u2026`,exiting:`Até logo! Voltando ao currículo…`,dateLabel:`Data e hora locais`,historyEmpty:`O histórico está vazio.`,historyCleared:`Histórico apagado.`,themeUsage:`Uso: theme dark | light | matrix | amber`,themeSet:n=>`Tema alterado para ${n}.`,typingUsage:`Uso: typing on | off`,typingSet:n=>n?`Efeito de digitação ligado.`:`Efeito de digitação desligado.`,argsIgnored:n=>`"${n}" n\xE3o aceita argumentos; eles foram ignorados.`,unavailable:`Essa informação não está disponível nos dados do currículo.`,years:n=>`${n} anos de experi\xEAncia`,location:`Localização`,availability:`Disponibilidade`,languages:`Idiomas`,secret:{sudo:`Permissão negada: este terminal só interpreta comandos predefinidos. Mas a intenção foi anotada. 😉`,sudoHire:`Ótima escolha. Use "contact" para os próximos passos.`,coffee:`Preparando café… ☕ Erro 418: eu sou um bule de chá.`,hello:`Olá! Que bom ter você por aqui. Digite "about" para começar.`,answer:`42 — a resposta para a vida, o universo e tudo mais. A pergunta continua em aberto.`,rm:`Boa tentativa. Nada foi apagado: este terminal não acessa arquivos nem o sistema operacional.`,vim:`Você entrou no vim. Para sair: Esc, depois :q! — brincadeira, nada foi aberto.`,ls:`about.txt  experience/  skills.json  projects/  education/  certifications/  (use os comandos com esses nomes)`,cat:`Não há sistema de arquivos aqui. Experimente "about" ou "skills".`,ping:`PONG — latência de 0 ms: tudo roda no seu navegador.`,git:`git log --oneline: 16 anos de commits em Java, Spring Boot e Angular. Veja "experience".`}},en:{prompt:`visitor@joshuamr:~$`,inputLabel:`Terminal command`,outputLabel:`Terminal output`,shortcuts:`Shortcuts`,typingOn:`Typing effect: on`,typingOff:`Typing effect: off`,themeLabel:`Terminal theme`,themes:{dark:`Dark`,light:`Light`,matrix:`Matrix`,amber:`Amber`},welcome:[`Dev Terminal — Joshua Maia Rodrigues's résumé as a command line.`,`Type "help" to see the commands. Tab completes, ↑/↓ browse the history.`],descriptions:{help:`Lists the available commands`,about:`Professional summary`,whoami:`Professional identification`,experience:`Work experience (experience <n> shows the details)`,skills:`Technical skills by category`,projects:`Personal projects (projects <name> shows the details)`,education:`Education and courses`,certifications:`Certifications`,contact:`Public contact information`,github:`Opens the GitHub profile`,linkedin:`Opens the LinkedIn profile`,resume:`Opens the PDF résumé (resume ats = ATS version)`,games:`Goes to the Dev Playground`,labs:`Goes to the Engineering Playground`,date:`Local date and time`,history:`Command history (history -c clears it)`,clear:`Clears the terminal`,theme:`Terminal theme: theme dark | light | matrix | amber`,typing:`Typing effect: typing on | off`,exit:`Back to the résumé`},helpTitle:`Available commands`,helpFooter:`There are also a few secret commands. Happy hunting.`,notFound:n=>`Command not found: ${n}`,didYouMean:n=>`Did you mean: ${n}?`,tryHelp:`Type "help" to see the commands.`,experienceTitle:`Work experience`,experienceHint:`Use "experience <n>" to see activities and technologies.`,experienceInvalid:n=>`Enter a number between 1 and ${n}.`,current:`current`,activities:`Activities`,technologies:`Technologies`,client:`Client`,skillsTitle:`Technical skills`,projectsTitle:`Personal projects`,projectsHint:`Use "projects <name>" to see the highlights. E.g.: projects orderflow`,projectNotFound:n=>`Project not found: ${n}`,problem:`Problem`,highlights:`Highlights`,repository:`Repository`,educationTitle:`Education`,coursesTitle:`Additional courses`,inProgress:`in progress`,certificationsTitle:`Certifications`,contactTitle:`Contact`,noEmail:`Email and phone are not published on this site; contact happens through LinkedIn.`,website:`Website`,opening:n=>`Opening ${n} in a new tab\u2026`,popupBlocked:`If the tab does not open, use the link above.`,resumeVisual:`Résumé (visual version, PDF)`,resumeAts:`Résumé (ATS version, PDF)`,navigating:n=>`Going to ${n}\u2026`,exiting:`Goodbye! Back to the résumé…`,dateLabel:`Local date and time`,historyEmpty:`The history is empty.`,historyCleared:`History cleared.`,themeUsage:`Usage: theme dark | light | matrix | amber`,themeSet:n=>`Theme changed to ${n}.`,typingUsage:`Usage: typing on | off`,typingSet:n=>n?`Typing effect on.`:`Typing effect off.`,argsIgnored:n=>`"${n}" takes no arguments; they were ignored.`,unavailable:`This information is not available in the résumé data.`,years:n=>`${n} years of experience`,location:`Location`,availability:`Availability`,languages:`Languages`,secret:{sudo:`Permission denied: this terminal only interprets predefined commands. But the intent was noted. 😉`,sudoHire:`Great choice. Use "contact" for the next steps.`,coffee:`Brewing coffee… ☕ Error 418: I'm a teapot.`,hello:`Hello! Glad to have you here. Type "about" to get started.`,answer:`42 — the answer to life, the universe and everything. The question is still open.`,rm:`Nice try. Nothing was deleted: this terminal does not access files or the operating system.`,vim:`You entered vim. To quit: Esc, then :q! — just kidding, nothing was opened.`,ls:`about.txt  experience/  skills.json  projects/  education/  certifications/  (use the commands with these names)`,cat:`There is no file system here. Try "about" or "skills".`,ping:`PONG — 0 ms latency: everything runs in your browser.`,git:`git log --oneline: 16 years of commits in Java, Spring Boot and Angular. See "experience".`}}};var be={steps:[{pt:`Digite um comando e pressione Enter. Comece por "help" ou use os botões de atalho.`,en:`Type a command and press Enter. Start with "help" or use the shortcut buttons.`},{pt:`Tab completa o comando (pressione de novo para alternar entre as opções); ↑ e ↓ percorrem o histórico.`,en:`Tab completes the command (press again to cycle through options); ↑ and ↓ browse the history.`},{pt:`Comandos com detalhes aceitam argumentos: "experience 1", "projects orderflow", "resume ats".`,en:`Commands with details take arguments: "experience 1", "projects orderflow", "resume ats".`},{pt:`"theme" troca o tema do terminal e "typing on" liga o efeito de digitação (desligado com movimento reduzido).`,en:`"theme" changes the terminal theme and "typing on" turns on the typing effect (off with reduced motion).`}],concepts:[{title:{pt:`Interpretador de comandos`,en:`Command interpreter`},text:{pt:`A entrada é dividida em tokens (com suporte a aspas) e procurada em uma tabela de comandos predefinidos. Não há eval nem execução de código arbitrário.`,en:`Input is split into tokens (with quote support) and looked up in a table of predefined commands. There is no eval and no arbitrary code execution.`}},{title:{pt:`Distância de Levenshtein`,en:`Levenshtein distance`},text:{pt:`Para comandos inválidos, a distância de edição (programação dinâmica, O(m·n)) sugere os comandos mais parecidos.`,en:`For invalid commands, the edit distance (dynamic programming, O(m·n)) suggests the most similar commands.`}},{title:{pt:`Autocompletar`,en:`Autocomplete`},text:{pt:`Tab completa pelo prefixo comum; com várias opções, cada Tab alterna entre elas.`,en:`Tab completes by the common prefix; with several options, each Tab cycles through them.`}},{title:{pt:`Fonte única de dados`,en:`Single source of truth`},text:{pt:`Experiências, competências, projetos, formação e certificações vêm dos mesmos arquivos de dados que o site e os PDFs usam.`,en:`Experience, skills, projects, education and certifications come from the same data files used by the site and the PDFs.`}}],realVsSimulated:{pt:`Real: os dados exibidos são os do currículo, os links abrem os perfis e o PDF de verdade, e o histórico fica salvo neste navegador. Simulado: não existe shell, sistema de arquivos nem acesso ao sistema operacional — o terminal só interpreta a lista fixa de comandos.`,en:`Real: the data shown is the résumé data, the links open the real profiles and PDF, and the history is saved in this browser. Simulated: there is no shell, file system or operating system access — the terminal only interprets the fixed list of commands.`}};function ke(n){let t$2=e=>p(e,n);return{name:e.name,title:t$2(e.title),subtitle:t$2(e.subtitle),summary:e.summary.map(t$2),location:t$2(e.location),availability:t$2(e.availability),years:e.yearsOfExperience,languages:e.languages.map(e=>({name:t$2(e.name),level:t$2(e.level)})),links:F({},e.links),experiences:p$1.map(e=>({company:e.company,role:e.role?t$2(e.role):void 0,client:e.client?t$2(e.client):void 0,period:u(e,n),current:!e.end,activities:e.activities.map(t$2),technologies:e.technologies})),skills:b$1.map(e=>({title:t$2(e.title),items:e.items.map(i=>t$2(i.name))})),projects:m.map(e=>({id:e.id,name:e.name,description:t$2(e.description),problem:t$2(e.problem),highlights:e.highlights.map(t$2),technologies:e.technologies,repository:e.repository})),degrees:e$1.map(e=>({title:t$2(e.title),institution:e.institution,year:e.year,inProgress:!!e.inProgress})),courses:t$1.map(e=>({title:e.title,provider:e.provider})),certifications:a.map(e=>({group:t$2(e.title),items:e.items.map(i=>i.title)})),resume:{visual:t(`visual`,n),ats:t(`ats`,n)}}}var M=[`dark`,`light`,`matrix`,`amber`];var k=200;var R=50;function Ne(n){let t=[],e=``,i=null,o=!1;for(let r of n.slice(0,k))i?r===i?i=null:e+=r:r===`"`||r===`'`?(i=r,o=!0):/\s/.test(r)?((o||e)&&t.push(e),e=``,o=!1):(e+=r,o=!0);return(o||e)&&t.push(e),t}function je(n,t){if(n===t)return 0;if(!n.length)return t.length;if(!t.length)return n.length;let e=Array.from({length:t.length+1},(o,r)=>r),i=new Array(t.length+1);for(let o=1;o<=n.length;o++){i[0]=o;for(let r=1;r<=t.length;r++){let l=n[o-1]===t[r-1]?0:1;i[r]=Math.min(e[r]+1,i[r-1]+1,e[r-1]+l)}[e,i]=[i,e]}return e[t.length]}function Ie(n,t=L,e=3){let i=n.toLowerCase();return i?t.map(o=>({c:o,d:o.startsWith(i)?.5:je(i,o)})).filter(o=>o.d<=Math.max(1,Math.min(2,Math.floor(i.length/3)+1))).sort((o,r)=>o.d-r.d||o.c.localeCompare(r.c)).slice(0,e).map(o=>o.c):[]}function we(n){if(/\s/.test(n.trimStart())||n.length>k)return[];let t=n.trim().toLowerCase();return L.filter(e=>e.startsWith(t))}function Ce(n){if(!n.length)return``;let t=n[0];for(let e of n)for(;!e.startsWith(t);)t=t.slice(0,-1);return t}var P=class{constructor(t){this.entries=t,this.draft=``,this.index=t.length}up(t){return this.index===this.entries.length&&(this.draft=t),this.index>0&&this.index--,this.entries[this.index]??t}down(){return this.index<this.entries.length&&this.index++,this.index===this.entries.length?this.draft:this.entries[this.index]}};function Se(n,t){let e=t.trim().slice(0,k);return!e||n[n.length-1]===e?[...n]:[...n,e].slice(-R)}var s=(n,t)=>({kind:n,text:t});var d=(n,t)=>({kind:`kv`,key:n,value:t});var b=(n,t,e=!0)=>({kind:`link`,text:n,href:t,external:e});var Le=n=>n.startsWith(`/`)?n:`/${n}`;var _e={help:(n,{text:t})=>({lines:[s(`heading`,t.helpTitle),...L.map(e=>d(e,t.descriptions[e])),s(`muted`,t.helpFooter)]}),about:(n,{text:t,data:e})=>({lines:[s(`heading`,e.name),s(`accent`,e.title),...e.summary.map(i=>s(`text`,i)),d(t.location,e.location),d(t.availability,e.availability),d(t.languages,e.languages.map(i=>`${i.name} (${i.level})`).join(`; `))]}),whoami:(n,{text:t,data:e})=>({lines:[s(`accent`,`${e.name} \u2014 ${e.title}`),s(`text`,e.subtitle),s(`muted`,t.years(e.years))]}),experience:(n,{text:t,data:e})=>{let i=e.experiences;if(!i.length)return{lines:[s(`muted`,t.unavailable)]};if(n.length){let o=Number(n[0]);if(!Number.isInteger(o)||o<1||o>i.length)return{lines:[s(`error`,t.experienceInvalid(i.length))]};let r=i[o-1];return{lines:[s(`heading`,`${r.company}${r.role?` \u2014 ${r.role}`:``}`),s(`muted`,r.period),...r.client?[d(t.client,r.client)]:[],s(`accent`,t.activities),...r.activities.map(l=>s(`text`,`\u2022 ${l}`)),d(t.technologies,r.technologies.join(`, `))]}}return{lines:[s(`heading`,t.experienceTitle),...i.map((o,r)=>d(`${r+1}. ${o.company}`,`${o.role??``}${o.role?` · `:``}${o.period}${o.current?` (${t.current})`:``}`)),s(`muted`,t.experienceHint)]}},skills:(n,{text:t,data:e})=>({lines:e.skills.length?[s(`heading`,t.skillsTitle),...e.skills.map(i=>d(i.title,i.items.join(`, `)))]:[s(`muted`,t.unavailable)]}),projects:(n,{text:t,data:e})=>{if(!e.projects.length)return{lines:[s(`muted`,t.unavailable)]};if(n.length){let i=n.join(` `).toLowerCase(),o=e.projects.find(r=>r.id===i||r.name.toLowerCase()===i)??e.projects.find(r=>r.name.toLowerCase().includes(i));return o?{lines:[s(`heading`,o.name),s(`text`,o.description),d(t.problem,o.problem),s(`accent`,t.highlights),...o.highlights.map(r=>s(`text`,`\u2022 ${r}`)),d(t.technologies,o.technologies.join(`, `)),b(`${t.repository}: ${o.repository}`,o.repository)]}:{lines:[s(`error`,t.projectNotFound(n.join(` `))),s(`muted`,t.projectsHint)]}}return{lines:[s(`heading`,t.projectsTitle),...e.projects.map(i=>d(i.name,i.description)),s(`muted`,t.projectsHint)]}},education:(n,{text:t,data:e})=>({lines:[s(`heading`,t.educationTitle),...e.degrees.map(i=>d(i.title,[i.institution,i.inProgress?t.inProgress:i.year].filter(Boolean).join(` · `))),s(`heading`,t.coursesTitle),...e.courses.map(i=>d(i.title,i.provider??``))]}),certifications:(n,{text:t,data:e})=>({lines:e.certifications.length?[s(`heading`,t.certificationsTitle),...e.certifications.map(i=>d(i.group,i.items.join(`; `)))]:[s(`muted`,t.unavailable)]}),contact:(n,{text:t,data:e})=>{let{linkedin:i,github:o,website:r}=e.links;return{lines:[s(`heading`,t.contactTitle),...i?[b(`LinkedIn: ${i}`,i)]:[],...o?[b(`GitHub: ${o}`,o)]:[],...r?[b(`${t.website}: ${r}`,r)]:[],s(`muted`,t.noEmail)]}},github:(n,{text:t,data:e})=>Te(`GitHub`,e.links.github,t),linkedin:(n,{text:t,data:e})=>Te(`LinkedIn`,e.links.linkedin,t),resume:(n,{text:t,data:e})=>{let i=n[0]?.toLowerCase()===`ats`,o=Le(i?e.resume.ats:e.resume.visual);return{lines:[b(i?t.resumeAts:t.resumeVisual,o),s(`muted`,t.opening(`PDF`)),s(`muted`,t.popupBlocked)],effect:{type:`open`,href:o}}},games:(n,{text:t})=>({lines:[s(`success`,t.navigating(`Dev Playground`))],effect:{type:`navigate`,path:`/playground`}}),labs:(n,{text:t})=>({lines:[s(`success`,t.navigating(`Engineering Playground`))],effect:{type:`navigate`,path:`/engineering-playground`}}),date:(n,{text:t,lang:e,now:i})=>({lines:[d(t.dateLabel,i.toLocaleString(e,{dateStyle:`full`,timeStyle:`medium`}))]}),history:(n,{text:t,history:e})=>{if(n[0]===`-c`)return{lines:[s(`success`,t.historyCleared)]};if(!e.length)return{lines:[s(`muted`,t.historyEmpty)]};let i=String(e.length).length;return{lines:e.map((o,r)=>s(`text`,`${String(r+1).padStart(i,` `)}  ${o}`))}},clear:()=>({lines:[],effect:{type:`clear`}}),theme:(n,{text:t})=>{let e=n[0]?.toLowerCase();return!e||!M.includes(e)?{lines:[s(`error`,t.themeUsage)]}:{lines:[s(`success`,t.themeSet(t.themes[e]))],effect:{type:`theme`,theme:e}}},typing:(n,{text:t})=>{let e=n[0]?.toLowerCase();return e!==`on`&&e!==`off`?{lines:[s(`error`,t.typingUsage)]}:{lines:[s(`success`,t.typingSet(e===`on`))],effect:{type:`typing`,enabled:e===`on`}}},exit:(n,{text:t})=>({lines:[s(`success`,t.exiting)],effect:{type:`navigate`,path:`/`}}),sudo:(n,{text:t})=>({lines:[s(`error`,n.join(` `).toLowerCase().includes(`hire`)?t.secret.sudoHire:t.secret.sudo)]}),coffee:(n,{text:t})=>({lines:[s(`accent`,t.secret.coffee)]}),hello:(n,{text:t})=>({lines:[s(`accent`,t.secret.hello)]}),hi:(n,{text:t})=>({lines:[s(`accent`,t.secret.hello)]}),oi:(n,{text:t})=>({lines:[s(`accent`,t.secret.hello)]}),42:(n,{text:t})=>({lines:[s(`accent`,t.secret.answer)]}),rm:(n,{text:t})=>({lines:[s(`error`,t.secret.rm)]}),vim:(n,{text:t})=>({lines:[s(`accent`,t.secret.vim)]}),ls:(n,{text:t})=>({lines:[s(`text`,t.secret.ls)]}),cat:(n,{text:t})=>({lines:[s(`muted`,t.secret.cat)]}),ping:(n,{text:t})=>({lines:[s(`success`,t.secret.ping)]}),git:(n,{text:t})=>({lines:[s(`text`,t.secret.git)]})};var Ae=new Set([`help`,`about`,`whoami`,`skills`,`education`,`certifications`,`contact`,`github`,`linkedin`,`games`,`labs`,`date`,`clear`,`exit`]);function Te(n,t,e){return t?{lines:[b(`${n}: ${t}`,t),s(`muted`,e.opening(n)),s(`muted`,e.popupBlocked)],effect:{type:`open`,href:t}}:{lines:[s(`muted`,e.unavailable)]}}function Ee(n,t){let[e,...i]=Ne(n);if(e===void 0)return{lines:[]};let o=e.toLowerCase(),r=Object.prototype.hasOwnProperty.call(_e,o)?_e[o]:void 0;if(!r){let T=Ie(o);return{lines:[s(`error`,t.text.notFound(e.slice(0,40))),s(`muted`,T.length?t.text.didYouMean(T.join(`, `)):t.text.tryHelp)]}}let l=r(i,t);return i.length&&Ae.has(o)?G(F({},l),{lines:[...l.lines,s(`muted`,t.text.argsIgnored(o))]}):l}var $e=[`cmd`];var De=[`output`];var Oe=(n,t)=>t.id;function Fe(n,t){if(n&1){let e=CD();Ci(0,`button`,17),Xp(`click`,function(){let o=hu(e).$implicit,r=AD();return gu(r.run(o))}),uw(1),qc()}if(n&2){let e=t.$implicit;Zv(),vh(e)}}function He(n,t){if(n&1&&(Ci(0,`option`,9),uw(1),qc()),n&2){let e=t.$implicit,i=AD(),o=Iw(0);Gp(`value`,e)(`selected`,e===i.theme()),Zv(),vh(o.themes[e])}}function Re(n,t){if(n&1&&(Ci(0,`p`,18)(1,`span`,21),uw(2),qc(),uw(3),qc()),n&2){let e=AD().$implicit,i=Iw(0),o=AD();Zv(2),vh(o.visible(e,i.prompt)),Zv(),Yc(` `,o.visible(e,i.text))}}function qe(n,t){if(n&1&&(Ci(0,`p`,19)(1,`span`,22),uw(2),qc(),Ci(3,`span`),uw(4),qc()()),n&2){let e=AD().$implicit,i=Iw(0),o=AD();Zv(2),vh(o.visible(e,i.key)),Zv(2),vh(o.visible(e,i.value))}}function Ue(n,t){if(n&1&&(Ci(0,`p`,18)(1,`a`,23),uw(2),qc()()),n&2){let e=AD().$implicit,i=Iw(0),o=AD();Zv(),Gp(`href`,i.href,If),Zv(),vh(o.visible(e,i.text))}}function Be(n,t){if(n&1&&(Ci(0,`p`),uw(1),qc()),n&2){let e=AD().$implicit,i=Iw(0),o=AD();ew(`dt-line dt-`+i.kind),Zv(),vh(o.visible(e,i.text))}}function ze(n,t){if(n&1&&(Nh(0),fD(1,Re,4,2,`p`,18)(2,qe,5,2,`p`,19)(3,Ue,3,2,`p`,18)(4,Be,2,3,`p`,20)),n&2){let e,i=t.$implicit,o=Ew(i.line);Zv(),hD((e=o.kind)===`command`?1:e===`kv`?2:e===`link`?3:4)}}var _=`terminal`;var Ge=400;var Ve=6;var Mt=(()=>{class n{constructor(){this.i18n=D(C),this.router=D(H),this.storage=D(h),this.destroyRef=D(Ce$1),this.t=v(ve),this.guide=be,this.snippets=ye,this.code=[{id:`tokenize`,title:{pt:`Tokenização com aspas`,en:`Tokenizing with quotes`}},{id:`dispatch`,title:{pt:`Tabela de comandos (sem eval)`,en:`Command table (no eval)`}},{id:`levenshtein`,title:{pt:`Levenshtein e sugestões`,en:`Levenshtein and suggestions`}},{id:`autocomplete`,title:{pt:`Autocompletar`,en:`Autocomplete`}},{id:`history`,title:{pt:`Histórico navegável`,en:`Navigable history`}},{id:`typing-effect`,title:{pt:`Efeito de digitação`,en:`Typing effect`}}],this.themes=M,this.shortcuts=[`help`,`about`,`experience`,`skills`,`projects`,`education`,`contact`,`resume`,`clear`],this.maxInput=k,this.input=Go(``),this.lines=Go([]),this.theme=Go(this.storage.read(_,`theme`,d$1(M),`dark`)),this.typing=Go(this.storage.read(_,`typing`,x,!1)),this.history=this.storage.read(_,`history`,S(g,R),[]),this.cursor=new P(this.history),this.tab=null,this.nextId=0,this.typingFrame=0,this.inputEl=$P.required(`cmd`),this.outputEl=$P.required(`output`),this.print(this.t().welcome.map(e=>({kind:`muted`,text:e})),!1),this.destroyRef.onDestroy(()=>cancelAnimationFrame(this.typingFrame))}run(e=this.input()){let i=e.slice(0,k);if(this.flushTyping(),this.input.set(``),this.tab=null,this.print([{kind:`command`,prompt:this.t().prompt,text:i}],!1),!i.trim())return;this.history=Se(this.history,i);let o=Ee(i,{lang:this.i18n.lang(),text:this.t(),data:ke(this.i18n.lang()),history:this.history,now:new Date});i.trim().toLowerCase()===`history -c`&&(this.history=[]),this.storage.write(_,`history`,this.history),this.cursor=new P(this.history),this.apply(o.effect),this.print(o.lines,!0)}onKeydown(e){let i$1=e.target;if(!i(e))switch(e.key){case`Enter`:e.preventDefault(),this.run(i$1.value);break;case`ArrowUp`:e.preventDefault(),this.setInput(this.cursor.up(i$1.value));break;case`ArrowDown`:e.preventDefault(),this.setInput(this.cursor.down());break;case`Tab`:this.complete(i$1.value)&&e.preventDefault();break;case`Escape`:this.setInput(``);break;case`l`:e.ctrlKey&&(e.preventDefault(),this.lines.set([]))}}onInput(e){this.input.set(e),this.tab=null}focusInput(){window.getSelection()?.toString()||this.inputEl().nativeElement.focus()}setTheme(e){this.run(`theme ${e}`)}toggleTyping(){this.run(`typing ${this.typing()?`off`:`on`}`)}complete(e){if(this.tab)return this.tab.index=(this.tab.index+1)%this.tab.options.length,this.setInput(this.tab.options[this.tab.index]+` `),!0;let i=we(e);if(!i.length||!e.trim())return!1;if(i.length===1)return this.setInput(i[0]+` `),!0;let o=Ce(i);return o.length>e.trim().length?this.setInput(o):(this.tab={options:i,index:0},this.setInput(i[0]+` `),this.print([{kind:`muted`,text:i.join(`  `)}],!1)),!0}setInput(e){let i=this.tab;this.input.set(e),this.tab=i;let o=this.inputEl().nativeElement;o.value=e,queueMicrotask(()=>o.setSelectionRange(e.length,e.length))}apply(e){if(e)switch(e.type){case`clear`:this.lines.set([]);break;case`navigate`:this.router.navigateByUrl(e.path);break;case`open`:window.open(e.href,`_blank`,`noopener,noreferrer`);break;case`theme`:this.theme.set(e.theme),this.storage.write(_,`theme`,e.theme);break;case`typing`:this.typing.set(e.enabled),this.storage.write(_,`typing`,e.enabled)}}print(e,i){let o$1=i&&this.typing()&&!o(),r=e.map(l=>({id:this.nextId++,line:l,shown:o$1?0:1/0}));this.lines.update(l=>[...l,...r].slice(-Ge)),o$1&&this.startTyping(),this.scrollToEnd()}startTyping(){cancelAnimationFrame(this.typingFrame);let e=()=>{let i=!1;this.lines.update(o=>{let r=o.findIndex(T=>T.shown<Xe(T.line));if(r<0)return o;i=!0;let l=o.slice();return l[r]=G(F({},l[r]),{shown:l[r].shown+Ve}),l}),this.scrollToEnd(),i&&(this.typingFrame=requestAnimationFrame(e))};this.typingFrame=requestAnimationFrame(e)}flushTyping(){cancelAnimationFrame(this.typingFrame),this.lines.update(e=>e.some(i=>i.shown!==1/0)?e.map(i=>G(F({},i),{shown:1/0})):e)}scrollToEnd(){queueMicrotask(()=>{let e=this.outputEl().nativeElement;e.scrollTop=e.scrollHeight})}visible(e,i){return e.shown===1/0?i:i.slice(0,Math.max(0,e.shown-We(e.line,i)))}static{this.ɵfac=function(i){return new(i||n)}}static{this.ɵcmp=yI({type:n,selectors:[[`app-dev-terminal`]],viewQuery:function(i,o){i&1&&oh(o.inputEl,$e,5)(o.outputEl,De,5),i&2&&jD(2)},decls:30,vars:18,consts:[[`output`,``],[`cmd`,``],[`lab`,`terminal`,3,`guide`,`code`,`snippets`],[1,`dt-toolbar`],[`role`,`group`,1,`lab-row`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,`dt-short`],[1,`lab-row`],[1,`lab-field`],[3,`change`,`value`],[3,`value`,`selected`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`],[3,`click`],[`aria-hidden`,`true`,1,`dt-bar`],[`role`,`log`,`aria-live`,`polite`,`tabindex`,`0`,1,`dt-out`],[1,`dt-input`],[`for`,`dt-cmd`,1,`dt-prompt`],[`id`,`dt-cmd`,`type`,`text`,`autocomplete`,`off`,`autocapitalize`,`off`,`spellcheck`,`false`,`enterkeyhint`,`send`,3,`input`,`keydown`,`value`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,`dt-short`,3,`click`],[1,`dt-line`],[1,`dt-line`,`dt-kv`],[3,`class`],[1,`dt-prompt`],[1,`dt-key`],[`target`,`_blank`,`rel`,`noopener noreferrer`,3,`href`]],template:function(i,o){if(i&1&&(Nh(0),Ci(1,`app-lab-page`,2)(2,`div`,3)(3,`div`,4),yD(4,Fe,2,1,`button`,5,mD),qc(),Ci(6,`div`,6)(7,`label`,7),uw(8),Ci(9,`select`,8),Xp(`change`,function(l){return o.setTheme(l.target.value)}),yD(10,He,2,3,`option`,9,mD),qc()(),Ci(12,`button`,10),Xp(`click`,function(){return o.toggleTyping()}),uw(13),qc()()(),Ci(14,`div`,11),Xp(`click`,function(){return o.focusInput()}),Ci(15,`div`,12),zp(16,`span`)(17,`span`)(18,`span`),Ci(19,`b`),uw(20,`bash — joshuamr`),qc()(),Ci(21,`div`,13,0),yD(23,ze,5,2,null,null,Oe),qc(),Ci(25,`div`,14)(26,`label`,15),uw(27),qc(),Ci(28,`input`,16,1),Xp(`input`,function(l){return o.onInput(l.target.value)})(`keydown`,function(l){return o.onKeydown(l)}),qc()()()()),i&2){let r=Ew(o.t());Zv(),Gp(`guide`,o.guide)(`code`,o.code)(`snippets`,o.snippets),Zv(2),qp(`aria-label`,r.shortcuts),Zv(),vD(o.shortcuts),Zv(4),Yc(` `,r.themeLabel,` `),Zv(),Gp(`value`,o.theme()),Zv(),vD(o.themes),Zv(2),uh(`lab-on`,o.typing()),qp(`aria-pressed`,o.typing()),Zv(),Yc(` `,o.typing()?r.typingOn:r.typingOff,` `),Zv(),ew(`dt-term dt-`+o.theme()),Zv(7),qp(`aria-label`,r.outputLabel),Zv(2),vD(o.lines()),Zv(4),vh(r.prompt),Zv(),Gp(`value`,o.input()),qp(`maxlength`,o.maxInput)(`aria-label`,r.inputLabel)}},dependencies:[de],styles:[`.dt-toolbar[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;margin-bottom:12px}.dt-short[_ngcontent-%COMP%]{min-height:40px;padding:6px 12px;font:600 .82rem var(--%NS%font-mono)}.dt-term[_ngcontent-%COMP%]{--%NS%bg:#0d1117;--%NS%fg:#d6dde8;--%NS%soft:#9aa6b6;--%NS%acc:#7dd3fc;--%NS%ok:#86efac;--%NS%err:#fca5a5;--%NS%key:#c4b5fd;border-radius:var(--%NS%radius-lg);overflow:hidden;background:var(--%NS%bg);color:var(--%NS%fg);font:.9rem/1.55 var(--%NS%font-mono);box-shadow:var(--%NS%shadow);cursor:text}.dt-light[_ngcontent-%COMP%]{--%NS%bg:#fbfbfd;--%NS%fg:#1f2430;--%NS%soft:#525b6b;--%NS%acc:#0b5cad;--%NS%ok:#166534;--%NS%err:#b42318;--%NS%key:#6d28d9}.dt-matrix[_ngcontent-%COMP%]{--%NS%bg:#020a04;--%NS%fg:#7cf29b;--%NS%soft:#4fbf6c;--%NS%acc:#b9ffcb;--%NS%ok:#b9ffcb;--%NS%err:#ff9b9b;--%NS%key:#d6ffe0}.dt-amber[_ngcontent-%COMP%]{--%NS%bg:#140d02;--%NS%fg:#ffcf7a;--%NS%soft:#d9a54c;--%NS%acc:#ffe3ad;--%NS%ok:#ffe3ad;--%NS%err:#ff9e8a;--%NS%key:#fff0d1}.dt-bar[_ngcontent-%COMP%]{display:flex;align-items:center;gap:6px;padding:8px 12px;border-bottom:1px solid color-mix(in srgb,var(--%NS%fg) 18%,transparent);font-size:.75rem;color:var(--%NS%soft)}.dt-bar[_ngcontent-%COMP%]   span[_ngcontent-%COMP%]{width:10px;height:10px;border-radius:50%;background:var(--%NS%soft)}.dt-bar[_ngcontent-%COMP%]   b[_ngcontent-%COMP%]{margin-left:8px;font-weight:500}.dt-out[_ngcontent-%COMP%]{height:min(52vh,460px);overflow-y:auto;padding:12px 14px 4px}.dt-out[_ngcontent-%COMP%]:focus-visible, .dt-input[_ngcontent-%COMP%]   input[_ngcontent-%COMP%]:focus-visible{outline:2px solid var(--%NS%acc);outline-offset:-2px}.dt-line[_ngcontent-%COMP%]{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}.dt-prompt[_ngcontent-%COMP%]{color:var(--%NS%ok);font-weight:600;white-space:nowrap}.dt-muted[_ngcontent-%COMP%]{color:var(--%NS%soft)}.dt-heading[_ngcontent-%COMP%]{margin-top:6px;color:var(--%NS%acc);font-weight:700}.dt-accent[_ngcontent-%COMP%]{color:var(--%NS%key)}.dt-error[_ngcontent-%COMP%]{color:var(--%NS%err)}.dt-success[_ngcontent-%COMP%]{color:var(--%NS%ok)}.dt-kv[_ngcontent-%COMP%]{display:grid;grid-template-columns:minmax(110px,220px) 1fr;gap:12px}.dt-key[_ngcontent-%COMP%]{color:var(--%NS%key)}.dt-term[_ngcontent-%COMP%]   a[_ngcontent-%COMP%]{display:inline-block;min-height:24px;padding:2px 0;color:var(--%NS%acc);text-decoration:underline}.dt-input[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 14px 12px}.dt-input[_ngcontent-%COMP%]   input[_ngcontent-%COMP%]{flex:1 1 12ch;min-width:0;min-height:36px;padding:0 4px;border:0;border-radius:4px;background:transparent;color:var(--%NS%fg);font:inherit;caret-color:var(--%NS%ok);caret-shape:block}@media(max-width:560px){.dt-kv[_ngcontent-%COMP%]{grid-template-columns:1fr;gap:0}.dt-input[_ngcontent-%COMP%]{flex-wrap:wrap;gap:2px 8px}.dt-term[_ngcontent-%COMP%]{font-size:.84rem}}`]})}}return n})();function Xe(n){switch(n.kind){case`kv`:return n.key.length+n.value.length;case`command`:return n.prompt.length+n.text.length;default:return n.text.length}}function We(n,t){return n.kind===`kv`&&t===n.value?n.key.length:n.kind===`command`&&t===n.text?n.prompt.length:0}export{Mt as DevTerminalComponent};