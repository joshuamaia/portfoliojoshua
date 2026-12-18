import { L, Lang } from '../../../i18n/i18n';
import { LabGuide } from '../../lab.model';
import { PathAlgorithm } from './grid';
import { SearchAlgorithm } from './search';
import { Dataset, SortAlgorithm } from './sorting';

export type AlgorithmId = SortAlgorithm | SearchAlgorithm | PathAlgorithm;

export interface AlgorithmInfo {
  name: L;
  best: string;
  average: string;
  worst: string;
  space: string;
  stable?: boolean;
  explanation: L;
  pseudocode: L;
}

const EN_PSEUDO: Record<AlgorithmId, string> = {
  bubble: `for end from n-1 down to 1:
  swapped = false
  for j from 0 to end-1:
    if a[j+1] < a[j]: swap(j, j+1); swapped = true
  if not swapped: stop`,
  selection: `for i from 0 to n-2:
  min = i
  for j from i+1 to n-1:
    if a[j] < a[min]: min = j
  swap(i, min)`,
  insertion: `for i from 1 to n-1:
  j = i
  while j > 0 and a[j] < a[j-1]:
    swap(j, j-1); j = j - 1`,
  merge: `sort(lo, hi):
  if hi - lo < 1: return
  mid = (lo + hi) / 2
  sort(lo, mid); sort(mid+1, hi)
  merge(lo, mid, hi)   // take from the right only if smaller`,
  quick: `sort(lo, hi):
  swap(mid, hi); pivot = a[hi]
  i = lo
  for j from lo to hi-1:
    if a[j] < pivot: swap(i, j); i = i + 1
  swap(i, hi)              // pivot in its final place
  sort(lo, i-1); sort(i+1, hi)`,
  heap: `for i from n/2-1 down to 0: siftDown(i, n)
for end from n-1 down to 1:
  swap(0, end)
  siftDown(0, end)
siftDown(i, end): swap with the larger child while it is larger`,
  linear: `for i from 0 to n-1:
  if a[i] == target: return i
return -1`,
  binary: `lo = 0; hi = n-1; found = -1
while lo <= hi:
  mid = lo + (hi - lo) / 2
  if a[mid] == target: found = mid; hi = mid - 1
  else if a[mid] < target: lo = mid + 1
  else: hi = mid - 1
return found`,
  bfs: `queue = [start]; seen = {start}
while queue not empty:
  node = queue.remove()
  if node == end: stop
  for each unseen neighbor v:
    seen += v; parent[v] = node; queue.add(v)`,
  dfs: `stack = [start]
while stack not empty:
  node = stack.pop()
  if node seen: continue
  seen += node
  if node == end: stop
  push unseen neighbors (parent[v] = node)`,
  dijkstra: `dist[start] = 0; queue.push(start, 0)
while queue not empty:
  node = queue.popMin()
  if node closed: continue
  close node; if node == end: stop
  for each neighbor v:
    d = dist[node] + cost(v)
    if d < dist[v]: dist[v] = d; parent[v] = node; queue.push(v, d)`,
  astar: `same as Dijkstra, with priority:
  f(v) = dist[v] + h(v)
  h(v) = |row(v) - row(end)| + |col(v) - col(end)|`,
};

