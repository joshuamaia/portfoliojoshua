import { IconName, IconPrefix } from '@fortawesome/fontawesome-svg-core';
import { L, Text } from '../i18n/i18n';
import { certificateGroups } from './certificates';
import { experiences } from './experience';
import { projects } from './projects';

/*
 * Competências técnicas organizadas por categoria.
 *
 * A origem de cada competência é CALCULADA a partir dos dados, nunca declarada:
 *  - professional  → aparece nas tecnologias ou atividades de uma experiência profissional;
 *  - projects      → aparece nas tecnologias de um projeto autoral público;
 *  - certification → coberta por uma certificação listada;
 *  - complementary → declarada pelo autor, sem as evidências acima nos dados do site.
 *
 * Itens sem nenhuma comprovação disponível (ex.: Microfrontends, API Gateway, Caffeine,
 * Google Cloud) não foram incluídos. Ver README, seção "Informações a confirmar".
 */

export type Evidence = 'professional' | 'projects' | 'certification' | 'complementary';

export interface SkillItem {
  name: Text;
  /** Nomes equivalentes usados em experiências e projetos */
  aliases?: string[];
  /** Trechos de títulos de certificados que comprovam a competência */
  certificates?: string[];
}

export interface SkillGroup {
  id: string;
  title: L;
  icon: [IconPrefix, IconName];
  items: SkillItem[];
}

export const skillGroups: SkillGroup[] = [
  {
    id: 'frontend',
    title: { pt: 'Front End', en: 'Front End' },
    icon: ['fas', 'code'],
    items: [
      { name: 'Angular' },
      { name: 'TypeScript' },
      { name: 'JavaScript' },
      { name: 'RxJS' },
      { name: 'Angular Signals' },
      { name: 'Reactive Forms' },
      { name: 'HTML5' },
      { name: 'CSS3', aliases: ['CSS'] },
      { name: 'Sass/SCSS', aliases: ['SCSS'] },
      { name: 'PrimeNG' },
      { name: 'Angular Material' },
      { name: 'Bootstrap' },
      { name: 'JSF', aliases: ['JSF 2'] },
      { name: 'PrimeFaces' },
    ],
  },
  {
    id: 'backend',
    title: { pt: 'Back End', en: 'Back End' },
    icon: ['fas', 'server'],
    items: [
      { name: 'Java' },
      { name: 'Spring Boot' },
      { name: 'Spring Data JPA', aliases: ['Spring Data', 'JPA'] },
      { name: 'Spring Security' },
      { name: 'Spring Batch' },
      { name: 'Hibernate' },
      { name: 'JDBC' },
      { name: 'Jakarta EE', certificates: ['Java EE'] },
      { name: 'EJB', certificates: ['Java EE'] },
      { name: 'Quarkus' },
      { name: 'Retrofit' },
      { name: 'NestJS' },
    ],
  },
  {
    id: 'apis',
    title: { pt: 'APIs e integrações', en: 'APIs and integrations' },
    icon: ['fas', 'right-left'],
    items: [
      { name: 'REST APIs', aliases: ['REST'] },
      { name: 'SOAP' },
      { name: 'Backend for Frontend (BFF)' },
      { name: 'OpenAPI / Swagger' },
      { name: 'Server-Sent Events (SSE)' },
      { name: 'Spring Cloud Netflix' },
    ],
  },
  {
    id: 'security',
    title: { pt: 'Segurança', en: 'Security' },
    icon: ['fas', 'shield-halved'],
    items: [
      { name: 'Keycloak' },
      { name: 'OAuth 2.0' },
      { name: 'OpenID Connect' },
      { name: 'JWT' },
      { name: 'Role-Based Access Control (RBAC)' },
    ],
  },
  {
    id: 'messaging',
    title: { pt: 'Mensageria', en: 'Messaging' },
    icon: ['fas', 'envelopes-bulk'],
    items: [{ name: 'Apache Kafka' }, { name: 'RabbitMQ' }, { name: 'Azure Service Bus' }],
  },
  {
    id: 'databases',
    title: { pt: 'Bancos de dados', en: 'Databases' },
    icon: ['fas', 'database'],
    items: [
      { name: 'Oracle' },
      { name: 'PostgreSQL' },
      { name: 'SQL Server' },
      { name: 'MySQL' },
      { name: 'MongoDB' },
      { name: 'DB2' },
      { name: 'Redis' },
    ],
  },
  {
    id: 'architecture',
    title: { pt: 'Arquitetura de software', en: 'Software architecture' },
    icon: ['fas', 'sitemap'],
    items: [
      { name: 'Clean Architecture', certificates: ['Clean Architecture'] },
      { name: { pt: 'Arquitetura Hexagonal', en: 'Hexagonal Architecture' }, aliases: ['Hexagonal Architecture', 'Arquitetura Hexagonal'] },
      { name: 'Domain-Driven Design (DDD)', aliases: ['DDD'], certificates: ['Domain Driven Design'] },
      { name: 'SOLID', certificates: ['SOLID'] },
      { name: 'Clean Code', certificates: ['Clean Code'] },
      { name: 'Design Patterns' },
      { name: { pt: 'Microsserviços', en: 'Microservices' }, aliases: ['Microservices', 'microsserviços'] },
      { name: { pt: 'Arquitetura monolítica', en: 'Monolithic architecture' } },
      { name: 'Event-Driven Architecture' },
    ],
  },
  {
    id: 'resilience',
    title: { pt: 'Resiliência e desempenho', en: 'Resilience and performance' },
    icon: ['fas', 'bolt'],
    items: [
      { name: 'Resilience4j' },
      { name: 'Circuit Breaker' },
      { name: 'Retry' },
      { name: 'Transactional Outbox' },
      { name: { pt: 'Otimização de desempenho', en: 'Performance optimization' }, aliases: ['performance'] },
    ],
  },
  {
    id: 'processes',
    title: { pt: 'Processos e automação', en: 'Processes and automation' },
    icon: ['fas', 'diagram-project'],
    items: [
      { name: 'Flowable' },
      { name: 'BPMN 2.0' },
      { name: 'DMN' },
      { name: 'Workflow' },
      { name: 'JasperReports' },
      { name: 'Jaspersoft Studio' },
    ],
  },
  {
    id: 'cloud',
    title: { pt: 'Cloud Computing', en: 'Cloud computing' },
    icon: ['fas', 'cloud'],
    items: [
      { name: 'Amazon Web Services (AWS)', certificates: ['AWS'] },
      { name: 'Microsoft Azure', certificates: ['Azure'] },
    ],
  },
  {
    id: 'testing',
    title: { pt: 'Testes e qualidade', en: 'Testing and quality' },
    icon: ['fas', 'circle-check'],
    items: [
      { name: 'JUnit', aliases: ['JUnit 5'] },
      { name: 'Mockito' },
      { name: 'Jasmine' },
      { name: 'Karma' },
      { name: 'Cucumber' },
      { name: 'Testcontainers' },
      { name: 'Playwright' },
      { name: { pt: 'Testes unitários', en: 'Unit testing' }, aliases: ['JUnit', 'JUnit 5', 'Jasmine'] },
      { name: { pt: 'Testes de integração', en: 'Integration testing' }, aliases: ['Testcontainers'] },
    ],
  },
  {
    id: 'tools',
    title: { pt: 'Ferramentas e DevOps', en: 'Tools and DevOps' },
    icon: ['fas', 'screwdriver-wrench'],
    items: [
      { name: 'Git' },
      { name: 'Maven' },
      { name: 'npm' },
      { name: 'Yarn' },
      { name: 'Docker', certificates: ['Docker'] },
      { name: 'Docker Compose' },
      { name: 'Prometheus' },
      { name: 'Grafana' },
      { name: 'Jira' },
      { name: 'Redmine' },
    ],
  },
];

