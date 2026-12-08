import { L, Lang } from '../i18n/i18n';

export interface Experience {
  company: string;
  role?: L;
  /** Cliente ou contexto de atuação */
  client?: L;
  /** Formato YYYY-MM */
  start: string;
  /** Formato YYYY-MM; ausente quando é o trabalho atual */
  end?: string;
  activities: L[];
  technologies: string[];
  /** Destaques profissionais verificáveis (opcional) */
  highlights?: L[];
}

/*
 * Empresas, cargos, clientes e períodos conferidos com o currículo PDF do autor.
 * Nada aqui inclui métricas ou resultados que não tenham sido informados.
 */
export const experiences: Experience[] = [
  {
    company: 'Freelancer',
    role: { pt: 'Tech Lead / Desenvolvedor Full Stack Sênior', en: 'Tech Lead / Senior Full Stack Developer' },
    start: '2026-04',
    activities: [
      {
        pt: 'Liderança técnica e desenvolvimento full stack de sistemas corporativos, da integração à evolução contínua, com tecnologias modernas e boas práticas de engenharia de software.',
        en: 'Provide technical leadership and full stack development for corporate systems, from integration to continuous evolution, using modern technologies and software engineering best practices.',
      },
      {
        pt: 'Definição e implementação de soluções de arquitetura de software, APIs REST e microsserviços com comunicação assíncrona via mensageria.',
        en: 'Design and implement software architecture solutions, REST APIs and microservices with asynchronous communication through messaging.',
      },
      {
        pt: 'Otimização de desempenho, resolução de incidentes e testes automatizados para sustentar soluções escaláveis.',
        en: 'Optimize performance, resolve incidents and build automated tests to support scalable solutions.',
      },
      {
        pt: 'Aplicação de SOLID, Clean Code, Clean Architecture e Arquitetura Hexagonal, com foco em qualidade, segurança e manutenibilidade.',
        en: 'Apply SOLID, Clean Code, Clean Architecture and Hexagonal Architecture, focusing on quality, security and maintainability.',
      },
    ],
    technologies: [
      'Java',
      'Spring Boot',
      'Angular',
      'TypeScript',
      'Apache Kafka',
      'RabbitMQ',
      'Spring Data JPA',
      'Hibernate',
      'REST APIs',
      'Oracle',
      'PostgreSQL',
      'JUnit 5',
      'Mockito',
      'Maven',
      'Git',
      'Docker',
    ],
  },
  {
    company: 'Spassu',
    role: { pt: 'Engenheiro de Software Full Stack Sênior', en: 'Senior Full Stack Software Engineer' },
    client: { pt: 'Cliente: STJ – Superior Tribunal de Justiça', en: 'Client: STJ – Superior Court of Justice (Brazil)' },
    start: '2024-04',
    end: '2026-03',
    activities: [
      {
        pt: 'Coordenação e orientação técnica de equipes de desenvolvimento de software.',
        en: 'Coordinated and provided technical guidance to software development teams.',
      },
      {
        pt: 'Desenvolvimento de novas funcionalidades e soluções para os sistemas do cliente.',
        en: "Developed new features and solutions for the client's systems.",
      },
      {
        pt: 'Manutenção e otimização de sistemas existentes, com foco em desempenho.',
        en: 'Maintained and optimized existing systems, with a focus on performance.',
      },
      {
        pt: 'Garantia de conformidade com os padrões de qualidade exigidos pelo cliente.',
        en: 'Ensured compliance with the quality standards required by the client.',
      },
    ],
    technologies: [
      'Angular',
      'TypeScript',
      'JavaScript',
      'Jasmine',
      'Karma',
      'Bootstrap',
      'FormioJS',
      'Java',
      'Spring Boot',
      'Spring Batch',
      'Spring Data',
      'Cucumber',
      'JUnit',
      'Mockito',
      'Apache Lucene',
      'Maven',
      'Git',
    ],
  },
  {
    company: 'Capgemini',
    role: { pt: 'Desenvolvedor Full Stack Sênior', en: 'Senior Full Stack Developer' },
    client: { pt: 'Setor financeiro', en: 'Financial sector' },
    start: '2023-08',
    end: '2024-01',
    activities: [
      {
        pt: 'Desenvolvimento de soluções completas, do front end ao back end, para clientes do setor financeiro.',
        en: 'Developed end-to-end solutions, from front end to back end, for financial sector clients.',
      },
      {
        pt: 'Desenvolvimento de aplicações server-side em Java.',
        en: 'Developed server-side applications in Java.',
      },
      {
        pt: 'Implementação e manutenção de interfaces de usuário em Angular.',
        en: 'Implemented and maintained user interfaces in Angular.',
      },
      {
        pt: 'Otimização de consultas e gerenciamento de dados.',
        en: 'Optimized queries and managed data.',
      },
    ],
    technologies: [
      'TypeScript',
      'JavaScript',
      'Angular',
      'Java',
      'Spring Boot',
      'Spring Framework',
      'SQL',
      'JSON',
      'Bootstrap',
      'Apache',
      'Maven',
      'Git',
    ],
  },
  {
    company: 'CODATA',
    role: { pt: 'Desenvolvedor Full Stack Sênior', en: 'Senior Full Stack Developer' },
    client: { pt: 'Governo do Estado da Paraíba', en: 'State Government of Paraíba (Brazil)' },
    start: '2014-09',
    end: '2023-09',
    activities: [
      {
        pt: 'Desenvolvimento de sistemas para o Governo do Estado da Paraíba, participando de todo o ciclo dos projetos.',
        en: 'Developed systems for the State Government of Paraíba, taking part in the full project lifecycle.',
      },
      {
        pt: 'Criação de soluções tecnológicas para necessidades específicas dos órgãos atendidos.',
        en: 'Built technology solutions for the specific needs of the government agencies served.',
      },
      {
        pt: 'Implementação de interfaces de usuário e construção de aplicações robustas.',
        en: 'Implemented user interfaces and built robust applications.',
      },
      {
        pt: 'Elaboração de relatórios dinâmicos para análise de dados.',
        en: 'Created dynamic reports for data analysis.',
      },
    ],
    technologies: [
      'Angular',
      'Angular Material',
      'HTML5',
      'CSS',
      'Bootstrap',
      'Materialize CSS',
      'JSF 2',
      'PrimeFaces',
      'Spring Boot',
      'Quarkus',
      'MVC',
      'Hibernate',
      'JPA',
      'Linux',
      'Eclipse',
      'Apache',
      'Maven',
      'Git',
    ],
  },
];

