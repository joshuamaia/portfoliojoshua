import { LabId, LabInfo } from './lab.model';

/** Os seis laboratórios, na ordem exibida na página principal */
export const LABS: LabInfo[] = [
  {
    id: 'algorithms',
    name: { pt: 'Algorithm Lab', en: 'Algorithm Lab' },
    description: {
      pt: 'Ordenação, busca e caminhos em grafos executados passo a passo, com comparações, movimentações e tempo real de processamento.',
      en: 'Sorting, searching and graph pathfinding executed step by step, with comparisons, moves and real processing time.',
    },
    complexity: 'intermediate',
    concepts: ['Quick Sort', 'Heap Sort', { pt: 'Busca binária', en: 'Binary search' }, 'Dijkstra', 'A*'],
  },
  {
    id: 'architecture',
    name: { pt: 'Architecture Lab', en: 'Architecture Lab' },
    description: {
      pt: 'Simulador de sistemas distribuídos: balanceamento, filas, cache, falhas, retentativas e Circuit Breaker, com métricas derivadas dos eventos.',
      en: 'Distributed systems simulator: load balancing, queues, caching, failures, retries and Circuit Breaker, with metrics derived from events.',
    },
    complexity: 'advanced',
    concepts: ['Load Balancer', 'Circuit Breaker', 'Cache Aside', { pt: 'Mensageria', en: 'Messaging' }, { pt: 'Simulação de eventos', en: 'Event simulation' }],
    simulated: true,
  },
  {
    id: 'sql',
    name: { pt: 'SQL Playground', en: 'SQL Playground' },
    description: {
      pt: 'SQLite real em WebAssembly, dentro de um Web Worker: base de e-commerce fictícia, exemplos prontos e desafios validados pelo resultado.',
      en: 'Real SQLite in WebAssembly, inside a Web Worker: a fictional e-commerce database, ready-made examples and challenges validated by their result.',
    },
    complexity: 'intermediate',
    concepts: ['SQLite', 'WebAssembly', 'Web Worker', 'CTE', 'Window Functions'],
  },
  {
    id: 'data-structures',
    name: { pt: 'Data Structure Lab', en: 'Data Structure Lab' },
    description: {
      pt: 'Pilhas, filas, listas ligadas, árvores, heaps, tabela hash e grafos manipulados visualmente sobre a estrutura real.',
      en: 'Stacks, queues, linked lists, trees, heaps, a hash table and graphs, manipulated visually on top of the real structure.',
    },
    complexity: 'intermediate',
    concepts: ['BST', 'Heap', 'Hash Table', { pt: 'Lista ligada', en: 'Linked list' }, 'BFS / DFS'],
  },
  {
    id: 'terminal',
    name: { pt: 'Dev Terminal', en: 'Dev Terminal' },
    description: {
      pt: 'O currículo como linha de comando: experiências, competências e projetos lidos da mesma fonte de dados do site.',
      en: 'The résumé as a command line: experience, skills and projects read from the same data source as the site.',
    },
    complexity: 'basic',
    concepts: [{ pt: 'Interpretador de comandos', en: 'Command parser' }, { pt: 'Autocompletar', en: 'Autocomplete' }, 'Levenshtein', { pt: 'Histórico', en: 'History' }],
  },
  {
    id: 'challenges',
    name: { pt: 'System Design Challenge', en: 'System Design Challenge' },
    description: {
      pt: '60 desafios originais de engenharia e arquitetura, com explicações, pontuação, sequências, conquistas e estatísticas locais.',
      en: '60 original engineering and architecture challenges, with explanations, scoring, streaks, achievements and local statistics.',
    },
    complexity: 'intermediate',
    concepts: ['Java', 'Spring Boot', 'Angular', { pt: 'Microsserviços', en: 'Microservices' }, { pt: 'Resiliência', en: 'Resilience' }],
  },
];

export function labInfo(id: LabId): LabInfo {
  const lab = LABS.find((l) => l.id === id);
  if (!lab) throw new Error(`Laboratório desconhecido: ${id}`);
  return lab;
}
