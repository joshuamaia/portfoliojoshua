import { clearStoredPreferences } from '../../../testing/test-icons';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { experiences } from '../../../data/experience';
import { profile } from '../../../data/profile';
import { projects } from '../../../data/projects';
import { LAB_STORAGE_PREFIX } from '../../shared/lab-storage.service';
import { DevTerminalComponent } from './dev-terminal.component';
import { SNIPPETS } from './dev-terminal.snippets';
import { PUBLIC_COMMANDS, SECRET_COMMANDS, TERMINAL_TEXT } from './terminal.content';
import { terminalData } from './terminal.data';
import { HistoryCursor, MAX_HISTORY, TerminalEnv, commonPrefix, completions, execute, levenshtein, pushHistory, suggest, tokenize } from './terminal.engine';
import { TerminalLine } from './terminal.model';

const env = (history: string[] = [], lang: 'pt-BR' | 'en' = 'pt-BR'): TerminalEnv => ({
  lang,
  text: TERMINAL_TEXT[lang],
  data: terminalData(lang),
  history,
  now: new Date(2026, 11, 17, 10, 30),
});

const textOf = (lines: TerminalLine[]): string =>
  lines.map((l) => (l.kind === 'kv' ? `${l.key} ${l.value}` : l.kind === 'command' ? `${l.prompt} ${l.text}` : l.text)).join('\n');