export const ALGORITHM_INFO: Record<AlgorithmId, AlgorithmInfo> = {
  bubble: {
    name: { pt: 'Bubble Sort', en: 'Bubble Sort' },
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    stable: true,
    explanation: {
      pt: 'Percorre o vetor trocando pares vizinhos fora de ordem; a cada passada o maior valor restante "borbulha" para o fim. Se uma passada não troca nada, o vetor já está ordenado.',
      en: 'Walks the array swapping out-of-order neighbors; each pass "bubbles" the largest remaining value to the end. If a pass swaps nothing, the array is already sorted.',
    },
    pseudocode: { pt: `para fim de n-1 até 1:
  trocou = falso
  para j de 0 até fim-1:
    se a[j+1] < a[j]: troca(j, j+1); trocou = verdadeiro
  se não trocou: pare`, en: EN_PSEUDO.bubble },
  },
  selection: {
    name: { pt: 'Selection Sort', en: 'Selection Sort' },
    best: 'O(n²)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    stable: false,
    explanation: {
      pt: 'Encontra o menor elemento da parte não ordenada e o coloca na próxima posição. Faz sempre n(n−1)/2 comparações, mas no máximo n−1 trocas.',
      en: 'Finds the smallest element of the unsorted part and puts it in the next position. Always makes n(n−1)/2 comparisons, but at most n−1 swaps.',
    },
    pseudocode: { pt: `para i de 0 até n-2:
  min = i
  para j de i+1 até n-1:
    se a[j] < a[min]: min = j
  troca(i, min)`, en: EN_PSEUDO.selection },
  },
  insertion: {
    name: { pt: 'Insertion Sort', en: 'Insertion Sort' },
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    stable: true,
    explanation: {
      pt: 'Insere cada elemento na posição correta da parte já ordenada à esquerda. Muito eficiente para vetores pequenos ou quase ordenados.',
      en: 'Inserts each element into the right place in the sorted part on its left. Very efficient for small or nearly sorted arrays.',
    },
    pseudocode: { pt: `para i de 1 até n-1:
  j = i
  enquanto j > 0 e a[j] < a[j-1]:
    troca(j, j-1); j = j - 1`, en: EN_PSEUDO.insertion },
  },
  merge: {
    name: { pt: 'Merge Sort', en: 'Merge Sort' },
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(n)',
    stable: true,
    explanation: {
      pt: 'Divide o vetor ao meio recursivamente e intercala as metades ordenadas usando um vetor auxiliar. Tempo garantido, ao custo de memória extra.',
      en: 'Recursively splits the array in half and merges the sorted halves using an auxiliary array. Guaranteed time, at the cost of extra memory.',
    },
    pseudocode: { pt: `ordena(lo, hi):
  se hi - lo < 1: retorne
  meio = (lo + hi) / 2
  ordena(lo, meio); ordena(meio+1, hi)
  intercala(lo, meio, hi)   // pega da direita só se for menor`, en: EN_PSEUDO.merge },
  },
  quick: {
    name: { pt: 'Quick Sort', en: 'Quick Sort' },
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n²)',
    space: 'O(log n)',
    stable: false,
    explanation: {
      pt: 'Escolhe um pivô (aqui, o elemento do meio), particiona menores à esquerda e maiores à direita (Lomuto) e repete em cada lado. O pivô termina na posição final.',
      en: 'Picks a pivot (here, the middle element), partitions smaller values left and larger right (Lomuto) and repeats on each side. The pivot ends in its final position.',
    },
    pseudocode: { pt: `ordena(lo, hi):
  troca(meio, hi); pivô = a[hi]
  i = lo
  para j de lo até hi-1:
    se a[j] < pivô: troca(i, j); i = i + 1
  troca(i, hi)              // pivô no lugar certo
  ordena(lo, i-1); ordena(i+1, hi)`, en: EN_PSEUDO.quick },
  },
  heap: {
    name: { pt: 'Heap Sort', en: 'Heap Sort' },
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(1)',
    stable: false,
    explanation: {
      pt: 'Transforma o vetor em um max-heap e, repetidamente, move a raiz (maior valor) para o fim e restaura o heap no restante.',
      en: 'Turns the array into a max-heap, then repeatedly moves the root (largest value) to the end and restores the heap on the rest.',
    },
    pseudocode: { pt: `para i de n/2-1 até 0: afunda(i, n)
para fim de n-1 até 1:
  troca(0, fim)
  afunda(0, fim)
afunda(i, fim): troca com o maior filho enquanto ele for maior`, en: EN_PSEUDO.heap },
  },
  linear: {
    name: { pt: 'Busca linear', en: 'Linear search' },
    best: 'O(1)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(1)',
    explanation: {
      pt: 'Compara o alvo com cada elemento, do início ao fim. Funciona com dados em qualquer ordem.',
      en: 'Compares the target with each element, from start to end. Works on data in any order.',
    },
    pseudocode: { pt: `para i de 0 até n-1:
  se a[i] == alvo: retorne i
retorne -1`, en: EN_PSEUDO.linear },
  },
  binary: {
    name: { pt: 'Busca binária', en: 'Binary search' },
    best: 'O(1)',
    average: 'O(log n)',
    worst: 'O(log n)',
    space: 'O(1)',
    explanation: {
      pt: 'Exige dados ordenados: compara o alvo com o meio do intervalo e descarta a metade que não pode contê-lo. Aqui, continua à esquerda ao encontrar, para devolver a primeira ocorrência.',
      en: 'Requires sorted data: compares the target with the middle of the range and discards the half that cannot hold it. Here it keeps going left after a hit, to return the first occurrence.',
    },
    pseudocode: { pt: `lo = 0; hi = n-1; achou = -1
enquanto lo <= hi:
  meio = lo + (hi - lo) / 2
  se a[meio] == alvo: achou = meio; hi = meio - 1
  senão se a[meio] < alvo: lo = meio + 1
  senão: hi = meio - 1
retorne achou`, en: EN_PSEUDO.binary },
  },
  bfs: {
    name: { pt: 'Busca em largura (BFS)', en: 'Breadth-first search (BFS)' },
    best: 'O(V + E)',
    average: 'O(V + E)',
    worst: 'O(V + E)',
    space: 'O(V)',
    explanation: {
      pt: 'Explora por camadas com uma fila. Em grafos sem peso, encontra o caminho com menos passos; ignora o custo das células com peso.',
      en: 'Explores in layers with a queue. On unweighted graphs it finds the path with the fewest steps; it ignores the cost of weighted cells.',
    },
    pseudocode: { pt: `fila = [início]; visto = {início}
enquanto fila não vazia:
  nó = fila.remove()
  se nó == fim: pare
  para cada vizinho v não visto:
    visto += v; pai[v] = nó; fila.adiciona(v)`, en: EN_PSEUDO.bfs },
  },
  dfs: {
    name: { pt: 'Busca em profundidade (DFS)', en: 'Depth-first search (DFS)' },
    best: 'O(V + E)',
    average: 'O(V + E)',
    worst: 'O(V + E)',
    space: 'O(V)',
    explanation: {
      pt: 'Segue um caminho até não poder mais e então retrocede (pilha). Encontra um caminho, mas não garante o mais curto.',
      en: 'Follows a path as far as possible, then backtracks (stack). It finds a path, but not necessarily the shortest.',
    },
    pseudocode: { pt: `pilha = [início]
enquanto pilha não vazia:
  nó = pilha.remove()
  se nó visto: continue
  visto += nó
  se nó == fim: pare
  empilha os vizinhos não vistos (pai[v] = nó)`, en: EN_PSEUDO.dfs },
  },
  dijkstra: {
    name: { pt: 'Dijkstra', en: 'Dijkstra' },
    best: 'O((V + E) log V)',
    average: 'O((V + E) log V)',
    worst: 'O((V + E) log V)',
    space: 'O(V)',
    explanation: {
      pt: 'Expande sempre o nó com menor custo acumulado (fila de prioridade). Encontra o caminho de menor custo com pesos não negativos.',
      en: 'Always expands the node with the lowest accumulated cost (priority queue). Finds the cheapest path with non-negative weights.',
    },
    pseudocode: { pt: `dist[início] = 0; fila.push(início, 0)
enquanto fila não vazia:
  nó = fila.popMenor()
  se nó fechado: continue
  fecha nó; se nó == fim: pare
  para cada vizinho v:
    d = dist[nó] + custo(v)
    se d < dist[v]: dist[v] = d; pai[v] = nó; fila.push(v, d)`, en: EN_PSEUDO.dijkstra },
  },
  astar: {
    name: { pt: 'A* (A-estrela)', en: 'A* (A-star)' },
    best: 'O(E)',
    average: 'O((V + E) log V)',
    worst: 'O((V + E) log V)',
    space: 'O(V)',
    explanation: {
      pt: 'Como Dijkstra, mas prioriza custo acumulado + estimativa até o fim (distância de Manhattan). A estimativa nunca superestima, então o caminho continua ótimo, visitando menos nós.',
      en: 'Like Dijkstra, but prioritizes accumulated cost + an estimate to the goal (Manhattan distance). The estimate never overestimates, so the path stays optimal while visiting fewer nodes.',
    },
    pseudocode: { pt: `igual a Dijkstra, com prioridade:
  f(v) = dist[v] + h(v)
  h(v) = |linha(v) - linha(fim)| + |coluna(v) - coluna(fim)|`, en: EN_PSEUDO.astar },
  },
};

