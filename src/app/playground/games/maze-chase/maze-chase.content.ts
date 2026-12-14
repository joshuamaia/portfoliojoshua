import { Lang } from '../../../i18n/i18n';
import { GameContent } from '../../game.model';
import { EnginePhase } from './maze-chase.engine';
import { GhostMode } from './maze-chase.state-machine';
import { GhostId, TargetDecision } from './maze-chase.strategies';

const pt = {
  canvas: (score: number, lives: number, level: number, left: number) =>
    `Labirinto da Caça no Labirinto. Pontuação ${score}, ${lives} vidas, fase ${level}, ${left} núcleos restantes.`,
  ready: 'Pressione Iniciar, Enter ou uma seta para começar.',
  enginePhase: {
    ready: 'Prepare-se…',
    playing: 'Em jogo',
    dying: 'Sonda capturada!',
    'level-clear': 'Fase concluída!',
    over: 'Fim de jogo',
  } satisfies Record<EnginePhase, string>,
  over: (score: number, level: number) => `Pontuação ${score}, alcançando a fase ${level}.`,
  assistedOver: 'Partida assistida (velocidade alterada ou passo a passo): o resultado não conta como recorde.',
  lives: 'Vidas',
  left: 'Núcleos',
  time: 'Tempo',
  algorithm: 'Algoritmo de busca',
  algorithms: { bfs: 'BFS', astar: 'A*' },
  sound: 'Som',
  soundOn: 'Ligado',
  soundOff: 'Desligado',
  volume: 'Volume',
  devMode: 'Modo Desenvolvedor',
  devOn: 'Ativar Modo Desenvolvedor',
  devOff: 'Desativar Modo Desenvolvedor',
  devTitle: 'Modo Desenvolvedor',
  devIntro: 'Visualização em tempo real das decisões da IA, medida no próprio navegador.',
  execution: 'Execução',
  step: 'Avançar 1 tick',
  speed: 'Velocidade da simulação',
  assisted: 'Partida assistida: com velocidade diferente de 1× ou passo a passo, o resultado não entra nos recordes.',
  algorithmNote: 'A troca de algoritmo é aplicada no início do próximo tick, e todas as sentinelas recalculam o caminho.',
  overlays: 'Camadas visuais',
  overlay: {
    grid: 'Grade',
    coordinates: 'Coordenadas',
    hitboxes: 'Hitboxes e direção',
    paths: 'Caminhos, alvos e interceptação',
    visited: 'Nós visitados',
    scatter: 'Regiões de dispersão',
  },
  aiPanel: 'Inteligência das sentinelas',
  aiCaption: 'Estado e última busca de cada sentinela',
  col: {
    sentinel: 'Sentinela',
    strategy: 'Estratégia',
    mode: 'Estado',
    target: 'Alvo',
    intent: 'Intenção',
    path: 'Caminho',
    visited: 'Visitados',
    cost: 'Custo',
    ms: 'Tempo (ms)',
  },
  ghost: {
    chaser: 'Perseguidora',
    ambusher: 'Emboscadora',
    strategist: 'Estrategista',
    wanderer: 'Errante',
  } satisfies Record<GhostId, string>,
  strategy: {
    chaser: 'Mira a casa da sonda',
    ambusher: 'Mira casas à frente da sonda',
    strategist: 'Cerco com a Perseguidora',
    wanderer: 'Alterna perseguição e recuo',
  } satisfies Record<GhostId, string>,
  mode: {
    scatter: 'Dispersão',
    chase: 'Perseguição',
    frightened: 'Vulnerável',
    eaten: 'Capturada',
    respawning: 'Na base',
  } satisfies Record<GhostMode, string>,
  intent: {
    chase: 'Perseguir',
    intercept: 'Interceptar',
    flank: 'Flanquear',
    retreat: 'Recuar',
  } satisfies Record<TargetDecision['intent'], string>,
  none: '—',
  performance: 'Desempenho',
  perf: {
    fps: 'FPS',
    update: 'Update médio (ms)',
    render: 'Render médio (ms)',
    ai: 'IA por tick (ms)',
    searchesPerSecond: 'Buscas/s',
    searches: 'Buscas totais',
    visited: 'Nós visitados (total)',
    avgVisited: 'Nós por busca',
  },
  perfNote: 'Médias da última janela de cerca de 1 s de execução, medidas com performance.now().',
};