const MONTHS: Record<Lang, string[]> = {
  'pt-BR': ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

function parseYearMonth(value: string): { year: number; month: number } {
  const [year, month] = value.split('-').map(Number);
  return { year, month };
}

function formatYearMonth(value: string, lang: Lang): string {
  const { year, month } = parseYearMonth(value);
  return `${MONTHS[lang][month - 1]} ${year}`;
}

export function formatPeriod(exp: Experience, lang: Lang = 'pt-BR'): string {
  const present = lang === 'en' ? 'Present' : 'Atual';
  return `${formatYearMonth(exp.start, lang)} — ${exp.end ? formatYearMonth(exp.end, lang) : present}`;
}

/** Duração em meses, contando o mês inicial e o final (abr–mar = 24 meses) */
export function durationInMonths(exp: Experience, today = new Date()): number {
  const start = parseYearMonth(exp.start);
  const end = exp.end ? parseYearMonth(exp.end) : { year: today.getFullYear(), month: today.getMonth() + 1 };
  return Math.max(1, (end.year - start.year) * 12 + (end.month - start.month) + 1);
}

export function formatDuration(exp: Experience, lang: Lang = 'pt-BR', today = new Date()): string {
  const total = durationInMonths(exp, today);
  const years = Math.floor(total / 12);
  const months = total % 12;
  const parts: string[] = [];
  if (lang === 'en') {
    if (years) parts.push(`${years} yr${years > 1 ? 's' : ''}`);
    if (months) parts.push(`${months} mo${months > 1 ? 's' : ''}`);
    return parts.join(' ');
  }
  if (years) parts.push(`${years} ${years > 1 ? 'anos' : 'ano'}`);
  if (months) parts.push(`${months} ${months > 1 ? 'meses' : 'mês'}`);
  return parts.join(' e ');
}

/** Anos cobertos pelas experiências listadas (para conferir a consistência com yearsOfExperience) */
export function listedExperienceYears(today = new Date()): number {
  const first = experiences.map((e) => e.start).sort()[0];
  const { year, month } = parseYearMonth(first);
  return Math.floor(((today.getFullYear() - year) * 12 + (today.getMonth() + 1 - month)) / 12);
}