const pt = {
  tabsLabel: 'Tipo de algoritmo',
  tabs: { sorting: 'Ordenação', search: 'Busca', graphs: 'Grafos' },
  algorithm: 'Algoritmo',
  size: 'Tamanho',
  dataset: 'Dados',
  datasets: { random: 'Aleatórios', nearly: 'Quase ordenados', reversed: 'Invertidos', few: 'Poucos valores distintos' } satisfies Record<Dataset, string>,
  randomize: 'Novos dados',
  comparisons: 'Comparações',
  moves: 'Trocas/escritas',
  visited: 'Nós visitados',
  algoTime: 'Tempo do algoritmo',
  runsNote: (runs: number) => `Tempo do algoritmo: média de ${runs} execuções reais sem animação nem registro de passos.`,
  complexity: 'Complexidade',
  best: 'Melhor',
  average: 'Médio',
  worst: 'Pior',
  space: 'Espaço',
  stable: 'Estável',
  yes: 'sim',
  no: 'não',
  explanation: 'Como funciona',
  pseudocode: 'Pseudocódigo',
  legend: 'Legenda',
  legendCompare: 'comparando',
  legendMove: 'movendo',
  legendPivot: 'pivô',
  legendSorted: 'posição final',
  legendRange: 'intervalo ativo',
  legendFound: 'encontrado',
  barsLabel: (name: string, n: number) => `Vetor de ${n} valores sendo ordenado por ${name}`,
  sortDone: (c: number, m: number) => `Ordenação concluída: ${c} comparações e ${m} trocas/escritas.`,
  stepCompare: (i: number, j: number, a: number, b: number) => `Compara a[${i}] = ${a} com a[${j}] = ${b}`,
  stepSwap: (i: number, j: number) => `Troca a[${i}] e a[${j}]`,
  stepWrite: (i: number, v: number) => `Escreve ${v} em a[${i}]`,
  stepPivot: (i: number, v: number) => `Pivô: a[${i}] = ${v}`,
  stepSorted: (i: number) => `a[${i}] está na posição final`,
  target: 'Valor procurado',
  targetPresent: 'Alvo existente',
  targetAbsent: 'Alvo ausente',
  sortedNote: 'A busca binária usa os mesmos valores, ordenados.',
  found: (i: number) => `Encontrado na posição ${i}.`,
  notFound: 'Valor não encontrado.',
  arrayLabel: (n: number) => `Vetor de ${n} valores`,
  tool: 'Ferramenta',
  tools: { wall: 'Parede', weight: `Peso`, start: 'Início', end: 'Fim', erase: 'Apagar' },
  maze: 'Gerar labirinto',
  randomWeights: 'Pesos aleatórios',
  clearWalls: 'Limpar grade',
  gridSize: 'Grade',
  sizes: { small: 'Pequena (15 × 31)', large: 'Grande (21 × 41)' },
  gridLabel: 'Grade do grafo. Setas movem o cursor; Espaço ou Enter aplica a ferramenta.',
  cell: (r: number, c: number, kind: string) => `Linha ${r + 1}, coluna ${c + 1}: ${kind}`,
  cellKinds: { empty: 'livre', wall: 'parede', weight: 'peso', start: 'início', end: 'fim' },
  pathLength: 'Passos do caminho',
  pathCost: 'Custo do caminho',
  noPath: 'Não há caminho entre início e fim.',
  pathDone: (visited: number, steps: number, cost: number) => `Caminho encontrado: ${steps} passos, custo ${cost}, ${visited} nós visitados.`,
  weightNote: (heavy: number) => `Células com peso custam ${heavy}; as demais custam 1. BFS e DFS ignoram pesos.`,
  gridHelp: 'Clique ou arraste na grade para aplicar a ferramenta. No teclado: foque a grade, use as setas e Espaço.',
  legendWall: 'parede',
  legendWeight: 'peso',
  legendVisited: 'visitado',
  legendPath: 'caminho',
};

