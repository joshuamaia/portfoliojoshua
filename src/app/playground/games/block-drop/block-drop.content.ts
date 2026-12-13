import { Lang } from '../../../i18n/i18n';
import { GameContent } from '../../game.model';

const pt = {
  board: (score: number, level: number, lines: number) =>
    `Tabuleiro de 10 por 20. Pontuação ${score}, nível ${level}, ${lines} linhas.`,
  ready: 'Pressione Iniciar, Enter ou qualquer controle para começar.',
  running: 'Em jogo',
  over: 'As peças chegaram ao topo. Fim de jogo!',
  next: 'Próximas',
  hold: 'Reserva',
  holdAction: 'Reservar peça',
  emptyHold: 'vazia',
  lines: 'Linhas',
  rotate: 'Girar',
  softDrop: 'Descer',
  hardDrop: 'Queda instantânea',
  cleared: (n: number) => (n === 1 ? '1 linha eliminada!' : `${n} linhas eliminadas!`),
  overMessage: (score: number, lines: number, level: number) =>
    `Pontuação ${score}, ${lines} linhas, nível ${level}.`,
  pieceNames: { I: 'barra I', O: 'quadrado O', T: 'peça T', S: 'peça S', Z: 'peça Z', J: 'peça J', L: 'peça L' },
};

type Text = typeof pt;

const en: Text = {
  board: (score: number, level: number, lines: number) =>
    `10 by 20 board. Score ${score}, level ${level}, ${lines} lines.`,
  ready: 'Press Start, Enter or any control to begin.',
  running: 'Playing',
  over: 'The pieces reached the top. Game over!',
  next: 'Next',
  hold: 'Hold',
  holdAction: 'Hold piece',
  emptyHold: 'empty',
  lines: 'Lines',
  rotate: 'Rotate',
  softDrop: 'Drop',
  hardDrop: 'Hard drop',
  cleared: (n: number) => (n === 1 ? '1 line cleared!' : `${n} lines cleared!`),
  overMessage: (score: number, lines: number, level: number) => `Score ${score}, ${lines} lines, level ${level}.`,
  pieceNames: { I: 'I bar', O: 'O square', T: 'T piece', S: 'S piece', Z: 'Z piece', J: 'J piece', L: 'L piece' },
};

export const BLOCK_TEXT: Record<Lang, Text> = { 'pt-BR': pt, en };

