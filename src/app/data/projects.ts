import { L } from '../i18n/i18n';

/*
 * Projetos autorais e provas de conceito. Descrições, tecnologias e versões
 * conferidas nos README.md, pom.xml e package.json de cada repositório público.
 * Nenhum projeto possui demonstração publicada até o momento (demo vazio).
 */

export interface Project {
  id: string;
  name: string;
  /** Selecionado para a versão PDF */
  featured: boolean;
  description: L;
  problem: L;
  highlights: L[];
  technologies: string[];
  repository: string;
  demo?: string;
  /** Observação de transparência (ex.: dados simulados) */
  note?: L;
}

export const projects: Project[] = [
  {
    id: 'orderflow',
    name: 'OrderFlow',
    featured: true,
    description: {
      pt: 'Simulação e monitoramento, em tempo real, do processamento assíncrono de pedidos com arquitetura orientada a eventos.',
      en: 'Real-time simulation and monitoring of asynchronous order processing with an event-driven architecture.',
    },
    problem: {
      pt: 'Como um pedido percorre estoque, pagamento e envio de forma assíncrona sem perder consistência, sem duplicar efeitos e mantendo a rastreabilidade em cenários de falha.',
      en: 'How an order moves through stock, payment and shipping asynchronously without losing consistency, duplicating effects or traceability when failures happen.',
    },
    highlights: [
      {
        pt: 'Transactional Outbox, idempotência, retry com backoff e Dead Letter Topic no Apache Kafka (KRaft).',
        en: 'Transactional Outbox, idempotency, retry with backoff and Dead Letter Topic on Apache Kafka (KRaft).',
      },
      {
        pt: 'Persistência poliglota: PostgreSQL como fonte da verdade e MongoDB como histórico de eventos.',
        en: 'Polyglot persistence: PostgreSQL as the source of truth and MongoDB as the event history.',
      },
      {
        pt: 'Atualização em tempo real no navegador com Server-Sent Events e cenários de falha reproduzíveis.',
        en: 'Real-time browser updates with Server-Sent Events and reproducible failure scenarios.',
      },
      {
        pt: 'Testes de integração com Testcontainers (PostgreSQL, MongoDB e Kafka).',
        en: 'Integration tests with Testcontainers (PostgreSQL, MongoDB and Kafka).',
      },
    ],
    technologies: [
      'Java 21',
      'Spring Boot 3.5',
      'Apache Kafka',
      'PostgreSQL',
      'MongoDB',
      'Flyway',
      'OpenAPI / Swagger',
      'Angular 20',
      'Angular Signals',
      'RxJS',
      'PrimeNG',
      'Server-Sent Events (SSE)',
      'Event-Driven Architecture',
      'Transactional Outbox',
      'Retry',
      'Testcontainers',
      'Docker Compose',
    ],
    repository: 'https://github.com/joshuamaia/orderflow',
    note: {
      pt: 'Estoque, pagamentos e envio são simulados para fins didáticos.',
      en: 'Stock, payments and shipping are simulated for educational purposes.',
    },
  },
  {
    id: 'riskflow',
    name: 'RiskFlow',
    featured: true,
    description: {
      pt: 'Análise de risco de transações em tempo real com uma arquitetura distribuída e orientada a eventos, integrando serviços em quatro linguagens.',
      en: 'Real-time transaction risk analysis with a distributed, event-driven architecture that integrates services written in four languages.',
    },
    problem: {
      pt: 'Demonstrar na prática como serviços heterogêneos se comunicam por Kafka e quando usar bancos relacional, documental e em memória.',
      en: 'Show in practice how heterogeneous services communicate through Kafka and when to use relational, document and in-memory stores.',
    },
    highlights: [
      {
        pt: 'Fluxo Angular → NestJS (BFF) → Spring Boot → Kafka → Python → Redis/MongoDB, com retorno ao navegador por SSE.',
        en: 'Angular → NestJS (BFF) → Spring Boot → Kafka → Python → Redis/MongoDB flow, back to the browser over SSE.',
      },
      {
        pt: 'Transactional Outbox, consumidores idempotentes, retry com backoff, Dead Letter Topic e reprocessamento manual.',
        en: 'Transactional Outbox, idempotent consumers, retry with backoff, Dead Letter Topic and manual reprocessing.',
      },
      {
        pt: 'Consistência eventual visível e rastreabilidade ponta a ponta de cada transação.',
        en: 'Visible eventual consistency and end-to-end traceability of each transaction.',
      },
    ],
    technologies: [
      'Java 25',
      'Spring Boot 4',
      'NestJS',
      'Backend for Frontend (BFF)',
      'Python',
      'FastAPI',
      'Apache Kafka',
      'PostgreSQL',
      'MongoDB',
      'Redis',
      'Angular 21',
      'Angular Signals',
      'Server-Sent Events (SSE)',
      'Event-Driven Architecture',
      'Transactional Outbox',
      'Retry',
      'Playwright',
      'Testcontainers',
      'Docker Compose',
    ],
    repository: 'https://github.com/joshuamaia/riskflow',
    note: {
      pt: 'Dados fictícios e regras de risco demonstrativas; não é um modelo antifraude de produção.',
      en: 'Fictitious data and demonstrative risk rules; not a production anti-fraud model.',
    },
  },
  {
    id: 'flowablelab',
    name: 'FlowableLab',
    featured: false,
    description: {
      pt: 'Plataforma low-code de processos BPMN 2.0, executada pelo Flowable Open Source incorporado ao Spring Boot.',
      en: 'Low-code BPMN 2.0 process platform, executed by Flowable Open Source embedded in Spring Boot.',
    },
    problem: {
      pt: 'Como processos de negócio com tarefas humanas, formulários e documentos são modelados, executados e auditados por um motor de workflow real.',
      en: 'How business processes with human tasks, forms and documents are modeled, executed and audited by a real workflow engine.',
    },
    highlights: [
      {
        pt: 'Designer BPMN visual (bpmn-js) e Form Builder com regras e visibilidade condicional.',
        en: 'Visual BPMN designer (bpmn-js) and Form Builder with rules and conditional visibility.',
      },
      {
        pt: 'Versionamento de processos e formulários, central de tarefas e linha do tempo auditada.',
        en: 'Process and form versioning, task center and audited timeline.',
      },
      {
        pt: 'Backend for Frontend em NestJS entre o Angular e a API Spring Boot.',
        en: 'NestJS Backend for Frontend between Angular and the Spring Boot API.',
      },
    ],
    technologies: [
      'Java 25',
      'Spring Boot 4',
      'Flowable',
      'BPMN 2.0',
      'Workflow',
      'NestJS',
      'Backend for Frontend (BFF)',
      'Angular 22',
      'Angular Material',
      'PostgreSQL',
      'Flyway',
      'OpenAPI / Swagger',
      'Testcontainers',
      'Docker Compose',
    ],
    repository: 'https://github.com/joshuamaia/flowablelab',
  },
  {
    id: 'impactflow',
    name: 'ImpactFlow',
    featured: true,
    description: {
      pt: 'Análise estática de código Java para identificar o impacto de uma alteração antes de modificar o código.',
      en: 'Static analysis of Java source code to identify the impact of a change before touching the code.',
    },
    problem: {
      pt: '"Se eu remover este campo, o que quebra?" A busca de usos da IDE mostra um nível por vez e não indica propagação, risco nem testes afetados.',
      en: '"If I remove this field, what breaks?" IDE usage search shows one level at a time and says nothing about propagation, risk or affected tests.',
    },
    highlights: [
      {
        pt: 'Parsing com JavaParser + Symbol Solver e grafo de dependências persistido no Neo4j, com arquivo e linha de cada relação.',
        en: 'Parsing with JavaParser + Symbol Solver and a dependency graph persisted in Neo4j, with file and line for each relationship.',
      },
      {
        pt: 'Simulador de impacto (direto, indireto e potencial) com pontuação de risco e testes recomendados.',
        en: 'Impact simulator (direct, indirect and potential) with risk score and recommended tests.',
      },
      {
        pt: 'Detecção de dependências circulares e violações de regras arquiteturais com evidência no código.',
        en: 'Detection of circular dependencies and architectural rule violations with code evidence.',
      },
    ],
    technologies: [
      'Java 25',
      'Spring Boot 4',
      'JavaParser',
      'Neo4j',
      'NestJS',
      'Backend for Frontend (BFF)',
      'Angular 21',
      'Angular Signals',
      'PrimeNG',
      'Server-Sent Events (SSE)',
      'OpenAPI / Swagger',
      'Testcontainers',
      'Docker Compose',
    ],
    repository: 'https://github.com/joshuamaia/impactflow',
  },
  {
    id: 'racelab',
    name: 'RaceLab',
    featured: true,
    description: {
      pt: 'Laboratório para executar, observar e corrigir problemas reais de concorrência, isolamento transacional e consistência de dados.',
      en: 'Laboratory to run, observe and fix real concurrency, transaction isolation and data consistency problems.',
    },
    problem: {
      pt: 'Bugs de concorrência dependem de timing e são difíceis de reproduzir; o RaceLab os torna determinísticos e compara estratégias de correção com números medidos.',
      en: 'Concurrency bugs depend on timing and are hard to reproduce; RaceLab makes them deterministic and compares fixes with measured numbers.',
    },
    highlights: [
      {
        pt: 'Threads reais, cada uma com conexão e transação próprias no PostgreSQL: race condition, lost update, deadlock e write skew.',
        en: 'Real threads, each with its own PostgreSQL connection and transaction: race conditions, lost updates, deadlocks and write skew.',
      },
      {
        pt: 'Locks na JVM × distribuídos (advisory lock, Redis e fencing token), retry e chave de idempotência.',
        en: 'JVM vs distributed locks (advisory lock, Redis and fencing token), retry and idempotency keys.',
      },
      {
        pt: 'Linha do tempo em tempo real via SSE e métricas com Prometheus e Grafana.',
        en: 'Real-time timeline over SSE and metrics with Prometheus and Grafana.',
      },
    ],
    technologies: [
      'Java 25',
      'Spring Boot 4',
      'PostgreSQL',
      'Redis',
      'NestJS',
      'Backend for Frontend (BFF)',
      'Angular 21',
      'PrimeNG',
      'Server-Sent Events (SSE)',
      'Prometheus',
      'Grafana',
      'Testcontainers',
      'Docker Compose',
    ],
    repository: 'https://github.com/joshuamaia/racelab',
  },
  {
    id: 'filepulse',
    name: 'FilePulse',
    featured: false,
    description: {
      pt: 'Envio e processamento assíncrono de arquivos com acompanhamento em tempo real via Server-Sent Events.',
      en: 'Asynchronous file upload and processing with real-time tracking over Server-Sent Events.',
    },
    problem: {
      pt: 'Demonstrar uma arquitetura corporativa para envio individual de arquivos, processamento assíncrono e acompanhamento de estado em tempo real.',
      en: 'Demonstrate a corporate architecture for individual file uploads, asynchronous processing and real-time status tracking.',
    },
    highlights: [
      {
        pt: 'Arquivos trafegam de verdade por três serviços: Angular, NestJS e Spring Boot.',
        en: 'Files really travel through three services: Angular, NestJS and Spring Boot.',
      },
      {
        pt: 'Canal SSE individual por arquivo, com estados, tentativas e progresso.',
        en: 'Individual SSE channel per file, with states, attempts and progress.',
      },
    ],
    technologies: [
      'Java 25',
      'Spring Boot 4',
      'NestJS',
      'Backend for Frontend (BFF)',
      'Angular 22',
      'Angular Material',
      'Server-Sent Events (SSE)',
      'Docker Compose',
    ],
    repository: 'https://github.com/joshuamaia/filefulse',
    note: {
      pt: 'A análise por IA é simulada: resultados e pontuações são fictícios.',
      en: 'The AI analysis is simulated: results and scores are fictitious.',
    },
  },
  {
    id: 'configdiff',
    name: 'ConfigDiff',
    featured: false,
    description: {
      pt: 'Comparação semântica de arquivos de configuração entre ambientes, com detecção de riscos.',
      en: 'Semantic comparison of configuration files across environments, with risk detection.',
    },
    problem: {
      pt: 'Muitos incidentes nascem de diferenças sutis entre ambientes (como ddl-auto=create em produção ou senha em texto puro), que um diff textual não revela.',
      en: 'Many incidents come from subtle differences between environments (such as ddl-auto=create in production or a plain-text password) that a textual diff does not reveal.',
    },
    highlights: [
      {
        pt: 'JSON, YAML, Properties e ENV, inclusive entre formatos diferentes, em até seis ambientes.',
        en: 'JSON, YAML, Properties and ENV, including across formats, for up to six environments.',
      },
      {
        pt: 'Motor com 30 regras de risco nativas e regras personalizadas sem eval.',
        en: 'Engine with 30 built-in risk rules and custom rules without eval.',
      },
      {
        pt: 'Processamento 100% no navegador: os arquivos nunca saem da máquina do usuário.',
        en: "100% in-browser processing: files never leave the user's machine.",
      },
    ],
    technologies: ['Angular 20', 'TypeScript', 'Angular Signals', 'PrimeNG', 'Monaco Editor', 'Docker'],
    repository: 'https://github.com/joshuamaia/configdiff',
  },
  {
    id: 'accessflow',
    name: 'AccessFlow',
    featured: false,
    description: {
      pt: 'Laboratório full stack de autenticação, autorização e RBAC com Angular, Spring Security e Keycloak.',
      en: 'Full stack authentication, authorization and RBAC lab with Angular, Spring Security and Keycloak.',
    },
    problem: {
      pt: 'Esconder um botão no frontend não protege uma funcionalidade: o backend precisa impor as regras mesmo quando alguém tenta contorná-las.',
      en: 'Hiding a button in the frontend does not protect a feature: the backend must enforce the rules even when someone tries to bypass them.',
    },
    highlights: [
      {
        pt: 'OAuth 2.0 e OpenID Connect com Keycloak; JWT validado por assinatura via JWKS.',
        en: 'OAuth 2.0 and OpenID Connect with Keycloak; JWT signature validated via JWKS.',
      },
      {
        pt: 'RBAC no backend com @PreAuthorize e Security Playground com tentativas de contorno bloqueadas.',
        en: 'Backend RBAC with @PreAuthorize and a Security Playground where bypass attempts are blocked.',
      },
    ],
    technologies: [
      'Java 21',
      'Spring Boot 3.5',
      'Spring Security',
      'Keycloak',
      'OAuth 2.0',
      'OpenID Connect',
      'JWT',
      'Role-Based Access Control (RBAC)',
      'PostgreSQL',
      'Angular 20',
      'Angular Signals',
      'PrimeNG',
      'OpenAPI / Swagger',
      'Testcontainers',
      'Docker Compose',
    ],
    repository: 'https://github.com/joshuamaia/accessflow',
  },
  {
    id: 'traceflow',
    name: 'TraceFlow',
    featured: false,
    description: {
      pt: 'Importação, análise e visualização de logs de aplicações Java monolíticas e distribuídas.',
      en: 'Import, analysis and visualization of logs from monolithic and distributed Java applications.',
    },
    problem: {
      pt: 'Quando uma requisição falha em um sistema distribuído, sua história fica espalhada nos logs de vários serviços e formatos.',
      en: 'When a request fails in a distributed system, its story is scattered across the logs of several services and formats.',
    },
    highlights: [
      {
        pt: 'Reconstrução de requisições por correlationId/traceId, com grafo de serviços, waterfall e linha do tempo.',
        en: 'Request reconstruction by correlationId/traceId, with service graph, waterfall and timeline.',
      },
      {
        pt: 'Error Explorer e cenários de demonstração, incluindo circuit breaker com retries (Resilience4j).',
        en: 'Error Explorer and demo scenarios, including a circuit breaker with retries (Resilience4j).',
      },
      {
        pt: 'Execução local: os logs nunca são enviados a serviços externos.',
        en: 'Runs locally: logs are never sent to external services.',
      },
    ],
    technologies: [
      'Java 25',
      'Spring Boot 4',
      'Resilience4j',
      'Circuit Breaker',
      'Retry',
      'PostgreSQL',
      'Flyway',
      'OpenAPI / Swagger',
      'Angular 21',
      'Angular Signals',
      'Reactive Forms',
      'PrimeNG',
      'Docker Compose',
    ],
    repository: 'https://github.com/joshuamaia/traceflow',
  },
  {
    id: 'proposalflow',
    name: 'ProposalFlow',
    featured: false,
    description: {
      pt: 'Laboratório de orquestração de processos com Flowable Open Source: BPMN, regras DMN, SLA, workers externos e monitoramento.',
      en: 'Process orchestration lab with Flowable Open Source: BPMN, DMN rules, SLA, external workers and monitoring.',
    },
    problem: {
      pt: 'Entender o que o motor de processos oferece nativamente e os desafios de uma solução completa: concorrência, integridade transacional, resiliência, auditoria, versionamento e SLA.',
      en: 'Understand what the process engine provides out of the box and the challenges of a complete solution: concurrency, transactional integrity, resilience, auditing, versioning and SLA.',
    },
    highlights: [
      {
        pt: 'Modelos BPMN (bpmn-js) e tabelas de decisão DMN (dmn-js) com comparação de versões.',
        en: 'BPMN models (bpmn-js) and DMN decision tables (dmn-js) with version comparison.',
      },
      {
        pt: 'External workers em TypeScript, monitor de SLA, falhas e reprocessamento.',
        en: 'External workers in TypeScript, SLA monitor, failures and reprocessing.',
      },
      {
        pt: 'Métricas com Micrometer, Prometheus e Grafana.',
        en: 'Metrics with Micrometer, Prometheus and Grafana.',
      },
    ],
    technologies: [
      'Java 21',
      'Spring Boot 3.5',
      'Flowable',
      'BPMN 2.0',
      'DMN',
      'Workflow',
      'Spring Security',
      'NestJS',
      'Backend for Frontend (BFF)',
      'Angular 20',
      'Reactive Forms',
      'PrimeNG',
      'PostgreSQL',
      'Prometheus',
      'Grafana',
      'Testcontainers',
      'Docker Compose',
    ],
    repository: 'https://github.com/joshuamaia/proposalflow',
    note: {
      pt: 'Projeto de estudo com dados fictícios.',
      en: 'Study project with fictitious data.',
    },
  },
];

export function findProject(id: string | null | undefined): Project | undefined {
  return projects.find((project) => project.id === id);
}
