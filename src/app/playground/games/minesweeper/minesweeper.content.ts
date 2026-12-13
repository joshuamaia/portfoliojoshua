import { Lang } from '../../../i18n/i18n';
import { GameContent } from '../../game.model';

const pt = {
  board: (rows: number, cols: number) => `Campo de ${rows} linhas por ${cols} colunas`,
  cell: (row: number, col: number, state: string) => `Linha ${row}, coluna ${col}: ${state}`,
  hidden: 'oculta',
  flagged: 'bandeira',
  empty: 'vazia',
  mine: 'mina',
  around: (n: number) => (n === 1 ? '1 mina vizinha' : `${n} minas vizinhas`),
  mode: 'Ação do toque',
  modes: { reveal: 'Revelar', flag: 'Bandeira' },
  minesLeft: 'Minas restantes',
  ready: 'Clique em qualquer casa para começar: o primeiro clique é sempre seguro.',
  playing: (left: number) => `Em jogo — ${left} minas restantes.`,
  won: 'Campo limpo! Você venceu.',
  lost: 'Boom! Você encontrou uma mina.',
  winMessage: (time: string) => `Todas as casas seguras reveladas em ${time}.`,
  loseMessage: 'As minas foram reveladas. Tente outra vez.',
};

type Text = typeof pt;

const en: Text = {
  board: (rows: number, cols: number) => `Field with ${rows} rows by ${cols} columns`,
  cell: (row: number, col: number, state: string) => `Row ${row}, column ${col}: ${state}`,
  hidden: 'hidden',
  flagged: 'flag',
  empty: 'empty',
  mine: 'mine',
  around: (n: number) => (n === 1 ? '1 adjacent mine' : `${n} adjacent mines`),
  mode: 'Tap action',
  modes: { reveal: 'Reveal', flag: 'Flag' },
  minesLeft: 'Mines left',
  ready: 'Click any cell to start: the first click is always safe.',
  playing: (left: number) => `Playing — ${left} mines left.`,
  won: 'Field cleared! You won.',
  lost: 'Boom! You found a mine.',
  winMessage: (time: string) => `Every safe cell revealed in ${time}.`,
  loseMessage: 'The mines have been revealed. Try again.',
};

export const MINES_TEXT: Record<Lang, Text> = { 'pt-BR': pt, en };

