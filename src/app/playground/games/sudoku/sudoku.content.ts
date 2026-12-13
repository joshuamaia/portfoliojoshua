import { Lang } from '../../../i18n/i18n';
import { GameContent } from '../../game.model';

const pt = {
  board: 'Tabuleiro de Sudoku 9 por 9',
  cell: (row: number, col: number, state: string) => `Linha ${row}, coluna ${col}: ${state}`,
  empty: 'vazia',
  given: (n: number) => `${n}, fixo`,
  value: (n: number) => `${n}`,
  notesOf: (digits: string) => `vazia, anotações ${digits}`,
  conflict: ', em conflito',
  wrong: ', incorreto',
  generating: 'Gerando um novo desafio…',
  playing: 'Selecione uma casa e digite um número.',
  won: 'Sudoku resolvido!',
  revealed: 'Solução exibida. Gere um novo desafio para jogar de novo.',
  errors: 'Erros',
  hints: 'Dicas',
  notes: 'Anotações',
  notesOn: 'Anotações ativadas',
  erase: 'Apagar',
  hint: 'Dica',
  newPuzzle: 'Novo desafio',
  showSolution: 'Ver solução',
  keypad: 'Teclado numérico',
  digit: (n: number, left: number) => `${n} (faltam ${left})`,
  gradeLabel: 'Técnicas exigidas',
  grades: [
    '',
    'singles (nus e ocultos)',
    'candidatos bloqueados e pares nus',
    'pares ocultos e X-Wing',
    'além de X-Wing (cadeias / tentativa e erro)',
  ],
  clues: (n: number) => `${n} pistas`,
  winMessage: (time: string, errors: number, hints: number) =>
    `Tempo ${time}, ${errors} ${errors === 1 ? 'erro' : 'erros'}, ${hints} ${hints === 1 ? 'dica' : 'dicas'}. Cada dica soma 30 s ao tempo do recorde.`,
};

type Text = typeof pt;

const en: Text = {
  board: '9 by 9 Sudoku board',
  cell: (row: number, col: number, state: string) => `Row ${row}, column ${col}: ${state}`,
  empty: 'empty',
  given: (n: number) => `${n}, given`,
  value: (n: number) => `${n}`,
  notesOf: (digits: string) => `empty, notes ${digits}`,
  conflict: ', in conflict',
  wrong: ', incorrect',
  generating: 'Generating a new puzzle…',
  playing: 'Select a cell and type a number.',
  won: 'Sudoku solved!',
  revealed: 'Solution shown. Generate a new puzzle to play again.',
  errors: 'Errors',
  hints: 'Hints',
  notes: 'Notes',
  notesOn: 'Notes on',
  erase: 'Erase',
  hint: 'Hint',
  newPuzzle: 'New puzzle',
  showSolution: 'Show solution',
  keypad: 'Number pad',
  digit: (n: number, left: number) => `${n} (${left} left)`,
  gradeLabel: 'Required techniques',
  grades: ['', 'singles (naked and hidden)', 'locked candidates and naked pairs', 'hidden pairs and X-Wing', 'beyond X-Wing (chains / trial and error)'],
  clues: (n: number) => `${n} clues`,
  winMessage: (time: string, errors: number, hints: number) =>
    `Time ${time}, ${errors} ${errors === 1 ? 'error' : 'errors'}, ${hints} ${hints === 1 ? 'hint' : 'hints'}. Each hint adds 30 s to the record time.`,
};

export const SUDOKU_TEXT: Record<Lang, Text> = { 'pt-BR': pt, en };

