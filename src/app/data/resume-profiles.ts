import { IconName, IconPrefix } from '@fortawesome/fontawesome-svg-core';
import { L } from '../i18n/i18n';

/*
 * Perfis do currículo direcionado. Cada perfil apenas reordena e destaca dados que
 * já existem no portfólio; nada aqui altera cargos, períodos ou empresas.
 *
 * Um tema de foco só aparece no currículo quando algum dos seus termos existe nos
 * dados (skills.ts, experience.ts ou projects.ts). Os temas sem dados são listados
 * por missingFocus().
 */

export type ResumeProfileId = 'backend' | 'frontend' | 'fullstack';

export interface FocusArea {
  label: L;
  /** Tecnologias que comprovam o tema */
  terms: string[];
}

export interface ResumeProfile {
  id: ResumeProfileId;
  name: L;
  icon: [IconPrefix, IconName];
  description: L;
  /** Foco exibido no cabeçalho do PDF, ao lado do título */
  focusTitle: L;
  focus: FocusArea[];
  /** Ordem dos grupos de competências (ids de skillGroups) */
  skillOrder: string[];
  /** Tecnologias priorizadas na ordenação e usadas para medir a relevância das experiências */
  keywords: string[];
  fileSuffix: string;
}

const REST: FocusArea = { label: { pt: 'APIs REST', en: 'REST APIs' }, terms: ['REST', 'REST APIs'] };
const ARCHITECTURE: FocusArea = {
  label: { pt: 'Arquitetura de software', en: 'Software architecture' },
  terms: ['Clean Architecture', 'Hexagonal Architecture', 'Microservices', 'Domain-Driven Design (DDD)'],
};
const DATABASES: FocusArea = {
  label: { pt: 'Bancos de dados', en: 'Databases' },
  terms: ['Oracle', 'PostgreSQL', 'SQL Server', 'MySQL', 'DB2', 'MongoDB'],
};
const MESSAGING: FocusArea = {
  label: { pt: 'Mensageria', en: 'Messaging' },
  terms: ['Apache Kafka', 'RabbitMQ', 'Azure Service Bus'],
};