export const BLOCK_CONTENT: GameContent = {
  instructions: {
    steps: [
      { pt: 'Peças de quatro blocos caem no tabuleiro de 10 por 20. Mova e gire cada peça para encaixá-la.', en: 'Four-block pieces fall onto the 10 by 20 board. Move and rotate each piece to fit it.' },
      { pt: 'Complete linhas horizontais para eliminá-las. Eliminar várias de uma vez vale mais pontos.', en: 'Complete horizontal lines to clear them. Clearing several at once scores more.' },
      { pt: 'A cada 10 linhas o nível sobe e as peças caem mais rápido.', en: 'Every 10 lines the level goes up and pieces fall faster.' },
      { pt: 'O contorno tracejado (peça fantasma) mostra onde a peça vai cair. Use a reserva para guardar uma peça para depois.', en: 'The dashed outline (ghost piece) shows where the piece will land. Use hold to keep a piece for later.' },
    ],
    controls: [
      { keys: { pt: '← →', en: '← →' }, action: { pt: 'Mover para os lados', en: 'Move sideways' } },
      { keys: { pt: '↑ ou X / Z', en: '↑ or X / Z' }, action: { pt: 'Girar no sentido horário / anti-horário', en: 'Rotate clockwise / counter-clockwise' } },
      { keys: { pt: '↓', en: '↓' }, action: { pt: 'Queda acelerada (1 ponto por linha)', en: 'Soft drop (1 point per row)' } },
      { keys: { pt: 'Espaço', en: 'Space' }, action: { pt: 'Queda instantânea (2 pontos por linha)', en: 'Hard drop (2 points per row)' } },
      { keys: { pt: 'C ou Shift', en: 'C or Shift' }, action: { pt: 'Reservar peça', en: 'Hold piece' } },
      { keys: { pt: 'P ou Esc', en: 'P or Esc' }, action: { pt: 'Pausar e continuar', en: 'Pause and resume' } },
      { keys: { pt: 'Toque: deslizar ← → / ↓, tocar', en: 'Touch: swipe ← → / ↓, tap' }, action: { pt: 'Mover, queda instantânea, girar (há também botões)', en: 'Move, hard drop, rotate (buttons are also available)' } },
    ],
  },
  behind: {
    objective: {
      pt: 'Demonstrar manipulação de matrizes e transformações geométricas (rotação de peças), detecção de colisões, um sistema de rotação consistente com ajustes junto às bordas e distribuição aleatória justa das peças.',
      en: 'Show matrix manipulation and geometric transformations (piece rotation), collision detection, a consistent rotation system with wall kicks and fair random piece distribution.',
    },
    technologies: ['Angular', 'TypeScript', 'Canvas 2D', 'requestAnimationFrame', 'Signals', 'Pointer Events'],
    algorithms: [
      { pt: 'Rotação por transformação de matriz: (linha, coluna) → (coluna, n − 1 − linha), pré-calculada para as quatro orientações.', en: 'Rotation by matrix transform: (row, column) → (column, n − 1 − row), precomputed for the four orientations.' },
      { pt: 'Super Rotation System (SRS): ao girar, testa até cinco deslocamentos ("wall kicks") por transição.', en: 'Super Rotation System (SRS): when rotating, tests up to five offsets (“wall kicks”) per transition.' },
      { pt: 'Gerador 7-bag: embaralha as 7 peças (Fisher-Yates) e as entrega em sequência, evitando longas faltas de uma peça.', en: '7-bag generator: shuffles the 7 pieces (Fisher-Yates) and deals them in sequence, avoiding long droughts of a piece.' },
      { pt: 'Peça fantasma e queda instantânea pela distância de queda calculada.', en: 'Ghost piece and hard drop from the computed drop distance.' },
      { pt: 'Gravidade por nível e pontuação por linhas multiplicada pelo nível.', en: 'Per-level gravity and line score multiplied by the level.' },
    ],
    dataStructures: [
      { pt: 'Tabuleiro como matriz imutável 20 × 10.', en: 'Board as an immutable 20 × 10 matrix.' },
      { pt: 'Tabela de rotações pré-calculadas por tipo de peça.', en: 'Table of precomputed rotations per piece type.' },
      { pt: 'Fila de próximas peças abastecida em "sacos" de 7.', en: 'Queue of next pieces filled in “bags” of 7.' },
      { pt: 'Tabelas de deslocamento SRS indexadas pela transição ("0>1", "1>2"…).', en: 'SRS offset tables indexed by transition (“0>1”, “1>2”…).' },
    ],
    challenges: [
      { pt: 'Girar junto às paredes e ao chão sem atravessar blocos: os wall kicks resolvem o caso sem regras especiais por peça.', en: 'Rotating next to walls and the floor without going through blocks: wall kicks solve this without per-piece special cases.' },
      { pt: 'Converter as tabelas SRS (y para cima) para o sistema de coordenadas do tabuleiro (y para baixo).', en: 'Converting SRS tables (y up) to the board coordinate system (y down).' },
      { pt: 'Manter o game loop independente da renderização e pausar automaticamente ao trocar de aba.', en: 'Keeping the game loop independent from rendering and pausing automatically on tab switch.' },
    ],
    architecture: {
      pt: 'block-drop.logic.ts contém o estado e todas as regras como funções puras (mover, girar, gravidade, fixar, limpar linhas, reserva). O renderizador em Canvas desenha tabuleiro, peça e fantasma; o componente traduz teclas, gestos e botões em chamadas à lógica e usa o GameLoop compartilhado com intervalo dependente do nível.',
      en: 'block-drop.logic.ts holds the state and every rule as pure functions (move, rotate, gravity, lock, clear lines, hold). The Canvas renderer draws board, piece and ghost; the component turns keys, gestures and buttons into logic calls and uses the shared GameLoop with a level-dependent interval.',
    },
    complexity: [
      { operation: { pt: 'Colisão de uma peça', en: 'Piece collision' }, cost: 'O(1) — 4 blocos' },
      { operation: { pt: 'Rotação com wall kicks', en: 'Rotation with wall kicks' }, cost: 'O(1) — até 5 testes' },
      { operation: { pt: 'Limpar linhas', en: 'Clear lines' }, cost: 'O(L × C)' },
      { operation: { pt: 'Distância de queda (fantasma)', en: 'Drop distance (ghost)' }, cost: 'O(L)' },
    ],
    snippets: [
      { id: 'rotate-matrix', title: { pt: 'Rotação de matriz', en: 'Matrix rotation' } },
      { id: 'rotate', title: { pt: 'Rotação com wall kicks (SRS)', en: 'Rotation with wall kicks (SRS)' } },
      { id: 'seven-bag', title: { pt: 'Gerador 7-bag', en: '7-bag generator' } },
      { id: 'clear-lines', title: { pt: 'Eliminação de linhas', en: 'Line clearing' } },
      { id: 'gravity', title: { pt: 'Velocidade por nível', en: 'Speed per level' } },
    ],
  },
};