export type AlgorithmText = typeof pt;

const en: AlgorithmText = {
  tabsLabel: 'Algorithm type',
  tabs: { sorting: 'Sorting', search: 'Search', graphs: 'Graphs' },
  algorithm: 'Algorithm',
  size: 'Size',
  dataset: 'Data',
  datasets: { random: 'Random', nearly: 'Nearly sorted', reversed: 'Reversed', few: 'Few distinct values' },
  randomize: 'New data',
  comparisons: 'Comparisons',
  moves: 'Swaps/writes',
  visited: 'Visited nodes',
  algoTime: 'Algorithm time',
  runsNote: (runs: number) => `Algorithm time: average of ${runs} real runs without animation or step recording.`,
  complexity: 'Complexity',
  best: 'Best',
  average: 'Average',
  worst: 'Worst',
  space: 'Space',
  stable: 'Stable',
  yes: 'yes',
  no: 'no',
  explanation: 'How it works',
  pseudocode: 'Pseudocode',
  legend: 'Legend',
  legendCompare: 'comparing',
  legendMove: 'moving',
  legendPivot: 'pivot',
  legendSorted: 'final position',
  legendRange: 'active range',
  legendFound: 'found',
  barsLabel: (name: string, n: number) => `Array of ${n} values being sorted by ${name}`,
  sortDone: (c: number, m: number) => `Sorting finished: ${c} comparisons and ${m} swaps/writes.`,
  stepCompare: (i: number, j: number, a: number, b: number) => `Compare a[${i}] = ${a} with a[${j}] = ${b}`,
  stepSwap: (i: number, j: number) => `Swap a[${i}] and a[${j}]`,
  stepWrite: (i: number, v: number) => `Write ${v} to a[${i}]`,
  stepPivot: (i: number, v: number) => `Pivot: a[${i}] = ${v}`,
  stepSorted: (i: number) => `a[${i}] is in its final position`,
  target: 'Target value',
  targetPresent: 'Existing target',
  targetAbsent: 'Missing target',
  sortedNote: 'Binary search uses the same values, sorted.',
  found: (i: number) => `Found at position ${i}.`,
  notFound: 'Value not found.',
  arrayLabel: (n: number) => `Array of ${n} values`,
  tool: 'Tool',
  tools: { wall: 'Wall', weight: 'Weight', start: 'Start', end: 'End', erase: 'Erase' },
  maze: 'Generate maze',
  randomWeights: 'Random weights',
  clearWalls: 'Clear grid',
  gridSize: 'Grid',
  sizes: { small: 'Small (15 × 31)', large: 'Large (21 × 41)' },
  gridLabel: 'Graph grid. Arrow keys move the cursor; Space or Enter applies the tool.',
  cell: (r: number, c: number, kind: string) => `Row ${r + 1}, column ${c + 1}: ${kind}`,
  cellKinds: { empty: 'empty', wall: 'wall', weight: 'weight', start: 'start', end: 'end' },
  pathLength: 'Path steps',
  pathCost: 'Path cost',
  noPath: 'There is no path between start and end.',
  pathDone: (visited: number, steps: number, cost: number) => `Path found: ${steps} steps, cost ${cost}, ${visited} visited nodes.`,
  weightNote: (heavy: number) => `Weighted cells cost ${heavy}; the others cost 1. BFS and DFS ignore weights.`,
  gridHelp: 'Click or drag on the grid to apply the tool. With a keyboard: focus the grid, use the arrows and Space.',
  legendWall: 'wall',
  legendWeight: 'weight',
  legendVisited: 'visited',
  legendPath: 'path',
};

