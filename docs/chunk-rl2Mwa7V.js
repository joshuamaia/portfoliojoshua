import{n as E$1,r as F}from"./chunk-DOsPjs8E.js";import{Gn as qp,Ln as oD,On as lh,Pt as Vp,Xn as sD,Zn as sI,_n as iD,dn as fw,dt as QD,er as th,fn as gD,it as PD,lt as Pv,nn as eh,o as Bc,ot as Pc,p as D,t as $o,w as Fp,wn as jp,yr as yi}from"./chunk-CR-jkG-Y.js";import"./main-PWDM2PXD.js";import{a as k$1,n as D$1,r as M}from"./chunk-BSwISyuU.js";import{c as Ke,o as u,s as He,t as a}from"./chunk-CfJ767pC.js";import{t as B}from"./chunk-TncUUr1F.js";import{i as x,n as h}from"./chunk-BWexJ3yW.js";var oe={"pt-BR":{board:`Tabuleiro 4 por 4. Use as setas para mover as peças.`,row:(n,a)=>`Linha ${n}: ${a}.`,empty:`vazio`,undo:`Desfazer`,maxTile:`Maior peça`,status:(n,a)=>`Pontua\xE7\xE3o ${n}. Maior pe\xE7a: ${a}.`,noMove:`Nada se moveu nessa direção.`,reachedTitle:`2048 alcançado!`,reachedMessage:`Você chegou à peça 2048. Feche esta janela para continuar jogando e buscar uma pontuação maior.`,overMessage:(n,a)=>`Sem movimentos poss\xEDveis. Pontua\xE7\xE3o ${n}, maior pe\xE7a ${a}.`},en:{board:`4 by 4 board. Use the arrow keys to move the tiles.`,row:(n,a)=>`Row ${n}: ${a}.`,empty:`empty`,undo:`Undo`,maxTile:`Largest tile`,status:(n,a)=>`Score ${n}. Largest tile: ${a}.`,noMove:`Nothing moved in that direction.`,reachedTitle:`2048 reached!`,reachedMessage:`You reached the 2048 tile. Close this window to keep playing for a higher score.`,overMessage:(n,a)=>`No moves left. Score ${n}, largest tile ${a}.`}};var ae={instructions:{steps:[{pt:`Todas as peças deslizam juntas na direção escolhida até a borda ou outra peça.`,en:`All tiles slide together in the chosen direction until they hit the edge or another tile.`},{pt:`Duas peças de mesmo valor que se encontram viram uma só, com a soma. A soma entra na pontuação.`,en:`Two tiles of the same value that meet become one with their sum. The sum is added to the score.`},{pt:`Depois de cada movimento surge uma peça nova (2 ou 4). Alcance a peça 2048 e, se quiser, continue jogando.`,en:`After each move a new tile appears (2 or 4). Reach the 2048 tile and keep playing if you like.`},{pt:`Você pode desfazer o último movimento. A partida termina quando não há mais movimentos.`,en:`You can undo the last move. The game ends when no moves are left.`}],controls:[{keys:{pt:`Setas ou W A S D`,en:`Arrow keys or W A S D`},action:{pt:`Mover as peças (com o tabuleiro em foco)`,en:`Move the tiles (with the board focused)`}},{keys:{pt:`U ou Ctrl+Z`,en:`U or Ctrl+Z`},action:{pt:`Desfazer o último movimento`,en:`Undo the last move`}},{keys:{pt:`Deslizar no tabuleiro`,en:`Swipe on the board`},action:{pt:`Mover as peças no celular`,en:`Move the tiles on mobile`}}]},behind:{objective:{pt:`Demonstrar manipulação de matrizes e transformações de arrays com estado imutável: cada movimento produz um novo estado, o que torna o "desfazer" trivial e evita efeitos colaterais.`,en:`Show matrix manipulation and array transformations with immutable state: each move produces a new state, which makes undo trivial and avoids side effects.`},technologies:[`Angular`,`TypeScript`,`Signals`,`CSS transforms`,`Pointer Events`,`localStorage`],algorithms:[{pt:`Cada direção vira quatro "linhas" lidas a partir da borda de destino, reaproveitando o mesmo algoritmo de compactação.`,en:`Each direction becomes four “lines” read from the target edge, reusing the same compaction algorithm.`},{pt:`Compactação com combinação única por peça: uma peça resultante não combina de novo no mesmo movimento.`,en:`Compaction with a single merge per tile: a resulting tile never merges again in the same move.`},{pt:`Detecção de fim de jogo por casas vazias ou vizinhos iguais.`,en:`Game-over detection through empty cells or equal neighbours.`},{pt:`Geração de peça nova por sorteio entre casas vazias (90% de chance de 2, 10% de 4).`,en:`New tile generated on a random empty cell (90% chance of 2, 10% of 4).`}],dataStructures:[{pt:`Lista de peças com identificador estável, linha e coluna (permite animar o deslocamento).`,en:`List of tiles with a stable id, row and column (enables slide animations).`},{pt:`Matriz 4×4 derivada para consultas de vizinhança.`,en:`Derived 4×4 matrix for neighbourhood queries.`},{pt:`Mapa de posição → peça para montar as linhas em O(1) por casa.`,en:`Position → tile map to build lines in O(1) per cell.`}],challenges:[{pt:`Não combinar a mesma peça duas vezes: [2, 2, 2, 2] deve resultar em [4, 4], e não em [8].`,en:`Not merging the same tile twice: [2, 2, 2, 2] must become [4, 4], not [8].`},{pt:`Animar peças absorvidas deslizando até o destino antes de removê-las.`,en:`Animating absorbed tiles sliding to their target before removing them.`},{pt:`Não gerar peça nova quando nada se move.`,en:`Not spawning a new tile when nothing moves.`}],architecture:{pt:`number-merge.logic.ts traz funções puras (mover, compactar linha, gerar peça, detectar fim). O componente guarda o estado atual e o anterior (para desfazer) em signals; o template posiciona as peças com transformações CSS a partir de linha e coluna.`,en:`number-merge.logic.ts has pure functions (move, compact a line, spawn, detect the end). The component keeps the current and previous states (for undo) in signals; the template positions tiles with CSS transforms from row and column.`},complexity:[{operation:{pt:`Um movimento`,en:`One move`},cost:`O(n²), n = 4`},{operation:{pt:`Detectar fim de jogo`,en:`Detect game over`},cost:`O(n²)`},{operation:{pt:`Desfazer`,en:`Undo`},cost:`O(1) (estado anterior guardado)`}],snippets:[{id:`merge-line`,title:{pt:`Compactação com combinação única`,en:`Compaction with a single merge`}},{id:`move`,title:{pt:`Movimento nas quatro direções`,en:`Moving in four directions`}},{id:`can-move`,title:{pt:`Detecção de ausência de movimentos`,en:`Detecting no moves left`}},{id:`spawn`,title:{pt:`Geração de peça nova`,en:`Spawning a new tile`}}]}};var s=4;var ce=2048;function ue(){return{tiles:[],score:0,consumed:[],reached:!1,over:!1,nextId:1}}function G(n){return A(A(ue(),n),n)}function E(n){let a=Array.from({length:s},()=>Array(s).fill(0));for(let e of n)a[e.row][e.col]=e.value;return a}function A(n,a$1){let e=E(n.tiles),o=[];if(e.forEach((_,S)=>_.forEach((y,I)=>y===0&&o.push([S,I]))),!o.length)return n;let[t,r]=o[a(a$1,o.length)],i={id:n.nextId,value:a$1()<.9?2:4,row:t,col:r,fresh:!0};return F(E$1({},n),{tiles:[...n.tiles,i],nextId:n.nextId+1})}function pe(n){let a=[];for(let e=0;e<s;e++){let o=[];for(let t=0;t<s;t++)n===`left`?o.push([e,t]):n===`right`?o.push([e,s-1-t]):n===`up`?o.push([t,e]):o.push([s-1-t,e]);a.push(o)}return a}function ge(n,a){let e=[],o=[],t=0;for(let r of n){let i=e[e.length-1];i&&!i.merged&&i.value===r.value?(e[e.length-1]=F(E$1({},i),{id:a++,value:i.value*2,merged:!0}),o.push({tile:i,index:e.length-1},{tile:r,index:e.length-1}),t+=i.value*2):e.push(F(E$1({},r),{merged:!1,fresh:!1}))}return{result:e,consumed:o,gained:t,nextId:a}}function re(n,a,e){if(n.over)return{state:n,moved:!1};let o=new Map(n.tiles.map(p=>[p.row*s+p.col,p])),t=n.nextId,r=0,i=!1,_=[],S=[];for(let p of pe(a)){let T=ge(p.map(([c,M])=>o.get(c*s+M)).filter(c=>!!c),t);t=T.nextId,r+=T.gained,T.result.forEach((c,M)=>{let[C,N]=p[M];(c.merged||c.row!==C||c.col!==N)&&(i=!0),_.push(F(E$1({},c),{row:C,col:N}))});for(let{tile:c,index:M}of T.consumed){let[C,N]=p[M];S.push(F(E$1({},c),{row:C,col:N}))}}if(!i)return{state:n,moved:!1};let y=A(F(E$1({},n),{tiles:_,consumed:S,nextId:t,score:n.score+r}),e),I=n.reached||y.tiles.some(p=>p.value>=ce);return{state:F(E$1({},y),{reached:I,over:!he(y.tiles)}),moved:!0}}function he(n){let a=E(n);for(let e=0;e<s;e++)for(let o=0;o<s;o++){let t=a[e][o];if(t===0||o+1<s&&a[e][o+1]===t||e+1<s&&a[e+1][o]===t)return!0}return!1}function k(n){return n.reduce((a,e)=>Math.max(a,e.value),0)}var ie={spawn:{file:`src/app/playground/games/number-merge/number-merge.logic.ts`,code:`/** Nova pe\xE7a (90% "2", 10% "4") numa casa vazia sorteada */
export function spawn(state: MergeState, rng: Rng): MergeState {
  const grid = toGrid(state.tiles);
  const empty: [number, number][] = [];
  grid.forEach((row, r) => row.forEach((v, c) => v === 0 && empty.push([r, c])));
  if (!empty.length) return state;
  const [row, col] = empty[randomInt(rng, empty.length)];
  const tile: Tile = { id: state.nextId, value: rng() < 0.9 ? 2 : 4, row, col, fresh: true };
  return { ...state, tiles: [...state.tiles, tile], nextId: state.nextId + 1 };
}`},"merge-line":{file:`src/app/playground/games/number-merge/number-merge.logic.ts`,code:`/**
 * Compacta uma linha na dire\xE7\xE3o do movimento. Cada pe\xE7a combina no m\xE1ximo uma vez:
 * [2, 2, 2, 2] \u2192 [4, 4] (e n\xE3o [8]); [4, 4, 8] \u2192 [8, 8].
 */
export function mergeLine(line: readonly Tile[], nextId: number) {
  const result: Tile[] = [];
  /** Pe\xE7as absorvidas e a posi\xE7\xE3o (na linha) da pe\xE7a em que se transformaram */
  const consumed: { tile: Tile; index: number }[] = [];
  let gained = 0;
  for (const tile of line) {
    const last = result[result.length - 1];
    if (last && !last.merged && last.value === tile.value) {
      result[result.length - 1] = { ...last, id: nextId++, value: last.value * 2, merged: true };
      consumed.push({ tile: last, index: result.length - 1 }, { tile, index: result.length - 1 });
      gained += last.value * 2;
    } else {
      result.push({ ...tile, merged: false, fresh: false });
    }
  }
  return { result, consumed, gained, nextId };
}`},move:{file:`src/app/playground/games/number-merge/number-merge.logic.ts`,code:`export function move(state: MergeState, direction: Direction, rng: Rng): { state: MergeState; moved: boolean } {
  if (state.over) return { state, moved: false };
  const byCell = new Map(state.tiles.map((t) => [t.row * SIZE + t.col, t]));
  let nextId = state.nextId;
  let gained = 0;
  let moved = false;
  const tiles: Tile[] = [];
  const consumed: Tile[] = [];

  for (const cells of lines(direction)) {
    const line = cells.map(([r, c]) => byCell.get(r * SIZE + c)).filter((t): t is Tile => !!t);
    const merged = mergeLine(line, nextId);
    nextId = merged.nextId;
    gained += merged.gained;
    merged.result.forEach((tile, index) => {
      const [row, col] = cells[index];
      if (tile.merged || tile.row !== row || tile.col !== col) moved = true;
      tiles.push({ ...tile, row, col });
    });
    // Pe\xE7as absorvidas deslizam at\xE9 a casa da pe\xE7a combinada antes de sumir
    for (const { tile, index } of merged.consumed) {
      const [row, col] = cells[index];
      consumed.push({ ...tile, row, col });
    }
  }

  if (!moved) return { state, moved: false };
  const next = spawn({ ...state, tiles, consumed, nextId, score: state.score + gained }, rng);
  const reached = state.reached || next.tiles.some((t) => t.value >= GOAL);
  return { state: { ...next, reached, over: !canMove(next.tiles) }, moved: true };
}`},"can-move":{file:`src/app/playground/games/number-merge/number-merge.logic.ts`,code:`/** Ainda h\xE1 jogada se existir casa vazia ou duas pe\xE7as vizinhas iguais */
export function canMove(tiles: readonly Tile[]): boolean {
  const grid = toGrid(tiles);
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const v = grid[r][c];
      if (v === 0) return true;
      if (c + 1 < SIZE && grid[r][c + 1] === v) return true;
      if (r + 1 < SIZE && grid[r + 1][c] === v) return true;
    }
  }
  return false;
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
}`}};var fe=(n,a)=>a.id;function ve(n,a){if(n&1&&Vp(0,`div`,15),n&2){let e=a.$implicit;eh(`--%NS%r`,(e-e%4)/4)(`--%NS%c`,e%4)}}function be(n,a){if(n&1&&(yi(0,`div`,16),QD(1),Pc()),n&2){let e=a.$implicit,o=gD();PD(o.tileStyle(e)),th(`is-consumed`,e.consumed)(`is-merged`,e.merged)(`is-fresh`,e.fresh)(`is-big`,e.value>=1024),Pv(),Bc(` `,e.value,` `)}}var j=`number-merge`;var se=[[`#ede9fe`,`#312e81`],[`#ddd6fe`,`#312e81`],[`#c4b5fd`,`#1e1b4b`],[`#a78bfa`,`#1e1b4b`],[`#7c3aed`,`#ffffff`],[`#6d28d9`,`#ffffff`],[`#0369a1`,`#ffffff`],[`#0e7490`,`#ffffff`],[`#047857`,`#ffffff`],[`#b45309`,`#ffffff`],[`#be123c`,`#ffffff`],[`#111827`,`#ffffff`]];var $=`classic`;var $e=(()=>{class n{constructor(){this.records=D(D$1),this.rng=u,this.content=ae,this.snippets=ie,this.t=M(oe),this.pg=k$1(),this.cells=Array.from({length:s*s},(e,o)=>o),this.state=$o(G(this.rng)),this.previous=$o(null),this.best=$o(this.records.best(j,$)?.value??0),this.newRecord=$o(!1),this.dialog=$o(null),this.bumped=$o(!1),this.announcedReach=!1,this.consumedTimer=null,this.stats=fw(()=>{let e=this.pg(),o=this.state();return[{label:e.stats.score,value:o.score},{label:e.stats.best,value:Math.max(this.best(),o.score)},{label:this.t().maxTile,value:k(o.tiles)}]}),this.description=fw(()=>{let e=this.t();return E(this.state().tiles).map((o,t)=>e.row(t+1,o.map(r=>r?String(r):e.empty).join(`, `))).join(` `)}),this.status=fw(()=>this.t().status(this.state().score,k(this.state().tiles))),this.renderTiles=fw(()=>{let e=this.state();return[...e.consumed.map(o=>F(E$1({},o),{consumed:!0})),...e.tiles.map(o=>F(E$1({},o),{consumed:!1}))]}),this.dialogMessage=fw(()=>{let e=this.t(),o=this.state();return this.dialog()===`reached`?e.reachedMessage:e.overMessage(o.score,k(o.tiles))})}tileStyle({value:e,row:o,col:t}){let[r,i]=se[Math.min(Math.log2(e)-1,se.length-1)];return{"--r":String(o),"--c":String(t),background:r,color:i}}onKeydown(e){if(e.key===`z`&&(e.ctrlKey||e.metaKey)||e.key===`u`||e.key===`U`){e.preventDefault(),this.undo();return}let o=h(e.key);o&&(e.preventDefault(),this.play(o))}play(e){let o=this.state(),{state:t,moved:r}=re(o,e,this.rng);if(!r){this.bumped.set(!0),setTimeout(()=>this.bumped.set(!1),200);return}this.previous.set(o),this.state.set(t),this.scheduleConsumedCleanup(),t.score>this.best()&&this.records.submit(j,$,t.score,`max`)&&(this.best.set(t.score),this.newRecord.set(!0)),t.reached&&!this.announcedReach&&(this.announcedReach=!0,this.dialog.set(`reached`)),t.over&&(this.records.recordGame(j,t.reached,$),this.dialog.set(`over`))}undo(){let e=this.previous();!e||this.state().over||(this.state.set(F(E$1({},e),{consumed:[]})),this.previous.set(null))}restart(){this.state.set(G(this.rng)),this.previous.set(null),this.dialog.set(null),this.newRecord.set(!1),this.announcedReach=!1}ngOnDestroy(){this.consumedTimer!==null&&clearTimeout(this.consumedTimer)}scheduleConsumedCleanup(){this.consumedTimer!==null&&clearTimeout(this.consumedTimer),this.consumedTimer=setTimeout(()=>{this.consumedTimer=null,this.state.update(e=>e.consumed.length?F(E$1({},e),{consumed:[]}):e)},140)}static{this.ɵfac=function(o){return new(o||n)}}static{this.ɵcmp=sI({type:n,selectors:[[`app-number-merge`]],decls:22,vars:18,consts:[[`game`,`number-merge`,3,`content`,`snippets`],[1,`pg-layout`],[1,`pg-stage`],[`role`,`status`,1,`pg-status`],[`tabindex`,`0`,`role`,`group`,`aria-describedby`,`nm-description`,1,`pg-focus`,`nm-board`,3,`keydown`,`appSwipe`],[`aria-hidden`,`true`,1,`nm-cell`,3,`--%NS%r`,`--%NS%c`],[`aria-hidden`,`true`,1,`nm-tile`,3,`is-consumed`,`is-merged`,`is-fresh`,`is-big`,`style`],[`id`,`nm-description`,1,`visually-hidden`],[1,`pg-hint`,`pg-desktop`],[1,`pg-panel`],[3,`items`],[1,`pg-toolbar`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`,`disabled`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`click`],[3,`playAgain`,`closed`,`open`,`kind`,`heading`,`message`,`newRecord`],[`aria-hidden`,`true`,1,`nm-cell`],[`aria-hidden`,`true`,1,`nm-tile`]],template:function(o,t){if(o&1&&(yi(0,`app-game-page`,0)(1,`div`,1)(2,`div`,2)(3,`p`,3),QD(4),Pc(),yi(5,`div`,4),qp(`keydown`,function(i){return t.onKeydown(i)})(`appSwipe`,function(i){return t.play(i)}),iD(6,ve,1,4,`div`,5,oD),iD(8,be,2,11,`div`,6,fe),Pc(),yi(10,`p`,7),QD(11),Pc(),yi(12,`p`,8),QD(13),Pc()(),yi(14,`aside`,9),Vp(15,`app-game-stats`,10),yi(16,`div`,11)(17,`button`,12),qp(`click`,function(){return t.undo()}),QD(18),Pc(),yi(19,`button`,13),qp(`click`,function(){return t.restart()}),QD(20),Pc()()()(),yi(21,`app-result-dialog`,14),qp(`playAgain`,function(){return t.restart()})(`closed`,function(){return t.dialog.set(null)}),Pc()()),o&2){let r=t.t(),i=t.pg();jp(`content`,t.content)(`snippets`,t.snippets),Pv(4),lh(t.status()),Pv(),th(`is-bumped`,t.bumped()),Fp(`aria-label`,r.board),Pv(),sD(t.cells),Pv(2),sD(t.renderTiles()),Pv(3),lh(t.description()),Pv(2),lh(i.focusHint),Pv(),Fp(`aria-label`,i.controlsLabel),Pv(),jp(`items`,t.stats()),Pv(2),jp(`disabled`,!t.previous()||t.state().over),Pv(),lh(r.undo),Pv(2),lh(i.restart),Pv(),jp(`open`,t.dialog()!==null)(`kind`,t.dialog()===`reached`?`win`:`lose`)(`heading`,t.dialog()===`reached`?r.reachedTitle:``)(`message`,t.dialogMessage())(`newRecord`,t.dialog()===`over`&&t.newRecord())}},dependencies:[Ke,He,B,x],styles:[`.nm-board[_ngcontent-%COMP%]{--%NS%gap: 10px;position:relative;width:min(100%,420px);aspect-ratio:1;padding:var(--%NS%gap);border-radius:18px;background:var(--%NS%surface-2);border:1px solid var(--%NS%border-strong);touch-action:none;-webkit-user-select:none;user-select:none}.nm-board.is-bumped[_ngcontent-%COMP%]{animation:_ngcontent-%COMP%_nm-bump .2s ease}@keyframes _ngcontent-%COMP%_nm-bump{50%{transform:scale(.985)}}.nm-cell[_ngcontent-%COMP%], .nm-tile[_ngcontent-%COMP%]{position:absolute;top:var(--%NS%gap);left:var(--%NS%gap);width:calc((100% - 5 * var(--%NS%gap)) / 4);height:calc((100% - 5 * var(--%NS%gap)) / 4);border-radius:12px;transform:translate(calc(var(--%NS%c) * (100% + var(--%NS%gap))),calc(var(--%NS%r) * (100% + var(--%NS%gap))))}.nm-cell[_ngcontent-%COMP%]{background:var(--%NS%surface);border:1px solid var(--%NS%border)}.nm-tile[_ngcontent-%COMP%]{display:grid;place-items:center;font:800 clamp(1.2rem,6vw,2rem) / 1 var(--%NS%font);font-variant-numeric:tabular-nums;box-shadow:var(--%NS%shadow-sm);transition:transform .12s ease-out;z-index:1}.nm-tile.is-big[_ngcontent-%COMP%]{font-size:clamp(1rem,4.6vw,1.55rem)}.nm-tile.is-consumed[_ngcontent-%COMP%]{z-index:0}.nm-tile.is-fresh[_ngcontent-%COMP%]{animation:_ngcontent-%COMP%_nm-appear .2s ease .1s both}.nm-tile.is-merged[_ngcontent-%COMP%]{z-index:2;animation:_ngcontent-%COMP%_nm-pop .2s ease .1s both}@keyframes _ngcontent-%COMP%_nm-appear{0%{opacity:0;scale:.4}}@keyframes _ngcontent-%COMP%_nm-pop{0%{scale:.8}50%{scale:1.12}}@media(prefers-reduced-motion:reduce){.nm-tile[_ngcontent-%COMP%], .nm-board.is-bumped[_ngcontent-%COMP%]{transition:none;animation:none!important}}html[data-contrast="high"][_nghost-%COMP%]   .nm-tile[_ngcontent-%COMP%], html[data-contrast="high"]   [_nghost-%COMP%]   .nm-tile[_ngcontent-%COMP%]{background:#000!important;color:#fff!important;border:2px solid #fff}`]})}}return n})();export{$e as NumberMergeComponent};