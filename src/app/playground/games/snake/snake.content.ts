import { Lang } from '../../../i18n/i18n';
import { GameContent } from '../../game.model';

const pt = {
  canvas: (score: number, length: number) => `Tabuleiro do Snake. Pontuação ${score}, tamanho da cobra ${length}.`,
  ready: 'Pressione Iniciar, Enter ou uma seta para começar.',
  running: 'Em jogo',
  over: 'A cobra bateu. Fim de jogo!',
  won: 'Tabuleiro completo!',
  length: 'Tamanho',
  speed: 'Velocidade',
  overMessage: (score: number, length: number) => `Pontuação ${score}, com ${length} segmentos.`,
};

type Text = typeof pt;

const en: Text = {
  canvas: (score: number, length: number) => `Snake board. Score ${score}, snake length ${length}.`,
  ready: 'Press Start, Enter or an arrow key to begin.',
  running: 'Playing',
  over: 'The snake crashed. Game over!',
  won: 'Board complete!',
  length: 'Length',
  speed: 'Speed',
  overMessage: (score: number, length: number) => `Score ${score}, with ${length} segments.`,
};

export const SNAKE_TEXT: Record<Lang, Text> = { 'pt-BR': pt, en };

export const SNAKE_CONTENT: GameContent = {
  instructions: {
    steps: [
      { pt: 'Escolha a dificuldade: ela define a velocidade inicial, a velocidade máxima e os pontos por alimento.', en: 'Choose the difficulty: it sets the starting speed, top speed and points per food.' },
      { pt: 'Guie a cobra até o alimento. Cada alimento faz a cobra crescer e acelera o jogo.', en: 'Guide the snake to the food. Each food makes the snake grow and speeds the game up.' },
      { pt: 'A partida termina se a cobra bater na borda ou no próprio corpo.', en: 'The game ends if the snake hits the edge or its own body.' },
      { pt: 'O jogo pausa sozinho se você trocar de aba ou de janela.', en: 'The game pauses by itself if you switch tabs or windows.' },
    ],
    controls: [
      { keys: { pt: 'Setas ou W A S D', en: 'Arrow keys or W A S D' }, action: { pt: 'Mudar a direção (com o tabuleiro em foco)', en: 'Change direction (with the board focused)' } },
      { keys: { pt: 'Espaço ou P', en: 'Space or P' }, action: { pt: 'Pausar e continuar', en: 'Pause and resume' } },
      { keys: { pt: 'Enter', en: 'Enter' }, action: { pt: 'Iniciar ou recomeçar', en: 'Start or restart' } },
      { keys: { pt: 'Deslizar no tabuleiro / botões direcionais', en: 'Swipe on the board / direction buttons' }, action: { pt: 'Mudar a direção no celular', en: 'Change direction on mobile' } },
    ],
  },
  behind: {
    objective: {
      pt: 'Demonstrar um game loop de passo fixo, separado da renderização, com detecção de colisões em grade e tratamento de entrada que não perde comandos rápidos.',
      en: 'Show a fixed-step game loop, separate from rendering, with grid collision detection and input handling that does not drop quick commands.',
    },
    technologies: ['Angular', 'TypeScript', 'Canvas 2D', 'requestAnimationFrame', 'Signals', 'Pointer Events'],
    algorithms: [
      { pt: 'Game loop com acumulador de tempo: a lógica avança em ticks fixos, independente da taxa de quadros.', en: 'Game loop with a time accumulator: logic advances in fixed ticks, independent of the frame rate.' },
      { pt: 'Colisão com bordas e com o corpo, desconsiderando a cauda que se move no mesmo tick.', en: 'Collision with edges and the body, ignoring the tail that moves in the same tick.' },
      { pt: 'Geração do alimento por sorteio entre casas livres (sem tentativas repetidas).', en: 'Food generation by drawing from free cells (no repeated retries).' },
      { pt: 'Buffer de até duas direções que rejeita inversões de 180°.', en: 'Buffer of up to two directions that rejects 180° turns.' },
    ],
    dataStructures: [
      { pt: 'Corpo da cobra como fila de duas pontas: nova cabeça no início, cauda removida no fim.', en: 'Snake body as a double-ended queue: new head at the front, tail removed at the end.' },
      { pt: 'Conjunto (Set) de casas ocupadas para achar as casas livres em O(1) por casa.', en: 'Set of occupied cells to find free cells in O(1) per cell.' },
      { pt: 'Fila de comandos de direção.', en: 'Queue of direction commands.' },
    ],
    challenges: [
      { pt: 'Impedir mudanças inválidas: duas teclas rápidas (ex.: cima e esquerda) não podem fazer a cobra voltar sobre si mesma.', en: 'Preventing invalid turns: two quick keys (e.g. up then left) must not make the snake reverse into itself.' },
      { pt: 'Capturar setas só com o tabuleiro em foco, sem bloquear a rolagem do restante do CV.', en: 'Capturing arrow keys only while the board is focused, without blocking scrolling elsewhere on the CV.' },
      { pt: 'Cancelar o requestAnimationFrame ao pausar, ao trocar de aba e ao destruir o componente.', en: 'Cancelling requestAnimationFrame on pause, on tab switch and when the component is destroyed.' },
    ],
    architecture: {
      pt: 'snake.logic.ts é um conjunto de funções puras sobre um estado imutável. GameLoop (core) chama step() em intervalos fixos e o renderizador em Canvas só desenha o estado; o componente liga entradas (teclado, gestos, botões) à lógica e publica placar e status em signals.',
      en: 'snake.logic.ts is a set of pure functions over an immutable state. GameLoop (core) calls step() at fixed intervals and the Canvas renderer only draws the state; the component wires inputs (keyboard, gestures, buttons) to the logic and publishes score and status in signals.',
    },
    complexity: [
      { operation: { pt: 'Um tick (movimento + colisão)', en: 'One tick (move + collision)' }, cost: 'O(n), n = tamanho da cobra' },
      { operation: { pt: 'Gerar alimento', en: 'Spawn food' }, cost: 'O(L × C)' },
      { operation: { pt: 'Enfileirar direção', en: 'Queue direction' }, cost: 'O(1)' },
    ],
    snippets: [
      { id: 'step', title: { pt: 'Tick: movimento, colisões e crescimento', en: 'Tick: movement, collisions and growth' } },
      { id: 'queue-direction', title: { pt: 'Buffer de direções', en: 'Direction buffer' } },
      { id: 'spawn-food', title: { pt: 'Alimento em casa livre', en: 'Food on a free cell' } },
      { id: 'game-loop', title: { pt: 'Game loop de passo fixo (core/game-loop.ts)', en: 'Fixed-step game loop (core/game-loop.ts)' } },
    ],
  },
};