export const ALGORITHM_TEXT: Record<Lang, AlgorithmText> = { 'pt-BR': pt, en };

export const ALGORITHM_GUIDE: LabGuide = {
  steps: [
    { pt: 'Escolha a aba (ordenação, busca ou grafos) e o algoritmo.', en: 'Pick the tab (sorting, search or graphs) and the algorithm.' },
    { pt: 'Ajuste tamanho, dados e velocidade; "Executar" anima, "Passo" avança um passo por vez e "Concluir" pula para o fim.', en: 'Adjust size, data and speed; "Run" animates, "Step" advances one step at a time and "Finish" jumps to the end.' },
    { pt: 'Nos grafos, desenhe paredes e pesos, mova início e fim ou gere um labirinto.', en: 'On graphs, draw walls and weights, move start and end or generate a maze.' },
    { pt: 'Compare contadores, tempo do algoritmo e complexidade entre algoritmos com os mesmos dados.', en: 'Compare counters, algorithm time and complexity across algorithms on the same data.' },
  ],
  concepts: [
    {
      title: { pt: 'Execução real, animação reproduzida', en: 'Real execution, replayed animation' },
      text: {
        pt: 'Cada algoritmo roda de verdade sobre os dados e registra comparações, trocas e visitas. A animação apenas reproduz esses passos no ritmo escolhido.',
        en: 'Each algorithm really runs on the data and records comparisons, swaps and visits. The animation only replays those steps at the chosen pace.',
      },
    },
    {
      title: { pt: 'Tempo do algoritmo × tempo de animação', en: 'Algorithm time vs animation time' },
      text: {
        pt: 'O tempo do algoritmo é medido em execuções sem registro de passos, repetidas para reduzir ruído. O tempo de animação conta só enquanto a animação toca.',
        en: 'Algorithm time is measured on runs without step recording, repeated to reduce noise. Animation time only counts while the animation plays.',
      },
    },
    {
      title: { pt: 'Notação O', en: 'Big-O notation' },
      text: {
        pt: 'Descreve como o custo cresce com a entrada. Compare Bubble Sort (O(n²)) e Merge Sort (O(n log n)) com 100 valores: a diferença de comparações é visível.',
        en: 'Describes how cost grows with input size. Compare Bubble Sort (O(n²)) and Merge Sort (O(n log n)) with 100 values: the difference in comparisons is visible.',
      },
    },
    {
      title: { pt: 'Heurística admissível', en: 'Admissible heuristic' },
      text: {
        pt: 'O A* usa a distância de Manhattan, que nunca supera o custo real (o menor custo por célula é 1). Por isso encontra o mesmo custo que Dijkstra, visitando menos nós.',
        en: 'A* uses Manhattan distance, which never exceeds the real cost (the minimum cell cost is 1). So it finds the same cost as Dijkstra while visiting fewer nodes.',
      },
    },
  ],
  realVsSimulated: {
    pt: 'Tudo é real: as implementações em TypeScript ordenam, buscam e percorrem os dados exibidos. Só o ritmo da animação é artificial. Os tempos dependem do seu dispositivo e do navegador.',
    en: 'Everything is real: the TypeScript implementations sort, search and traverse the data shown. Only the animation pace is artificial. Timings depend on your device and browser.',
  },
};
