import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faBug,
  faCloud,
  faCodeBranch,
  faDatabase,
  faGear,
  faKey,
  faLock,
  faMicrochip,
  faRocket,
  faServer,
  faTerminal,
  faWifi,
} from '@fortawesome/free-solid-svg-icons';
import { L, Lang } from '../../../i18n/i18n';
import { GameContent } from '../../game.model';

/** Símbolos das cartas (ícones livres do Font Awesome, empacotados no próprio site) */
export const SYMBOLS: readonly { icon: IconDefinition; name: L; color: string }[] = [
  { icon: faDatabase, name: { pt: 'Banco de dados', en: 'Database' }, color: '#2563eb' },
  { icon: faServer, name: { pt: 'Servidor', en: 'Server' }, color: '#7c3aed' },
  { icon: faCloud, name: { pt: 'Nuvem', en: 'Cloud' }, color: '#0891b2' },
  { icon: faBug, name: { pt: 'Bug', en: 'Bug' }, color: '#dc2626' },
  { icon: faTerminal, name: { pt: 'Terminal', en: 'Terminal' }, color: '#334155' },
  { icon: faMicrochip, name: { pt: 'Processador', en: 'Microchip' }, color: '#059669' },
  { icon: faRocket, name: { pt: 'Foguete', en: 'Rocket' }, color: '#ea580c' },
  { icon: faGear, name: { pt: 'Engrenagem', en: 'Gear' }, color: '#4b5563' },
  { icon: faKey, name: { pt: 'Chave', en: 'Key' }, color: '#b45309' },
  { icon: faLock, name: { pt: 'Cadeado', en: 'Lock' }, color: '#be185d' },
  { icon: faCodeBranch, name: { pt: 'Branch', en: 'Branch' }, color: '#4f46e5' },
  { icon: faWifi, name: { pt: 'Rede sem fio', en: 'Wi-Fi' }, color: '#0d9488' },
];

const pt = {
  board: 'Tabuleiro do jogo da memória',
  card: (n: number, symbol: string | null, matched: boolean) =>
    `Carta ${n}: ${symbol ?? 'virada para baixo'}${matched ? ' (par encontrado)' : ''}`,
  pairs: 'Pares',
  match: (name: string) => `Par encontrado: ${name}.`,
  mismatch: (a: string, b: string) => `${a} e ${b} não formam par.`,
  first: (name: string) => `Carta virada: ${name}.`,
  start: 'Vire uma carta para começar.',
  done: 'Todos os pares encontrados!',
  winMessage: (attempts: number, time: string, score: number) =>
    `${attempts} tentativas em ${time}. Pontuação: ${score}.`,
};

type Text = typeof pt;

const en: Text = {
  board: 'Memory game board',
  card: (n: number, symbol: string | null, matched: boolean) =>
    `Card ${n}: ${symbol ?? 'face down'}${matched ? ' (pair found)' : ''}`,
  pairs: 'Pairs',
  match: (name: string) => `Pair found: ${name}.`,
  mismatch: (a: string, b: string) => `${a} and ${b} are not a pair.`,
  first: (name: string) => `Card turned: ${name}.`,
  start: 'Turn over a card to start.',
  done: 'All pairs found!',
  winMessage: (attempts: number, time: string, score: number) => `${attempts} attempts in ${time}. Score: ${score}.`,
};

export const MEMORY_TEXT: Record<Lang, Text> = { 'pt-BR': pt, en };

