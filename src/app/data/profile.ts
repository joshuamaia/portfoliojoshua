import { L } from '../i18n/i18n';

/*
 * Dados de identificação profissional. Fonte única para o site, os PDFs,
 * os metadados de SEO e os dados estruturados (JSON-LD).
 */

export interface Language {
  name: L;
  level: L;
}

export const profile = {
  name: 'Joshua Maia Rodrigues',
  /** Título profissional principal */
  title: {
    pt: 'Tech Lead | Arquiteto de Software | Desenvolvedor Full Stack Sênior',
    en: 'Tech Lead | Software Architect | Senior Full Stack Developer',
  } satisfies L,
  /** Versão curta, usada no cabeçalho e no rodapé */
  shortTitle: {
    pt: 'Tech Lead · Arquiteto de Software',
    en: 'Tech Lead · Software Architect',
  } satisfies L,
  subtitle: {
    pt: 'Java | Spring Boot | Angular | Microsserviços | Arquitetura de Software | Event-Driven Architecture',
    en: 'Java | Spring Boot | Angular | Microservices | Software Architecture | Event-Driven Architecture',
  } satisfies L,
  yearsOfExperience: 16,
  availability: {
    pt: 'Disponível para oportunidades 100% remotas',
    en: 'Available for 100% remote opportunities',
  } satisfies L,
  location: {
    pt: 'Brasília – DF, Brasil',
    en: 'Brasília – DF, Brazil',
  } satisfies L,
  photo: 'assets/joshua.jpg',
  links: {
    linkedin: 'https://www.linkedin.com/in/joshuamaia/',
    github: 'https://github.com/joshuamaia',
    website: 'https://joshuamr.com.br',
  },
  summary: [
    {
      pt: 'Arquiteto de Software, Tech Lead e Desenvolvedor Full Stack Sênior com 16 anos de experiência em engenharia de software, atuando no desenvolvimento, arquitetura, integração e evolução de sistemas corporativos de alta complexidade.',
      en: 'Software Architect, Tech Lead and Senior Full Stack Developer with 16 years of experience in software engineering, working on the development, architecture, integration and evolution of highly complex corporate systems.',
    },
    {
      pt: 'Especialista no ecossistema Java, Spring Boot, Angular e TypeScript, com experiência em microsserviços, arquitetura orientada a eventos, mensageria, APIs REST e bancos de dados relacionais e não relacionais.',
      en: 'Specialist in the Java, Spring Boot, Angular and TypeScript ecosystem, with experience in microservices, event-driven architecture, messaging, REST APIs and relational and non-relational databases.',
    },
    {
      pt: 'Experiência em liderança técnica, orientação de equipes, definição de soluções arquiteturais, modernização de sistemas e aplicação de boas práticas de engenharia de software, incluindo SOLID, DDD, Clean Architecture e Arquitetura Hexagonal.',
      en: 'Experience in technical leadership, team guidance, definition of architectural solutions, system modernization and software engineering best practices, including SOLID, DDD, Clean Architecture and Hexagonal Architecture.',
    },
    {
      pt: 'Foco na construção de soluções escaláveis, seguras, resilientes e de fácil manutenção.',
      en: 'Focused on building scalable, secure, resilient and maintainable solutions.',
    },
  ] satisfies L[],
  languages: [
    { name: { pt: 'Português', en: 'Portuguese' }, level: { pt: 'Nativo', en: 'Native' } },
    {
      name: { pt: 'Inglês', en: 'English' },
      level: {
        pt: 'Básico/intermediário, com comunicação escrita apoiada por ferramentas de tradução',
        en: 'Basic/intermediate, with written communication supported by translation tools',
      },
    },
  ] satisfies Language[],
};
