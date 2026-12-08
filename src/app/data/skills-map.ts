import { IconName, IconPrefix } from '@fortawesome/fontawesome-svg-core';
import { L } from '../i18n/i18n';
import { Certificate, certificateGroups } from './certificates';
import { Experience, experiences } from './experience';
import { normalizeTech } from './skills';

/*
 * Mapa de competências (Explorar). As tecnologias listadas precisam existir em
 * skills.ts, experience.ts ou projects.ts — um teste garante isso. Sem percentuais:
 * os números exibidos são contagens verificáveis.
 */

export type SkillCategoryId =
  | 'backend'
  | 'frontend'
  | 'architecture'
  | 'databases'
  | 'messaging'
  | 'workflow'
  | 'testing'
  | 'devops';

export interface SkillCategory {
  id: SkillCategoryId;
  name: L;
  icon: [IconPrefix, IconName];
  technologies: string[];
  /** Nomes equivalentes usados em experience.ts, considerados ao buscar as experiências */
  aliases?: string[];
  experience: L;
  applications: L[];
  related: SkillCategoryId[];
  /** Trechos de títulos de certificados relacionados */
  certificateKeywords?: string[];
}

export const skillCategories: SkillCategory[] = [
  {
    id: 'backend',
    name: { pt: 'Desenvolvimento back end', en: 'Backend Development' },
    icon: ['fas', 'server'],
    technologies: ['Java', 'Spring Boot', 'Spring Data JPA', 'Spring Batch', 'Hibernate', 'JDBC', 'EJB', 'Quarkus', 'Retrofit'],
    aliases: ['Spring Framework', 'Spring Data', 'JPA', 'MVC'],
    experience: {
      pt: 'Desenvolvimento e manutenção de aplicações corporativas, APIs REST, integrações e soluções back end escaláveis.',
      en: 'Development and maintenance of enterprise applications, RESTful APIs, integrations and scalable backend solutions.',
    },
    applications: [
      { pt: 'Novas funcionalidades e APIs REST para sistemas corporativos.', en: 'New features and REST APIs for corporate systems.' },
      { pt: 'Manutenção corretiva, evolutiva e otimização de sistemas existentes.', en: 'Corrective and evolutionary maintenance and optimization of existing systems.' },
      { pt: 'Aplicações server-side para clientes dos setores público e privado.', en: 'Server-side applications for public and private sector clients.' },
    ],
    related: ['databases', 'messaging', 'architecture', 'testing'],
    certificateKeywords: ['Java'],
  },
  {
    id: 'frontend',
    name: { pt: 'Desenvolvimento front end', en: 'Frontend Development' },
    icon: ['fas', 'code'],
    technologies: ['Angular', 'TypeScript', 'JavaScript', 'RxJS', 'Angular Signals', 'HTML5', 'CSS3', 'PrimeNG', 'Angular Material', 'Bootstrap', 'JSF 2', 'PrimeFaces'],
    aliases: ['CSS', 'Materialize CSS', 'FormioJS'],
    experience: {
      pt: 'Construção e manutenção de interfaces para aplicações corporativas, de SPAs modernas em Angular a telas JSF e PrimeFaces em sistemas legados.',
      en: 'Building and maintaining interfaces for corporate applications, from modern Angular SPAs to JSF and PrimeFaces screens in legacy systems.',
    },
    applications: [
      { pt: 'Implementação e manutenção de interfaces de usuário.', en: 'Implementing and maintaining user interfaces.' },
      { pt: 'Integração das telas com APIs REST.', en: 'Integrating screens with REST APIs.' },
      { pt: 'Testes unitários de componentes com Jasmine e Karma.', en: 'Component unit testing with Jasmine and Karma.' },
    ],
    related: ['backend', 'testing'],
  },
  {
    id: 'architecture',
    name: { pt: 'Arquitetura de software', en: 'Software Architecture' },
    icon: ['fas', 'sitemap'],
    technologies: [
      'Clean Architecture',
      'Hexagonal Architecture',
      'Domain-Driven Design (DDD)',
      'SOLID',
      'Clean Code',
      'Design Patterns',
      'Microservices',
      'Event-Driven Architecture',
    ],
    aliases: ['Arquitetura Hexagonal', 'microsserviços'],
    experience: {
      pt: 'Aplicação de padrões arquiteturais e princípios de engenharia para manter os sistemas sustentáveis, seguros e prontos para evoluir.',
      en: 'Applying architectural patterns and engineering principles to keep systems maintainable, secure and ready to evolve.',
    },
    applications: [
      { pt: 'Definição de soluções arquiteturais, APIs REST e microsserviços.', en: 'Defining architectural solutions, REST APIs and microservices.' },
      { pt: 'Aplicação de SOLID, Clean Code, Clean Architecture e Arquitetura Hexagonal.', en: 'Applying SOLID, Clean Code, Clean Architecture and Hexagonal Architecture.' },
      { pt: 'Arquitetura orientada a eventos explorada nos projetos autorais.', en: 'Event-driven architecture explored in personal projects.' },
    ],
    related: ['backend', 'messaging', 'workflow'],
    certificateKeywords: ['Architecture', 'Domain Driven', 'SOLID', 'Clean Code'],
  },
  {
    id: 'databases',
    name: { pt: 'Bancos de dados', en: 'Databases' },
    icon: ['fas', 'database'],
    technologies: ['Oracle', 'PostgreSQL', 'SQL Server', 'MySQL', 'DB2', 'MongoDB', 'Redis'],
    aliases: ['SQL', 'Spring Data JPA', 'JPA', 'Hibernate'],
    experience: {
      pt: 'Modelagem, consultas SQL, persistência e integração de dados em bancos relacionais e não relacionais.',
      en: 'Data modeling, SQL queries, persistence and data integration on relational and NoSQL databases.',
    },
    applications: [
      { pt: 'Otimização de consultas e gerenciamento de dados.', en: 'Query optimization and data management.' },
      { pt: 'Persistência com JPA e Hibernate.', en: 'Persistence with JPA and Hibernate.' },
      { pt: 'Relatórios dinâmicos para análise de dados.', en: 'Dynamic reports for data analysis.' },
    ],
    related: ['backend', 'workflow'],
  },
  {
    id: 'messaging',
    name: { pt: 'Mensageria e integração', en: 'Messaging & Integration' },
    icon: ['fas', 'right-left'],
    technologies: ['Apache Kafka', 'RabbitMQ', 'Azure Service Bus', 'REST APIs', 'SOAP', 'Backend for Frontend (BFF)', 'Server-Sent Events (SSE)'],
    aliases: ['REST'],
    experience: {
      pt: 'Integração de sistemas por APIs REST e SOAP e comunicação assíncrona com brokers de mensagens.',
      en: 'Integrating systems through REST and SOAP APIs and asynchronous communication with message brokers.',
    },
    applications: [
      { pt: 'Integrações entre sistemas e microsserviços.', en: 'Integrations between systems and microservices.' },
      { pt: 'Comunicação assíncrona com Kafka e RabbitMQ.', en: 'Asynchronous communication with Kafka and RabbitMQ.' },
      { pt: 'Transactional Outbox, idempotência e Dead Letter Topic nos projetos autorais.', en: 'Transactional Outbox, idempotency and Dead Letter Topic in personal projects.' },
    ],
    related: ['backend', 'architecture'],
  },
  {
    id: 'workflow',
    name: { pt: 'Automação de processos', en: 'Workflow Automation' },
    icon: ['fas', 'diagram-project'],
    technologies: ['Flowable', 'BPMN 2.0', 'DMN', 'Jaspersoft Studio'],
    experience: {
      pt: 'Modelagem e execução de processos de negócio com BPMN 2.0, regras DMN e relatórios corporativos com JasperReports.',
      en: 'Business process modeling and execution with BPMN 2.0, DMN rules and corporate reports with JasperReports.',
    },
    applications: [
      { pt: 'Processos BPMN 2.0 com tarefas humanas, formulários e auditoria (FlowableLab, ProposalFlow).', en: 'BPMN 2.0 processes with human tasks, forms and auditing (FlowableLab, ProposalFlow).' },
      { pt: 'Desenvolvimento e manutenção de relatórios corporativos.', en: 'Developing and maintaining corporate reports.' },
    ],
    related: ['backend', 'architecture'],
    certificateKeywords: ['BPMN'],
  },
  {
    id: 'testing',
    name: { pt: 'Testes e qualidade', en: 'Testing & Quality' },
    icon: ['fas', 'circle-check'],
    technologies: ['JUnit', 'JUnit 5', 'Mockito', 'Jasmine', 'Karma', 'Cucumber', 'Testcontainers'],
    experience: {
      pt: 'Testes automatizados e práticas de qualidade de código no back end e no front end.',
      en: 'Automated testing and code quality practices on both backend and frontend.',
    },
    applications: [
      { pt: 'Testes unitários e automatizados para garantir qualidade e manutenibilidade.', en: 'Unit and automated tests to ensure quality and maintainability.' },
      { pt: 'Testes de integração com Testcontainers nos projetos autorais.', en: 'Integration tests with Testcontainers in personal projects.' },
    ],
    related: ['backend', 'frontend', 'architecture'],
  },
  {
    id: 'devops',
    name: { pt: 'Cloud e DevOps', en: 'Cloud & DevOps' },
    icon: ['fas', 'cloud'],
    technologies: ['Docker', 'Docker Compose', 'Git', 'Maven', 'npm', 'Yarn'],
    experience: {
      pt: 'Contêineres, build, gerenciamento de dependências e versionamento, com certificações de fundamentos em AWS e Azure.',
      en: 'Containers, build and dependency management and version control, with AWS and Azure fundamentals certifications.',
    },
    applications: [
      { pt: 'Versionamento e gerenciamento de dependências com Git e Maven.', en: 'Version control and dependency management with Git and Maven.' },
      { pt: 'Execução de aplicações e dependências com Docker e Docker Compose.', en: 'Running applications and dependencies with Docker and Docker Compose.' },
    ],
    related: ['backend', 'architecture'],
    certificateKeywords: ['AWS', 'Azure', 'Docker', 'DevOps'],
  },
];

