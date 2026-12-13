import { Lang } from '../../../i18n/i18n';
import { GameContent } from '../../game.model';
import { Player } from './tic-tac-toe.logic';

const pt = {
  board: 'Tabuleiro do jogo da velha',
  mode: 'Modo de jogo',
  modes: { cpu: 'Contra o computador', pvp: 'Dois jogadores' },
  cell: (row: number, col: number, value: Player | null) =>
    `Linha ${row}, coluna ${col}: ${value ?? 'vazia'}`,
  turn: (player: Player) => `Vez do jogador ${player}`,
  yourTurn: 'Sua vez (X)',
  thinking: 'O computador está pensando…',
  wins: (player: Player) => `Jogador ${player} venceu!`,
  youWin: 'Você venceu!',
  cpuWins: 'O computador venceu.',
  draw: 'Empate!',
  winMessageCpu: 'Parabéns: você encontrou uma falha na estratégia do computador.',
  loseMessage: 'Tente outra vez, ou escolha um nível mais fácil.',
  drawMessage: 'Ninguém completou uma linha.',
  pvpMessage: (player: Player) => `Três em linha para ${player}.`,
  you: 'Você (X)',
  computer: 'Computador (O)',
  player: (p: Player) => `Jogador ${p}`,
  draws: 'Empates',
  resetScore: 'Zerar placar',
};

type Text = typeof pt;

const en: Text = {
  board: 'Tic-tac-toe board',
  mode: 'Game mode',
  modes: { cpu: 'Against the computer', pvp: 'Two players' },
  cell: (row: number, col: number, value: Player | null) => `Row ${row}, column ${col}: ${value ?? 'empty'}`,
  turn: (player: Player) => `Player ${player}'s turn`,
  yourTurn: 'Your turn (X)',
  thinking: 'The computer is thinking…',
  wins: (player: Player) => `Player ${player} wins!`,
  youWin: 'You won!',
  cpuWins: 'The computer won.',
  draw: 'Draw!',
  winMessageCpu: 'Well done: you found a flaw in the computer’s strategy.',
  loseMessage: 'Try again, or pick an easier level.',
  drawMessage: 'Nobody completed a line.',
  pvpMessage: (player: Player) => `Three in a row for ${player}.`,
  you: 'You (X)',
  computer: 'Computer (O)',
  player: (p: Player) => `Player ${p}`,
  draws: 'Draws',
  resetScore: 'Reset score',
};

export const TTT_TEXT: Record<Lang, Text> = { 'pt-BR': pt, en };

