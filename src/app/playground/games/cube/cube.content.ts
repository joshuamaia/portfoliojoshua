import { Lang } from '../../../i18n/i18n';
import { GameContent } from '../../game.model';

const pt = {
  view: 'Cubo 3D. Arraste uma peça para girar a camada; arraste fora do cubo para girar a câmera.',
  loading: 'Carregando o cubo 3D…',
  loadError: 'Não foi possível iniciar a visualização 3D. Os botões e a planificação continuam funcionando.',
  idle: 'Embaralhe para começar uma tentativa cronometrada.',
  scrambled: 'Embaralhado! O cronômetro começa no seu primeiro movimento.',
  solving: 'Resolvendo…',
  solved: 'Cubo resolvido!',
  demo: 'Demonstração: reproduzindo a sequência inversa…',
  demoDone: 'Demonstração concluída. Embaralhe para uma nova tentativa.',
  scramble: 'Embaralhar',
  reset: 'Reiniciar',
  undo: 'Desfazer',
  redo: 'Refazer',
  resetView: 'Centralizar vista',
  demoButton: 'Demonstração: sequência inversa',
  demoNote:
    'A demonstração apenas desfaz, em ordem inversa, os movimentos aplicados desde o cubo resolvido. Não é um resolvedor para posições arbitrárias e a tentativa deixa de valer recorde.',
  moves: 'Movimentos',
  movesGroup: 'Movimentos do cubo',
  lastMove: (m: string) => `Último movimento: ${m}`,
  faces: (n: number) => `Faces resolvidas: ${n} de 6`,
  scrambleLabel: 'Embaralhamento',
  net: 'Planificação 2D',
  netLabel: 'Planificação das seis faces do cubo',
  faceNames: {
    U: 'Cima (U)',
    D: 'Baixo (D)',
    L: 'Esquerda (L)',
    R: 'Direita (R)',
    F: 'Frente (F)',
    B: 'Trás (B)',
    M: 'Meio vertical (M), no sentido de L',
    E: 'Meio horizontal (E), no sentido de D',
    S: 'Meio frontal (S), no sentido de F',
  },
  slicesGroup: 'Movimentos das camadas do meio',
  moveLabel: (face: string, turns: number) =>
    `${face}: ${turns === 2 ? 'meia volta' : turns === 1 ? 'horário' : 'anti-horário'}`,
  winMessage: (time: string, moves: number) => `Tempo ${time} em ${moves} ${moves === 1 ? 'movimento' : 'movimentos'}.`,
  focusHint: 'Clique no cubo para usar o teclado.',
};

type Text = typeof pt;

const en: Text = {
  view: '3D cube. Drag a piece to turn its layer; drag outside the cube to orbit the camera.',
  loading: 'Loading the 3D cube…',
  loadError: 'The 3D view could not start. The buttons and the 2D net still work.',
  idle: 'Scramble to start a timed attempt.',
  scrambled: 'Scrambled! The timer starts on your first move.',
  solving: 'Solving…',
  solved: 'Cube solved!',
  demo: 'Demo: replaying the inverse sequence…',
  demoDone: 'Demo finished. Scramble for a new attempt.',
  scramble: 'Scramble',
  reset: 'Reset',
  undo: 'Undo',
  redo: 'Redo',
  resetView: 'Reset view',
  demoButton: 'Demo: inverse sequence',
  demoNote:
    'The demo only undoes, in reverse order, the moves applied since the cube was solved. It is not a solver for arbitrary positions, and the attempt no longer counts for records.',
  moves: 'Moves',
  movesGroup: 'Cube moves',
  lastMove: (m: string) => `Last move: ${m}`,
  faces: (n: number) => `Solved faces: ${n} of 6`,
  scrambleLabel: 'Scramble',
  net: '2D net',
  netLabel: 'Net of the six cube faces',
  faceNames: {
    U: 'Up (U)',
    D: 'Down (D)',
    L: 'Left (L)',
    R: 'Right (R)',
    F: 'Front (F)',
    B: 'Back (B)',
    M: 'Middle (M), turning like L',
    E: 'Equator (E), turning like D',
    S: 'Standing (S), turning like F',
  },
  slicesGroup: 'Middle layer moves',
  moveLabel: (face: string, turns: number) => `${face}: ${turns === 2 ? 'half turn' : turns === 1 ? 'clockwise' : 'counterclockwise'}`,
  winMessage: (time: string, moves: number) => `Time ${time} in ${moves} ${moves === 1 ? 'move' : 'moves'}.`,
  focusHint: 'Click the cube to use the keyboard.',
};

