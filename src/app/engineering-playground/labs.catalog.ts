import { LabId, LabInfo } from './lab.model';

/** Os laboratórios, na ordem exibida na página principal */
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
  {
    id: 'concurrency',
    name: { pt: 'Concurrency Lab', en: 'Concurrency Lab' },
    description: {
      pt: 'Doze cenários de concorrência num escalonador determinístico (race condition, deadlock, semáforo, thread pool) e paralelismo real com Web Workers.',
      en: 'Twelve concurrency scenarios on a deterministic scheduler (race condition, deadlock, semaphore, thread pool) and real parallelism with Web Workers.',
    },
    complexity: 'advanced',
    concepts: ['Deadlock', 'Mutex', { pt: 'Semáforo', en: 'Semaphore' }, 'Thread Pool', 'Web Workers'],
    simulated: true,
  },
  {
    id: 'design-patterns',
    name: { pt: 'Design Patterns Lab', en: 'Design Patterns Lab' },
    description: {
      pt: '30 padrões GoF, arquiteturais e de sistemas distribuídos que executam de verdade: a mesma ação roda com e sem o padrão, lado a lado.',
      en: '30 GoF, architectural and distributed systems patterns that really run: the same action executes with and without the pattern, side by side.',
    },
    complexity: 'intermediate',
    concepts: ['GoF', 'Saga', 'CQRS', 'Event Sourcing', 'Outbox', 'Java', 'TypeScript'],
  },
  {
    id: 'debugging',
    name: { pt: 'Debugging Lab', en: 'Debugging Lab' },
    description: {
      pt: '20 incidentes de produção fictícios para investigar com métricas, logs e traces, aplicar uma correção e receber um post-mortem.',
      en: '20 fictional production incidents to investigate with metrics, logs and traces, apply a fix and receive a post-mortem.',
    },
    complexity: 'intermediate',
    concepts: [{ pt: 'Observabilidade', en: 'Observability' }, 'Troubleshooting', { pt: 'Causa raiz', en: 'Root cause' }, 'Traces', 'Post-mortem'],
    simulated: true,
  },
  {
    id: 'workflow',
    name: { pt: 'Workflow Lab', en: 'Workflow Lab' },
    description: {
      pt: 'Editor BPMN e simulador de processos no navegador: tokens, gateways, temporizadores, tarefas humanas e distribuição de trabalho.',
      en: 'BPMN editor and process simulator in the browser: tokens, gateways, timers, human tasks and work distribution.',
    },
    complexity: 'advanced',
    concepts: ['BPMN 2.0', 'bpmn-js', 'Tokens', 'Gateways', { pt: 'Distribuição de tarefas', en: 'Task distribution' }],
    simulated: true,
  },
  {
    id: 'security',
    name: { pt: 'Security Lab', en: 'Security Lab' },
    description: {
      pt: 'Dez módulos de segurança web: JWT, RBAC, OAuth 2.0 com PKCE, CORS, XSS e criptografia real com a Web Crypto API.',
      en: 'Ten web security modules: JWT, RBAC, OAuth 2.0 with PKCE, CORS, XSS and real cryptography with the Web Crypto API.',
    },
    complexity: 'intermediate',
    concepts: ['Web Crypto API', 'JWT', 'OAuth 2.0 + PKCE', 'AES-GCM', 'ECDSA', 'CORS'],
  },
  {
    id: 'performance',
    name: { pt: 'Performance Lab', en: 'Performance Lab' },
    description: {
      pt: 'Doze benchmarks reais no seu dispositivo, de Array × Map a Virtual Scroll e OnPush, com mediana, p95, aquecimento e cancelamento.',
      en: 'Twelve real benchmarks on your device, from Array vs. Map to Virtual Scroll and OnPush, with median, p95, warm-up and cancellation.',
    },
    complexity: 'advanced',
    concepts: ['performance.now()', 'Web Workers', 'Virtual Scroll', 'OnPush', 'Long Tasks'],
  },
];

export function labInfo(id: LabId): LabInfo {
  const lab = LABS.find((l) => l.id === id);
  if (!lab) throw new Error(`Laboratório desconhecido: ${id}`);
  return lab;
}