export function findSkillCategory(id: string | null | undefined): SkillCategory | undefined {
  return skillCategories.find((category) => category.id === id);
}

function mentions(text: string, term: string): boolean {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^\\w])${escaped}(?![\\w])`, 'i').test(text);
}

/**
 * Experiências relacionadas à categoria: as que listam alguma tecnologia (ou alias)
 * da categoria, ou cujas atividades citam uma delas como palavra inteira.
 */
export function experiencesFor(category: SkillCategory, source: Experience[] = experiences): Experience[] {
  const terms = [...category.technologies, ...(category.aliases ?? [])];
  const names = new Set(terms.map(normalizeTech));
  return source.filter(
    (job) =>
      job.technologies.some((tech) => names.has(normalizeTech(tech))) ||
      job.activities.some((activity) => terms.some((term) => mentions(activity.pt, term) || mentions(activity.en, term))),
  );
}

/** Certificados cujo título contém alguma das palavras-chave da categoria */
export function certificatesFor(category: SkillCategory): Certificate[] {
  const keywords = (category.certificateKeywords ?? []).map((k) => k.toLowerCase());
  if (!keywords.length) return [];
  const seen = new Set<string>();
  return certificateGroups
    .flatMap((group) => group.items)
    .filter((certificate) => keywords.some((keyword) => certificate.title.toLowerCase().includes(keyword)))
    .filter((certificate) => !seen.has(certificate.title) && !!seen.add(certificate.title));
}

/** Posição de um item distribuído em círculo, começando no topo e no sentido horário */
export function radialPosition(index: number, total: number, radius: number, cx: number, cy: number) {
  const angle = (index / total) * Math.PI * 2 - Math.PI / 2;
  return {
    x: Math.round((cx + radius * Math.cos(angle)) * 10) / 10,
    y: Math.round((cy + radius * Math.sin(angle)) * 10) / 10,
  };
}