export const CUBE_TEXT: Record<Lang, Text> = { 'pt-BR': pt, en };

export const CUBE_CONTENT: GameContent = {
  instructions: {
    steps: [
      { pt: 'Embaralhe o cubo e devolva cada face a uma única cor.', en: 'Scramble the cube and bring every face back to a single color.' },
      {
        pt: 'Notação: U (cima), D (baixo), L (esquerda), R (direita), F (frente) e B (trás). A letra sozinha gira a face 90° no sentido horário olhando para ela; com apóstrofo (′) gira no anti-horário; com 2, meia volta.',
        en: 'Notation: U (up), D (down), L (left), R (right), F (front) and B (back). The letter alone turns that face 90° clockwise as seen from it; with a prime (′) counterclockwise; with 2, a half turn.',
      },
      {
        pt: 'Camadas do meio: M (entre L e R, no mesmo sentido de L), E (entre U e D, no sentido de D) e S (entre F e B, no sentido de F). Elas também movem os centros.',
        en: 'Middle layers: M (between L and R, turning like L), E (between U and D, turning like D) and S (between F and B, turning like F). They also move the centers.',
      },
      { pt: 'O cronômetro começa no primeiro movimento depois do embaralhamento. Desfazer e refazer continuam contando tempo.', en: 'The timer starts on the first move after scrambling. Undo and redo keep the clock running.' },
      {
        pt: 'A demonstração reproduz a sequência inversa dos movimentos feitos: é um recurso didático, não um resolvedor universal.',
        en: 'The demo replays the inverse of the moves made: it is a teaching aid, not a universal solver.',
      },
    ],
    controls: [
      { keys: { pt: 'Arrastar uma peça', en: 'Drag a piece' }, action: { pt: 'Girar a camada nessa direção', en: 'Turn that layer in that direction' } },
      { keys: { pt: 'Arrastar fora do cubo', en: 'Drag outside the cube' }, action: { pt: 'Girar a câmera (não altera o cubo)', en: 'Orbit the camera (does not change the cube)' } },
      { keys: { pt: 'U D L R F B', en: 'U D L R F B' }, action: { pt: 'Girar a face no sentido horário', en: 'Turn the face clockwise' } },
      { keys: { pt: 'M E S', en: 'M E S' }, action: { pt: 'Girar a camada do meio', en: 'Turn the middle layer' } },
      { keys: { pt: 'Shift + letra', en: 'Shift + letter' }, action: { pt: 'Girar no sentido anti-horário', en: 'Turn counterclockwise' } },
      { keys: { pt: 'Ctrl + Z / Ctrl + Y', en: 'Ctrl + Z / Ctrl + Y' }, action: { pt: 'Desfazer / refazer', en: 'Undo / redo' } },
      { keys: { pt: 'Botões de movimento', en: 'Move buttons' }, action: { pt: 'Todos os 27 movimentos, inclusive camadas do meio e meia volta', en: 'All 27 moves, including middle layers and half turns' } },
    ],
  },
  behind: {
    objective: {
      pt: 'Mostrar um modelo matemático real do cubo (posições e orientações como matrizes de rotação), separado da renderização 3D em Three.js, com verificações de invariantes do grupo do cubo.',
      en: 'Show a real mathematical model of the cube (positions and orientations as rotation matrices), separate from the Three.js 3D rendering, with checks of the cube group invariants.',
    },
    technologies: ['Angular', 'TypeScript', 'Three.js', 'WebGL', 'OrbitControls', 'Quaternions', 'Signals', 'localStorage'],
    algorithms: [
      { pt: 'Rotações de 90° por matrizes inteiras (cos = 0, sen = ±1): nenhum erro de ponto flutuante se acumula.', en: '90° rotations with integer matrices (cos = 0, sin = ±1): no floating-point error accumulates.' },
      { pt: 'Embaralhamento com movimentos válidos, sem repetir a face anterior nem girar três vezes o mesmo eixo.', en: 'Scrambling with legal moves, never repeating the previous face or turning the same axis three times in a row.' },
      {
        pt: 'Invariantes de solvabilidade, medidos em relação aos centros: torção dos cantos ≡ 0 (mod 3), inversão das arestas ≡ 0 (mod 2) e paridades iguais das permutações de cantos e arestas.',
        en: 'Solvability invariants, measured relative to the centers: corner twist ≡ 0 (mod 3), edge flip ≡ 0 (mod 2) and equal parity of the corner and edge permutations.',
      },
      { pt: 'Sequência inversa com simplificação de movimentos consecutivos da mesma face.', en: 'Inverse sequence with simplification of consecutive moves of the same face.' },
      { pt: 'Arrasto para movimento: projeção das direções tangentes na tela e eixo de giro pelo produto vetorial normal × direção.', en: 'Drag to move: tangent directions projected to the screen and the turn axis from the cross product normal × direction.' },
    ],
    dataStructures: [
      { pt: '26 peças com posição (vetor inteiro) e orientação (matriz 3×3).', en: '26 pieces with a position (integer vector) and orientation (3×3 matrix).' },
      { pt: 'Representação em 54 etiquetas (ordem U R F D L B) para detectar a solução e desenhar a planificação.', en: '54-sticker representation (U R F D L B order) to detect the solution and draw the net.' },
      { pt: 'Pilhas de desfazer/refazer e fila de animações.', en: 'Undo/redo stacks and an animation queue.' },
    ],
    challenges: [
      { pt: 'Separar estado e visualização: a câmera gira só a vista; o estado lógico é a única fonte de verdade.', en: 'Separating state and view: the camera only moves the view; the logical state is the single source of truth.' },
      { pt: 'Movimentos simultâneos: cada giro entra numa fila e é animado por vez; ao fim, as peças são reposicionadas a partir do estado lógico.', en: 'Simultaneous moves: each turn goes into a queue and is animated in turn; afterwards the pieces are repositioned from the logical state.' },
      { pt: 'Carregar o Three.js só nesta rota (import dinâmico) e liberar geometrias, materiais e contexto WebGL ao sair.', en: 'Loading Three.js only on this route (dynamic import) and releasing geometries, materials and the WebGL context on leave.' },
    ],
    architecture: {
      pt: 'cube.logic.ts contém o modelo e as regras (funções puras, sem Three.js); cube.renderer.ts monta a cena, anima as camadas e converte arrastos em movimentos; o componente mantém histórico, cronômetro, teclado e recordes.',
      en: 'cube.logic.ts holds the model and rules (pure functions, no Three.js); cube.renderer.ts builds the scene, animates layers and turns drags into moves; the component keeps history, timer, keyboard and records.',
    },
    complexity: [
      { operation: { pt: 'Aplicar um movimento', en: 'Apply a move' }, cost: 'O(26)' },
      { operation: { pt: 'Verificar se está resolvido', en: 'Check solved' }, cost: 'O(54)' },
      { operation: { pt: 'Verificar invariantes', en: 'Check invariants' }, cost: 'O(n²), n = 20 peças' },
      { operation: { pt: 'Sequência inversa', en: 'Inverse sequence' }, cost: 'O(m), m = movimentos' },
    ],
    snippets: [
      { id: 'rotation-matrix', title: { pt: 'Matrizes de rotação inteiras', en: 'Integer rotation matrices' } },
      { id: 'apply-move', title: { pt: 'Aplicação de um movimento', en: 'Applying a move' } },
      { id: 'facelets', title: { pt: 'Etiquetas e detecção da solução', en: 'Stickers and solved detection' } },
      { id: 'invariants', title: { pt: 'Invariantes de solvabilidade', en: 'Solvability invariants' } },
      { id: 'scramble', title: { pt: 'Embaralhamento válido', en: 'Legal scramble' } },
      { id: 'inverse-sequence', title: { pt: 'Sequência inversa simplificada', en: 'Simplified inverse sequence' } },
      { id: 'sync-meshes', title: { pt: 'Estado lógico → peças 3D', en: 'Logical state → 3D pieces' } },
      { id: 'animate-layer', title: { pt: 'Animação da camada com quatérnios', en: 'Layer animation with quaternions' } },
      { id: 'drag-to-move', title: { pt: 'Arrasto convertido em movimento', en: 'Turning a drag into a move' } },
    ],
  },
};