export const MINES_CONTENT: GameContent = {
  instructions: {
    steps: [
      { pt: 'Escolha a dificuldade: 9×9 com 10 minas, 16×16 com 40 ou 16×30 com 99.', en: 'Choose the difficulty: 9×9 with 10 mines, 16×16 with 40 or 16×30 with 99.' },
      { pt: 'Revele as casas. O número indica quantas minas existem nas 8 casas vizinhas.', en: 'Reveal cells. The number shows how many mines are in the 8 neighbouring cells.' },
      { pt: 'Casas sem minas vizinhas abrem automaticamente toda a área vazia ao redor.', en: 'Cells with no neighbouring mines automatically open the whole empty area around them.' },
      { pt: 'Marque com bandeira as casas onde você acha que há minas. Revele todas as casas seguras para vencer.', en: 'Flag the cells where you think there are mines. Reveal every safe cell to win.' },
      { pt: 'Em uma casa numerada já aberta, revelar de novo abre as vizinhas quando as bandeiras ao redor batem com o número.', en: 'On an open numbered cell, revealing again opens its neighbours when the flags around it match the number.' },
    ],
    controls: [
      { keys: { pt: 'Clique / Enter / Espaço', en: 'Click / Enter / Space' }, action: { pt: 'Revelar (ou marcar, no modo Bandeira)', en: 'Reveal (or flag, in Flag mode)' } },
      { keys: { pt: 'Botão direito / F', en: 'Right click / F' }, action: { pt: 'Marcar ou desmarcar bandeira', en: 'Toggle flag' } },
      { keys: { pt: 'Setas', en: 'Arrow keys' }, action: { pt: 'Mover o foco no campo', en: 'Move focus on the field' } },
      { keys: { pt: 'Toque + seletor "Ação do toque"', en: 'Tap + “Tap action” selector' }, action: { pt: 'Alternar entre revelar e marcar no celular', en: 'Switch between reveal and flag on mobile' } },
    ],
  },
  behind: {
    objective: {
      pt: 'Demonstrar algoritmos de vizinhança em matrizes e flood fill com busca em largura, além de um primeiro clique garantidamente seguro.',
      en: 'Show neighbourhood algorithms on matrices and flood fill with breadth-first search, plus a guaranteed safe first click.',
    },
    technologies: ['Angular', 'TypeScript', 'Signals', 'Computed Signals', 'CSS Grid', 'localStorage'],
    algorithms: [
      { pt: 'Flood fill iterativo com busca em largura (BFS) usando uma fila: sem recursão, sem risco de estouro de pilha.', en: 'Iterative flood fill with breadth-first search (BFS) using a queue: no recursion, no stack overflow risk.' },
      { pt: 'Minas sorteadas só após o primeiro clique, excluindo a casa clicada e suas vizinhas (Fisher-Yates sobre as candidatas).', en: 'Mines drawn only after the first click, excluding the clicked cell and its neighbours (Fisher-Yates over the candidates).' },
      { pt: 'Contagem de minas vizinhas pré-calculada para cada casa.', en: 'Neighbouring-mine count precomputed for every cell.' },
      { pt: '"Chord": abrir as vizinhas de um número quando as bandeiras ao redor coincidem com ele.', en: '“Chord”: opening a number’s neighbours when the flags around it match.' },
    ],
    dataStructures: [
      { pt: 'Matriz linearizada (índice = linha × colunas + coluna).', en: 'Flattened matrix (index = row × columns + column).' },
      { pt: 'Fila (array com ponteiro de leitura) para o BFS.', en: 'Queue (array with a read pointer) for the BFS.' },
      { pt: 'Conjuntos (Set) para minas e área protegida do primeiro clique.', en: 'Sets for mines and the first-click protected area.' },
    ],
    challenges: [
      { pt: 'Abrir áreas grandes (centenas de casas) sem recursão profunda.', en: 'Opening large areas (hundreds of cells) without deep recursion.' },
      { pt: 'Garantir o primeiro clique seguro mesmo com tabuleiros muito cheios (fallback: protege só a casa clicada).', en: 'Guaranteeing a safe first click even on very crowded boards (fallback: protect only the clicked cell).' },
      { pt: 'Oferecer marcação de bandeiras em telas de toque, onde não há botão direito: seletor de modo explícito.', en: 'Offering flagging on touch screens, which have no right click: an explicit mode selector.' },
    ],
    architecture: {
      pt: 'minesweeper.logic.ts contém geração, revelação, flood fill, bandeiras e detecção de fim como funções puras. O componente controla foco (tabindex móvel), cronômetro e recordes; o template só desenha as casas a partir do estado.',
      en: 'minesweeper.logic.ts holds generation, reveal, flood fill, flags and end detection as pure functions. The component handles focus (roving tabindex), timer and records; the template only draws the cells from the state.',
    },
    complexity: [
      { operation: { pt: 'Gerar minas', en: 'Place mines' }, cost: 'O(L × C)' },
      { operation: { pt: 'Flood fill (BFS)', en: 'Flood fill (BFS)' }, cost: 'O(L × C) — cada casa entra na fila no máximo 8 vezes' },
      { operation: { pt: 'Vizinhança de uma casa', en: 'Neighbours of a cell' }, cost: 'O(1)' },
    ],
    snippets: [
      { id: 'flood-fill', title: { pt: 'Flood fill iterativo (BFS)', en: 'Iterative flood fill (BFS)' } },
      { id: 'place-mines', title: { pt: 'Primeiro clique seguro', en: 'Safe first click' } },
      { id: 'neighbours', title: { pt: 'Vizinhança em matriz linearizada', en: 'Neighbours in a flattened matrix' } },
    ],
  },
};