describe('Dev Terminal — motor', () => {
  // Idioma e preferências salvos por outras suítes não podem vazar para cá
  beforeEach(() => clearStoredPreferences());

  it('tokeniza respeitando aspas e espaços repetidos', () => {
    expect(tokenize('  projects   orderflow ')).toEqual(['projects', 'orderflow']);
    expect(tokenize('projects "order flow"')).toEqual(['projects', 'order flow']);
    expect(tokenize("echo 'a b' c")).toEqual(['echo', 'a b', 'c']);
    expect(tokenize('say ""')).toEqual(['say', '']);
    expect(tokenize('')).toEqual([]);
    expect(tokenize('"sem fim')).toEqual(['sem fim']);
  });

  it('calcula a distância de Levenshtein', () => {
    expect(levenshtein('kitten', 'sitting')).toBe(3);
    expect(levenshtein('', 'abc')).toBe(3);
    expect(levenshtein('help', 'help')).toBe(0);
    expect(levenshtein('hlep', 'help')).toBe(2);
  });

  it('sugere comandos parecidos e nunca revela comandos secretos', () => {
    expect(suggest('hepl')).toContain('help');
    expect(suggest('skils')).toContain('skills');
    expect(suggest('exp')).toContain('experience');
    expect(suggest('zzzzzzzz')).toEqual([]);
    for (const s of SECRET_COMMANDS) expect(suggest(s)).not.toContain(s as never);
  });

  it('autocompleta só comandos públicos, pelo prefixo comum', () => {
    expect(completions('he')).toEqual(['help']);
    expect(completions('e')).toEqual(['experience', 'education', 'exit']);
    expect(commonPrefix(['experience', 'exit'])).toBe('ex');
    expect(commonPrefix([])).toBe('');
    expect(completions('projects or')).toEqual([]);
    expect(completions('cof')).toEqual([]);
  });

  it('navega no histórico com ↑/↓ preservando o rascunho', () => {
    const cursor = new HistoryCursor(['help', 'skills']);
    expect(cursor.up('rascunho')).toBe('skills');
    expect(cursor.up('skills')).toBe('help');
    expect(cursor.up('help')).toBe('help');
    expect(cursor.down()).toBe('skills');
    expect(cursor.down()).toBe('rascunho');
    expect(new HistoryCursor([]).up('x')).toBe('x');
  });

  it('limita o histórico e ignora repetições consecutivas e linhas vazias', () => {
    expect(pushHistory(['help'], 'help')).toEqual(['help']);
    expect(pushHistory(['help'], '   ')).toEqual(['help']);
    let h: string[] = [];
    for (let i = 0; i < MAX_HISTORY + 10; i++) h = pushHistory(h, `cmd${i}`);
    expect(h.length).toBe(MAX_HISTORY);
    expect(h[h.length - 1]).toBe(`cmd${MAX_HISTORY + 9}`);
  });

  it('help lista todos os comandos públicos, com descrição nos dois idiomas', () => {
    for (const lang of ['pt-BR', 'en'] as const) {
      const out = execute('help', env([], lang)).lines;
      for (const c of PUBLIC_COMMANDS) {
        expect(out.some((l) => l.kind === 'kv' && l.key === c)).withContext(c).toBeTrue();
        expect(TERMINAL_TEXT[lang].descriptions[c]).withContext(`${lang} ${c}`).toBeTruthy();
      }
      for (const s of SECRET_COMMANDS) expect(out.some((l) => l.kind === 'kv' && l.key === s)).toBeFalse();
    }
  });

  it('todo comando público e secreto produz saída ou efeito, sem lançar exceção', () => {
    for (const c of [...PUBLIC_COMMANDS, ...SECRET_COMMANDS]) {
      const r = execute(c, env(['help']));
      expect(r.lines.length + (r.effect ? 1 : 0)).withContext(c).toBeGreaterThan(0);
      expect(textOf(r.lines)).not.toContain('undefined');
    }
  });

  it('comando desconhecido informa o erro e sugere alternativas', () => {
    const r = execute('skils', env());
    expect(r.lines[0]).toEqual({ kind: 'error', text: TERMINAL_TEXT['pt-BR'].notFound('skils') });
    expect(textOf(r.lines)).toContain('skills');
    expect(textOf(execute('qwertyuiop', env()).lines)).toContain(TERMINAL_TEXT['pt-BR'].tryHelp);
  });

  it('nunca avalia código nem acessa propriedades do protótipo', () => {
    for (const input of ['constructor', '__proto__', 'toString', 'hasOwnProperty', 'alert(1)', 'eval("1+1")', '$(rm -rf /)', 'window.location']) {
      const r = execute(input, env());
      expect(r.lines[0].kind).withContext(input).toBe('error');
      expect(r.effect).toBeUndefined();
    }
  });

  it('é indiferente a maiúsculas e trata entrada vazia', () => {
    expect(execute('HELP', env()).lines.length).toBeGreaterThan(5);
    expect(execute('   ', env())).toEqual({ lines: [] });
  });

  it('about e whoami usam os dados reais do perfil', () => {
    const data = terminalData('pt-BR');
    expect(data.name).toBe(profile.name);
    expect(textOf(execute('whoami', env()).lines)).toContain(profile.name);
    expect(textOf(execute('about', env()).lines)).toContain(data.summary[0]);
  });

  it('experience lista as experiências reais e detalha pelo número', () => {
    const list = execute('experience', env()).lines.filter((l) => l.kind === 'kv');
    expect(list.length).toBe(experiences.length);
    const detail = textOf(execute('experience 1', env()).lines);
    expect(detail).toContain(experiences[0].company);
    expect(execute('experience 0', env()).lines[0].kind).toBe('error');
    expect(execute(`experience ${experiences.length + 1}`, env()).lines[0].kind).toBe('error');
    expect(execute('experience abc', env()).lines[0].kind).toBe('error');
  });

  it('projects detalha por id, nome ou trecho do nome, e avisa quando não encontra', () => {
    const first = projects[0];
    expect(textOf(execute(`projects ${first.id}`, env()).lines)).toContain(first.repository);
    expect(execute(`projects "${terminalData('pt-BR').projects[0].name}"`, env()).lines[0]).toEqual({ kind: 'heading', text: terminalData('pt-BR').projects[0].name });
    expect(execute('projects nao-existe', env()).lines[0].kind).toBe('error');
  });

  it('contact só mostra os canais publicados e informa a ausência de e-mail', () => {
    const r = execute('contact', env());
    const links = r.lines.filter((l) => l.kind === 'link').map((l) => (l.kind === 'link' ? l.href : ''));
    expect(links).toEqual([profile.links.linkedin, profile.links.github, profile.links.website].filter((x): x is string => !!x));
    expect(textOf(r.lines)).toContain(TERMINAL_TEXT['pt-BR'].noEmail);
    expect(textOf(r.lines)).not.toMatch(/@\w+\.\w+/);
  });

  it('informa quando um dado não existe, em vez de inventar', () => {
    const empty = { ...env(), data: { ...terminalData('pt-BR'), experiences: [], projects: [], skills: [], certifications: [], links: {} } };
    for (const c of ['experience', 'projects', 'skills', 'certifications', 'github', 'linkedin']) {
      const r = execute(c, empty);
      expect(r.lines).withContext(c).toEqual([{ kind: 'muted', text: TERMINAL_TEXT['pt-BR'].unavailable }]);
      expect(r.effect).toBeUndefined();
    }
  });

  it('gera os efeitos esperados (navegar, abrir, tema, digitação, limpar)', () => {
    expect(execute('games', env()).effect).toEqual({ type: 'navigate', path: '/playground' });
    expect(execute('labs', env()).effect).toEqual({ type: 'navigate', path: '/engineering-playground' });
    expect(execute('exit', env()).effect).toEqual({ type: 'navigate', path: '/' });
    expect(execute('clear', env()).effect).toEqual({ type: 'clear' });
    expect(execute('github', env()).effect).toEqual({ type: 'open', href: profile.links.github! });
    expect(execute('resume', env()).effect?.type).toBe('open');
    const ats = execute('resume ats', env()).effect;
    expect(ats?.type === 'open' && ats.href.startsWith('/')).toBeTrue();
    expect(execute('theme matrix', env()).effect).toEqual({ type: 'theme', theme: 'matrix' });
    expect(execute('theme rosa', env()).lines[0].kind).toBe('error');
    expect(execute('typing on', env()).effect).toEqual({ type: 'typing', enabled: true });
    expect(execute('typing talvez', env()).effect).toBeUndefined();
  });

  it('history numera os comandos e avisa quando está vazio', () => {
    expect(textOf(execute('history', env(['help', 'skills'])).lines)).toContain('2  skills');
    expect(execute('history', env()).lines[0]).toEqual({ kind: 'muted', text: TERMINAL_TEXT['pt-BR'].historyEmpty });
  });

  it('avisa quando um comando sem argumentos recebe argumentos', () => {
    const out = execute('skills extra', env()).lines;
    expect(out[out.length - 1]).toEqual({ kind: 'muted', text: TERMINAL_TEXT['pt-BR'].argsIgnored('skills') });
  });

  it('date usa a data informada no idioma atual', () => {
    expect(textOf(execute('date', env([], 'en')).lines)).toContain('2026');
  });

  it('sudo hire tem resposta própria', () => {
    expect(execute('sudo hire joshua', env()).lines[0]).toEqual({ kind: 'error', text: TERMINAL_TEXT['pt-BR'].secret.sudoHire });
  });
});