export const TTT_CONTENT: GameContent = {
  instructions: {
    steps: [
      { pt: 'Escolha o modo: contra o computador ou dois jogadores no mesmo dispositivo.', en: 'Choose a mode: against the computer or two players on the same device.' },
      { pt: 'Contra o computador, escolha a dificuldade. Você joga com X; quem começa alterna a cada partida.', en: 'Against the computer, choose the difficulty. You play X; the first player alternates every game.' },
      { pt: 'Complete uma linha, coluna ou diagonal com três símbolos iguais para vencer.', en: 'Complete a row, column or diagonal with three equal marks to win.' },
      { pt: 'O placar acumula vitórias e empates até você zerá-lo.', en: 'The score keeps wins and draws until you reset it.' },
    ],
    controls: [
      { keys: { pt: 'Clique / toque', en: 'Click / tap' }, action: { pt: 'Marcar a casa', en: 'Mark the cell' } },
      { keys: { pt: 'Setas', en: 'Arrow keys' }, action: { pt: 'Mover o foco no tabuleiro', en: 'Move focus on the board' } },
      { keys: { pt: 'Enter / Espaço', en: 'Enter / Space' }, action: { pt: 'Marcar a casa em foco', en: 'Mark the focused cell' } },
      { keys: { pt: '1 a 9', en: '1 to 9' }, action: { pt: 'Marcar a casa correspondente (da esquerda para a direita, de cima para baixo)', en: 'Mark the matching cell (left to right, top to bottom)' } },
    ],
  },
  behind: {
    objective: {
      pt: 'Demonstrar inteligência artificial clássica com busca em árvore de decisão: no nível difícil, o Minimax examina todas as continuações possíveis e escolhe a jogada ótima, tornando o computador imbatível.',
      en: 'Show classic artificial intelligence with decision-tree search: on hard, Minimax examines every possible continuation and picks the optimal move, making the computer unbeatable.',
    },
    technologies: ['Angular', 'TypeScript', 'Signals', 'Computed Signals', 'SVG', 'CSS'],
    algorithms: [
      { pt: 'Minimax recursivo com poda alfa-beta.', en: 'Recursive Minimax with alpha-beta pruning.' },
      { pt: 'Pontuação ajustada pela profundidade: o computador prefere vencer mais rápido e perder mais tarde.', en: 'Depth-adjusted scoring: the computer prefers faster wins and slower losses.' },
      { pt: 'Nível médio: regras de vitória e bloqueio imediatos combinadas com escolhas aleatórias.', en: 'Medium level: immediate win and block rules combined with random choices.' },
      { pt: 'Sorteio entre jogadas igualmente ótimas, para variar as partidas sem perder a garantia.', en: 'Random choice among equally optimal moves, to vary games without losing the guarantee.' },
    ],
    dataStructures: [
      { pt: 'Tabuleiro como array imutável de 9 posições.', en: 'Board as an immutable 9-cell array.' },
      { pt: 'Lista constante das 8 linhas vencedoras.', en: 'Constant list of the 8 winning lines.' },
      { pt: 'Árvore de decisão implícita na pilha de chamadas recursivas.', en: 'Decision tree implicit in the recursive call stack.' },
    ],
    challenges: [
      { pt: 'Garantir que o nível difícil nunca perca: um teste unitário percorre todas as sequências de jogadas humanas possíveis.', en: 'Guaranteeing that hard never loses: a unit test walks through every possible sequence of human moves.' },
      { pt: 'Bloquear cliques enquanto o computador "pensa" e cancelar o temporizador ao reiniciar ou sair da página.', en: 'Blocking clicks while the computer “thinks” and cancelling the timer when restarting or leaving the page.' },
      { pt: 'Navegação por teclado com tabindex móvel (roving tabindex) e anúncios em região viva para leitores de tela.', en: 'Keyboard navigation with a roving tabindex and live-region announcements for screen readers.' },
    ],
    architecture: {
      pt: 'tic-tac-toe.logic.ts contém só funções puras (jogar, verificar vencedor, Minimax, escolha por nível), sem Angular. O componente guarda o estado em signals, deriva status e placar com computed e delega cada jogada à lógica. A persistência do placar e das preferências usa o serviço compartilhado de recordes.',
      en: 'tic-tac-toe.logic.ts holds only pure functions (play, check winner, Minimax, choice per level), with no Angular. The component keeps state in signals, derives status and score with computed, and delegates every move to the logic. Score and preferences persistence uses the shared records service.',
    },
    complexity: [
      { operation: { pt: 'Verificar vencedor', en: 'Check winner' }, cost: 'O(1) — 8 linhas' },
      { operation: { pt: 'Minimax sem poda (pior caso)', en: 'Minimax without pruning (worst case)' }, cost: 'O(b^d) ≤ 9! ≈ 362 880' },
      { operation: { pt: 'Minimax com poda alfa-beta (melhor ordenação)', en: 'Minimax with alpha-beta (best ordering)' }, cost: 'O(b^(d/2))' },
    ],
    snippets: [
      { id: 'winner', title: { pt: 'Detecção de vitória', en: 'Win detection' } },
      { id: 'minimax', title: { pt: 'Minimax com poda alfa-beta', en: 'Minimax with alpha-beta pruning' } },
      { id: 'choose-move', title: { pt: 'Estratégia por nível de dificuldade', en: 'Strategy per difficulty level' } },
    ],
  },
};
