import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { isComposing } from '../../../shared/editor/keyboard';
import { Router } from '@angular/router';
import { I18nService } from '../../../i18n/i18n.service';
import { CodeRef } from '../../shared/lab-code.component';
import { LabPageComponent } from '../../shared/lab-page.component';
import { LabStorageService, isArrayOf, isBoolean, isOneOf, isString } from '../../shared/lab-storage.service';
import { labText } from '../../shared/lab-text';
import { prefersReducedMotion } from '../../shared/step-player';
import { SNIPPETS } from './dev-terminal.snippets';
import { TERMINAL_GUIDE, TERMINAL_TEXT } from './terminal.content';
import { terminalData } from './terminal.data';
import { HistoryCursor, MAX_HISTORY, MAX_INPUT, commonPrefix, completions, execute, pushHistory } from './terminal.engine';
import { TERMINAL_THEMES, TerminalEffect, TerminalLine, TerminalTheme } from './terminal.model';

const LAB = 'terminal';
/** Linhas mantidas na tela (as mais antigas saem primeiro) */
const MAX_LINES = 400;
/** Caracteres revelados por quadro no efeito de digitação */
const TYPE_STEP = 6;

interface Rendered {
  id: number;
  line: TerminalLine;
  /** Quantos caracteres já aparecem (efeito de digitação) */
  shown: number;
}

