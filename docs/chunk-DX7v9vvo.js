import{c as K,n as E$1,r as F$1}from"./chunk-DOsPjs8E.js";import{Fn as nD,Gn as qp,In as nw,Ln as oD,Nn as mv,On as lh,Pt as Vp,Qn as su,Xn as sD,Zn as sI,_n as iD,bn as jD,dn as fw,dr as wD,dt as QD,er as th,fn as gD,lt as Pv,nr as tw,o as Bc,on as fD,ot as Pc,p as D$1,pn as gh,r as AP,t as $o,tn as eD,vn as iu,w as Fp,wn as jp,yr as yi,zt as Zp}from"./chunk-CR-jkG-Y.js";import{U as E$2}from"./main-PWDM2PXD.js";import{a as k,n as D$2,r as M$1}from"./chunk-BSwISyuU.js";import{c as Ke,o as u$1,s as He,t as a}from"./chunk-CfJ767pC.js";import{n as i$1,t as c}from"./chunk-4YYwwiFT.js";import{t as B$1}from"./chunk-TncUUr1F.js";var u=[`U`,`R`,`F`,`D`,`L`,`B`];var C=[`M`,`E`,`S`];var i={R:{axis:0,layer:1,side:1},L:{axis:0,layer:-1,side:-1},M:{axis:0,layer:0,side:-1},U:{axis:1,layer:1,side:1},D:{axis:1,layer:-1,side:-1},E:{axis:1,layer:0,side:-1},F:{axis:2,layer:1,side:1},B:{axis:2,layer:-1,side:-1},S:{axis:2,layer:0,side:1}};var S=[1,0,0,0,1,0,0,0,1];function g(e,t){let n=t;return e===0?[1,0,0,0,0,-n,0,n,0]:e===1?[0,0,n,0,1,0,-n,0,0]:[0,-n,0,n,0,0,0,0,1]}function F(e,t){let n=[];for(let r=0;r<3;r++)for(let o=0;o<3;o++)n.push(e[r*3]*t[o]+e[r*3+1]*t[3+o]+e[r*3+2]*t[6+o]);return n}function y(e,t){return[e[0]*t[0]+e[1]*t[1]+e[2]*t[2],e[3]*t[0]+e[4]*t[1]+e[5]*t[2],e[6]*t[0]+e[7]*t[1]+e[8]*t[2]]}function D(){let e=[];for(let t=-1;t<=1;t++)for(let n=-1;n<=1;n++)for(let r=-1;r<=1;r++)t===0&&n===0&&r===0||e.push({home:[t,n,r],pos:[t,n,r],rot:S});return e}function w(e){let{side:t}=i[e.face];return e.turns===-1?t:-t}function R(e,t,n){let r=Object.keys(i).find(o=>i[o].axis===e&&i[o].layer===t);return{face:r,turns:n===-i[r].side?1:-1}}function M(e,t){let{axis:n,layer:r}=i[t.face],o=g(n,w(t)),c=t.turns===2?2:1;return e.map(s=>{if(s.pos[n]!==r)return s;let{pos:f,rot:a}=s;for(let p=0;p<c;p++)f=y(o,f),a=F(o,a);return F$1(E$1({},s),{pos:f,rot:a})})}function T(e,t){return t.reduce(M,e)}function E(e){return{face:e.face,turns:e.turns===2?2:-e.turns}}function I(e){let t=[];for(let n of e){let r=t[t.length-1];if(r?.face!==n.face){t.push(n);continue}let o=((r.turns===-1?3:r.turns)+(n.turns===-1?3:n.turns))%4;t.pop(),o!==0&&t.push({face:n.face,turns:o===3?-1:o})}return t}function U(e){return[...I(e)].reverse().map(E)}function j(e){return e.face+(e.turns===-1?`'`:e.turns===2?`2`:``)}function h(e){return e[0]===1?`R`:e[0]===-1?`L`:e[1]===1?`U`:e[1]===-1?`D`:e[2]===1?`F`:`B`}function L(e,[t,n,r]){let[c,s]={U:[r+1,t+1],D:[1-r,t+1],F:[1-n,t+1],B:[1-n,1-t],R:[1-n,1-r],L:[1-n,r+1]}[e];return c*3+s}var O=e=>e.flatMap((t,n)=>t===0?[]:[[n===0?t:0,n===1?t:0,n===2?t:0]]);function m(e){let t=Array(54).fill(`?`);for(let n of e)for(let r of O(n.home)){let o=h(y(n.rot,r));t[u.indexOf(o)*9+L(o,n.pos)]=h(r)}return t.join(``)}function q(e){let t=m(e);return u.every((n,r)=>new Set(t.slice(r*9,r*9+9)).size===1)}function A(e){let t=m(e);return u.filter((n,r)=>new Set(t.slice(r*9,r*9+9)).size===1).length}function P(e,t=22){let n=[],r=[1,-1,2];for(;n.length<t;){let o=u[a(e,6)],c=n[n.length-1],s=n[n.length-2];if(c?.face===o)continue;let f=i[o].axis;c&&s&&i[c.face].axis===f&&i[s.face].axis===f||n.push({face:o,turns:r[a(e,3)]})}return n}var me={"pt-BR":{view:`Cubo 3D. Arraste uma peça para girar a camada; arraste fora do cubo para girar a câmera.`,loading:`Carregando o cubo 3D…`,loadError:`Não foi possível iniciar a visualização 3D. Os botões e a planificação continuam funcionando.`,idle:`Embaralhe para começar uma tentativa cronometrada.`,scrambled:`Embaralhado! O cronômetro começa no seu primeiro movimento.`,solving:`Resolvendo…`,solved:`Cubo resolvido!`,demo:`Demonstração: reproduzindo a sequência inversa…`,demoDone:`Demonstração concluída. Embaralhe para uma nova tentativa.`,scramble:`Embaralhar`,reset:`Reiniciar`,undo:`Desfazer`,redo:`Refazer`,resetView:`Centralizar vista`,demoButton:`Demonstração: sequência inversa`,demoNote:`A demonstração apenas desfaz, em ordem inversa, os movimentos aplicados desde o cubo resolvido. Não é um resolvedor para posições arbitrárias e a tentativa deixa de valer recorde.`,moves:`Movimentos`,movesGroup:`Movimentos do cubo`,lastMove:o=>`\xDAltimo movimento: ${o}`,faces:o=>`Faces resolvidas: ${o} de 6`,scrambleLabel:`Embaralhamento`,net:`Planificação 2D`,netLabel:`Planificação das seis faces do cubo`,faceNames:{U:`Cima (U)`,D:`Baixo (D)`,L:`Esquerda (L)`,R:`Direita (R)`,F:`Frente (F)`,B:`Trás (B)`,M:`Meio vertical (M), no sentido de L`,E:`Meio horizontal (E), no sentido de D`,S:`Meio frontal (S), no sentido de F`},slicesGroup:`Movimentos das camadas do meio`,moveLabel:(o,s)=>`${o}: ${s===2?`meia volta`:s===1?`horário`:`anti-horário`}`,winMessage:(o,s)=>`Tempo ${o} em ${s} ${s===1?`movimento`:`movimentos`}.`,focusHint:`Clique no cubo para usar o teclado.`},en:{view:`3D cube. Drag a piece to turn its layer; drag outside the cube to orbit the camera.`,loading:`Loading the 3D cube…`,loadError:`The 3D view could not start. The buttons and the 2D net still work.`,idle:`Scramble to start a timed attempt.`,scrambled:`Scrambled! The timer starts on your first move.`,solving:`Solving…`,solved:`Cube solved!`,demo:`Demo: replaying the inverse sequence…`,demoDone:`Demo finished. Scramble for a new attempt.`,scramble:`Scramble`,reset:`Reset`,undo:`Undo`,redo:`Redo`,resetView:`Reset view`,demoButton:`Demo: inverse sequence`,demoNote:`The demo only undoes, in reverse order, the moves applied since the cube was solved. It is not a solver for arbitrary positions, and the attempt no longer counts for records.`,moves:`Moves`,movesGroup:`Cube moves`,lastMove:o=>`Last move: ${o}`,faces:o=>`Solved faces: ${o} of 6`,scrambleLabel:`Scramble`,net:`2D net`,netLabel:`Net of the six cube faces`,faceNames:{U:`Up (U)`,D:`Down (D)`,L:`Left (L)`,R:`Right (R)`,F:`Front (F)`,B:`Back (B)`,M:`Middle (M), turning like L`,E:`Equator (E), turning like D`,S:`Standing (S), turning like F`},slicesGroup:`Middle layer moves`,moveLabel:(o,s)=>`${o}: ${s===2?`half turn`:s===1?`clockwise`:`counterclockwise`}`,winMessage:(o,s)=>`Time ${o} in ${s} ${s===1?`move`:`moves`}.`,focusHint:`Click the cube to use the keyboard.`}};var ue={instructions:{steps:[{pt:`Embaralhe o cubo e devolva cada face a uma única cor.`,en:`Scramble the cube and bring every face back to a single color.`},{pt:`Notação: U (cima), D (baixo), L (esquerda), R (direita), F (frente) e B (trás). A letra sozinha gira a face 90° no sentido horário olhando para ela; com apóstrofo (′) gira no anti-horário; com 2, meia volta.`,en:`Notation: U (up), D (down), L (left), R (right), F (front) and B (back). The letter alone turns that face 90° clockwise as seen from it; with a prime (′) counterclockwise; with 2, a half turn.`},{pt:`Camadas do meio: M (entre L e R, no mesmo sentido de L), E (entre U e D, no sentido de D) e S (entre F e B, no sentido de F). Elas também movem os centros.`,en:`Middle layers: M (between L and R, turning like L), E (between U and D, turning like D) and S (between F and B, turning like F). They also move the centers.`},{pt:`O cronômetro começa no primeiro movimento depois do embaralhamento. Desfazer e refazer continuam contando tempo.`,en:`The timer starts on the first move after scrambling. Undo and redo keep the clock running.`},{pt:`A demonstração reproduz a sequência inversa dos movimentos feitos: é um recurso didático, não um resolvedor universal.`,en:`The demo replays the inverse of the moves made: it is a teaching aid, not a universal solver.`}],controls:[{keys:{pt:`Arrastar uma peça`,en:`Drag a piece`},action:{pt:`Girar a camada nessa direção`,en:`Turn that layer in that direction`}},{keys:{pt:`Arrastar fora do cubo`,en:`Drag outside the cube`},action:{pt:`Girar a câmera (não altera o cubo)`,en:`Orbit the camera (does not change the cube)`}},{keys:{pt:`U D L R F B`,en:`U D L R F B`},action:{pt:`Girar a face no sentido horário`,en:`Turn the face clockwise`}},{keys:{pt:`M E S`,en:`M E S`},action:{pt:`Girar a camada do meio`,en:`Turn the middle layer`}},{keys:{pt:`Shift + letra`,en:`Shift + letter`},action:{pt:`Girar no sentido anti-horário`,en:`Turn counterclockwise`}},{keys:{pt:`Ctrl + Z / Ctrl + Y`,en:`Ctrl + Z / Ctrl + Y`},action:{pt:`Desfazer / refazer`,en:`Undo / redo`}},{keys:{pt:`Botões de movimento`,en:`Move buttons`},action:{pt:`Todos os 27 movimentos, inclusive camadas do meio e meia volta`,en:`All 27 moves, including middle layers and half turns`}}]},behind:{objective:{pt:`Mostrar um modelo matemático real do cubo (posições e orientações como matrizes de rotação), separado da renderização 3D em Three.js, com verificações de invariantes do grupo do cubo.`,en:`Show a real mathematical model of the cube (positions and orientations as rotation matrices), separate from the Three.js 3D rendering, with checks of the cube group invariants.`},technologies:[`Angular`,`TypeScript`,`Three.js`,`WebGL`,`OrbitControls`,`Quaternions`,`Signals`,`localStorage`],algorithms:[{pt:`Rotações de 90° por matrizes inteiras (cos = 0, sen = ±1): nenhum erro de ponto flutuante se acumula.`,en:`90° rotations with integer matrices (cos = 0, sin = ±1): no floating-point error accumulates.`},{pt:`Embaralhamento com movimentos válidos, sem repetir a face anterior nem girar três vezes o mesmo eixo.`,en:`Scrambling with legal moves, never repeating the previous face or turning the same axis three times in a row.`},{pt:`Invariantes de solvabilidade, medidos em relação aos centros: torção dos cantos ≡ 0 (mod 3), inversão das arestas ≡ 0 (mod 2) e paridades iguais das permutações de cantos e arestas.`,en:`Solvability invariants, measured relative to the centers: corner twist ≡ 0 (mod 3), edge flip ≡ 0 (mod 2) and equal parity of the corner and edge permutations.`},{pt:`Sequência inversa com simplificação de movimentos consecutivos da mesma face.`,en:`Inverse sequence with simplification of consecutive moves of the same face.`},{pt:`Arrasto para movimento: projeção das direções tangentes na tela e eixo de giro pelo produto vetorial normal × direção.`,en:`Drag to move: tangent directions projected to the screen and the turn axis from the cross product normal × direction.`}],dataStructures:[{pt:`26 peças com posição (vetor inteiro) e orientação (matriz 3×3).`,en:`26 pieces with a position (integer vector) and orientation (3×3 matrix).`},{pt:`Representação em 54 etiquetas (ordem U R F D L B) para detectar a solução e desenhar a planificação.`,en:`54-sticker representation (U R F D L B order) to detect the solution and draw the net.`},{pt:`Pilhas de desfazer/refazer e fila de animações.`,en:`Undo/redo stacks and an animation queue.`}],challenges:[{pt:`Separar estado e visualização: a câmera gira só a vista; o estado lógico é a única fonte de verdade.`,en:`Separating state and view: the camera only moves the view; the logical state is the single source of truth.`},{pt:`Movimentos simultâneos: cada giro entra numa fila e é animado por vez; ao fim, as peças são reposicionadas a partir do estado lógico.`,en:`Simultaneous moves: each turn goes into a queue and is animated in turn; afterwards the pieces are repositioned from the logical state.`},{pt:`Carregar o Three.js só nesta rota (import dinâmico) e liberar geometrias, materiais e contexto WebGL ao sair.`,en:`Loading Three.js only on this route (dynamic import) and releasing geometries, materials and the WebGL context on leave.`}],architecture:{pt:`cube.logic.ts contém o modelo e as regras (funções puras, sem Three.js); cube.renderer.ts monta a cena, anima as camadas e converte arrastos em movimentos; o componente mantém histórico, cronômetro, teclado e recordes.`,en:`cube.logic.ts holds the model and rules (pure functions, no Three.js); cube.renderer.ts builds the scene, animates layers and turns drags into moves; the component keeps history, timer, keyboard and records.`},complexity:[{operation:{pt:`Aplicar um movimento`,en:`Apply a move`},cost:`O(26)`},{operation:{pt:`Verificar se está resolvido`,en:`Check solved`},cost:`O(54)`},{operation:{pt:`Verificar invariantes`,en:`Check invariants`},cost:`O(n²), n = 20 peças`},{operation:{pt:`Sequência inversa`,en:`Inverse sequence`},cost:`O(m), m = movimentos`}],snippets:[{id:`rotation-matrix`,title:{pt:`Matrizes de rotação inteiras`,en:`Integer rotation matrices`}},{id:`apply-move`,title:{pt:`Aplicação de um movimento`,en:`Applying a move`}},{id:`facelets`,title:{pt:`Etiquetas e detecção da solução`,en:`Stickers and solved detection`}},{id:`invariants`,title:{pt:`Invariantes de solvabilidade`,en:`Solvability invariants`}},{id:`scramble`,title:{pt:`Embaralhamento válido`,en:`Legal scramble`}},{id:`inverse-sequence`,title:{pt:`Sequência inversa simplificada`,en:`Simplified inverse sequence`}},{id:`sync-meshes`,title:{pt:`Estado lógico → peças 3D`,en:`Logical state → 3D pieces`}},{id:`animate-layer`,title:{pt:`Animação da camada com quatérnios`,en:`Layer animation with quaternions`}},{id:`drag-to-move`,title:{pt:`Arrasto convertido em movimento`,en:`Turning a drag into a move`}}]}};var pe={"rotation-matrix":{file:`src/app/playground/games/cube/cube.logic.ts`,code:`/** Matriz de rota\xE7\xE3o de \xB190\xB0 em torno de um eixo (cos = 0, sen = \xB11: s\xF3 inteiros, sem erro de arredondamento) */
export function rotation(axis: 0 | 1 | 2, quarter: 1 | -1): Mat {
  const s = quarter;
  if (axis === 0) return [1, 0, 0, 0, 0, -s, 0, s, 0];
  if (axis === 1) return [0, 0, s, 0, 1, 0, -s, 0, 0];
  return [0, -s, 0, s, 0, 0, 0, 0, 1];
}

export function multiply(a: Mat, b: Mat): Mat {
  const r: number[] = [];
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) r.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]);
  }
  return r;
}

export function transform(m: Mat, v: Vec): Vec {
  return [
    m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
    m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
    m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
  ];
}`},"apply-move":{file:`src/app/playground/games/cube/cube.logic.ts`,code:`/**
 * Giro hor\xE1rio = rota\xE7\xE3o de \u221290\xB0 em torno da normal do lado de refer\xEAncia
 * (regra da m\xE3o direita). Para L, D, B, M e E esse lado \xE9 o negativo do eixo.
 */
export function quarterOf(move: Move): 1 | -1 {
  const { side } = FACE_AXIS[move.face];
  return (move.turns === -1 ? side : -side) as 1 | -1;
}

/** Movimento que gira a camada \`layer\` do eixo \`axis\` em +90\xB0 (quarter = 1) ou \u221290\xB0 em torno do eixo positivo */
export function layerMove(axis: 0 | 1 | 2, layer: 1 | 0 | -1, quarter: 1 | -1): Move {
  const face = (Object.keys(FACE_AXIS) as Layer[]).find((f) => FACE_AXIS[f].axis === axis && FACE_AXIS[f].layer === layer)!;
  return { face, turns: quarter === -FACE_AXIS[face].side ? 1 : -1 };
}

export function applyMove(state: CubeState, move: Move): CubeState {
  const { axis, layer } = FACE_AXIS[move.face];
  const m = rotation(axis, quarterOf(move));
  const times = move.turns === 2 ? 2 : 1;
  return state.map((cubie) => {
    if (cubie.pos[axis] !== layer) return cubie;
    let { pos, rot } = cubie;
    for (let i = 0; i < times; i++) {
      pos = transform(m, pos);
      rot = multiply(m, rot);
    }
    return { ...cubie, pos, rot };
  });
}`},"inverse-sequence":{file:`src/app/playground/games/cube/cube.logic.ts`,code:`/**
 * Junta movimentos consecutivos da mesma face (R R \u2192 R2, R R' \u2192 nada).
 * Usado para reproduzir o inverso do embaralhamento e das jogadas sem passos redundantes.
 */
export function simplify(moves: readonly Move[]): Move[] {
  const result: Move[] = [];
  for (const move of moves) {
    const last = result[result.length - 1];
    if (last?.face !== move.face) {
      result.push(move);
      continue;
    }
    const quarter = (((last.turns === -1 ? 3 : last.turns) + (move.turns === -1 ? 3 : move.turns)) % 4) as 0 | 1 | 2 | 3;
    result.pop();
    if (quarter !== 0) result.push({ face: move.face, turns: quarter === 3 ? -1 : quarter });
  }
  return result;
}

/** Desfaz uma sequ\xEAncia: ordem invertida e cada movimento trocado pelo inverso */
export function inverseSequence(moves: readonly Move[]): Move[] {
  return [...simplify(moves)].reverse().map(inverse);
}`},facelets:{file:`src/app/playground/games/cube/cube.logic.ts`,code:`/**
 * Cores das 54 etiquetas na ordem U R F D L B (9 por face, em ordem de leitura).
 * Cada etiqueta nasce com a cor da face de origem; sua normal atual \xE9 rot \xB7 normal_original.
 */
export function facelets(state: CubeState): string {
  const result = Array<string>(54).fill('?');
  for (const cubie of state) {
    for (const normal of unitVectors(cubie.home)) {
      const face = faceOfNormal(transform(cubie.rot, normal));
      result[FACES.indexOf(face) * 9 + faceCell(face, cubie.pos)] = faceOfNormal(normal);
    }
  }
  return result.join('');
}

/** Resolvido quando cada face tem uma \xFAnica cor (a rota\xE7\xE3o da c\xE2mera n\xE3o participa) */
export function isSolved(state: CubeState): boolean {
  const f = facelets(state);
  return FACES.every((_, i) => new Set(f.slice(i * 9, i * 9 + 9)).size === 1);
}`},scramble:{file:`src/app/playground/games/cube/cube.logic.ts`,code:`/**
 * Embaralhamento por movimentos v\xE1lidos (por isso sempre solucion\xE1vel):
 * nunca repete a face anterior nem gira tr\xEAs vezes seguidas o mesmo eixo.
 */
export function scramble(rng: Rng, length = 22): Move[] {
  const moves: Move[] = [];
  const turns: Turns[] = [1, -1, 2];
  while (moves.length < length) {
    const face = FACES[randomInt(rng, 6)];
    const last = moves[moves.length - 1];
    const beforeLast = moves[moves.length - 2];
    if (last?.face === face) continue;
    const axis = FACE_AXIS[face].axis;
    if (last && beforeLast && FACE_AXIS[last.face].axis === axis && FACE_AXIS[beforeLast.face].axis === axis) continue;
    moves.push({ face, turns: turns[randomInt(rng, 3)] });
  }
  return moves;
}`},invariants:{file:`src/app/playground/games/cube/cube.logic.ts`,code:`/**
 * Um estado \xE9 alcan\xE7\xE1vel por movimentos v\xE1lidos se e somente se, com os centros como refer\xEAncia:
 * soma das tor\xE7\xF5es dos cantos \u2261 0 (mod 3), soma das invers\xF5es das arestas \u2261 0 (mod 2)
 * e as permuta\xE7\xF5es de cantos e arestas t\xEAm a mesma paridade.
 */
export function invariants(current: CubeState): { cornerTwist: number; edgeFlip: number; cornerParity: number; edgeParity: number } {
  const state = relativeToCenters(current);
  let cornerTwist = 0;
  let edgeFlip = 0;
  for (const cubie of state) {
    const kind = nonZero(cubie.home);
    if (kind === 3) {
      // Etiqueta U/D do canto: 0 se continua em U/D; 1 ou 2 conforme o sentido da tor\xE7\xE3o
      const axis = axisOf(transform(cubie.rot, [0, cubie.home[1], 0]));
      const [x, y, z] = cubie.pos;
      const order = x * y * z > 0 ? [1, 0, 2] : [1, 2, 0];
      cornerTwist += order.indexOf(axis);
    } else if (kind === 2) {
      // Etiqueta de refer\xEAncia: U/D se houver; sen\xE3o F/B (arestas da camada do meio)
      const ref: Vec = cubie.home[1] !== 0 ? [0, cubie.home[1], 0] : [0, 0, cubie.home[2]];
      const axis = axisOf(transform(cubie.rot, ref));
      const good = axis === 1 || (axis === 2 && cubie.pos[1] === 0);
      edgeFlip += good ? 0 : 1;
    }
  }
  return {
    cornerTwist: cornerTwist % 3,
    edgeFlip: edgeFlip % 2,
    cornerParity: parity(permutationOf(state, 3)),
    edgeParity: parity(permutationOf(state, 2)),
  };
}

export function isSolvable(state: CubeState): boolean {
  const i = invariants(state);
  return i.cornerTwist === 0 && i.edgeFlip === 0 && i.cornerParity === i.edgeParity;
}`},"sync-meshes":{file:`src/app/playground/games/cube/cube.renderer.ts`,code:`/** Posi\xE7\xE3o e orienta\xE7\xE3o de cada pe\xE7a saem direto do estado l\xF3gico (matriz inteira \u2192 quat\xE9rnio) */
private sync(): void {
  const matrix = new Matrix4();
  this.state.forEach((cubie, index) => {
    const group = this.cubies[index];
    const r = cubie.rot;
    matrix.set(r[0], r[1], r[2], 0, r[3], r[4], r[5], 0, r[6], r[7], r[8], 0, 0, 0, 0, 1);
    group.position.set(cubie.pos[0], cubie.pos[1], cubie.pos[2]);
    group.quaternion.setFromRotationMatrix(matrix);
  });
  this.render();
}`},"animate-layer":{file:`src/app/playground/games/cube/cube.renderer.ts`,code:`/** Anima um movimento por vez: as pe\xE7as da camada s\xE3o presas a um piv\xF4 que gira com easing */
private next(): void {
  const item = this.queue.shift();
  if (!item || this.disposed) {
    this.animating = false;
    return;
  }
  this.animating = true;
  const { axis, layer } = FACE_AXIS[item.move.face];
  const angle = (quarterOf(item.move) * Math.PI) / 2 * (item.move.turns === 2 ? 2 : 1);
  const rotationAxis = new Vector3(axis === 0 ? 1 : 0, axis === 1 ? 1 : 0, axis === 2 ? 1 : 0);
  const finish = () => {
    this.releasePivot();
    this.state = applyMove(this.state, item.move);
    this.sync();
    item.resolve();
    this.next();
  };

  const duration = (this.options.duration() * (item.move.turns === 2 ? 1.5 : 1)) / item.speed;
  if (duration <= 0) {
    finish();
    return;
  }
  this.pivot.quaternion.identity();
  this.state.forEach((cubie, index) => {
    if (cubie.pos[axis] === layer) this.pivot.attach(this.cubies[index]);
  });
  const target = new Quaternion();
  const start = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    target.setFromAxisAngle(rotationAxis, angle * ease(t));
    this.pivot.quaternion.copy(target);
    this.render();
    if (t < 1) this.frame = requestAnimationFrame(step);
    else finish();
  };
  this.frame = requestAnimationFrame(step);
}`},"drag-to-move":{file:`src/app/playground/games/cube/cube.renderer.ts`,code:`/** Converte o arrasto na tela em giro de camada: eixo = normal \xD7 dire\xE7\xE3o do arrasto */
private readonly onPointerMove = (event: PointerEvent) => {
  const drag = this.drag;
  if (!drag || event.pointerId !== drag.pointerId) return;
  const delta = new Vector2(event.clientX, event.clientY).sub(drag.start);
  if (delta.length() < 14) return;

  // Projeta as duas dire\xE7\xF5es tangentes \xE0 face e escolhe a mais alinhada com o arrasto
  const origin = this.toScreen(drag.point);
  let best: { dir: Vec; score: number } | null = null;
  for (let axis = 0; axis < 3; axis++) {
    if (drag.normal[axis] !== 0) continue;
    const dir: Vec = [axis === 0 ? 1 : 0, axis === 1 ? 1 : 0, axis === 2 ? 1 : 0];
    const screen = this.toScreen(drag.point.clone().add(new Vector3(...dir))).sub(origin).normalize();
    const score = screen.dot(delta.clone().normalize());
    if (!best || Math.abs(score) > Math.abs(best.score)) best = { dir: score >= 0 ? dir : (dir.map((v) => -v) as unknown as Vec), score };
  }
  this.endDrag();
  if (!best) return;

  const n = new Vector3(...drag.normal);
  const rotation = n.cross(new Vector3(...best.dir)); // giro de +90\xB0 em torno deste eixo
  const coords = [rotation.x, rotation.y, rotation.z];
  const axis = coords.findIndex((v) => Math.round(v) !== 0) as 0 | 1 | 2;
  const sign = Math.round(coords[axis]) as 1 | -1;
  // Camada da pe\xE7a tocada: face externa (U D L R F B) ou camada do meio (M E S)
  const layer = this.state[drag.cubie].pos[axis] as 1 | 0 | -1;
  this.options.onMove(layerMove(axis, layer, sign));
};`},"game-loop":{file:`src/app/playground/core/game-loop.ts`,code:`private tick(now: number): void {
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
}`}};var ge=[`host`];function be(o,s){if(o&1&&(yi(0,`p`,2),QD(1),Pc()),o&2){gD();let e=nw(1);Pv(),lh(e.webglMissing)}}function fe(o,s){if(o&1&&(yi(0,`p`,2),QD(1),Pc()),o&2){gD();let e=nw(0);Pv(),lh(e.loadError)}}function xe(o,s){if(o&1&&(yi(0,`div`,7),QD(1),Pc()),o&2){gD();let e=nw(0);Pv(),lh(e.loading)}}function Ce(o,s){if(o&1){let e=fD();yi(0,`button`,28),qp(`click`,function(){let t=iu(e).$implicit,a=gD().$implicit,g=gD();return su(g.turn({face:a,turns:t}))}),QD(1),Pc()}if(o&2){let e=s.$implicit,n=gD().$implicit,t=gD();jp(`title`,t.moveTitle(n,e))(`disabled`,t.demoRunning()),Pv(),Bc(` `,t.moveText(n,e),` `)}}function ye(o,s){if(o&1&&iD(0,Ce,2,3,`button`,27,oD),o&2){let e=gD();sD(e.turns)}}function _e(o,s){if(o&1){let e=fD();yi(0,`button`,28),qp(`click`,function(){let t=iu(e).$implicit,a=gD().$implicit,g=gD();return su(g.turn({face:a,turns:t}))}),QD(1),Pc()}if(o&2){let e=s.$implicit,n=gD().$implicit,t=gD();jp(`title`,t.moveTitle(n,e))(`disabled`,t.demoRunning()),Pv(),Bc(` `,t.moveText(n,e),` `)}}function we(o,s){if(o&1&&iD(0,_e,2,3,`button`,27,oD),o&2){let e=gD();sD(e.turns)}}function Me(o,s){if(o&1){let e=fD();yi(0,`button`,16),qp(`click`,function(){iu(e);let t=gD();return su(t.resetView())}),QD(1),Pc()}if(o&2){gD();let e=nw(0);Pv(),lh(e.resetView)}}function Se(o,s){if(o&1&&(yi(0,`p`,19)(1,`span`,21),QD(2),Pc(),yi(3,`code`),QD(4),Pc()()),o&2){let e=gD(),n=nw(0);Pv(2),lh(n.scrambleLabel),Pv(2),lh(e.scrambleText())}}function ke(o,s){if(o&1&&Vp(0,`span`),o&2){let e=s.$implicit,n=gD().$implicit,t=gD();jD(`cube-sticker c-`+t.sticker(n,e))}}function De(o,s){if(o&1&&(yi(0,`div`),iD(1,ke,1,2,`span`,23,oD),Pc()),o&2){let e=s.$implicit,n=gD();jD(`cube-net-face at-`+e),Pv(),sD(n.nine)}}var z=`cube`;var B=`3x3`;function Te(){try{let o=document.createElement(`canvas`);return!!(window.WebGLRenderingContext&&(o.getContext(`webgl2`)||o.getContext(`webgl`)))}catch(o){return!1}}var Xe=(()=>{class o{constructor(){this.records=D$1(D$2),this.a11y=D$1(E$2),this.host=AP(`host`),this.renderer=null,this.generation=0,this.destroyed=!1,this.content=ue,this.snippets=pe,this.t=M$1(me),this.pg=k(),this.faces=u,this.slices=C,this.turns=[1,-1,2],this.netOrder=[`U`,`L`,`F`,`R`,`B`,`D`],this.nine=[0,1,2,3,4,5,6,7,8],this.cube=$o(D()),this.phase=$o(`idle`),this.view=$o(`loading`),this.undoStack=$o([]),this.redoStack=$o([]),this.trail=$o([]),this.scrambleMoves=$o([]),this.lastMove=$o(null),this.assisted=$o(!1),this.watch=new i$1,this.best=$o(this.records.best(z,B)?.value??null),this.newRecord=$o(!1),this.showResult=$o(!1),this.stickers=fw(()=>m(this.cube())),this.solvedCount=fw(()=>A(this.cube())),this.demoRunning=fw(()=>this.phase()===`demo`),this.canDemo=fw(()=>!this.demoRunning()&&I(this.trail()).length>0),this.scrambleText=fw(()=>this.scrambleMoves().map(j).join(` `)),this.stats=fw(()=>{let e=this.pg(),n=this.best();return[{label:e.stats.time,value:c(this.watch.elapsed())},{label:this.t().moves,value:this.undoStack().length},{label:e.stats.best,value:n===null?`—`:c(n)}]}),this.status=fw(()=>{let e=this.t();switch(this.phase()){case`scrambled`:return e.scrambled;case`solving`:return e.solving;case`solved`:return e.solved;case`demo`:return e.demo;case`demo-done`:return e.demoDone;default:return e.idle}}),this.summary=fw(()=>{let e=this.t(),n=this.lastMove();return(n?e.lastMove(n)+`. `:``)+e.faces(this.solvedCount())}),this.resultMessage=fw(()=>this.t().winMessage(c(this.watch.elapsed()),this.undoStack().length)),mv(()=>this.initRenderer())}sticker(e,n){return this.stickers()[u.indexOf(e)*9+n]}moveText(e,n){return j({face:e,turns:n})}moveTitle(e,n){return this.t().moveLabel(this.t().faceNames[e],n)}turn(e){this.demoRunning()||(this.undoStack.update(n=>[...n,e]),this.redoStack.set([]),this.play(e))}undo(){let e=this.undoStack();if(!e.length||this.demoRunning())return;let n=e[e.length-1];this.undoStack.set(e.slice(0,-1)),this.redoStack.update(t=>[...t,n]),this.play(E(n))}redo(){let e=this.redoStack();if(!e.length||this.demoRunning())return;let n=e[e.length-1];this.redoStack.set(e.slice(0,-1)),this.undoStack.update(t=>[...t,n]),this.play(n)}newScramble(){this.clear();let e=P(u$1);this.scrambleMoves.set(e),this.trail.set(e),this.cube.set(T(D(),e)),e.forEach(n=>this.renderer?.animate(n,4)),this.phase.set(`scrambled`)}reset(){this.clear(),this.phase.set(`idle`)}resetView(){this.renderer?.resetView()}demo(){return K(this,null,function*(){if(!this.canDemo())return;let e=U(this.trail()),n=++this.generation;this.assisted.set(!0),this.watch.pause(),this.phase.set(`demo`);for(let t of e)if(this.cube.update(a=>M(a,t)),this.lastMove.set(j(t)),yield this.renderer?this.renderer.animate(t,.8):this.wait(this.a11y.reduceMotion()?0:250),n!==this.generation)return;this.trail.set([]),this.undoStack.set([]),this.redoStack.set([]),this.phase.set(`demo-done`)})}onKeydown(e){if(e.altKey||e.metaKey)return;let n=e.key.toLowerCase();if(e.ctrlKey){if(n===`z`&&!e.shiftKey)this.undo();else if(n===`y`||n===`z`&&e.shiftKey)this.redo();else return;e.preventDefault();return}let t=n.toUpperCase();n.length===1&&(u.includes(t)||C.includes(t))&&(e.preventDefault(),this.turn({face:t,turns:e.shiftKey?-1:1}))}ngOnDestroy(){this.destroyed=!0,this.generation++,this.watch.destroy(),this.renderer?.dispose(),this.renderer=null}play(e){this.cube.update(t=>M(t,e)),this.trail.update(t=>[...t,e]),this.lastMove.set(j(e));let n=this.renderer?.animate(e)??Promise.resolve();this.phase()===`scrambled`?(this.phase.set(`solving`),this.watch.start()):(this.phase()===`solved`||this.phase()===`demo-done`)&&this.phase.set(`idle`),q(this.cube())&&(this.trail.set([]),this.phase()===`solving`&&this.finish(n))}finish(e){this.watch.pause(),this.phase.set(`solved`),this.records.recordGame(z,!0,B),!this.assisted()&&this.records.submit(z,B,this.watch.read(),`min`)&&(this.newRecord.set(!0),this.best.set(this.watch.read()));let n=this.generation;e.then(()=>{n===this.generation&&!this.destroyed&&this.showResult.set(!0)})}clear(){this.generation++,this.watch.reset(),this.cube.set(D()),this.renderer?.reset(this.cube()),this.undoStack.set([]),this.redoStack.set([]),this.trail.set([]),this.scrambleMoves.set([]),this.lastMove.set(null),this.assisted.set(!1),this.newRecord.set(!1),this.showResult.set(!1)}wait(e){return new Promise(n=>setTimeout(n,e))}initRenderer(){return K(this,null,function*(){let e=this.host()?.nativeElement;if(!e||!Te()){this.view.set(`no-webgl`);return}try{let{CubeRenderer:n}=yield import(`./chunk-Dq_n11tL.js`);if(this.destroyed)return;this.renderer=new n(e,this.cube(),{onMove:t=>this.turn(t),duration:()=>this.a11y.reduceMotion()?0:200}),this.view.set(`ready`)}catch(n){this.view.set(`error`)}})}static{this.ɵfac=function(n){return new(n||o)}}static{this.ɵcmp=sI({type:o,selectors:[[`app-cube`]],viewQuery:function(n,t){n&1&&Zp(t.host,ge,5),n&2&&wD()},decls:48,vars:33,consts:[[`host`,``],[`game`,`cube`,3,`content`,`snippets`],[`role`,`note`,1,`pg-alert`],[1,`pg-layout`],[1,`pg-stage`],[`role`,`status`,1,`pg-status`],[`tabindex`,`0`,`role`,`group`,`aria-describedby`,`cube-hint cube-summary`,1,`pg-focus`,`cube-view`,3,`keydown`],[1,`pg-overlay`],[`id`,`cube-hint`,1,`pg-hint`,`pg-desktop`],[`id`,`cube-summary`,`aria-live`,`polite`,1,`cube-sr`],[`role`,`group`,1,`cube-moves`],[`role`,`group`,1,`cube-moves`,`is-slices`],[1,`pg-panel`],[3,`items`],[1,`pg-toolbar`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`click`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`,`disabled`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`],[1,`cube-scramble`],[1,`cube-net-wrap`],[1,`cube-label`],[`role`,`img`,1,`cube-net`],[3,`class`],[1,`cube-demo`],[1,`pg-hint`],[`kind`,`win`,3,`playAgain`,`closed`,`open`,`heading`,`message`,`newRecord`],[`type`,`button`,1,`cube-move`,3,`title`,`disabled`],[`type`,`button`,1,`cube-move`,3,`click`,`title`,`disabled`]],template:function(n,t){if(n&1&&(gh(0)(1),yi(2,`app-game-page`,1),eD(3,be,2,1,`p`,2)(4,fe,2,1,`p`,2),yi(5,`div`,3)(6,`div`,4)(7,`p`,5),QD(8),Pc(),yi(9,`div`,6,0),qp(`keydown`,function(g){return t.onKeydown(g)}),eD(11,xe,2,1,`div`,7),Pc(),yi(12,`p`,8),QD(13),Pc(),yi(14,`p`,9),QD(15),Pc(),yi(16,`div`,10),iD(17,ye,2,0,null,null,oD),Pc(),yi(19,`div`,11),iD(20,we,2,0,null,null,oD),Pc()(),yi(22,`aside`,12),Vp(23,`app-game-stats`,13),yi(24,`div`,14)(25,`button`,15),qp(`click`,function(){return t.newScramble()}),QD(26),Pc(),yi(27,`button`,16),qp(`click`,function(){return t.reset()}),QD(28),Pc()(),yi(29,`div`,14)(30,`button`,17),qp(`click`,function(){return t.undo()}),QD(31),Pc(),yi(32,`button`,17),qp(`click`,function(){return t.redo()}),QD(33),Pc(),eD(34,Me,2,1,`button`,18),Pc(),eD(35,Se,5,2,`p`,19),yi(36,`figure`,20)(37,`figcaption`,21),QD(38),Pc(),yi(39,`div`,22),iD(40,De,3,2,`div`,23,oD),Pc()(),yi(42,`div`,24)(43,`button`,17),qp(`click`,function(){return t.demo()}),QD(44),Pc(),yi(45,`p`,25),QD(46),Pc()()()(),yi(47,`app-result-dialog`,26),qp(`playAgain`,function(){return t.newScramble()})(`closed`,function(){return t.showResult.set(!1)}),Pc()()),n&2){let a=tw(t.t());Pv();let g=tw(t.pg());Pv(),jp(`content`,t.content)(`snippets`,t.snippets),Pv(),nD(t.view()===`no-webgl`?3:t.view()===`error`?4:-1),Pv(5),lh(t.status()),Pv(),th(`is-hidden`,t.view()===`no-webgl`||t.view()===`error`),Fp(`aria-label`,a.view),Pv(2),nD(t.view()===`loading`?11:-1),Pv(2),lh(a.focusHint),Pv(2),lh(t.summary()),Pv(),Fp(`aria-label`,a.movesGroup),Pv(),sD(t.faces),Pv(2),Fp(`aria-label`,a.slicesGroup),Pv(),sD(t.slices),Pv(2),Fp(`aria-label`,g.controlsLabel),Pv(),jp(`items`,t.stats()),Pv(3),lh(a.scramble),Pv(2),lh(a.reset),Pv(2),jp(`disabled`,!t.undoStack().length||t.demoRunning()),Pv(),lh(a.undo),Pv(),jp(`disabled`,!t.redoStack().length||t.demoRunning()),Pv(),lh(a.redo),Pv(),nD(t.view()===`ready`?34:-1),Pv(),nD(t.scrambleText()?35:-1),Pv(3),lh(a.net),Pv(),Fp(`aria-label`,a.netLabel+`. `+a.faces(t.solvedCount())),Pv(),sD(t.netOrder),Pv(3),jp(`disabled`,!t.canDemo()),Pv(),lh(a.demoButton),Pv(2),lh(a.demoNote),Pv(),jp(`open`,t.showResult())(`heading`,a.solved)(`message`,t.resultMessage())(`newRecord`,t.newRecord())}},dependencies:[Ke,He,B$1],styles:[`.cube-view[_ngcontent-%COMP%]{position:relative;width:min(100%,520px);aspect-ratio:1;border-radius:var(--%NS%radius-lg);background:radial-gradient(circle at 50% 40%,var(--%NS%accent-soft),transparent 70%),var(--%NS%surface);border:1px solid var(--%NS%border);overflow:hidden;touch-action:none}.cube-view.is-hidden[_ngcontent-%COMP%]{display:none}.cube-view[_ngcontent-%COMP%]     .cube-canvas{display:block;width:100%;height:100%;cursor:grab}.cube-view[_ngcontent-%COMP%]     .cube-canvas:active{cursor:grabbing}.cube-sr[_ngcontent-%COMP%]{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.cube-moves[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));grid-auto-flow:column;grid-template-rows:repeat(3,auto);gap:6px;width:min(100%,520px)}.cube-moves.is-slices[_ngcontent-%COMP%]{grid-template-columns:repeat(3,minmax(0,1fr));width:min(50%,260px)}@media(max-width:480px){.cube-moves.is-slices[_ngcontent-%COMP%]{width:min(100%,260px)}}.cube-move[_ngcontent-%COMP%]{min-height:44px;padding:6px 0;border:1px solid var(--%NS%border-strong);border-radius:var(--%NS%radius-sm);background:var(--%NS%surface);color:var(--%NS%heading);font:600 1rem var(--%NS%font-mono);cursor:pointer}.cube-move[_ngcontent-%COMP%]:hover:not(:disabled){border-color:var(--%NS%accent);color:var(--%NS%accent)}.cube-move[_ngcontent-%COMP%]:disabled{opacity:.5;cursor:not-allowed}.cube-label[_ngcontent-%COMP%]{display:block;margin-bottom:6px;font-size:.78rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--%NS%text-soft)}.cube-scramble[_ngcontent-%COMP%]{margin:0}.cube-scramble[_ngcontent-%COMP%]   code[_ngcontent-%COMP%]{display:block;font-size:.9rem;line-height:1.6;color:var(--%NS%heading);word-spacing:.2em;white-space:normal}.cube-net-wrap[_ngcontent-%COMP%]{margin:0}.cube-net[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:3px;max-width:260px}.cube-net-face[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px}.at-U[_ngcontent-%COMP%]{grid-column:2;grid-row:1}.at-L[_ngcontent-%COMP%]{grid-column:1;grid-row:2}.at-F[_ngcontent-%COMP%]{grid-column:2;grid-row:2}.at-R[_ngcontent-%COMP%]{grid-column:3;grid-row:2}.at-B[_ngcontent-%COMP%]{grid-column:4;grid-row:2}.at-D[_ngcontent-%COMP%]{grid-column:2;grid-row:3}.cube-sticker[_ngcontent-%COMP%]{aspect-ratio:1;border-radius:2px;outline:1px solid rgb(0 0 0 / .35);outline-offset:-1px}.c-U[_ngcontent-%COMP%]{background:#f5f5f0}.c-D[_ngcontent-%COMP%]{background:#f2c80f}.c-F[_ngcontent-%COMP%]{background:#1f9d55}.c-B[_ngcontent-%COMP%]{background:#2563eb}.c-R[_ngcontent-%COMP%]{background:#d63c3c}.c-L[_ngcontent-%COMP%]{background:#f07c1b}.cube-demo[_ngcontent-%COMP%]{display:grid;gap:6px}.cube-demo[_ngcontent-%COMP%]   .pg-hint[_ngcontent-%COMP%]{margin:0;text-align:left}`]})}}return o})();export{Xe as CubeComponent,w as a,i,R as n,h as r,M as t};