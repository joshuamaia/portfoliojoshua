import { L } from '../i18n/i18n';

/*
 * Formação acadêmica conferida com o currículo PDF do autor (nomes oficiais em
 * português, instituições e anos). A Licenciatura em Matemática (UFCG) constava
 * apenas no site e foi preservada, sem ano informado.
 */

export type EducationArea = 'architecture' | 'leadership' | 'engineering' | 'fullstack' | 'ai' | 'other';

export interface Degree {
  /** Nome oficial (pt) e tradução (en) */
  title: L;
  institution?: string;
  year?: number;
  inProgress?: boolean;
  /** Áreas destacadas (arquitetura, liderança técnica, engenharia, full stack, IA) */
  areas: EducationArea[];
  description?: L;
}

export interface Course {
  title: string;
  provider?: string;
  image?: string;
  description: L;
  /** Curso priorizado na versão PDF */
  inPdf?: boolean;
}

export const degrees: Degree[] = [
  {
    title: { pt: 'Engenharia de IA', en: 'AI Engineering (postgraduate)' },
    institution: 'UNIPDS',
    inProgress: true,
    areas: ['ai', 'engineering'],
    description: {
      pt: 'Integração de modelos de IA em sistemas reais de software.',
      en: 'Integration of AI models into real software systems.',
    },
  },
  {
    title: { pt: 'MBA em Engenharia de Software com IA', en: 'MBA in Software Engineering with AI' },
    institution: 'Full Cycle',
    inProgress: true,
    areas: ['ai', 'engineering'],
    description: {
      pt: 'Uso de IA no ciclo de desenvolvimento para aumentar produtividade e qualidade das decisões técnicas.',
      en: 'Use of AI across the development lifecycle to improve productivity and technical decision-making.',
    },
  },
  {
    title: { pt: 'Pós Java Elite', en: 'Java Elite (postgraduate)' },
    institution: 'UNIPDS',
    inProgress: true,
    areas: ['engineering'],
    description: {
      pt: 'Fundamentos sólidos de Java, arquiteturas modernas como microsserviços, contêineres e testes automatizados.',
      en: 'Solid Java fundamentals, modern architectures such as microservices, containers and automated testing.',
    },
  },
  {
    title: { pt: 'MBA em Arquitetura', en: 'MBA in Software Architecture' },
    institution: 'Full Cycle',
    year: 2025,
    areas: ['architecture'],
    description: {
      pt: 'Competências para liderar, arquitetar e entregar projetos de grande porte.',
      en: 'Skills to lead, architect and deliver large-scale projects.',
    },
  },
  {
    title: { pt: 'Pós-graduação em Liderança Técnica', en: 'Postgraduate Degree in Technical Leadership' },
    institution: 'Full Cycle',
    year: 2025,
    areas: ['leadership'],
    description: {
      pt: 'Combinação de competências técnicas e de liderança estratégica.',
      en: 'Combination of technical skills and strategic leadership.',
    },
  },
  {
    title: { pt: 'MBA Full Stack Web Development', en: 'MBA in Full Stack Web Development' },
    institution: 'UNIESP',
    year: 2023,
    areas: ['fullstack'],
    description: {
      pt: 'Tecnologias de front end, back end, DevOps, testes e computação em nuvem.',
      en: 'Front end, back end, DevOps, testing and cloud computing technologies.',
    },
  },
  {
    title: { pt: 'Pós-graduação em Desenvolvimento Fullstack', en: 'Postgraduate Degree in Full Stack Development' },
    institution: 'UNYLEIA',
    year: 2021,
    areas: ['fullstack'],
  },
  {
    title: { pt: 'Pós-graduação em Engenharia de Software', en: 'Postgraduate Degree in Software Engineering' },
    institution: 'Estácio',
    year: 2020,
    areas: ['engineering'],
  },
  {
    title: {
      pt: 'Tecnólogo em Análise e Desenvolvimento de Sistemas',
      en: 'Associate Degree in Systems Analysis and Development',
    },
    institution: 'FATEC-PB',
    year: 2007,
    areas: ['other'],
  },
  {
    title: { pt: 'Licenciatura em Matemática', en: "Bachelor's Degree in Mathematics (teaching)" },
    institution: 'UFCG',
    areas: ['other'],
  },
];

export const courses: Course[] = [
  {
    title: 'Full Cycle 4.0',
    provider: 'Full Cycle',
    inPdf: true,
    description: {
      pt: 'Formação Full Cycle em desenvolvimento de software.',
      en: 'Full Cycle software development program.',
    },
  },
  {
    title: 'GoStack 11',
    provider: 'Rocketseat',
    image: 'assets/certificadoJoshuaRocketseat.png',
    inPdf: true,
    description: {
      pt: 'Bootcamp intensivo de Node.js, ReactJS e React Native, com testes automatizados e integração contínua.',
      en: 'Intensive bootcamp on Node.js, ReactJS and React Native, with automated tests and continuous integration.',
    },
  },
  {
    title: 'Bootcamp Desenvolvedor Front End',
    provider: 'IGTI',
    image: 'assets/BootcampDesenvolvedorFrontEnd.png',
    inPdf: true,
    description: {
      pt: 'Fundamentos de desenvolvimento front end com prática em Angular e Vue.',
      en: 'Front end development fundamentals with hands-on Angular and Vue.',
    },
  },
  {
    title: 'Bootcamp Full Stack',
    provider: 'IGTI',
    image: 'assets/certificadoFullStackIGTI.png',
    inPdf: true,
    description: {
      pt: 'Aplicações em todas as camadas: back end com Node, front end com React, persistência NoSQL, Git e deploy em nuvem.',
      en: 'Applications across all layers: Node back end, React front end, NoSQL persistence, Git and cloud deployment.',
    },
  },
  {
    title: 'Remote Work and Virtual Collaboration',
    inPdf: true,
    description: {
      pt: 'Práticas de trabalho remoto e colaboração em equipes distribuídas.',
      en: 'Remote work practices and collaboration in distributed teams.',
    },
  },
  {
    title: 'Bootcamp Desenvolvedor React',
    image: 'assets/BootcampReact.png',
    description: {
      pt: 'Desenvolvimento de aplicações front end com JavaScript e React.',
      en: 'Front end application development with JavaScript and React.',
    },
  },
  {
    title: 'Bootcamp Cientista de Dados de Renda Fixa',
    image: 'assets/BootcampCientistaDeDados.png',
    description: {
      pt: 'Técnicas de ciência de dados aplicadas a problemas reais do mercado financeiro.',
      en: 'Data science techniques applied to real financial market problems.',
    },
  },
];