export const resumeProfiles: ResumeProfile[] = [
  {
    id: 'backend',
    name: { pt: 'Backend Java', en: 'Backend Java' },
    icon: ['fab', 'java'],
    description: {
      pt: 'Foco em Java, Spring Boot, APIs, arquitetura, bancos de dados e mensageria.',
      en: 'Focused on Java, Spring Boot, APIs, architecture, databases and messaging.',
    },
    focusTitle: { pt: 'Backend Java', en: 'Backend Java' },
    focus: [
      { label: { pt: 'Java', en: 'Java' }, terms: ['Java'] },
      { label: { pt: 'Spring Boot', en: 'Spring Boot' }, terms: ['Spring Boot'] },
      REST,
      ARCHITECTURE,
      DATABASES,
      MESSAGING,
      { label: { pt: 'Testes automatizados', en: 'Automated testing' }, terms: ['JUnit', 'JUnit 5', 'Mockito'] },
    ],
    skillOrder: ['backend', 'apis', 'architecture', 'messaging', 'databases', 'resilience', 'security', 'testing', 'processes', 'cloud', 'tools', 'frontend'],
    keywords: [
      'Java',
      'Spring Boot',
      'Spring Data JPA',
      'Spring Data',
      'Spring Framework',
      'Spring Batch',
      'Spring Security',
      'Hibernate',
      'JPA',
      'JDBC',
      'EJB',
      'Quarkus',
      'REST',
      'REST APIs',
      'SOAP',
      'Apache Kafka',
      'RabbitMQ',
      'Azure Service Bus',
      'Oracle',
      'PostgreSQL',
      'SQL',
      'SQL Server',
      'MongoDB',
      'JUnit',
      'JUnit 5',
      'Mockito',
      'Testcontainers',
      'Maven',
    ],
    fileSuffix: 'Backend_Java',
  },
  {
    id: 'frontend',
    name: { pt: 'Frontend Angular', en: 'Frontend Angular' },
    icon: ['fas', 'code'],
    description: {
      pt: 'Foco em Angular, TypeScript, RxJS, Signals, interfaces baseadas em componentes e testes de front end.',
      en: 'Focused on Angular, TypeScript, RxJS, Signals, component-based interfaces and frontend testing.',
    },
    focusTitle: { pt: 'Frontend Angular', en: 'Frontend Angular' },
    focus: [
      { label: { pt: 'Angular', en: 'Angular' }, terms: ['Angular'] },
      { label: { pt: 'TypeScript', en: 'TypeScript' }, terms: ['TypeScript'] },
      { label: { pt: 'RxJS', en: 'RxJS' }, terms: ['RxJS'] },
      { label: { pt: 'Angular Signals', en: 'Angular Signals' }, terms: ['Angular Signals'] },
      { label: { pt: 'Reactive Forms', en: 'Reactive Forms' }, terms: ['Reactive Forms'] },
      { label: { pt: 'Arquitetura de componentes', en: 'Component architecture' }, terms: ['Component Architecture'] },
      { label: { pt: 'Testes de front end', en: 'Frontend testing' }, terms: ['Jasmine', 'Karma'] },
    ],
    skillOrder: ['frontend', 'apis', 'testing', 'architecture', 'tools', 'backend', 'security', 'databases', 'messaging', 'resilience', 'processes', 'cloud'],
    keywords: [
      'Angular',
      'Angular Material',
      'Angular Signals',
      'PrimeNG',
      'TypeScript',
      'JavaScript',
      'RxJS',
      'Reactive Forms',
      'HTML5',
      'CSS',
      'CSS3',
      'Sass/SCSS',
      'Bootstrap',
      'Materialize CSS',
      'FormioJS',
      'JSF 2',
      'PrimeFaces',
      'Jasmine',
      'Karma',
    ],
    fileSuffix: 'Frontend_Angular',
  },
  {
    id: 'fullstack',
    name: { pt: 'Tech Lead / Full Stack Engineering', en: 'Tech Lead / Full Stack Engineering' },
    icon: ['fas', 'layer-group'],
    description: {
      pt: 'Visão equilibrada de back end, front end, integração, arquitetura, liderança técnica e dados.',
      en: 'Balanced view of backend, frontend, integration, architecture, technical leadership and data.',
    },
    focusTitle: { pt: 'Full Stack Engineering', en: 'Full Stack Engineering' },
    focus: [
      { label: { pt: 'Java', en: 'Java' }, terms: ['Java'] },
      { label: { pt: 'Spring Boot', en: 'Spring Boot' }, terms: ['Spring Boot'] },
      { label: { pt: 'Angular', en: 'Angular' }, terms: ['Angular'] },
      { label: { pt: 'Integração de sistemas', en: 'System integration' }, terms: ['REST', 'REST APIs', 'SOAP', 'Apache Kafka', 'RabbitMQ'] },
      ARCHITECTURE,
      DATABASES,
      MESSAGING,
    ],
    skillOrder: ['backend', 'frontend', 'architecture', 'apis', 'messaging', 'databases', 'security', 'resilience', 'testing', 'processes', 'cloud', 'tools'],
    keywords: [
      'Java',
      'Spring Boot',
      'Angular',
      'TypeScript',
      'REST',
      'REST APIs',
      'Apache Kafka',
      'RabbitMQ',
      'Hibernate',
      'JPA',
      'Spring Data JPA',
      'Oracle',
      'PostgreSQL',
      'SQL',
      'JUnit',
      'Jasmine',
    ],
    fileSuffix: 'Full_Stack',
  },
];

export function findResumeProfile(id: string | null | undefined): ResumeProfile | undefined {
  return resumeProfiles.find((profile) => profile.id === id);
}