export const SUDOKU_CONTENT: GameContent = {
  instructions: {
    steps: [
      { pt: 'Preencha a grade para que cada linha, coluna e região 3×3 tenha os dígitos de 1 a 9 sem repetição.', en: 'Fill the grid so every row, column and 3×3 box contains the digits 1 to 9 with no repeats.' },
      { pt: 'Cada desafio é gerado na hora e tem uma única solução. A dificuldade é definida pelas técnicas lógicas necessárias, não só pelo número de pistas.', en: 'Each puzzle is generated on the fly and has exactly one solution. Difficulty is set by the logical techniques required, not only by the number of clues.' },
      { pt: 'Repetições ficam destacadas em vermelho; números diferentes da solução contam como erro.', en: 'Repeats are highlighted in red; numbers that differ from the solution count as errors.' },
      { pt: 'Use anotações para registrar candidatos e peça dicas quando precisar (cada dica soma 30 s ao tempo do recorde). Ver a solução encerra a partida sem recorde.', en: 'Use notes to keep track of candidates and ask for hints when needed (each hint adds 30 s to the record time). Showing the solution ends the game without a record.' },
    ],
    controls: [
      { keys: { pt: 'Clique / toque', en: 'Click / tap' }, action: { pt: 'Selecionar a casa', en: 'Select the cell' } },
      { keys: { pt: 'Setas', en: 'Arrow keys' }, action: { pt: 'Mover a seleção', en: 'Move the selection' } },
      { keys: { pt: '1 a 9 / teclado virtual', en: '1 to 9 / on-screen keypad' }, action: { pt: 'Colocar o número (ou anotação)', en: 'Place the number (or note)' } },
      { keys: { pt: 'Backspace, Delete ou 0', en: 'Backspace, Delete or 0' }, action: { pt: 'Apagar', en: 'Erase' } },
      { keys: { pt: 'N', en: 'N' }, action: { pt: 'Ativar ou desativar anotações', en: 'Toggle notes' } },
      { keys: { pt: 'H', en: 'H' }, action: { pt: 'Dica', en: 'Hint' } },
    ],
  },
  behind: {
    objective: {
      pt: 'Demonstrar backtracking, validação de restrições e processamento assíncrono: os desafios são gerados com solução única garantida e classificados por um resolvedor lógico, sem travar a interface.',
      en: 'Show backtracking, constraint validation and asynchronous processing: puzzles are generated with a guaranteed unique solution and graded by a logical solver, without freezing the interface.',
    },
    technologies: ['Angular', 'TypeScript', 'Web Worker', 'Signals', 'Computed Signals', 'Bitmasks', 'localStorage'],
    algorithms: [
      { pt: 'Backtracking com heurística MRV (menor número de candidatos) para resolver e contar soluções.', en: 'Backtracking with the MRV heuristic (fewest candidates) to solve and count solutions.' },
      { pt: 'Geração: grade completa aleatória e remoção de casas enquanto a contagem de soluções continuar igual a 1.', en: 'Generation: random full grid, then removing cells while the solution count stays at 1.' },
      { pt: 'Classificação por técnicas: singles, candidatos bloqueados, pares nus, pares ocultos e X-Wing; se nenhuma resolve, o desafio exige técnicas mais avançadas.', en: 'Grading by technique: singles, locked candidates, naked pairs, hidden pairs and X-Wing; if none solves it, the puzzle needs more advanced techniques.' },
      { pt: 'Detecção de conflitos por unidade (linha, coluna e região).', en: 'Conflict detection per unit (row, column and box).' },
    ],
    dataStructures: [
      { pt: 'Grade linearizada de 81 posições.', en: 'Flattened 81-cell grid.' },
      { pt: 'Candidatos como máscaras de 9 bits (operações AND/OR/XOR em O(1)).', en: 'Candidates as 9-bit masks (AND/OR/XOR operations in O(1)).' },
      { pt: 'Tabelas pré-calculadas das 27 unidades e dos 20 "pares" de cada casa.', en: 'Precomputed tables of the 27 units and the 20 “peers” of each cell.' },
    ],
    challenges: [
      { pt: 'Garantir solução única: a busca para ao encontrar a segunda solução, o que torna a verificação rápida.', en: 'Guaranteeing a unique solution: the search stops at the second solution, which keeps the check fast.' },
      { pt: 'Dificuldade baseada em estratégia: o gerador repete até o resolvedor lógico confirmar a técnica exigida pelo nível.', en: 'Strategy-based difficulty: the generator retries until the logical solver confirms the technique required by the level.' },
      { pt: 'Não bloquear a interface: a geração roda num Web Worker, com fallback para a thread principal quando workers não estão disponíveis.', en: 'Not blocking the interface: generation runs in a Web Worker, falling back to the main thread when workers are unavailable.' },
    ],
    architecture: {
      pt: 'sudoku.logic.ts gera, resolve e classifica (funções puras); sudoku.play.ts aplica as ações do jogador (números, anotações, dicas) sobre um estado imutável; sudoku.generator.ts isola a comunicação com o Web Worker; o componente cuida de seleção, teclado, cronômetro e recordes.',
      en: 'sudoku.logic.ts generates, solves and grades (pure functions); sudoku.play.ts applies player actions (numbers, notes, hints) to an immutable state; sudoku.generator.ts isolates the Web Worker messaging; the component handles selection, keyboard, timer and records.',
    },
    complexity: [
      { operation: { pt: 'Backtracking (pior caso)', en: 'Backtracking (worst case)' }, cost: 'O(9^m), m = casas vazias' },
      { operation: { pt: 'Candidatos de uma casa', en: 'Candidates of a cell' }, cost: 'O(1) — 20 pares' },
      { operation: { pt: 'Verificar conflitos', en: 'Check conflicts' }, cost: 'O(81) — 27 unidades × 9' },
    ],
    snippets: [
      { id: 'backtracking', title: { pt: 'Backtracking com MRV e contagem de soluções', en: 'Backtracking with MRV and solution counting' } },
      { id: 'generate', title: { pt: 'Geração com solução única', en: 'Generation with a unique solution' } },
      { id: 'grade', title: { pt: 'Classificação pelas técnicas exigidas', en: 'Grading by required techniques' } },
      { id: 'worker', title: { pt: 'Web Worker de geração', en: 'Generation Web Worker' } },
      { id: 'conflicts', title: { pt: 'Validação de linhas, colunas e regiões', en: 'Row, column and box validation' } },
      { id: 'enter-digit', title: { pt: 'Inserção de números', en: 'Entering numbers' } },
    ],
  },
};
