/** Uma linha de saída do terminal (renderizada como texto: nunca como HTML) */
export type TerminalLine =
  | { kind: 'text' | 'muted' | 'heading' | 'error' | 'success' | 'accent'; text: string }
  | { kind: 'command'; prompt: string; text: string }
  | { kind: 'kv'; key: string; value: string }
  | { kind: 'link'; text: string; href: string; external: boolean };

/** Efeito colateral pedido por um comando; quem executa é o componente */
export type TerminalEffect =
  | { type: 'clear' }
  | { type: 'navigate'; path: string }
  | { type: 'open'; href: string }
  | { type: 'theme'; theme: TerminalTheme }
  | { type: 'typing'; enabled: boolean };

export interface CommandResult {
  lines: TerminalLine[];
  effect?: TerminalEffect;
}

export const TERMINAL_THEMES = ['dark', 'light', 'matrix', 'amber'] as const;
export type TerminalTheme = (typeof TERMINAL_THEMES)[number];
