import { L, Text } from '../i18n/i18n';
import { RecordMode } from './core/records.service';

export type GameId =
  | 'tic-tac-toe'
  | 'memory'
  | 'snake'
  | 'number-merge'
  | 'block-drop'
  | 'minesweeper'
  | 'sudoku'
  | 'cube'
  | 'maze-chase'
  | 'neural-flight'
  | 'pixel-expedition'
  | 'chess';

export type Complexity = 'basic' | 'intermediate' | 'advanced';

/** Como o card da página principal resume o desempenho local */
export type RecordSummary =
  | { type: 'best'; mode: RecordMode; format: 'score' | 'time'; slots: string[] }
  | { type: 'played' };

export interface GameInfo {
  id: GameId;
  name: L;
  description: L;
  complexity: Complexity;
  /** Principais tecnologias e algoritmos (exibidos como chips) */
  highlights: Text[];
  record: RecordSummary;
  /** O jogo oferece Modo Desenvolvedor (visualização da IA, métricas e controles de execução) */
  devMode?: boolean;
}

/** Instruções de uso exibidas em "Como jogar" */
export interface GameInstructions {
  steps: L[];
  controls: { keys: L; action: L }[];
}

/** Referência a um trecho de código marcado no fonte com `// #region snippet:<id>` */
export interface SnippetRef {
  id: string;
  title: L;
}

export interface BehindTheCode {
  objective: L;
  technologies: string[];
  algorithms: L[];
  dataStructures: L[];
  challenges: L[];
  architecture: L;
  complexity: { operation: L; cost: string }[];
  snippets: SnippetRef[];
  /** Limitações conhecidas da implementação */
  limitations?: L[];
  /** Observação destacada (ex.: "sem IA generativa nem APIs externas") */
  note?: L;
}

export interface GameContent {
  instructions: GameInstructions;
  behind: BehindTheCode;
}