type Text = typeof pt;

const en: Text = {
  canvas: (score: number, lives: number, level: number, left: number) =>
    `Maze Chase board. Score ${score}, ${lives} lives, level ${level}, ${left} cores left.`,
  ready: 'Press Start, Enter or an arrow key to begin.',
  enginePhase: {
    ready: 'Get ready…',
    playing: 'Playing',
    dying: 'Probe caught!',
    'level-clear': 'Level complete!',
    over: 'Game over',
  },
  over: (score: number, level: number) => `Score ${score}, reaching level ${level}.`,
  assistedOver: 'Assisted run (changed speed or step-by-step): the result does not count as a record.',
  lives: 'Lives',
  left: 'Cores',
  time: 'Time',
  algorithm: 'Search algorithm',
  algorithms: { bfs: 'BFS', astar: 'A*' },
  sound: 'Sound',
  soundOn: 'On',
  soundOff: 'Off',
  volume: 'Volume',
  devMode: 'Developer Mode',
  devOn: 'Turn on Developer Mode',
  devOff: 'Turn off Developer Mode',
  devTitle: 'Developer Mode',
  devIntro: 'Real-time view of the AI decisions, measured in your own browser.',
  execution: 'Execution',
  step: 'Advance 1 tick',
  speed: 'Simulation speed',
  assisted: 'Assisted run: with a speed other than 1× or step-by-step, the result is not saved as a record.',
  algorithmNote: 'Switching the algorithm takes effect at the start of the next tick, and every sentinel replans its path.',
  overlays: 'Visual layers',
  overlay: {
    grid: 'Grid',
    coordinates: 'Coordinates',
    hitboxes: 'Hitboxes and direction',
    paths: 'Paths, targets and interception',
    visited: 'Visited nodes',
    scatter: 'Scatter regions',
  },
  aiPanel: 'Sentinel intelligence',
  aiCaption: 'State and latest search of each sentinel',
  col: {
    sentinel: 'Sentinel',
    strategy: 'Strategy',
    mode: 'State',
    target: 'Target',
    intent: 'Intent',
    path: 'Path',
    visited: 'Visited',
    cost: 'Cost',
    ms: 'Time (ms)',
  },
  ghost: {
    chaser: 'Chaser',
    ambusher: 'Ambusher',
    strategist: 'Strategist',
    wanderer: 'Wanderer',
  },
  strategy: {
    chaser: "Targets the probe's tile",
    ambusher: 'Targets tiles ahead of the probe',
    strategist: 'Pincer with the Chaser',
    wanderer: 'Switches between chasing and retreating',
  },
  mode: {
    scatter: 'Scatter',
    chase: 'Chase',
    frightened: 'Vulnerable',
    eaten: 'Caught',
    respawning: 'In base',
  },
  intent: {
    chase: 'Chase',
    intercept: 'Intercept',
    flank: 'Flank',
    retreat: 'Retreat',
  },
  none: '—',
  performance: 'Performance',
  perf: {
    fps: 'FPS',
    update: 'Average update (ms)',
    render: 'Average render (ms)',
    ai: 'AI per tick (ms)',
    searchesPerSecond: 'Searches/s',
    searches: 'Total searches',
    visited: 'Visited nodes (total)',
    avgVisited: 'Nodes per search',
  },
  perfNote: 'Averages over the last window of about 1 s of execution, measured with performance.now().',
};

export const MAZE_CHASE_TEXT: Record<Lang, Text> = { 'pt-BR': pt, en };

