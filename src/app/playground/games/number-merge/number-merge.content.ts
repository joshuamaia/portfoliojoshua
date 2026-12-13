import { Lang } from '../../../i18n/i18n';
import { GameContent } from '../../game.model';

const pt = {
  board: 'Tabuleiro 4 por 4. Use as setas para mover as peças.',
  row: (n: number, cells: string) => `Linha ${n}: ${cells}.`,
  empty: 'vazio',
  undo: 'Desfazer',
  maxTile: 'Maior peça',
  status: (score: number, max: number) => `Pontuação ${score}. Maior peça: ${max}.`,
  noMove: 'Nada se moveu nessa direção.',
  reachedTitle: '2048 alcançado!',
  reachedMessage: 'Você chegou à peça 2048. Feche esta janela para continuar jogando e buscar uma pontuação maior.',
  overMessage: (score: number, max: number) => `Sem movimentos possíveis. Pontuação ${score}, maior peça ${max}.`,
};

type Text = typeof pt;

const en: Text = {
  board: '4 by 4 board. Use the arrow keys to move the tiles.',
  row: (n: number, cells: string) => `Row ${n}: ${cells}.`,
  empty: 'empty',
  undo: 'Undo',
  maxTile: 'Largest tile',
  status: (score: number, max: number) => `Score ${score}. Largest tile: ${max}.`,
  noMove: 'Nothing moved in that direction.',
  reachedTitle: '2048 reached!',
  reachedMessage: 'You reached the 2048 tile. Close this window to keep playing for a higher score.',
  overMessage: (score: number, max: number) => `No moves left. Score ${score}, largest tile ${max}.`,
};

export const MERGE_TEXT: Record<Lang, Text> = { 'pt-BR': pt, en };

export const MERGE_CONTENT: GameContent = {
  instructions: {
    steps: [
      { pt: 'Todas as peças deslizam juntas na direção escolhida até a borda ou outra peça.', en: 'All tiles slide together in the chosen direction until they hit the edge or another tile.' },
      { pt: 'Duas peças de mesmo valor que se encontram viram uma só, com a soma. A soma entra na pontuação.', en: 'Two tiles of the same value that meet become one with their sum. The sum is added to the score.' },
      { pt: 'Depois de cada movimento surge uma peça nova (2 ou 4). Alcance a peça 2048 e, se quiser, continue jogando.', en: 'After each move a new tile appears (2 or 4). Reach the 2048 tile and keep playing if you like.' },
      { pt: 'Você pode desfazer o último movimento. A partida termina quando não há mais movimentos.', en: 'You can undo the last move. The game ends when no moves are left.' },
    ],
    controls: [
      { keys: { pt: 'Setas ou W A S D', en: 'Arrow keys or W A S D' }, action: { pt: 'Mover as peças (com o tabuleiro em foco)', en: 'Move the tiles (with the board focused)' } },
      { keys: { pt: 'U ou Ctrl+Z', en: 'U or Ctrl+Z' }, action: { pt: 'Desfazer o último movimento', en: 'Undo the last move' } },
      { keys: { pt: 'Deslizar no tabuleiro', en: 'Swipe on the board' }, action: { pt: 'Mover as peças no celular', en: 'Move the tiles on mobile' } },
    ],
  },
  behind: {
    objective: {
      pt: 'Demonstrar manipulação de matrizes e transformações de arrays com estado imutável: cada movimento produz um novo estado, o que torna o "desfazer" trivial e evita efeitos colaterais.',
      en: 'Show matrix manipulation and array transformations with immutable state: each move produces a new state, which makes undo trivial and avoids side effects.',
    },
    technologies: ['Angular', 'TypeScript', 'Signals', 'CSS transforms', 'Pointer Events', 'localStorage'],
    algorithms: [
      { pt: 'Cada direção vira quatro "linhas" lidas a partir da borda de destino, reaproveitando o mesmo algoritmo de compactação.', en: 'Each direction becomes four “lines” read from the target edge, reusing the same compaction algorithm.' },
      { pt: 'Compactação com combinação única por peça: uma peça resultante não combina de novo no mesmo movimento.', en: 'Compaction with a single merge per tile: a resulting tile never merges again in the same move.' },
      { pt: 'Detecção de fim de jogo por casas vazias ou vizinhos iguais.', en: 'Game-over detection through empty cells or equal neighbours.' },
      { pt: 'Geração de peça nova por sorteio entre casas vazias (90% de chance de 2, 10% de 4).', en: 'New tile generated on a random empty cell (90% chance of 2, 10% of 4).' },
    ],
    dataStructures: [
      { pt: 'Lista de peças com identificador estável, linha e coluna (permite animar o deslocamento).', en: 'List of tiles with a stable id, row and column (enables slide animations).' },
      { pt: 'Matriz 4×4 derivada para consultas de vizinhança.', en: 'Derived 4×4 matrix for neighbourhood queries.' },
      { pt: 'Mapa de posição → peça para montar as linhas em O(1) por casa.', en: 'Position → tile map to build lines in O(1) per cell.' },
    ],
    challenges: [
      { pt: 'Não combinar a mesma peça duas vezes: [2, 2, 2, 2] deve resultar em [4, 4], e não em [8].', en: 'Not merging the same tile twice: [2, 2, 2, 2] must become [4, 4], not [8].' },
      { pt: 'Animar peças absorvidas deslizando até o destino antes de removê-las.', en: 'Animating absorbed tiles sliding to their target before removing them.' },
      { pt: 'Não gerar peça nova quando nada se move.', en: 'Not spawning a new tile when nothing moves.' },
    ],
    architecture: {
      pt: 'number-merge.logic.ts traz funções puras (mover, compactar linha, gerar peça, detectar fim). O componente guarda o estado atual e o anterior (para desfazer) em signals; o template posiciona as peças com transformações CSS a partir de linha e coluna.',
      en: 'number-merge.logic.ts has pure functions (move, compact a line, spawn, detect the end). The component keeps the current and previous states (for undo) in signals; the template positions tiles with CSS transforms from row and column.',
    },
    complexity: [
      { operation: { pt: 'Um movimento', en: 'One move' }, cost: 'O(n²), n = 4' },
      { operation: { pt: 'Detectar fim de jogo', en: 'Detect game over' }, cost: 'O(n²)' },
      { operation: { pt: 'Desfazer', en: 'Undo' }, cost: 'O(1) (estado anterior guardado)' },
    ],
    snippets: [
      { id: 'merge-line', title: { pt: 'Compactação com combinação única', en: 'Compaction with a single merge' } },
      { id: 'move', title: { pt: 'Movimento nas quatro direções', en: 'Moving in four directions' } },
      { id: 'can-move', title: { pt: 'Detecção de ausência de movimentos', en: 'Detecting no moves left' } },
      { id: 'spawn', title: { pt: 'Geração de peça nova', en: 'Spawning a new tile' } },
    ],
  },
};
