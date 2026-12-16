import { GameId, GameInfo } from './game.model';

/**
 * Catálogo do Dev Playground: dados exibidos nos cards e no cabeçalho de cada jogo.
 * É pequeno e não importa nenhum jogo: cada jogo continua em seu próprio chunk lazy.
 */
export const GAMES: readonly GameInfo[] = [
  {
    id: 'tic-tac-toe',
    name: { pt: 'Jogo da Velha', en: 'Tic-Tac-Toe' },
    description: {
      pt: 'Dois jogadores locais ou contra o computador em três níveis. No difícil, o Minimax torna o computador imbatível.',
      en: 'Two local players or against the computer at three levels. On hard, Minimax makes the computer unbeatable.',
    },
    complexity: 'basic',
    highlights: ['Minimax', { pt: 'Recursão', en: 'Recursion' }, { pt: 'Árvore de decisão', en: 'Decision tree' }, 'Signals'],
    record: { type: 'played' },
  },
  {
    id: 'memory',
    name: { pt: 'Jogo da Memória', en: 'Memory Game' },
    description: {
      pt: 'Encontre todos os pares no menor número de tentativas. Três tamanhos de tabuleiro, cronômetro e recordes.',
      en: 'Find every pair in as few attempts as possible. Three board sizes, a timer and records.',
    },
    complexity: 'basic',
    highlights: ['Fisher-Yates', { pt: 'Eventos assíncronos', en: 'Async events' }, 'Signals', 'CSS 3D'],
    record: { type: 'best', mode: 'max', format: 'score', slots: ['easy', 'medium', 'hard'] },
  },
  {
    id: 'snake',
    name: { pt: 'Snake', en: 'Snake' },
    description: {
      pt: 'A cobrinha clássica: coma, cresça e desvie de si mesma enquanto a velocidade aumenta.',
      en: 'The classic snake: eat, grow and avoid yourself while the speed increases.',
    },
    complexity: 'basic',
    highlights: ['Game loop', 'Canvas', { pt: 'Colisões', en: 'Collisions' }, { pt: 'Fila (deque)', en: 'Queue (deque)' }],
    record: { type: 'best', mode: 'max', format: 'score', slots: ['easy', 'medium', 'hard'] },
  },
  {
    id: 'number-merge',
    name: { pt: 'Fusão de Números', en: 'Number Merge' },
    description: {
      pt: 'Deslize as peças num tabuleiro 4×4 e some valores iguais até alcançar 2048. Inclui desfazer.',
      en: 'Slide tiles on a 4×4 board and merge equal values until you reach 2048. Includes undo.',
    },
    complexity: 'basic',
    highlights: [{ pt: 'Matrizes', en: 'Matrices' }, { pt: 'Imutabilidade', en: 'Immutability' }, { pt: 'Transformação de arrays', en: 'Array transforms' }],
    record: { type: 'best', mode: 'max', format: 'score', slots: ['classic'] },
  },
  {
    id: 'block-drop',
    name: { pt: 'Queda de Blocos', en: 'Block Drop' },
    description: {
      pt: 'Encaixe peças de quatro blocos e complete linhas. Peça fantasma, reserva, próximas peças e níveis.',
      en: 'Fit four-block pieces and clear lines. Ghost piece, hold, next pieces and levels.',
    },
    complexity: 'intermediate',
    highlights: [{ pt: 'Rotação com wall kicks', en: 'Rotation with wall kicks' }, '7-bag', 'Game loop', 'Canvas'],
    record: { type: 'best', mode: 'max', format: 'score', slots: ['marathon'] },
  },
  {
    id: 'minesweeper',
    name: { pt: 'Campo Minado', en: 'Minesweeper' },
    description: {
      pt: 'Revele o campo sem detonar minas. Primeiro clique sempre seguro e modo bandeira para toque.',
      en: 'Clear the field without hitting a mine. The first click is always safe, with a flag mode for touch.',
    },
    complexity: 'intermediate',
    highlights: ['Flood fill', 'BFS', { pt: 'Fila', en: 'Queue' }, { pt: 'Vizinhança', en: 'Neighbourhood' }],
    record: { type: 'best', mode: 'min', format: 'time', slots: ['easy', 'medium', 'hard'] },
  },
  {
    id: 'sudoku',
    name: { pt: 'Sudoku', en: 'Sudoku' },
    description: {
      pt: 'Desafios gerados na hora, sempre com solução única, classificados pelas técnicas necessárias para resolvê-los.',
      en: 'Puzzles generated on the fly, always with a unique solution, graded by the techniques needed to solve them.',
    },
    complexity: 'intermediate',
    highlights: ['Backtracking', { pt: 'Restrições', en: 'Constraints' }, 'Web Worker', { pt: 'Bitmasks', en: 'Bitmasks' }],
    record: { type: 'best', mode: 'min', format: 'time', slots: ['easy', 'medium', 'hard'] },
  },
  {
    id: 'cube',
    name: { pt: 'Cubo Mágico 3D', en: '3D Magic Cube' },
    description: {
      pt: 'Cubo 3×3×3 em 3D com estado matemático real: notação U D L R F B, desfazer, refazer e cronômetro.',
      en: 'A 3×3×3 cube in 3D with a real mathematical state: U D L R F B notation, undo, redo and timer.',
    },
    complexity: 'advanced',
    highlights: ['Three.js', 'WebGL', { pt: 'Permutações', en: 'Permutations' }, 'Quaternions'],
    record: { type: 'best', mode: 'min', format: 'time', slots: ['3x3'] },
  },
  {
    id: 'maze-chase',
    name: { pt: 'Caça no Labirinto', en: 'Maze Chase' },
    description: {
      pt: 'Colete os núcleos de dados fugindo de quatro sentinelas com IA própria: BFS ou A*, Strategy Pattern e máquina de estados.',
      en: 'Collect the data cores while escaping four sentinels with their own AI: BFS or A*, the Strategy Pattern and a state machine.',
    },
    complexity: 'advanced',
    highlights: ['BFS', 'A*', 'Strategy Pattern', { pt: 'Máquina de estados', en: 'State machine' }],
    record: { type: 'best', mode: 'max', format: 'score', slots: ['easy', 'medium', 'hard'] },
    devMode: true,
  },
  {
    id: 'neural-flight',
    name: { pt: 'Voo Neural', en: 'Neural Flight' },
    description: {
      pt: 'Voe por portais de energia ou veja 100 redes neurais aprenderem a voar por um algoritmo genético, tudo calculado no navegador.',
      en: 'Fly through energy gates or watch 100 neural networks learn to fly through a genetic algorithm, all computed in the browser.',
    },
    complexity: 'advanced',
    highlights: [{ pt: 'Rede neural', en: 'Neural network' }, { pt: 'Algoritmo genético', en: 'Genetic algorithm' }, 'Web Worker', 'Canvas + SVG'],
    record: { type: 'best', mode: 'max', format: 'score', slots: ['classic'] },
    devMode: true,
  },
  {
    id: 'pixel-expedition',
    name: { pt: 'Expedição Pixel', en: 'Pixel Expedition' },
    description: {
      pt: 'Plataforma com 12 fases em 4 mundos, 4 chefes e modo infinito procedural validado por simulação. Implementação educacional independente inspirada em plataformas clássicos.',
      en: 'A platformer with 12 levels across 4 worlds, 4 bosses and a procedural infinite mode validated by simulation. An independent educational implementation inspired by classic platformers.',
    },
    complexity: 'advanced',
    highlights: [{ pt: 'Física 2D', en: '2D physics' }, { pt: 'Geração procedural', en: 'Procedural generation' }, 'BFS', { pt: 'Máquina de estados', en: 'State machine' }],
    record: { type: 'best', mode: 'max', format: 'score', slots: ['infinite'] },
    devMode: true,
  },
  {
    id: 'chess',
    name: { pt: 'Xadrez', en: 'Chess' },
    description: {
      pt: 'Xadrez completo com motor próprio: 6 níveis (do aleatório ao alfa-beta com aprofundamento iterativo), relógio, Análise com FEN/PGN e variantes, e a árvore de decisão real no Modo Desenvolvedor.',
      en: 'Full chess with its own engine: 6 levels (from random to alpha-beta with iterative deepening), clock, Analysis with FEN/PGN and variations, and the real decision tree in Developer Mode.',
    },
    complexity: 'advanced',
    highlights: ['Alpha-beta', 'Zobrist', 'Perft', 'Web Worker'],
    record: { type: 'played' },
    devMode: true,
  },
];

export function gameInfo(id: GameId): GameInfo {
  const game = GAMES.find((g) => g.id === id);
  if (!game) throw new Error(`Jogo desconhecido: ${id}`);
  return game;
}