export const MEMORY_CONTENT: GameContent = {
  instructions: {
    steps: [
      { pt: 'Escolha a dificuldade: 6, 8 ou 12 pares.', en: 'Choose the difficulty: 6, 8 or 12 pairs.' },
      { pt: 'Vire duas cartas por vez. Se forem iguais, ficam abertas; se não, voltam a ficar viradas para baixo.', en: 'Turn over two cards at a time. Matching cards stay open; otherwise they turn back over.' },
      { pt: 'O cronômetro começa na primeira carta. Menos tentativas e menos tempo dão mais pontos.', en: 'The timer starts with the first card. Fewer attempts and less time give more points.' },
      { pt: 'O melhor resultado de cada dificuldade fica salvo neste navegador.', en: 'The best result for each difficulty is saved in this browser.' },
    ],
    controls: [
      { keys: { pt: 'Clique / toque', en: 'Click / tap' }, action: { pt: 'Virar a carta', en: 'Turn the card over' } },
      { keys: { pt: 'Tab / Shift+Tab', en: 'Tab / Shift+Tab' }, action: { pt: 'Navegar entre as cartas', en: 'Move between cards' } },
      { keys: { pt: 'Enter / Espaço', en: 'Enter / Space' }, action: { pt: 'Virar a carta em foco', en: 'Turn the focused card over' } },
    ],
  },
  behind: {
    objective: {
      pt: 'Mostrar manipulação de arrays, embaralhamento sem viés e controle de eventos assíncronos: a interface precisa ignorar cliques enquanto um par incorreto está sendo exibido, sem perder a consistência do estado.',
      en: 'Show array manipulation, unbiased shuffling and control of asynchronous events: the interface must ignore clicks while a wrong pair is on display, without losing state consistency.',
    },
    technologies: ['Angular', 'TypeScript', 'Signals', 'Computed Signals', 'CSS 3D transforms', 'localStorage'],
    algorithms: [
      { pt: 'Embaralhamento Fisher-Yates: O(n) e todas as permutações igualmente prováveis.', en: 'Fisher-Yates shuffle: O(n) and every permutation equally likely.' },
      { pt: 'Máquina de estados simples: nenhuma carta aberta → uma aberta → par resolvido ou travado.', en: 'Simple state machine: no open card → one open → pair resolved or locked.' },
      { pt: 'Pontuação por pares, erros e tempo, ponderada pelo tamanho do tabuleiro.', en: 'Score from pairs, misses and time, weighted by board size.' },
    ],
    dataStructures: [
      { pt: 'Array imutável de cartas: cada jogada cria um novo estado.', en: 'Immutable card array: every move creates a new state.' },
      { pt: 'Lista de índices abertos (no máximo dois) que funciona como trava.', en: 'List of open indices (at most two) that works as a lock.' },
    ],
    challenges: [
      { pt: 'Impedir interações inconsistentes: com duas cartas abertas, flip() ignora novos cliques até hideMismatch().', en: 'Preventing inconsistent interactions: with two open cards, flip() ignores new clicks until hideMismatch().' },
      { pt: 'Cancelar o temporizador do par incorreto ao reiniciar ou sair, usando um contador de geração para descartar callbacks antigos.', en: 'Cancelling the wrong-pair timer on restart or exit, using a generation counter to discard stale callbacks.' },
      { pt: 'Testar o embaralhamento de forma determinística com um gerador pseudoaleatório com semente.', en: 'Testing the shuffle deterministically with a seeded pseudo-random generator.' },
    ],
    architecture: {
      pt: 'memory.logic.ts concentra as regras (distribuir, virar, desvirar, pontuar) como funções puras. O componente mantém o estado em um signal, usa o cronômetro compartilhado e agenda o desvirar das cartas; o template só reflete o estado.',
      en: 'memory.logic.ts holds the rules (deal, flip, hide, score) as pure functions. The component keeps state in a signal, uses the shared stopwatch and schedules hiding the cards; the template only reflects state.',
    },
    complexity: [
      { operation: { pt: 'Embaralhar n cartas', en: 'Shuffle n cards' }, cost: 'O(n)' },
      { operation: { pt: 'Virar uma carta', en: 'Flip a card' }, cost: 'O(n) (cópia imutável)' },
      { operation: { pt: 'Verificar conclusão', en: 'Check completion' }, cost: 'O(n)' },
    ],
    snippets: [
      { id: 'fisher-yates', title: { pt: 'Fisher-Yates (core/random.ts)', en: 'Fisher-Yates (core/random.ts)' } },
      { id: 'deal', title: { pt: 'Distribuição das cartas', en: 'Dealing the cards' } },
      { id: 'flip', title: { pt: 'Virar cartas e travar o tabuleiro', en: 'Flipping cards and locking the board' } },
      { id: 'score', title: { pt: 'Pontuação', en: 'Score' } },
    ],
  },
};