/** Versões modernas efetivamente utilizadas (conferidas nos repositórios públicos) */
export const modernVersions: L = {
  pt: 'Versões recentes em uso nos projetos autorais: Java 21 e 25 · Spring Boot 3.5 e 4 · Angular 20, 21 e 22.',
  en: 'Recent versions in use in personal projects: Java 21 and 25 · Spring Boot 3.5 and 4 · Angular 20, 21 and 22.',
};

/** Remove a versão do final ("Java 25" → "java", "Spring Boot 4" → "spring boot") */
export function normalizeTech(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+\d+(\.\d+)*$/, '');
}

function names(item: SkillItem): string[] {
  const base = typeof item.name === 'string' ? [item.name] : [item.name.pt, item.name.en];
  return [...base, ...(item.aliases ?? [])];
}

function mentions(text: string, term: string): boolean {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^\\w])${escaped}(?![\\w])`, 'i').test(text);
}

/** Todas as origens comprovadas de uma competência, da mais forte para a mais fraca */
export function evidenceFor(item: SkillItem): Evidence[] {
  const terms = names(item);
  const normalized = new Set(terms.map(normalizeTech));
  const result: Evidence[] = [];

  const inExperience = experiences.some(
    (job) =>
      job.technologies.some((tech) => normalized.has(normalizeTech(tech))) ||
      job.activities.some((activity) => terms.some((term) => mentions(activity.pt, term) || mentions(activity.en, term))),
  );
  if (inExperience) result.push('professional');

  if (projects.some((project) => project.technologies.some((tech) => normalized.has(normalizeTech(tech))))) {
    result.push('projects');
  }

  const certTitles = certificateGroups.flatMap((group) => group.items.map((cert) => cert.title.toLowerCase()));
  if ((item.certificates ?? []).some((key) => certTitles.some((title) => title.includes(key.toLowerCase())))) {
    result.push('certification');
  }

  return result.length ? result : ['complementary'];
}

/** Origem principal, usada no rótulo visual */
export function primaryEvidence(item: SkillItem): Evidence {
  return evidenceFor(item)[0];
}

/** Nomes de todas as competências (pt e en), para validações e dados estruturados */
export function allSkillNames(lang: 'pt' | 'en' = 'en'): string[] {
  return skillGroups.flatMap((group) => group.items.map((item) => (typeof item.name === 'string' ? item.name : item.name[lang])));
}