@Component({
  selector: 'app-dev-terminal',
  imports: [LabPageComponent],
  templateUrl: './dev-terminal.component.html',
  styleUrl: './dev-terminal.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DevTerminalComponent {
  private readonly i18n = inject(I18nService);
  private readonly router = inject(Router);
  private readonly storage = inject(LabStorageService);
  private readonly destroyRef = inject(DestroyRef);

  readonly t = labText(TERMINAL_TEXT);
  readonly guide = TERMINAL_GUIDE;
  readonly snippets = SNIPPETS;
  readonly code: CodeRef[] = [
    { id: 'tokenize', title: { pt: 'Tokenização com aspas', en: 'Tokenizing with quotes' } },
    { id: 'dispatch', title: { pt: 'Tabela de comandos (sem eval)', en: 'Command table (no eval)' } },
    { id: 'levenshtein', title: { pt: 'Levenshtein e sugestões', en: 'Levenshtein and suggestions' } },
    { id: 'autocomplete', title: { pt: 'Autocompletar', en: 'Autocomplete' } },
    { id: 'history', title: { pt: 'Histórico navegável', en: 'Navigable history' } },
    { id: 'typing-effect', title: { pt: 'Efeito de digitação', en: 'Typing effect' } },
  ];
  readonly themes = TERMINAL_THEMES;
  readonly shortcuts = ['help', 'about', 'experience', 'skills', 'projects', 'education', 'contact', 'resume', 'clear'];
  readonly maxInput = MAX_INPUT;

  readonly input = signal('');
  readonly lines = signal<Rendered[]>([]);
  readonly theme = signal<TerminalTheme>(this.storage.read(LAB, 'theme', isOneOf(TERMINAL_THEMES), 'dark'));
  readonly typing = signal<boolean>(this.storage.read(LAB, 'typing', isBoolean, false));
  private history: string[] = this.storage.read(LAB, 'history', isArrayOf(isString, MAX_HISTORY), []);
  private cursor = new HistoryCursor(this.history);
  private tab: { options: string[]; index: number } | null = null;
  private nextId = 0;
  private typingFrame = 0;

  private readonly inputEl = viewChild.required<ElementRef<HTMLInputElement>>('cmd');
  private readonly outputEl = viewChild.required<ElementRef<HTMLElement>>('output');

  constructor() {
    this.print(this.t().welcome.map((text) => ({ kind: 'muted', text })), false);
    this.destroyRef.onDestroy(() => cancelAnimationFrame(this.typingFrame));
  }

  /** Executa a linha digitada (ou a de um atalho) */
  run(raw = this.input()): void {
    const command = raw.slice(0, MAX_INPUT);
    this.flushTyping();
    this.input.set('');
    this.tab = null;
    this.print([{ kind: 'command', prompt: this.t().prompt, text: command }], false);
    if (!command.trim()) return;
    this.history = pushHistory(this.history, command);
    const result = execute(command, {
      lang: this.i18n.lang(),
      text: this.t(),
      data: terminalData(this.i18n.lang()),
      history: this.history,
      now: new Date(),
    });
    if (command.trim().toLowerCase() === 'history -c') this.history = [];
    this.storage.write(LAB, 'history', this.history);
    this.cursor = new HistoryCursor(this.history);
    this.apply(result.effect);
    this.print(result.lines, true);
  }

  onKeydown(event: KeyboardEvent): void {
    const el = event.target as HTMLInputElement;
    // durante a composição do IME, Enter e as setas pertencem a ele
    if (isComposing(event)) return;
    switch (event.key) {
      case 'Enter':
        event.preventDefault();
        this.run(el.value);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.setInput(this.cursor.up(el.value));
        break;
      case 'ArrowDown':
        event.preventDefault();
        this.setInput(this.cursor.down());
        break;
      case 'Tab':
        if (this.complete(el.value)) event.preventDefault();
        break;
      case 'Escape':
        this.setInput('');
        break;
      case 'l':
        if (event.ctrlKey) {
          event.preventDefault();
          this.lines.set([]);
        }
        break;
    }
  }

  onInput(value: string): void {
    this.input.set(value);
    this.tab = null;
  }

  focusInput(): void {
    if (!window.getSelection()?.toString()) this.inputEl().nativeElement.focus();
  }

  setTheme(theme: TerminalTheme): void {
    this.run(`theme ${theme}`);
  }

  toggleTyping(): void {
    this.run(`typing ${this.typing() ? 'off' : 'on'}`);
  }

  /** Tab: completa pelo prefixo comum; com várias opções, alterna entre elas a cada Tab */
  private complete(value: string): boolean {
    if (this.tab) {
      this.tab.index = (this.tab.index + 1) % this.tab.options.length;
      this.setInput(this.tab.options[this.tab.index] + ' ');
      return true;
    }
    const options = completions(value);
    if (!options.length || !value.trim()) return false;
    if (options.length === 1) {
      this.setInput(options[0] + ' ');
      return true;
    }
    const prefix = commonPrefix(options);
    if (prefix.length > value.trim().length) this.setInput(prefix);
    else {
      this.tab = { options, index: 0 };
      this.setInput(options[0] + ' ');
      this.print([{ kind: 'muted', text: options.join('  ') }], false);
    }
    return true;
  }

  private setInput(value: string): void {
    const keepTab = this.tab;
    this.input.set(value);
    this.tab = keepTab;
    const el = this.inputEl().nativeElement;
    el.value = value;
    queueMicrotask(() => el.setSelectionRange(value.length, value.length));
  }

  private apply(effect: TerminalEffect | undefined): void {
    if (!effect) return;
    switch (effect.type) {
      case 'clear':
        this.lines.set([]);
        break;
      case 'navigate':
        void this.router.navigateByUrl(effect.path);
        break;
      case 'open':
        window.open(effect.href, '_blank', 'noopener,noreferrer');
        break;
      case 'theme':
        this.theme.set(effect.theme);
        this.storage.write(LAB, 'theme', effect.theme);
        break;
      case 'typing':
        this.typing.set(effect.enabled);
        this.storage.write(LAB, 'typing', effect.enabled);
        break;
    }
  }

  // #region snippet:typing-effect
  /** Acrescenta linhas; com o efeito ligado (e sem movimento reduzido) elas aparecem aos poucos */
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

  /** Mostra tudo de uma vez (novo comando durante a digitação) */
  private flushTyping(): void {
    cancelAnimationFrame(this.typingFrame);
    this.lines.update((all) => (all.some((r) => r.shown !== Infinity) ? all.map((r) => ({ ...r, shown: Infinity })) : all));
  }
  // #endregion

  private scrollToEnd(): void {
    queueMicrotask(() => {
      const el = this.outputEl().nativeElement;
      el.scrollTop = el.scrollHeight;
    });
  }

  /** Texto parcial durante o efeito de digitação */
  visible(r: Rendered, text: string): string {
    return r.shown === Infinity ? text : text.slice(0, Math.max(0, r.shown - offsetOf(r.line, text)));
  }
}

function lengthOf(line: TerminalLine): number {
  switch (line.kind) {
    case 'kv':
      return line.key.length + line.value.length;
    case 'command':
      return line.prompt.length + line.text.length;
    default:
      return line.text.length;
  }
}

/** Em linhas de duas partes (chave/valor, prompt/comando), a segunda só aparece depois da primeira */
function offsetOf(line: TerminalLine, text: string): number {
  if (line.kind === 'kv' && text === line.value) return line.key.length;
  if (line.kind === 'command' && text === line.text) return line.prompt.length;
  return 0;
}
