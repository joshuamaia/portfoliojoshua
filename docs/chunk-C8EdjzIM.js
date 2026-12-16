import{c as K,n as E,r as F}from"./chunk-DOsPjs8E.js";import{Fn as nD,Gn as qp,In as nw,Ln as oD,On as lh,Pt as Vp,Qn as su,Xn as sD,Zn as sI,_n as iD,dn as fw,dr as wD,dt as QD,er as th,fn as gD,ir as uh,lt as Pv,nr as tw,o as Bc,on as fD,ot as Pc,p as D,pn as gh,r as AP,t as $o,tn as eD,vn as iu,w as Fp,wn as jp,yr as yi,zt as Zp}from"./chunk-CR-jkG-Y.js";import"./main-PWDM2PXD.js";import{t as y}from"./chunk-B6hNrnRZ.js";import{a as k$1,n as D$1,r as M$1,t as A$1}from"./chunk-BSwISyuU.js";import{c as Ke$1,i,n as c,o as u,s as He$1}from"./chunk-CfJ767pC.js";import{n as i$1,t as c$1}from"./chunk-4YYwwiFT.js";import{t as B}from"./chunk-TncUUr1F.js";var xe={"pt-BR":{board:`Tabuleiro de Sudoku 9 por 9`,cell:(t,i,e)=>`Linha ${t}, coluna ${i}: ${e}`,empty:`vazia`,given:t=>`${t}, fixo`,value:t=>`${t}`,notesOf:t=>`vazia, anota\xE7\xF5es ${t}`,conflict:`, em conflito`,wrong:`, incorreto`,generating:`Gerando um novo desafio…`,playing:`Selecione uma casa e digite um número.`,won:`Sudoku resolvido!`,revealed:`Solução exibida. Gere um novo desafio para jogar de novo.`,errors:`Erros`,hints:`Dicas`,notes:`Anotações`,notesOn:`Anotações ativadas`,erase:`Apagar`,hint:`Dica`,newPuzzle:`Novo desafio`,showSolution:`Ver solução`,keypad:`Teclado numérico`,digit:(t,i)=>`${t} (faltam ${i})`,gradeLabel:`Técnicas exigidas`,grades:[``,`singles (nus e ocultos)`,`candidatos bloqueados e pares nus`,`pares ocultos e X-Wing`,`além de X-Wing (cadeias / tentativa e erro)`],clues:t=>`${t} pistas`,winMessage:(t,i,e)=>`Tempo ${t}, ${i} ${i===1?`erro`:`erros`}, ${e} ${e===1?`dica`:`dicas`}. Cada dica soma 30 s ao tempo do recorde.`},en:{board:`9 by 9 Sudoku board`,cell:(t,i,e)=>`Row ${t}, column ${i}: ${e}`,empty:`empty`,given:t=>`${t}, given`,value:t=>`${t}`,notesOf:t=>`empty, notes ${t}`,conflict:`, in conflict`,wrong:`, incorrect`,generating:`Generating a new puzzle…`,playing:`Select a cell and type a number.`,won:`Sudoku solved!`,revealed:`Solution shown. Generate a new puzzle to play again.`,errors:`Errors`,hints:`Hints`,notes:`Notes`,notesOn:`Notes on`,erase:`Erase`,hint:`Hint`,newPuzzle:`New puzzle`,showSolution:`Show solution`,keypad:`Number pad`,digit:(t,i)=>`${t} (${i} left)`,gradeLabel:`Required techniques`,grades:[``,`singles (naked and hidden)`,`locked candidates and naked pairs`,`hidden pairs and X-Wing`,`beyond X-Wing (chains / trial and error)`],clues:t=>`${t} clues`,winMessage:(t,i,e)=>`Time ${t}, ${i} ${i===1?`error`:`errors`}, ${e} ${e===1?`hint`:`hints`}. Each hint adds 30 s to the record time.`}};var Ce={instructions:{steps:[{pt:`Preencha a grade para que cada linha, coluna e região 3×3 tenha os dígitos de 1 a 9 sem repetição.`,en:`Fill the grid so every row, column and 3×3 box contains the digits 1 to 9 with no repeats.`},{pt:`Cada desafio é gerado na hora e tem uma única solução. A dificuldade é definida pelas técnicas lógicas necessárias, não só pelo número de pistas.`,en:`Each puzzle is generated on the fly and has exactly one solution. Difficulty is set by the logical techniques required, not only by the number of clues.`},{pt:`Repetições ficam destacadas em vermelho; números diferentes da solução contam como erro.`,en:`Repeats are highlighted in red; numbers that differ from the solution count as errors.`},{pt:`Use anotações para registrar candidatos e peça dicas quando precisar (cada dica soma 30 s ao tempo do recorde). Ver a solução encerra a partida sem recorde.`,en:`Use notes to keep track of candidates and ask for hints when needed (each hint adds 30 s to the record time). Showing the solution ends the game without a record.`}],controls:[{keys:{pt:`Clique / toque`,en:`Click / tap`},action:{pt:`Selecionar a casa`,en:`Select the cell`}},{keys:{pt:`Setas`,en:`Arrow keys`},action:{pt:`Mover a seleção`,en:`Move the selection`}},{keys:{pt:`1 a 9 / teclado virtual`,en:`1 to 9 / on-screen keypad`},action:{pt:`Colocar o número (ou anotação)`,en:`Place the number (or note)`}},{keys:{pt:`Backspace, Delete ou 0`,en:`Backspace, Delete or 0`},action:{pt:`Apagar`,en:`Erase`}},{keys:{pt:`N`,en:`N`},action:{pt:`Ativar ou desativar anotações`,en:`Toggle notes`}},{keys:{pt:`H`,en:`H`},action:{pt:`Dica`,en:`Hint`}}]},behind:{objective:{pt:`Demonstrar backtracking, validação de restrições e processamento assíncrono: os desafios são gerados com solução única garantida e classificados por um resolvedor lógico, sem travar a interface.`,en:`Show backtracking, constraint validation and asynchronous processing: puzzles are generated with a guaranteed unique solution and graded by a logical solver, without freezing the interface.`},technologies:[`Angular`,`TypeScript`,`Web Worker`,`Signals`,`Computed Signals`,`Bitmasks`,`localStorage`],algorithms:[{pt:`Backtracking com heurística MRV (menor número de candidatos) para resolver e contar soluções.`,en:`Backtracking with the MRV heuristic (fewest candidates) to solve and count solutions.`},{pt:`Geração: grade completa aleatória e remoção de casas enquanto a contagem de soluções continuar igual a 1.`,en:`Generation: random full grid, then removing cells while the solution count stays at 1.`},{pt:`Classificação por técnicas: singles, candidatos bloqueados, pares nus, pares ocultos e X-Wing; se nenhuma resolve, o desafio exige técnicas mais avançadas.`,en:`Grading by technique: singles, locked candidates, naked pairs, hidden pairs and X-Wing; if none solves it, the puzzle needs more advanced techniques.`},{pt:`Detecção de conflitos por unidade (linha, coluna e região).`,en:`Conflict detection per unit (row, column and box).`}],dataStructures:[{pt:`Grade linearizada de 81 posições.`,en:`Flattened 81-cell grid.`},{pt:`Candidatos como máscaras de 9 bits (operações AND/OR/XOR em O(1)).`,en:`Candidates as 9-bit masks (AND/OR/XOR operations in O(1)).`},{pt:`Tabelas pré-calculadas das 27 unidades e dos 20 "pares" de cada casa.`,en:`Precomputed tables of the 27 units and the 20 “peers” of each cell.`}],challenges:[{pt:`Garantir solução única: a busca para ao encontrar a segunda solução, o que torna a verificação rápida.`,en:`Guaranteeing a unique solution: the search stops at the second solution, which keeps the check fast.`},{pt:`Dificuldade baseada em estratégia: o gerador repete até o resolvedor lógico confirmar a técnica exigida pelo nível.`,en:`Strategy-based difficulty: the generator retries until the logical solver confirms the technique required by the level.`},{pt:`Não bloquear a interface: a geração roda num Web Worker, com fallback para a thread principal quando workers não estão disponíveis.`,en:`Not blocking the interface: generation runs in a Web Worker, falling back to the main thread when workers are unavailable.`}],architecture:{pt:`sudoku.logic.ts gera, resolve e classifica (funções puras); sudoku.play.ts aplica as ações do jogador (números, anotações, dicas) sobre um estado imutável; sudoku.generator.ts isola a comunicação com o Web Worker; o componente cuida de seleção, teclado, cronômetro e recordes.`,en:`sudoku.logic.ts generates, solves and grades (pure functions); sudoku.play.ts applies player actions (numbers, notes, hints) to an immutable state; sudoku.generator.ts isolates the Web Worker messaging; the component handles selection, keyboard, timer and records.`},complexity:[{operation:{pt:`Backtracking (pior caso)`,en:`Backtracking (worst case)`},cost:`O(9^m), m = casas vazias`},{operation:{pt:`Candidatos de uma casa`,en:`Candidates of a cell`},cost:`O(1) — 20 pares`},{operation:{pt:`Verificar conflitos`,en:`Check conflicts`},cost:`O(81) — 27 unidades × 9`}],snippets:[{id:`backtracking`,title:{pt:`Backtracking com MRV e contagem de soluções`,en:`Backtracking with MRV and solution counting`}},{id:`generate`,title:{pt:`Geração com solução única`,en:`Generation with a unique solution`}},{id:`grade`,title:{pt:`Classificação pelas técnicas exigidas`,en:`Grading by required techniques`}},{id:`worker`,title:{pt:`Web Worker de geração`,en:`Generation Web Worker`}},{id:`conflicts`,title:{pt:`Validação de linhas, colunas e regiões`,en:`Row, column and box validation`}},{id:`enter-digit`,title:{pt:`Inserção de números`,en:`Entering numbers`}}]}};var We=511;var S=t=>Math.floor(t/9);var M=t=>t%9;var J=t=>Math.floor(S(t)/3)*3+Math.floor(M(t)/3);var w=[...Array.from({length:9},(t,i)=>Array.from({length:9},(e,n)=>i*9+n)),...Array.from({length:9},(t,i)=>Array.from({length:9},(e,n)=>n*9+i)),...Array.from({length:9},(t,i)=>Array.from({length:9},(e,n)=>(Math.floor(i/3)*3+Math.floor(n/3))*9+i%3*3+n%3))];var j=Array.from({length:81},(t,i)=>{let e=new Set;for(let n of w)n.includes(i)&&n.forEach(o=>o!==i&&e.add(o));return[...e]});var k=t=>1<<t-1;var ee=t=>{let i=0;for(let e=t;e;e&=e-1)i++;return i};var te=t=>{let i=[];for(let e=1;e<=9;e++)t&k(e)&&i.push(e);return i};function ne(t,i){let e=0;for(let n of j[i])t[n]&&(e|=k(t[n]));return We&~e}function qe(t,i=2){let e=[...t],n=0,o=()=>{let r=-1,s=0,a=10;for(let c=0;c<81;c++){if(e[c])continue;let g=ne(e,c),d=ee(g);if(d===0)return!1;if(d<a&&(r=c,s=g,a=d,d===1))break}if(r===-1)return++n>=i;for(let c of te(s))if(e[r]=c,o())return!0;return e[r]=0,!1};return o(),n}function Ve(t){let i$2=Array(81).fill(0),e=n=>{if(n===81)return!0;let o=ne(i$2,n);for(let r of i(te(o),t))if(i$2[n]=r,e(n+1))return!0;return i$2[n]=0,!1};return e(0),i$2}function Ie(t){let i=[...t],e=i.map((r,s)=>r?0:ne(i,s)),n=1,o=(r,s)=>{i[r]=s,e[r]=0;for(let a of j[r])e[a]&=~k(s)};for(;i.includes(0);)if(!Be(i,e,o)){if(Fe(e)||Ue(e)){n=Math.max(n,2);continue}if(Xe(e)||je(e)){n=Math.max(n,3);continue}return 4}return n}function Be(t,i,e){for(let n=0;n<81;n++)if(!t[n]&&ee(i[n])===1)return e(n,te(i[n])[0]),!0;for(let n of w)for(let o=1;o<=9;o++){let r=n.filter(s=>!t[s]&&i[s]&k(o));if(r.length===1)return e(r[0],o),!0}return!1}function X(t,i,e){let n=!1;for(let o of i)t[o]&e&&(t[o]&=~e,n=!0);return n}function Fe(t){let i=w.slice(18),e=w.slice(0,18);for(let n of i)for(let o of e){let r=n.filter(s=>o.includes(s));if(r.length)for(let s=1;s<=9;s++){let a=k(s),c=n.filter(d=>t[d]&a),g=o.filter(d=>t[d]&a);if(c.length&&c.every(d=>r.includes(d))&&X(t,o.filter(d=>!r.includes(d)),a)||g.length&&g.every(d=>r.includes(d))&&X(t,n.filter(d=>!r.includes(d)),a))return!0}}return!1}function Ue(t){for(let i of w){let e=i.filter(n=>ee(t[n])===2);for(let n=0;n<e.length;n++)for(let o=n+1;o<e.length;o++){if(t[e[n]]!==t[e[o]])continue;if(X(t,i.filter(s=>s!==e[n]&&s!==e[o]),t[e[n]]))return!0}}return!1}function Xe(t){for(let i of w)for(let e=1;e<=9;e++){let n=i.filter(o=>t[o]&k(e));if(n.length===2)for(let o=e+1;o<=9;o++){let r=i.filter(c=>t[c]&k(o));if(r.length!==2||n[0]!==r[0]||n[1]!==r[1])continue;let s=k(e)|k(o),a=!1;for(let c of n)t[c]&~s&&(t[c]&=s,a=!0);if(a)return!0}}return!1}function je(t){for(let[i,e]of[[0,1],[1,0]]){let n=(o,r)=>i===0?o*9+r:r*9+o;for(let o=1;o<=9;o++){let r=k(o),s=Array.from({length:9},(a,c)=>Array.from({length:9},(g,d)=>d).filter(g=>t[n(c,g)]&r));for(let a=0;a<9;a++)if(s[a].length===2)for(let c=a+1;c<9;c++){let[g,d]=s[a];if(s[c].length!==2||s[c][0]!==g||s[c][1]!==d)continue;if(X(t,w[(e===1?9:0)+g].concat(w[(e===1?9:0)+d]).filter(z=>(i===0?S(z):M(z))!==a&&(i===0?S(z):M(z))!==c),r))return!0}}}return!1}var He={easy:{grades:[1],minClues:36},medium:{grades:[2],minClues:0},hard:{grades:[3,4],minClues:0}};function Se(t,i$3,e=400){let n=He[t],o=null;for(let r=0;r<e;r++){let s=Ve(i$3),a=[...s],c=81;for(let L of i(Array.from({length:81},(G,z)=>z),i$3)){if(c<=n.minClues)break;let G=a[L];a[L]=0,qe(a,2)!==1?a[L]=G:c--}let g=Ie(a),d={puzzle:a,solution:s,level:t,grade:g,clues:c};if(n.grades.includes(g))return d;(!o||Math.abs(g-n.grades[0])<Math.abs(o.grade-n.grades[0]))&&(o=d)}return o}function Me(t){let i=new Set;for(let e of w){let n=new Map;for(let o of e){let r=t[o];r&&(n.has(r)?(i.add(o),i.add(n.get(r))):n.set(r,o))}}return i}function ze(t,i){return t.every((e,n)=>e===i[n])}var H=class{constructor(){if(this.worker=null,this.latest=0,this.resolveLatest=null,this.pending=null,!(typeof Worker>`u`))try{this.worker=new Worker(new URL(`worker-ZLZGFL4A.js`,import.meta.url),{type:`module`}),this.worker.onmessage=({data:i})=>{i.id===this.latest&&(this.pending=null,this.resolveLatest?.(i.puzzle))},this.worker.onerror=()=>{this.worker?.terminate(),this.worker=null,this.pending&&this.runLocally(this.pending)}}catch(i){this.worker=null}}get usesWorker(){return this.worker!==null}generate(i){let e=++this.latest,n=Math.floor(u()*2**32);return new Promise(o=>{this.resolveLatest=o,this.pending={id:e,level:i,seed:n},this.worker?this.worker.postMessage(this.pending):this.runLocally(this.pending)})}runLocally(i){setTimeout(()=>{i.id===this.latest&&(this.pending=null,this.resolveLatest?.(Se(i.level,c(i.seed))))},0)}destroy(){this.worker?.terminate(),this.worker=null,this.resolveLatest=null,this.latest++}};function oe(t){return{puzzle:t,values:[...t.puzzle],notes:Array(81).fill(0),errors:0,hints:0,revealed:!1,won:!1}}var A=(t,i)=>t.puzzle.puzzle[i]!==0;var ie=(t,i)=>A(t,i)||t.won||t.revealed;function re(t,i,e){if(ie(t,i)||t.values[i]===e)return t;let n=[...t.values];n[i]=e;let o=[...t.notes];o[i]=0;let r=t.puzzle.solution[i]===e;if(r)for(let a of j[i])o[a]&=~(1<<e-1);let s=ze(n,t.puzzle.solution);return F(E({},t),{values:n,notes:o,errors:t.errors+(r?0:1),won:s})}function Ne(t,i){if(ie(t,i))return t;let e=[...t.values],n=[...t.notes];return e[i]=0,n[i]=0,F(E({},t),{values:e,notes:n})}function Pe(t,i,e){if(ie(t,i)||t.values[i]!==0)return t;let n=[...t.notes];return n[i]^=1<<e-1,F(E({},t),{notes:n})}function Oe(t,i){if(t.won||t.revealed)return{state:t,index:null};let e=r=>t.values[r]!==t.puzzle.solution[r],n=i!==null&&e(i)?i:t.values.findIndex((r,s)=>e(s));return n<0?{state:t,index:null}:{state:re(F(E({},t),{hints:t.hints+1}),n,t.puzzle.solution[n]),index:n}}function Te(t){return F(E({},t),{values:[...t.puzzle.solution],notes:Array(81).fill(0),revealed:!0})}function Re(t){return oe(t.puzzle)}function Ee(t){return Me(t.values)}function De(t){let i=Array(10).fill(9);for(let e of t.values)e&&i[e]--;return i}function Ae(t,i){return t+i*3e4}var Le={backtracking:{file:`src/app/playground/games/sudoku/sudoku.logic.ts`,code:`/**
 * Backtracking com heur\xEDstica MRV (casa com menos candidatos primeiro).
 * Conta solu\xE7\xF5es at\xE9 \`limit\`: com limit = 2 basta para provar unicidade.
 */
export function countSolutions(grid: Grid, limit = 2): number {
  const work = [...grid];
  let count = 0;
  const search = (): boolean => {
    let best = -1;
    let bestMask = 0;
    let bestCount = 10;
    for (let i = 0; i < 81; i++) {
      if (work[i]) continue;
      const mask = candidates(work, i);
      const n = popcount(mask);
      if (n === 0) return false; // beco sem sa\xEDda: volta
      if (n < bestCount) {
        best = i;
        bestMask = mask;
        bestCount = n;
        if (n === 1) break;
      }
    }
    if (best === -1) return ++count >= limit; // grade completa = uma solu\xE7\xE3o
    for (const digit of digitsOf(bestMask)) {
      work[best] = digit;
      if (search()) return true;
    }
    work[best] = 0;
    return false;
  };
  search();
  return count;
}

/** Preenche uma grade completa v\xE1lida, com d\xEDgitos em ordem aleat\xF3ria */
export function solvedGrid(rng: Rng): Grid {
  const grid: Grid = Array(81).fill(0);
  const fill = (index: number): boolean => {
    if (index === 81) return true;
    const mask = candidates(grid, index);
    for (const digit of shuffle(digitsOf(mask), rng)) {
      grid[index] = digit;
      if (fill(index + 1)) return true;
    }
    grid[index] = 0;
    return false;
  };
  fill(0);
  return grid;
}`},grade:{file:`src/app/playground/games/sudoku/sudoku.logic.ts`,code:`/**
 * Resolvedor l\xF3gico usado para classificar a dificuldade pelas t\xE9cnicas exigidas:
 * 1 = singles (nus e ocultos); 2 = candidatos bloqueados e pares nus;
 * 3 = pares ocultos e X-Wing; 4 = exige t\xE9cnicas al\xE9m dessas (tentativa e erro).
 */
export function grade(puzzle: Grid): number {
  const grid = [...puzzle];
  const cand = grid.map((v, i) => (v ? 0 : candidates(grid, i)));
  let hardest = 1;

  const place = (i: number, digit: number) => {
    grid[i] = digit;
    cand[i] = 0;
    for (const p of PEERS[i]) cand[p] &= ~bit(digit);
  };

  while (grid.includes(0)) {
    if (singles(grid, cand, place)) continue;
    if (lockedCandidates(cand) || nakedPairs(cand)) {
      hardest = Math.max(hardest, 2);
      continue;
    }
    if (hiddenPairs(cand) || xWing(cand)) {
      hardest = Math.max(hardest, 3);
      continue;
    }
    return 4;
  }
  return hardest;
}`},generate:{file:`src/app/playground/games/sudoku/sudoku.logic.ts`,code:`/**
 * Gera um desafio com solu\xE7\xE3o \xFAnica: cria uma grade completa, remove casas em ordem
 * aleat\xF3ria desde que a unicidade se mantenha e classifica pelo resolvedor l\xF3gico.
 * Repete at\xE9 obter a dificuldade pedida (por isso roda num Web Worker).
 */
export function generate(level: Level, rng: Rng, maxAttempts = 400): Puzzle {
  const target = TARGET[level];
  let fallback: Puzzle | null = null;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const solution = solvedGrid(rng);
    const puzzle = [...solution];
    let clues = 81;
    for (const i of shuffle(Array.from({ length: 81 }, (_, k) => k), rng)) {
      if (clues <= target.minClues) break;
      const value = puzzle[i];
      puzzle[i] = 0;
      if (countSolutions(puzzle, 2) !== 1) puzzle[i] = value; // perderia a unicidade
      else clues--;
    }
    const g = grade(puzzle);
    const candidate = { puzzle, solution, level, grade: g, clues };
    if (target.grades.includes(g)) return candidate;
    // Guarda o mais pr\xF3ximo do alvo caso as tentativas acabem
    if (!fallback || Math.abs(g - target.grades[0]) < Math.abs(fallback.grade - target.grades[0])) fallback = candidate;
  }
  return fallback!;
}`},conflicts:{file:`src/app/playground/games/sudoku/sudoku.logic.ts`,code:`/** Casas cujo valor se repete na mesma linha, coluna ou regi\xE3o */
export function conflicts(grid: Grid): Set<number> {
  const result = new Set<number>();
  for (const unit of UNITS) {
    const seen = new Map<number, number>();
    for (const i of unit) {
      const v = grid[i];
      if (!v) continue;
      if (seen.has(v)) {
        result.add(i);
        result.add(seen.get(v)!);
      } else seen.set(v, i);
    }
  }
  return result;
}`},"enter-digit":{file:`src/app/playground/games/sudoku/sudoku.play.ts`,code:`/**
 * Coloca um d\xEDgito. Valores diferentes da solu\xE7\xE3o contam como erro; ao acertar,
 * o d\xEDgito sai das anota\xE7\xF5es das casas relacionadas (linha, coluna e regi\xE3o).
 */
export function enterDigit(state: PlayState, index: number, digit: number): PlayState {
  if (locked(state, index) || state.values[index] === digit) return state;
  const values = [...state.values];
  values[index] = digit;
  const notes = [...state.notes];
  notes[index] = 0;
  const correct = state.puzzle.solution[index] === digit;
  if (correct) for (const p of PEERS[index]) notes[p] &= ~(1 << (digit - 1));
  const won = isComplete(values, state.puzzle.solution);
  return { ...state, values, notes, errors: state.errors + (correct ? 0 : 1), won };
}`},worker:{file:`src/app/playground/games/sudoku/sudoku.worker.ts`,code:`/** Gera desafios fora da thread principal: a interface continua responsiva */
addEventListener('message', ({ data }: MessageEvent<GenerateRequest>) => {
  const puzzle = generate(data.level, seededRng(data.seed));
  postMessage({ id: data.id, puzzle } satisfies GenerateResponse);
});`},"game-loop":{file:`src/app/playground/core/game-loop.ts`,code:`private tick(now: number): void {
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
}`}};var Ke=[`grid`];function Qe(t,i){if(t&1&&QD(0),t&2){gD();let e=nw(0);Bc(` `,e,` `)}}function Ze(t,i){if(t&1&&(yi(0,`span`),QD(1),Pc()),t&2){let e=i.$implicit,n=gD(2).$implicit,o=gD(2);Pv(),lh(o.hasNote(n,e)?e:``)}}function Ye(t,i){if(t&1&&(yi(0,`span`,22),iD(1,Ze,2,1,`span`,null,oD),Pc()),t&2){let e=gD(3);Pv(),sD(e.digits)}}function Je(t,i){if(t&1){let e=fD();gh(0),yi(1,`button`,21),qp(`focus`,function(){let o=iu(e).$implicit,r=gD(2);return su(r.select(o))})(`click`,function(){let o=iu(e).$implicit,r=gD(2);return su(r.select(o))}),eD(2,Qe,1,1)(3,Ye,3,0,`span`,22),Pc()}if(t&2){let e=i.$implicit,n=gD(2),o=nw(1),r=tw(o.values[e]);Pv(),th(`is-given`,n.isGiven(e))(`is-selected`,n.selected()===e)(`is-related`,n.isRelated(e))(`is-same`,r!==0&&r===n.selectedValue())(`is-conflict`,n.conflicts().has(e))(`is-wrong`,n.isWrong(e)),Fp(`tabindex`,n.selected()===e?0:-1)(`aria-label`,n.cellLabel(e))(`aria-current`,n.selected()===e?`true`:null),Pv(),nD(r?2:o.notes[e]?3:-1)}}function et(t,i){if(t&1){let e=fD();yi(0,`div`,19,0),qp(`keydown`,function(o){iu(e);let r=gD();return su(r.onKeydown(o))}),iD(2,Je,4,17,`button`,20,oD),Pc()}if(t&2){let e=gD(),n=nw(0);Fp(`aria-label`,n.board),Pv(2),sD(e.cells)}}function tt(t,i){if(t&1&&(yi(0,`div`,7),Vp(1,`span`,23),yi(2,`span`),QD(3),Pc()()),t&2){gD();let e=nw(0);Pv(3),lh(e.generating)}}function nt(t,i){if(t&1){let e=fD();yi(0,`span`,24)(1,`button`,25),qp(`click`,function(){let o=iu(e).$implicit,r=gD();return su(r.input(o))}),QD(2),Pc(),yi(3,`small`,26),QD(4),Pc()()}if(t&2){let e=i.$implicit,n=gD(),o=nw(0),r=nw(1);th(`is-done`,n.left()[e]===0),Pv(),jp(`disabled`,!r||n.left()[e]===0),Fp(`aria-label`,o.digit(e,n.left()[e])),Pv(),Bc(` `,e,` `),Pv(2),lh(n.left()[e])}}function ot(t,i){if(t&1&&(yi(0,`p`,13)(1,`span`,27),QD(2),Pc(),QD(3),Pc()),t&2){gD();let e=nw(0),n=nw(1);Pv(2),lh(e.gradeLabel),Pv(),uh(` `,e.grades[n.puzzle.grade],` · `,e.clues(n.puzzle.clues),` `)}}var O=`sudoku`;var Tt=(()=>{class t{constructor(){this.records=D(D$1),this.generator=new H,this.content=Ce,this.snippets=Le,this.t=M$1(xe),this.pg=k$1(),this.digits=[1,2,3,4,5,6,7,8,9],this.cells=Array.from({length:81},(e,n)=>n),this.level=$o(this.records.preference(O,`level`,A$1,`easy`)),this.play=$o(null),this.loading=$o(!0),this.selected=$o(0),this.notesMode=$o(!1),this.watch=new i$1,this.best=$o(this.records.best(O,this.level())?.value??null),this.newRecord=$o(!1),this.showResult=$o(!1),this.grid=AP(`grid`),this.levelOptions=fw(()=>A$1.map(e=>({value:e,label:this.pg().levels[e]}))),this.conflicts=fw(()=>{let e=this.play();return e?Ee(e):new Set}),this.left=fw(()=>{let e=this.play();return e?De(e):Array(10).fill(9)}),this.selectedValue=fw(()=>this.play()?.values[this.selected()]??0),this.stats=fw(()=>{let e=this.t(),n=this.play(),o=this.best();return[{label:this.pg().stats.time,value:c$1(this.watch.elapsed())},{label:e.errors,value:n?.errors??0},{label:e.hints,value:n?.hints??0},{label:this.pg().stats.best,value:o===null?`—`:c$1(o)}]}),this.status=fw(()=>{let e=this.t(),n=this.play();return this.loading()||!n?e.generating:n.won?e.won:n.revealed?e.revealed:e.playing}),this.resultMessage=fw(()=>{let e=this.play();return e?this.t().winMessage(c$1(this.watch.elapsed()),e.errors,e.hints):``}),this.newPuzzle()}isGiven(e){let n=this.play();return!!n&&A(n,e)}isRelated(e){let n=this.selected();return e!==n&&(S(e)===S(n)||M(e)===M(n)||J(e)===J(n))}isWrong(e){let n=this.play();return!!n&&!A(n,e)&&n.values[e]!==0&&n.values[e]!==n.puzzle.solution[e]}hasNote(e,n){return((this.play()?.notes[e]??0)&1<<n-1)!==0}cellLabel(e){let n=this.t(),o=this.play();if(!o)return``;let r=o.values[e],s;return r?s=A(o,e)?n.given(r):n.value(r):o.notes[e]?s=n.notesOf(this.digits.filter(a=>this.hasNote(e,a)).join(`, `)):s=n.empty,this.conflicts().has(e)?s+=n.conflict:this.isWrong(e)&&(s+=n.wrong),n.cell(S(e)+1,M(e)+1,s)}select(e){this.selected.set(e)}input(e){let n=this.play();if(!n)return;let o=this.selected();this.apply(this.notesMode()?Pe(n,o,e):re(n,o,e))}clear(){let e=this.play();e&&this.apply(Ne(e,this.selected()))}askHint(){let e=this.play();if(!e)return;let n=Oe(e,this.selected());n.index!==null&&this.selected.set(n.index),this.apply(n.state)}showSolution(){let e=this.play();!e||e.won||(this.watch.pause(),this.play.set(Te(e)))}restart(){let e=this.play();e&&(this.watch.reset(),this.showResult.set(!1),this.newRecord.set(!1),this.play.set(Re(e)),this.watch.start())}setLevel(e){this.level.set(e),this.records.savePreference(O,`level`,e),this.newPuzzle()}newPuzzle(){return K(this,null,function*(){this.loading.set(!0),this.watch.reset(),this.showResult.set(!1),this.newRecord.set(!1),this.best.set(this.records.best(O,this.level())?.value??null);let e=yield this.generator.generate(this.level());this.play.set(oe(e)),this.selected.set(e.puzzle.indexOf(0)),this.loading.set(!1),this.watch.start()})}onKeydown(e){let n=this.selected(),o={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]};if(e.key in o){e.preventDefault();let[r,s]=o[e.key],a=(S(n)+r+9)%9*9+(M(n)+s+9)%9;this.selected.set(a),this.grid()?.nativeElement.querySelectorAll(`.sd-cell`)[a]?.focus()}else/^[1-9]$/.test(e.key)?(e.preventDefault(),this.input(Number(e.key))):[`Backspace`,`Delete`,`0`].includes(e.key)?(e.preventDefault(),this.clear()):e.key===`n`||e.key===`N`?(e.preventDefault(),this.notesMode.update(r=>!r)):(e.key===`h`||e.key===`H`)&&(e.preventDefault(),this.askHint())}ngOnDestroy(){this.generator.destroy(),this.watch.destroy()}apply(e){let n=this.play();if(this.play.set(e),e.won&&!n?.won){this.watch.pause(),this.records.recordGame(O,!0,this.level());let o=Ae(this.watch.read(),e.hints);this.records.submit(O,this.level(),o,`min`)&&(this.newRecord.set(!0),this.best.set(o)),this.showResult.set(!0)}}static{this.ɵfac=function(n){return new(n||t)}}static{this.ɵcmp=sI({type:t,selectors:[[`app-sudoku`]],viewQuery:function(n,o){n&1&&Zp(o.grid,Ke,5),n&2&&wD()},decls:31,vars:35,consts:[[`grid`,``],[`game`,`sudoku`,3,`content`,`snippets`],[1,`pg-layout`],[1,`pg-stage`],[`role`,`status`,1,`pg-status`],[1,`sd-wrap`],[`role`,`group`,1,`sd-grid`],[1,`pg-overlay`],[`role`,`group`,1,`sd-keypad`],[1,`sd-key-wrap`,3,`is-done`],[`type`,`button`,1,`sd-key`,`sd-wide`,3,`click`,`disabled`],[1,`pg-panel`],[3,`valueChange`,`label`,`options`,`value`,`disabled`],[1,`sd-grade`],[3,`items`],[1,`pg-toolbar`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`,`disabled`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`click`,`disabled`],[`kind`,`win`,3,`playAgain`,`closed`,`open`,`heading`,`message`,`newRecord`],[`role`,`group`,1,`sd-grid`,3,`keydown`],[`type`,`button`,1,`sd-cell`,3,`is-given`,`is-selected`,`is-related`,`is-same`,`is-conflict`,`is-wrong`],[`type`,`button`,1,`sd-cell`,3,`focus`,`click`],[`aria-hidden`,`true`,1,`sd-notes`],[`aria-hidden`,`true`,1,`sd-spinner`],[1,`sd-key-wrap`],[`type`,`button`,1,`sd-key`,3,`click`,`disabled`],[`aria-hidden`,`true`],[1,`sd-grade-label`]],template:function(n,o){if(n&1&&(gh(0)(1),yi(2,`app-game-page`,1)(3,`div`,2)(4,`div`,3)(5,`p`,4),QD(6),Pc(),yi(7,`div`,5),eD(8,et,4,1,`div`,6),eD(9,tt,4,1,`div`,7),Pc(),yi(10,`div`,8),iD(11,nt,5,6,`span`,9,oD),yi(13,`button`,10),qp(`click`,function(){return o.clear()}),QD(14),Pc(),yi(15,`button`,10),qp(`click`,function(){return o.notesMode.set(!o.notesMode())}),QD(16),Pc()()(),yi(17,`aside`,11)(18,`app-option-picker`,12),qp(`valueChange`,function(s){return o.setLevel(s)}),Pc(),eD(19,ot,4,3,`p`,13),Vp(20,`app-game-stats`,14),yi(21,`div`,15)(22,`button`,16),qp(`click`,function(){return o.askHint()}),QD(23),Pc(),yi(24,`button`,16),qp(`click`,function(){return o.restart()}),QD(25),Pc(),yi(26,`button`,16),qp(`click`,function(){return o.showSolution()}),QD(27),Pc(),yi(28,`button`,17),qp(`click`,function(){return o.newPuzzle()}),QD(29),Pc()()()(),yi(30,`app-result-dialog`,18),qp(`playAgain`,function(){return o.newPuzzle()})(`closed`,function(){return o.showResult.set(!1)}),Pc()()),n&2){let r=tw(o.t()),s=o.pg();Pv();let a=tw(o.play());Pv(),jp(`content`,o.content)(`snippets`,o.snippets),Pv(4),lh(o.status()),Pv(),Fp(`aria-busy`,o.loading()),Pv(),nD(a?8:-1),Pv(),nD(o.loading()?9:-1),Pv(),Fp(`aria-label`,r.keypad),Pv(),sD(o.digits),Pv(2),jp(`disabled`,!a),Pv(),lh(r.erase),Pv(),th(`pg-btn-active`,o.notesMode()),jp(`disabled`,!a),Fp(`aria-pressed`,o.notesMode()),Pv(),Bc(` `,r.notes,` `),Pv(),Fp(`aria-label`,s.controlsLabel),Pv(),jp(`label`,s.difficulty)(`options`,o.levelOptions())(`value`,o.level())(`disabled`,o.loading()),Pv(),nD(a&&!o.loading()?19:-1),Pv(),jp(`items`,o.stats()),Pv(2),jp(`disabled`,!a||a.won||a.revealed),Pv(),lh(r.hint),Pv(),jp(`disabled`,!a||o.loading()),Pv(),lh(s.restart),Pv(),jp(`disabled`,!a||a.won||a.revealed),Pv(),lh(r.showSolution),Pv(),jp(`disabled`,o.loading()),Pv(),lh(r.newPuzzle),Pv(),jp(`open`,o.showResult())(`heading`,r.won)(`message`,o.resultMessage())(`newRecord`,o.newRecord())}},dependencies:[Ke$1,y,He$1,B],styles:[`.sd-wrap[_ngcontent-%COMP%]{position:relative;width:min(100%,468px);min-height:200px}.sd-grid[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));aspect-ratio:1;border:2px solid var(--%NS%heading);border-radius:10px;overflow:hidden;background:var(--%NS%surface)}.sd-cell[_ngcontent-%COMP%]{position:relative;display:grid;place-items:center;min-width:0;padding:0;border:0;border-right:1px solid var(--%NS%border-strong);border-bottom:1px solid var(--%NS%border-strong);background:var(--%NS%surface);color:var(--%NS%accent);font:600 clamp(1rem,4.6vw,1.5rem) var(--%NS%font);cursor:pointer}.sd-cell[_ngcontent-%COMP%]:nth-child(3n):not(:nth-child(9n)){border-right:2px solid var(--%NS%heading)}.sd-cell[_ngcontent-%COMP%]:nth-child(9n){border-right:0}.sd-cell[_ngcontent-%COMP%]:nth-child(n+19):nth-child(-n+27), .sd-cell[_ngcontent-%COMP%]:nth-child(n+46):nth-child(-n+54){border-bottom:2px solid var(--%NS%heading)}.sd-cell[_ngcontent-%COMP%]:nth-child(n+73){border-bottom:0}.sd-cell.is-given[_ngcontent-%COMP%]{color:var(--%NS%heading);font-weight:800}.sd-cell.is-related[_ngcontent-%COMP%]{background:var(--%NS%surface-2)}.sd-cell.is-same[_ngcontent-%COMP%]{background:var(--%NS%accent-soft)}.sd-cell.is-selected[_ngcontent-%COMP%]{background:color-mix(in srgb,var(--%NS%accent) 22%,var(--%NS%surface))}.sd-cell[_ngcontent-%COMP%]:focus-visible{outline:3px solid var(--%NS%accent);outline-offset:-3px;z-index:1}.sd-cell.is-wrong[_ngcontent-%COMP%], .sd-cell.is-conflict[_ngcontent-%COMP%]{color:var(--%NS%danger)}.sd-cell.is-conflict[_ngcontent-%COMP%]{background:var(--%NS%danger-soft)}.sd-notes[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(3,1fr);width:100%;height:100%;padding:2px;font:600 clamp(.5rem,1.9vw,.68rem) / 1 var(--%NS%font-mono);color:var(--%NS%text-soft);place-items:center}.sd-keypad[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:6px;width:min(100%,468px)}.sd-key[_ngcontent-%COMP%]{display:grid;place-items:center;min-height:46px;padding:4px 0;border:1px solid var(--%NS%border-strong);border-radius:10px;background:var(--%NS%surface);color:var(--%NS%heading);font:700 1.15rem var(--%NS%font);cursor:pointer}.sd-key-wrap[_ngcontent-%COMP%]{position:relative;display:grid}.sd-key-wrap[_ngcontent-%COMP%]   .sd-key[_ngcontent-%COMP%]{padding-bottom:14px}.sd-key-wrap[_ngcontent-%COMP%]   small[_ngcontent-%COMP%]{position:absolute;inset:auto 0 5px;text-align:center;font:500 .62rem var(--%NS%font-mono);color:var(--%NS%text-soft);pointer-events:none}.sd-key-wrap.is-done[_ngcontent-%COMP%]   small[_ngcontent-%COMP%]{opacity:.45}.sd-key[_ngcontent-%COMP%]:hover:not(:disabled){border-color:var(--%NS%accent-border);background:var(--%NS%accent-soft)}.sd-key[_ngcontent-%COMP%]:disabled{opacity:.45;cursor:default}.sd-wide[_ngcontent-%COMP%]{grid-column:span 4;font-size:.92rem}.sd-wide[_ngcontent-%COMP%]:last-child{grid-column:span 5}.sd-grade[_ngcontent-%COMP%]{display:grid;gap:2px;margin:0;font-size:.88rem;color:var(--%NS%heading)}.sd-grade-label[_ngcontent-%COMP%]{font:500 .7rem var(--%NS%font-mono);letter-spacing:.06em;text-transform:uppercase;color:var(--%NS%text-soft)}.sd-spinner[_ngcontent-%COMP%]{width:32px;height:32px;border:3px solid var(--%NS%accent-soft);border-top-color:var(--%NS%accent);border-radius:50%;animation:_ngcontent-%COMP%_sd-spin .8s linear infinite}@keyframes _ngcontent-%COMP%_sd-spin{to{transform:rotate(360deg)}}`]})}}return t})();export{Tt as SudokuComponent};