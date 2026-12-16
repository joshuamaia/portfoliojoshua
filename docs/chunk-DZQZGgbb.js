import{n as E,r as F}from"./chunk-DOsPjs8E.js";import{Fn as nD,Gn as qp,In as nw,Kn as rD,On as lh,Pt as Vp,Qn as su,Xn as sD,Zn as sI,_n as iD,dn as fw,dr as wD,dt as QD,er as th,fn as gD,lt as Pv,mt as RP,nr as tw,on as fD,ot as Pc,p as D,pn as gh,t as $o,tn as eD,vn as iu,w as Fp,wn as jp,xr as yu,yr as yi,zt as Zp}from"./chunk-CR-jkG-Y.js";import{U as E$1}from"./main-PWDM2PXD.js";import{t as y}from"./chunk-B6hNrnRZ.js";import{a as k,n as D$1,r as M,t as A}from"./chunk-BSwISyuU.js";import{c as Ke,o as u,r as h,s as He}from"./chunk-CfJ767pC.js";import{t as B}from"./chunk-TncUUr1F.js";var ce={"pt-BR":{board:`Tabuleiro do jogo da velha`,mode:`Modo de jogo`,modes:{cpu:`Contra o computador`,pvp:`Dois jogadores`},cell:(t,i,e)=>`Linha ${t}, coluna ${i}: ${e??`vazia`}`,turn:t=>`Vez do jogador ${t}`,yourTurn:`Sua vez (X)`,thinking:`O computador está pensando…`,wins:t=>`Jogador ${t} venceu!`,youWin:`Você venceu!`,cpuWins:`O computador venceu.`,draw:`Empate!`,winMessageCpu:`Parabéns: você encontrou uma falha na estratégia do computador.`,loseMessage:`Tente outra vez, ou escolha um nível mais fácil.`,drawMessage:`Ninguém completou uma linha.`,pvpMessage:t=>`Tr\xEAs em linha para ${t}.`,you:`Você (X)`,computer:`Computador (O)`,player:t=>`Jogador ${t}`,draws:`Empates`,resetScore:`Zerar placar`},en:{board:`Tic-tac-toe board`,mode:`Game mode`,modes:{cpu:`Against the computer`,pvp:`Two players`},cell:(t,i,e)=>`Row ${t}, column ${i}: ${e??`empty`}`,turn:t=>`Player ${t}'s turn`,yourTurn:`Your turn (X)`,thinking:`The computer is thinking…`,wins:t=>`Player ${t} wins!`,youWin:`You won!`,cpuWins:`The computer won.`,draw:`Draw!`,winMessageCpu:`Well done: you found a flaw in the computer’s strategy.`,loseMessage:`Try again, or pick an easier level.`,drawMessage:`Nobody completed a line.`,pvpMessage:t=>`Three in a row for ${t}.`,you:`You (X)`,computer:`Computer (O)`,player:t=>`Player ${t}`,draws:`Draws`,resetScore:`Reset score`}};var le={instructions:{steps:[{pt:`Escolha o modo: contra o computador ou dois jogadores no mesmo dispositivo.`,en:`Choose a mode: against the computer or two players on the same device.`},{pt:`Contra o computador, escolha a dificuldade. Você joga com X; quem começa alterna a cada partida.`,en:`Against the computer, choose the difficulty. You play X; the first player alternates every game.`},{pt:`Complete uma linha, coluna ou diagonal com três símbolos iguais para vencer.`,en:`Complete a row, column or diagonal with three equal marks to win.`},{pt:`O placar acumula vitórias e empates até você zerá-lo.`,en:`The score keeps wins and draws until you reset it.`}],controls:[{keys:{pt:`Clique / toque`,en:`Click / tap`},action:{pt:`Marcar a casa`,en:`Mark the cell`}},{keys:{pt:`Setas`,en:`Arrow keys`},action:{pt:`Mover o foco no tabuleiro`,en:`Move focus on the board`}},{keys:{pt:`Enter / Espaço`,en:`Enter / Space`},action:{pt:`Marcar a casa em foco`,en:`Mark the focused cell`}},{keys:{pt:`1 a 9`,en:`1 to 9`},action:{pt:`Marcar a casa correspondente (da esquerda para a direita, de cima para baixo)`,en:`Mark the matching cell (left to right, top to bottom)`}}]},behind:{objective:{pt:`Demonstrar inteligência artificial clássica com busca em árvore de decisão: no nível difícil, o Minimax examina todas as continuações possíveis e escolhe a jogada ótima, tornando o computador imbatível.`,en:`Show classic artificial intelligence with decision-tree search: on hard, Minimax examines every possible continuation and picks the optimal move, making the computer unbeatable.`},technologies:[`Angular`,`TypeScript`,`Signals`,`Computed Signals`,`SVG`,`CSS`],algorithms:[{pt:`Minimax recursivo com poda alfa-beta.`,en:`Recursive Minimax with alpha-beta pruning.`},{pt:`Pontuação ajustada pela profundidade: o computador prefere vencer mais rápido e perder mais tarde.`,en:`Depth-adjusted scoring: the computer prefers faster wins and slower losses.`},{pt:`Nível médio: regras de vitória e bloqueio imediatos combinadas com escolhas aleatórias.`,en:`Medium level: immediate win and block rules combined with random choices.`},{pt:`Sorteio entre jogadas igualmente ótimas, para variar as partidas sem perder a garantia.`,en:`Random choice among equally optimal moves, to vary games without losing the guarantee.`}],dataStructures:[{pt:`Tabuleiro como array imutável de 9 posições.`,en:`Board as an immutable 9-cell array.`},{pt:`Lista constante das 8 linhas vencedoras.`,en:`Constant list of the 8 winning lines.`},{pt:`Árvore de decisão implícita na pilha de chamadas recursivas.`,en:`Decision tree implicit in the recursive call stack.`}],challenges:[{pt:`Garantir que o nível difícil nunca perca: um teste unitário percorre todas as sequências de jogadas humanas possíveis.`,en:`Guaranteeing that hard never loses: a unit test walks through every possible sequence of human moves.`},{pt:`Bloquear cliques enquanto o computador "pensa" e cancelar o temporizador ao reiniciar ou sair da página.`,en:`Blocking clicks while the computer “thinks” and cancelling the timer when restarting or leaving the page.`},{pt:`Navegação por teclado com tabindex móvel (roving tabindex) e anúncios em região viva para leitores de tela.`,en:`Keyboard navigation with a roving tabindex and live-region announcements for screen readers.`}],architecture:{pt:`tic-tac-toe.logic.ts contém só funções puras (jogar, verificar vencedor, Minimax, escolha por nível), sem Angular. O componente guarda o estado em signals, deriva status e placar com computed e delega cada jogada à lógica. A persistência do placar e das preferências usa o serviço compartilhado de recordes.`,en:`tic-tac-toe.logic.ts holds only pure functions (play, check winner, Minimax, choice per level), with no Angular. The component keeps state in signals, derives status and score with computed, and delegates every move to the logic. Score and preferences persistence uses the shared records service.`},complexity:[{operation:{pt:`Verificar vencedor`,en:`Check winner`},cost:`O(1) — 8 linhas`},{operation:{pt:`Minimax sem poda (pior caso)`,en:`Minimax without pruning (worst case)`},cost:`O(b^d) ≤ 9! ≈ 362 880`},{operation:{pt:`Minimax com poda alfa-beta (melhor ordenação)`,en:`Minimax with alpha-beta (best ordering)`},cost:`O(b^(d/2))`}],snippets:[{id:`winner`,title:{pt:`Detecção de vitória`,en:`Win detection`}},{id:`minimax`,title:{pt:`Minimax com poda alfa-beta`,en:`Minimax with alpha-beta pruning`}},{id:`choose-move`,title:{pt:`Estratégia por nível de dificuldade`,en:`Strategy per difficulty level`}}]}};var Ce=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];function xe(){return Array(9).fill(null)}function v(t){return t===`X`?`O`:`X`}function L(t=`X`){return{board:xe(),turn:t,winner:null,draw:!1}}function V(t){for(let i of Ce){let[e,n,o]=i,a=t[e];if(a&&a===t[n]&&a===t[o])return{player:a,line:i}}return null}function P(t){let i=[];return t.forEach((e,n)=>e===null&&i.push(n)),i}function w(t){return t.winner!==null||t.draw}function W(t,i){if(w(t)||i<0||i>8||t.board[i]!==null)return t;let e=t.board.map((o,a)=>a===i?t.turn:o),n=V(e);return{board:e,turn:v(t.turn),winner:n,draw:!n&&e.every(o=>o!==null)}}function ue(t,i,e,n=0,o=-1/0,a=1/0){let r=V(t);if(r)return r.player===e?10-n:n-10;let p=P(t);if(p.length===0)return 0;let _=i===e,b=_?-1/0:1/0;for(let be of p){let T=ue(t.map((we,_e)=>_e===be?i:we),v(i),e,n+1,o,a);if(_?(b=Math.max(b,T),o=Math.max(o,T)):(b=Math.min(b,T),a=Math.min(a,T)),a<=o)break}return b}function pe(t,i){let e=-1/0,n=[];for(let o of P(t)){let r=ue(t.map((p,_)=>_===o?i:p),v(i),i,1);r>e?(e=r,n=[o]):r===e&&n.push(o)}return n}function de(t,i){for(let e of P(t))if(V(t.map((o,a)=>a===e?i:o))?.player===i)return e;return null}function me(t,i,e,n){let o=P(t);if(o.length===0)throw new Error(`Não há jogadas disponíveis`);switch(e){case`easy`:return h(o,n);case`medium`:{let a=de(t,i);if(a!==null)return a;let r=de(t,v(i));return r!==null?r:n()<.5?h(pe(t,i),n):h(o,n)}case`hard`:return h(pe(t,i),n)}}function he(t,i){return i.winner?F(E({},t),{[i.winner.player]:t[i.winner.player]+1}):i.draw?F(E({},t),{draws:t.draws+1}):t}var ge={winner:{file:`src/app/playground/games/tic-tac-toe/tic-tac-toe.logic.ts`,code:`export function findWinner(board: Board): Win | null {
  for (const line of LINES) {
    const [a, b, c] = line;
    const player = board[a];
    if (player && player === board[b] && player === board[c]) return { player, line };
  }
  return null;
}`},minimax:{file:`src/app/playground/games/tic-tac-toe/tic-tac-toe.logic.ts`,code:`/**
 * Minimax com poda alfa-beta. Pontua do ponto de vista de \`ai\`:
 * vit\xF3ria = 10 - profundidade (vencer r\xE1pido vale mais), derrota = profundidade - 10, empate = 0.
 */
export function minimax(board: Board, toMove: Player, ai: Player, depth = 0, alpha = -Infinity, beta = Infinity): number {
  const win = findWinner(board);
  if (win) return win.player === ai ? 10 - depth : depth - 10;
  const moves = availableMoves(board);
  if (moves.length === 0) return 0;

  const maximizing = toMove === ai;
  let best = maximizing ? -Infinity : Infinity;
  for (const move of moves) {
    const next = board.map((cell, i) => (i === move ? toMove : cell));
    const score = minimax(next, other(toMove), ai, depth + 1, alpha, beta);
    if (maximizing) {
      best = Math.max(best, score);
      alpha = Math.max(alpha, score);
    } else {
      best = Math.min(best, score);
      beta = Math.min(beta, score);
    }
    if (beta <= alpha) break; // o advers\xE1rio nunca permitiria este ramo
  }
  return best;
}

/** Todas as jogadas com a melhor pontua\xE7\xE3o Minimax (o sorteio entre elas varia as partidas) */
export function bestMoves(board: Board, ai: Player): number[] {
  let bestScore = -Infinity;
  let best: number[] = [];
  for (const move of availableMoves(board)) {
    const next = board.map((cell, i) => (i === move ? ai : cell));
    const score = minimax(next, other(ai), ai, 1);
    if (score > bestScore) {
      bestScore = score;
      best = [move];
    } else if (score === bestScore) {
      best.push(move);
    }
  }
  return best;
}`},"choose-move":{file:`src/app/playground/games/tic-tac-toe/tic-tac-toe.logic.ts`,code:`export function chooseMove(board: Board, ai: Player, level: Level, rng: Rng): number {
  const moves = availableMoves(board);
  if (moves.length === 0) throw new Error('N\xE3o h\xE1 jogadas dispon\xEDveis');
  switch (level) {
    case 'easy':
      return pick(moves, rng);
    case 'medium': {
      // Estrat\xE9gia intermedi\xE1ria: vence ou bloqueia quando poss\xEDvel; no resto,
      // metade das vezes joga de forma \xF3tima e metade aleatoriamente.
      const win = winningMove(board, ai);
      if (win !== null) return win;
      const block = winningMove(board, other(ai));
      if (block !== null) return block;
      return rng() < 0.5 ? pick(bestMoves(board, ai), rng) : pick(moves, rng);
    }
    case 'hard':
      return pick(bestMoves(board, ai), rng);
  }
}`},"game-loop":{file:`src/app/playground/core/game-loop.ts`,code:`private tick(now: number): void {
  const step = Math.max(16, this.interval());
  this.accumulator = Math.min(this.accumulator + (now - this.last), step * 5);
  this.last = now;
  while (this.accumulator >= step && this.running) {
    this.accumulator -= step;
    this.update();
    this.dirty = true;
  }
  if (this.dirty) {
    this.dirty = false;
    this.render();
  }
  if (this.running) this.frame = this.scheduler.requestAnimationFrame((t) => this.tick(t));
}`},"seeded-random":{file:`src/app/playground/core/random.ts`,code:`/**
 * Gerador pseudoaleat\xF3rio Mulberry32 (r\xE1pido, 32 bits, reproduz\xEDvel pela semente).
 * O estado \xE9 um \xFAnico inteiro: pode ser salvo e restaurado (ex.: ao mover o treino para um Web Worker).
 */
export class Mulberry32 {
  state: number;

  constructor(seed: number) {
    this.state = seed >>> 0;
  }

  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
}`},"fisher-yates":{file:`src/app/playground/core/random.ts`,code:`/** Embaralhamento Fisher-Yates: O(n), cada permuta\xE7\xE3o com a mesma probabilidade */
export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(rng, i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}`}};var ke=[`cell`];function Se(t,i){t&1&&(yu(),yi(0,`svg`,16),Vp(1,`path`,17),Pc())}function Oe(t,i){t&1&&(yu(),yi(0,`svg`,16),Vp(1,`circle`,18),Pc())}function Pe(t,i){if(t&1){let e=fD();yi(0,`button`,15,0),qp(`focus`,function(){let o=iu(e).$index,a=gD();return su(a.focusIndex.set(o))})(`click`,function(){let o=iu(e).$index,a=gD();return su(a.onCell(o))}),eD(2,Se,2,0,`:svg:svg`,16)(3,Oe,2,0,`:svg:svg`,16),Pc()}if(t&2){let e=i.$implicit,n=i.$index,o=gD();th(`is-win`,o.winCells().has(n))(`is-x`,e===`X`)(`is-o`,e===`O`),Fp(`tabindex`,o.focusIndex()===n?0:-1)(`aria-disabled`,!o.canPlay(n))(`aria-label`,o.cellLabel(n)),Pv(2),nD(e===`X`?2:e===`O`?3:-1)}}function Ne(t,i){if(t&1){let e=fD();yi(0,`app-option-picker`,8),qp(`valueChange`,function(o){iu(e);let a=gD();return su(a.setLevel(o))}),Pc()}if(t&2){let e=gD(),n=nw(0);jp(`label`,n.difficulty)(`options`,e.levelOptions())(`value`,e.level())}}var m=`tic-tac-toe`;var fe=[`cpu`,`pvp`];var N=`X`;var ve=`O`;var Ee=t=>typeof t==`object`&&t!==null&&[`X`,`O`,`draws`].every(i=>Number.isInteger(t[i]));var Ze=(()=>{class t{constructor(){this.records=D(D$1),this.a11y=D(E$1),this.rng=u,this.content=le,this.snippets=ge,this.t=M(ce),this.pg=k(),this.mode=$o(this.records.preference(m,`mode`,fe,`cpu`)),this.level=$o(this.records.preference(m,`level`,A,`hard`)),this.state=$o(L(`X`)),this.score=$o(this.loadScore(this.mode())),this.thinking=$o(!1),this.focusIndex=$o(4),this.finished=$o(null),this.firstPlayer=`X`,this.cpuTimer=null,this.resultTimer=null,this.cells=RP(`cell`),this.modeOptions=fw(()=>fe.map(e=>({value:e,label:this.t().modes[e]}))),this.levelOptions=fw(()=>A.map(e=>({value:e,label:this.pg().levels[e]}))),this.status=fw(()=>{let e=this.t(),n=this.state();return n.winner?this.mode()===`pvp`?e.wins(n.winner.player):n.winner.player===N?e.youWin:e.cpuWins:n.draw?e.draw:this.thinking()?e.thinking:this.mode()===`cpu`?e.yourTurn:e.turn(n.turn)}),this.scoreItems=fw(()=>{let e=this.t(),n=this.score(),o=this.mode()===`cpu`;return[{label:o?e.you:e.player(`X`),value:n.X},{label:o?e.computer:e.player(`O`),value:n.O},{label:e.draws,value:n.draws}]}),this.result=fw(()=>{let e=this.finished();if(!e)return null;let n=this.t();if(e.draw||!e.winner)return{kind:`draw`,heading:n.draw,message:n.drawMessage};let o=e.winner.player;return this.mode()===`pvp`?{kind:`win`,heading:n.wins(o),message:n.pvpMessage(o)}:o===N?{kind:`win`,heading:n.youWin,message:n.winMessageCpu}:{kind:`lose`,heading:n.cpuWins,message:n.loseMessage}}),this.winCells=fw(()=>new Set(this.state().winner?.line??[]))}cellLabel(e){return this.t().cell(Math.floor(e/3)+1,e%3+1,this.state().board[e])}canPlay(e){let n=this.state();return w(n)||this.thinking()||n.board[e]!==null?!1:this.mode()===`pvp`||n.turn===N}onCell(e){this.canPlay(e)&&this.apply(W(this.state(),e))}setMode(e){this.mode.set(e),this.records.savePreference(m,`mode`,e),this.score.set(this.loadScore(e)),this.firstPlayer=`X`,this.restart()}setLevel(e){this.level.set(e),this.records.savePreference(m,`level`,e),this.restart()}restart(e=!1){this.clearTimers(),this.finished.set(null),e&&(this.firstPlayer=v(this.firstPlayer)),this.state.set(L(this.firstPlayer)),this.focusIndex.set(4),this.scheduleCpu()}resetScore(){this.score.set({X:0,O:0,draws:0}),this.records.save(m,`score:${this.mode()}`,this.score())}onKeydown(e){let n=this.focusIndex(),o={ArrowUp:-3,ArrowDown:3,ArrowLeft:-1,ArrowRight:1};if(e.key in o){e.preventDefault();let a=o[e.key],r=Math.floor(n/3),p=n+a;Math.abs(a)===1?p=r*3+(n%3+a+3)%3:p=(p+9)%9,this.focusCell(p)}else if(/^[1-9]$/.test(e.key)){e.preventDefault();let a=Number(e.key)-1;this.focusCell(a),this.onCell(a)}}ngOnDestroy(){this.clearTimers()}focusCell(e){this.focusIndex.set(e),this.cells()[e]?.nativeElement.focus()}apply(e){this.state.set(e),w(e)?this.finish(e):this.scheduleCpu()}scheduleCpu(){let e=this.state();this.mode()!==`cpu`||w(e)||e.turn!==ve||(this.thinking.set(!0),this.cpuTimer=setTimeout(()=>{this.cpuTimer=null,this.thinking.set(!1);let n=this.state();this.apply(W(n,me(n.board,ve,this.level(),this.rng)))},this.a11y.reduceMotion()?150:450))}finish(e){this.score.update(n=>he(n,e)),this.records.save(m,`score:${this.mode()}`,this.score()),this.records.recordGame(m,this.mode()===`cpu`&&e.winner?.player===N),this.resultTimer=setTimeout(()=>this.finished.set(e),this.a11y.reduceMotion()?200:900)}loadScore(e){return this.records.load(m,`score:${e}`,Ee,{X:0,O:0,draws:0})}clearTimers(){this.cpuTimer!==null&&clearTimeout(this.cpuTimer),this.resultTimer!==null&&clearTimeout(this.resultTimer),this.cpuTimer=this.resultTimer=null,this.thinking.set(!1)}static{this.ɵfac=function(n){return new(n||t)}}static{this.ɵcmp=sI({type:t,selectors:[[`app-tic-tac-toe`]],viewQuery:function(n,o){n&1&&Zp(o.cells,ke,5),n&2&&wD()},decls:19,vars:18,consts:[[`cell`,``],[`game`,`tic-tac-toe`,3,`content`,`snippets`],[1,`pg-layout`],[1,`pg-stage`],[`role`,`status`,1,`pg-status`],[`role`,`group`,1,`ttt-board`,3,`keydown`],[`type`,`button`,1,`ttt-cell`,3,`is-win`,`is-x`,`is-o`],[1,`pg-panel`],[3,`valueChange`,`label`,`options`,`value`],[3,`label`,`options`,`value`],[3,`items`],[1,`pg-toolbar`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`click`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`],[3,`playAgain`,`closed`,`open`,`kind`,`heading`,`message`],[`type`,`button`,1,`ttt-cell`,3,`focus`,`click`],[`viewBox`,`0 0 40 40`,`aria-hidden`,`true`],[`d`,`M10 10l20 20M30 10L10 30`],[`cx`,`20`,`cy`,`20`,`r`,`11`]],template:function(n,o){if(n&1&&(gh(0),yi(1,`app-game-page`,1)(2,`div`,2)(3,`div`,3)(4,`p`,4),QD(5),Pc(),yi(6,`div`,5),qp(`keydown`,function(r){return o.onKeydown(r)}),iD(7,Pe,4,10,`button`,6,rD),Pc()(),yi(9,`aside`,7)(10,`app-option-picker`,8),qp(`valueChange`,function(r){return o.setMode(r)}),Pc(),eD(11,Ne,1,3,`app-option-picker`,9),Vp(12,`app-game-stats`,10),yi(13,`div`,11)(14,`button`,12),qp(`click`,function(){return o.restart(!0)}),QD(15),Pc(),yi(16,`button`,13),qp(`click`,function(){return o.resetScore()}),QD(17),Pc()()()(),yi(18,`app-result-dialog`,14),qp(`playAgain`,function(){return o.restart(!0)})(`closed`,function(){return o.finished.set(null)}),Pc()()),n&2){let a=o.t(),r=tw(o.pg());Pv(),jp(`content`,o.content)(`snippets`,o.snippets),Pv(4),lh(o.status()),Pv(),Fp(`aria-label`,a.board)(`aria-busy`,o.thinking()),Pv(),sD(o.state().board),Pv(2),Fp(`aria-label`,r.controlsLabel),Pv(),jp(`label`,a.mode)(`options`,o.modeOptions())(`value`,o.mode()),Pv(),nD(o.mode()===`cpu`?11:-1),Pv(),jp(`items`,o.scoreItems()),Pv(3),lh(r.restart),Pv(2),lh(a.resetScore),Pv(),jp(`open`,!!o.result())(`kind`,o.result()?.kind??`draw`)(`heading`,o.result()?.heading??``)(`message`,o.result()?.message??``)}},dependencies:[Ke,y,He,B],styles:[`.ttt-board[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(3,minmax(0,1fr));gap:10px;width:min(100%,360px);aspect-ratio:1}.ttt-cell[_ngcontent-%COMP%]{display:grid;min-width:0;min-height:0;place-items:center;padding:0;border:1px solid var(--%NS%border-strong);border-radius:16px;background:var(--%NS%surface);box-shadow:var(--%NS%shadow-sm);cursor:pointer;transition:background-color .2s ease,border-color .2s ease,transform .2s var(--%NS%ease)}.ttt-cell[_ngcontent-%COMP%]:not([aria-disabled=true]):hover{border-color:var(--%NS%accent-border);background:var(--%NS%accent-soft)}.ttt-cell[aria-disabled=true][_ngcontent-%COMP%]{cursor:default}.ttt-cell[_ngcontent-%COMP%]:focus-visible{outline:3px solid var(--%NS%accent);outline-offset:2px}.ttt-cell[_ngcontent-%COMP%]   svg[_ngcontent-%COMP%]{width:70%;height:70%;fill:none;stroke-width:5;stroke-linecap:round}.is-x[_ngcontent-%COMP%]   svg[_ngcontent-%COMP%]{stroke:var(--%NS%accent)}.is-o[_ngcontent-%COMP%]   svg[_ngcontent-%COMP%]{stroke:var(--%NS%accent-2)}.ttt-cell[_ngcontent-%COMP%]   svg[_ngcontent-%COMP%]   path[_ngcontent-%COMP%], .ttt-cell[_ngcontent-%COMP%]   svg[_ngcontent-%COMP%]   circle[_ngcontent-%COMP%]{stroke-dasharray:80;animation:_ngcontent-%COMP%_ttt-draw .35s var(--%NS%ease) both}@keyframes _ngcontent-%COMP%_ttt-draw{0%{stroke-dashoffset:80}to{stroke-dashoffset:0}}.ttt-cell.is-win[_ngcontent-%COMP%]{border-color:var(--%NS%success);background:var(--%NS%success-soft);animation:_ngcontent-%COMP%_ttt-pulse .6s var(--%NS%ease) 2}@keyframes _ngcontent-%COMP%_ttt-pulse{50%{transform:scale(1.06)}}@media(prefers-reduced-motion:reduce){.ttt-cell[_ngcontent-%COMP%]   svg[_ngcontent-%COMP%]   path[_ngcontent-%COMP%], .ttt-cell[_ngcontent-%COMP%]   svg[_ngcontent-%COMP%]   circle[_ngcontent-%COMP%], .ttt-cell.is-win[_ngcontent-%COMP%]{animation:none}}`]})}}return t})();export{Ze as TicTacToeComponent};