export const MAZE_CHASE_CONTENT: GameContent = {
  instructions: {
    steps: [
      {
        pt: 'Guie a sonda pelo labirinto e colete todos os núcleos de dados (10 pontos) para concluir a fase. Os labirintos se alternam entre três layouts próprios.',
        en: 'Guide the probe through the maze and collect every data core (10 points) to clear the level. The mazes rotate between three original layouts.',
      },
      {
        pt: 'Quatro sentinelas patrulham o labirinto, cada uma com uma estratégia diferente. Encostar em uma delas custa uma vida; são 3 vidas.',
        en: 'Four sentinels patrol the maze, each with a different strategy. Touching one costs a life; you have 3 lives.',
      },
      {
        pt: 'Os núcleos de energia (50 pontos) deixam as sentinelas vulneráveis por alguns segundos: capturá-las em sequência vale 200, 400, 800 e 1600 pontos.',
        en: 'Energy cores (50 points) make the sentinels vulnerable for a few seconds: catching them in a row is worth 200, 400, 800 and 1600 points.',
      },
      {
        pt: 'Um bônus em forma de losango aparece duas vezes por fase e vale mais a cada fase. As laterais com túnel levam ao lado oposto.',
        en: 'A diamond bonus appears twice per level and is worth more each level. The side tunnels lead to the opposite edge.',
      },
      {
        pt: 'Ative o Modo Desenvolvedor para ver caminhos, nós visitados, alvos e métricas da IA, alternar entre BFS e A* e controlar a velocidade.',
        en: 'Turn on Developer Mode to see paths, visited nodes, targets and AI metrics, switch between BFS and A* and control the speed.',
      },
    ],
    controls: [
      { keys: { pt: 'Setas ou W A S D', en: 'Arrow keys or W A S D' }, action: { pt: 'Mover a sonda (a curva fica guardada até ser possível)', en: 'Move the probe (the turn is kept until it is possible)' } },
      { keys: { pt: 'Espaço ou P', en: 'Space or P' }, action: { pt: 'Pausar e continuar', en: 'Pause and resume' } },
      { keys: { pt: 'Enter', en: 'Enter' }, action: { pt: 'Iniciar ou recomeçar', en: 'Start or restart' } },
      { keys: { pt: 'Deslizar no labirinto / botões direcionais', en: 'Swipe on the maze / direction buttons' }, action: { pt: 'Mover no celular', en: 'Move on mobile' } },
    ],
  },
  behind: {
    objective: {
      pt: 'Demonstrar IA comportamental clássica de jogos: busca de caminhos (BFS e A*) implementada do zero, comportamentos distintos com Strategy Pattern e ciclo de vida das sentinelas em uma máquina de estados finita.',
      en: 'Show classic behavioral game AI: pathfinding (BFS and A*) implemented from scratch, distinct behaviors with the Strategy Pattern and the sentinel life cycle in a finite state machine.',
    },
    technologies: ['Angular', 'TypeScript', 'Canvas 2D', 'requestAnimationFrame', 'Web Audio API', 'Signals'],
    algorithms: [
      {
        pt: 'BFS com fila própria: explora o labirinto em camadas e garante o menor caminho em grafos sem peso.',
        en: 'BFS with a custom queue: explores the maze in layers and guarantees the shortest path in unweighted graphs.',
      },
      {
        pt: 'A* com heap binário e heurística de Manhattan que considera o túnel (distância horizontal mínima com ou sem atravessar a borda), portanto admissível: encontra caminhos de mesmo custo que a BFS visitando menos nós.',
        en: 'A* with a binary heap and a Manhattan heuristic that accounts for the tunnel (the shorter horizontal distance with or without wrapping), hence admissible: it finds paths with the same cost as BFS while visiting fewer nodes.',
      },
      {
        pt: 'Strategy Pattern: Perseguidora (alvo na sonda), Emboscadora (casas à frente), Estrategista (cerco espelhando a Perseguidora) e Errante (alterna entre perseguir e recuar).',
        en: 'Strategy Pattern: Chaser (targets the probe), Ambusher (tiles ahead), Strategist (pincer mirroring the Chaser) and Wanderer (switches between chasing and retreating).',
      },
      {
        pt: 'Máquina de estados pura: dispersão, perseguição, vulnerável, capturada e na base, com um cronograma de fases configurável por dificuldade.',
        en: 'Pure state machine: scatter, chase, vulnerable, caught and in base, with a phase schedule configured per difficulty.',
      },
      {
        pt: 'Validação de conectividade por BFS: nenhum núcleo inalcançável e a base acessível em todos os layouts (verificado em testes).',
        en: 'Connectivity validation by BFS: no unreachable core and the base reachable in every layout (verified in tests).',
      },
      {
        pt: 'Colisão por círculos com posição contínua e buffer de entrada que guarda a curva pedida por alguns ticks.',
        en: 'Circle collision with continuous positions and an input buffer that keeps the requested turn for a few ticks.',
      },
    ],
    dataStructures: [
      { pt: 'Labirinto como grafo implícito sobre uma matriz linearizada (índice = y × colunas + x).', en: 'Maze as an implicit graph over a flattened matrix (index = y × columns + x).' },
      { pt: 'Fila com ponteiro de leitura (enqueue/dequeue em O(1) amortizado).', en: 'Queue with a read pointer (amortized O(1) enqueue/dequeue).' },
      { pt: 'Fila de prioridade (heap binário mínimo) com desempate por ordem de inserção.', en: 'Priority queue (binary min-heap) with insertion-order tie-breaking.' },
      { pt: 'Int32Array de predecessores para reconstruir o caminho e Float64Array de custos g.', en: 'Int32Array of parents to rebuild the path and a Float64Array of g costs.' },
    ],
    challenges: [
      {
        pt: 'Recalcular caminhos só em cruzamentos ou após trocas de estado, para manter a IA barata a 60 ticks por segundo.',
        en: 'Recomputing paths only at intersections or after state changes, keeping the AI cheap at 60 ticks per second.',
      },
      {
        pt: 'Impedir a meia-volta na busca (a casa de trás é proibida como primeiro passo, salvo se for a única saída).',
        en: 'Preventing U-turns in the search (the tile behind is forbidden as a first step unless it is the only exit).',
      },
      {
        pt: 'Garantir que cada chegada a uma casa seja decidida uma única vez: uma decisão dupla fazia sentinelas atravessarem paredes em simulações automatizadas.',
        en: 'Making sure each arrival at a tile is decided only once: a double decision let sentinels walk through walls in automated simulations.',
      },
      {
        pt: 'Trocar BFS ↔ A* com o jogo rodando sem estado inconsistente: a troca fica pendente até o início do próximo tick.',
        en: 'Switching BFS ↔ A* while the game runs without inconsistent state: the switch waits until the start of the next tick.',
      },
      {
        pt: 'Atualizar o painel da IA cerca de 4 vezes por segundo, e não a cada quadro, para não sobrecarregar a detecção de mudanças.',
        en: 'Updating the AI panel about 4 times per second instead of every frame, so change detection is not overloaded.',
      },
    ],
    architecture: {
      pt: 'O motor (maze-chase.engine.ts) é TypeScript puro, sem DOM: recebe um gerador aleatório com semente e avança em ticks fixos de 1/60 s. Labirinto, busca, estratégias, máquina de estados e configuração ficam em módulos separados e testados isoladamente. O renderizador em Canvas só lê o estado; o componente Angular liga entradas, game loop, som, recordes e o painel do Modo Desenvolvedor.',
      en: 'The engine (maze-chase.engine.ts) is plain TypeScript with no DOM: it takes a seeded random generator and advances in fixed 1/60 s ticks. Maze, search, strategies, state machine and configuration live in separate modules, each tested on its own. The Canvas renderer only reads the state; the Angular component wires inputs, the game loop, sound, records and the Developer Mode panel.',
    },
    complexity: [
      { operation: { pt: 'BFS', en: 'BFS' }, cost: 'O(V + E)' },
      { operation: { pt: 'A* (heap binário)', en: 'A* (binary heap)' }, cost: 'O(E log V)' },
      { operation: { pt: 'Validação do labirinto', en: 'Maze validation' }, cost: 'O(V + E)' },
      { operation: { pt: 'Reconstrução do caminho', en: 'Path reconstruction' }, cost: 'O(comprimento)' },
      { operation: { pt: 'Transição de estado', en: 'State transition' }, cost: 'O(1)' },
      { operation: { pt: 'Colisões por tick', en: 'Collisions per tick' }, cost: 'O(sentinelas)' },
    ],
    snippets: [
      { id: 'bfs', title: { pt: 'Busca em largura (BFS)', en: 'Breadth-first search (BFS)' } },
      { id: 'astar', title: { pt: 'A* com fila de prioridade', en: 'A* with a priority queue' } },
      { id: 'heuristic', title: { pt: 'Heurística admissível com túnel', en: 'Admissible heuristic with tunnel' } },
      { id: 'priority-queue', title: { pt: 'Heap binário mínimo', en: 'Binary min-heap' } },
      { id: 'queue', title: { pt: 'Fila da BFS', en: 'BFS queue' } },
      { id: 'reconstruct-path', title: { pt: 'Reconstrução do caminho', en: 'Path reconstruction' } },
      { id: 'strategy-interface', title: { pt: 'Interface das estratégias', en: 'Strategy interface' } },
      { id: 'strategies', title: { pt: 'As quatro estratégias', en: 'The four strategies' } },
      { id: 'state-machine', title: { pt: 'Máquina de estados', en: 'State machine' } },
      { id: 'schedule', title: { pt: 'Cronograma de dispersão e perseguição', en: 'Scatter and chase schedule' } },
      { id: 'ghost-decision', title: { pt: 'Decisão das sentinelas', en: 'Sentinel decision' } },
      { id: 'engine-step', title: { pt: 'Um tick do motor', en: 'One engine tick' } },
      { id: 'input-buffer', title: { pt: 'Buffer de entrada', en: 'Input buffer' } },
      { id: 'collision', title: { pt: 'Colisão por círculos', en: 'Circle collision' } },
      { id: 'maze-graph', title: { pt: 'Labirinto como grafo', en: 'Maze as a graph' } },
      { id: 'maze-validation', title: { pt: 'Validação de conectividade', en: 'Connectivity validation' } },
      { id: 'difficulty', title: { pt: 'Configuração das dificuldades', en: 'Difficulty configuration' } },
    ],
    limitations: [
      {
        pt: 'A IA é determinística a partir da semente e das entradas do jogador, mas o tempo das buscas (ms) depende do dispositivo.',
        en: 'The AI is deterministic given the seed and player input, but search time (ms) depends on the device.',
      },
      {
        pt: 'As sentinelas planejam sozinhas: não há coordenação global além do cerco da Estrategista, que usa a posição da Perseguidora.',
        en: 'Sentinels plan on their own: there is no global coordination beyond the Strategist pincer, which uses the Chaser position.',
      },
      {
        pt: 'Os labirintos são fixos (três layouts escritos à mão), não gerados proceduralmente.',
        en: 'Mazes are fixed (three hand-written layouts), not procedurally generated.',
      },
    ],
    note: {
      pt: 'Aqui “IA” é IA clássica de jogos: algoritmos determinísticos executados no seu navegador. Não há IA generativa, modelos treinados nem chamadas a APIs externas.',
      en: 'Here “AI” means classic game AI: deterministic algorithms running in your browser. There is no generative AI, no trained models and no calls to external APIs.',
    },
  },
};