describe('Dev Terminal — componente', () => {
  // Idioma e preferências salvos por outras suítes não podem vazar para cá
  beforeEach(() => clearStoredPreferences());

  const clear = () => Object.keys(localStorage).filter((k) => k.startsWith(LAB_STORAGE_PREFIX)).forEach((k) => localStorage.removeItem(k));

  beforeEach(() => {
    clear();
    TestBed.configureTestingModule({ imports: [DevTerminalComponent], providers: [provideRouter([])] });
  });
  afterEach(clear);

  const create = () => {
    const fixture = TestBed.createComponent(DevTerminalComponent);
    fixture.detectChanges();
    return fixture;
  };
  const key = (fixture: ReturnType<typeof create>, k: string, init: KeyboardEventInit = {}) => {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('#dt-cmd');
    input.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }));
    fixture.detectChanges();
    return input;
  };
  const type = (fixture: ReturnType<typeof create>, value: string) => {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('#dt-cmd');
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };

  it('todos os trechos de código exibidos existem no fonte', () => {
    const c = create().componentInstance;
    for (const ref of c.code) expect(SNIPPETS[ref.id]).withContext(ref.id).toBeDefined();
  });

  it('mostra a mensagem de boas-vindas e executa comandos com Enter', () => {
    const fixture = create();
    const log: HTMLElement = fixture.nativeElement.querySelector('[role="log"]');
    expect(log.textContent).toContain(TERMINAL_TEXT['pt-BR'].welcome[0]);
    type(fixture, 'whoami');
    key(fixture, 'Enter');
    expect(log.textContent).toContain(profile.name);
    expect(fixture.componentInstance.input()).toBe('');
  });

  it('autocompleta com Tab e navega no histórico com as setas', async () => {
    const fixture = create();
    type(fixture, 'whoa');
    let input = key(fixture, 'Tab');
    expect(input.value).toBe('whoami ');
    key(fixture, 'Enter');
    type(fixture, 'skills');
    key(fixture, 'Enter');
    input = key(fixture, 'ArrowUp');
    expect(input.value).toBe('skills');
    input = key(fixture, 'ArrowUp');
    expect(input.value).toBe('whoami');
    input = key(fixture, 'ArrowDown');
    expect(input.value).toBe('skills');
  });

  it('Tab com várias opções alterna entre elas', () => {
    const fixture = create();
    type(fixture, 'e');
    expect(key(fixture, 'Tab').value).toBe('experience ');
    expect(key(fixture, 'Tab').value).toBe('education ');
    expect(key(fixture, 'Tab').value).toBe('exit ');
  });

  it('clear e Ctrl+L limpam a tela', () => {
    const fixture = create();
    fixture.componentInstance.run('help');
    fixture.detectChanges();
    fixture.componentInstance.run('clear');
    expect(fixture.componentInstance.lines().length).toBe(0);
    fixture.componentInstance.run('skills');
    expect(fixture.componentInstance.lines().length).toBeGreaterThan(1);
    key(fixture, 'l', { ctrlKey: true });
    expect(fixture.componentInstance.lines().length).toBe(0);
  });

  it('persiste tema, efeito de digitação e histórico', () => {
    const fixture = create();
    fixture.componentInstance.run('theme amber');
    fixture.componentInstance.run('typing on');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.dt-term').classList).toContain('dt-amber');
    const again = create().componentInstance;
    expect(again.theme()).toBe('amber');
    expect(again.typing()).toBeTrue();
    again.run('history -c');
    expect(localStorage.getItem(`${LAB_STORAGE_PREFIX}:terminal:history`)).toBe('[]');
  });

  it('ignora dados salvos inválidos', () => {
    localStorage.setItem(`${LAB_STORAGE_PREFIX}:terminal:theme`, '"neon"');
    localStorage.setItem(`${LAB_STORAGE_PREFIX}:terminal:history`, '{"x":1}');
    const c = create().componentInstance;
    expect(c.theme()).toBe('dark');
  });

  it('os atalhos executam comandos e games navega para o Dev Playground', () => {
    const fixture = create();
    const router = TestBed.inject(Router);
    const nav = spyOn(router, 'navigateByUrl').and.resolveTo(true);
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.dt-short');
    button.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="log"]').textContent).toContain(TERMINAL_TEXT['pt-BR'].helpTitle);
    fixture.componentInstance.run('games');
    expect(nav).toHaveBeenCalledWith('/playground');
  });

  it('abre links externos sem expor a página (noopener)', () => {
    const fixture = create();
    const open = spyOn(window, 'open').and.returnValue(null);
    fixture.componentInstance.run('linkedin');
    expect(open).toHaveBeenCalledWith(profile.links.linkedin!, '_blank', 'noopener,noreferrer');
  });
});
