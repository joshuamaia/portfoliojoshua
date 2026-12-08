import { IconName, IconPrefix } from '@fortawesome/fontawesome-svg-core';
import { L } from '../i18n/i18n';

export interface Certificate {
  /** Nome oficial da certificação (não traduzido) */
  title: string;
  meta?: string;
  image: string;
  /** Certificação profissional principal: exibida em destaque e no PDF */
  core?: boolean;
  /** Link público de validação ou credencial digital (preencher só com links reais) */
  credentialUrl?: string;
}

export interface CertificateGroup {
  title: L;
  icon: [IconPrefix, IconName];
  items: Certificate[];
}

export const certificateGroups: CertificateGroup[] = [
  {
    title: { pt: 'Java', en: 'Java' },
    icon: ['fab', 'java'],
    items: [
      {
        title: 'Oracle Certified Professional, Java EE 7 Application Developer',
        meta: '2024',
        image: 'assets/joshuaJavaEE7.png',
        core: true,
      },
      {
        title: 'Sun Certified Java Programmer 1.5',
        meta: '2007',
        image: 'assets/certificacaoJavaJoshua.jpg',
        core: true,
      },
    ],
  },
  {
    title: { pt: 'Cloud', en: 'Cloud' },
    icon: ['fas', 'cloud'],
    items: [
      {
        title: 'AWS Certified Cloud Practitioner (CLF-C02)',
        meta: '29/11/2023 - 29/11/2026',
        image: 'assets/awsCloudPractitioner.jpeg',
        core: true,
      },
      {
        title: 'Microsoft Certified: Azure Fundamentals (AZ-900)',
        image: 'assets/certificacaoAZ900.png',
        core: true,
      },
    ],
  },
  {
    title: { pt: 'Arquitetura de software', en: 'Software architecture' },
    icon: ['fas', 'sitemap'],
    items: [
      {
        title: 'Clean Code e Clean Architecture',
        meta: 'Rodrigo Branas',
        image: 'assets/cleanCodeECleanArchitecture.jpg',
      },
      { title: 'BPMN', image: 'assets/bpmnJoshua.jpg' },
      {
        title: 'Incremental and Scalable Architectures',
        meta: '2022 · Coffee and it',
        image: 'assets/Arquiteturasincrementais.jpg',
      },
      { title: 'Clean Architecture', meta: '2022 · Full Cycle', image: 'assets/CleanArchitecture.png' },
      { title: 'Domain Driven Design', meta: '2022 · Full Cycle', image: 'assets/DDD.png' },
      { title: 'SOLID', meta: '2022 · Full Cycle', image: 'assets/SOLID.png' },
      { title: 'Architecture Fundamentals', meta: '2022 · Full Cycle', image: 'assets/FundamentosArquitetura.png' },
    ],
  },
  {
    title: { pt: 'Scrum', en: 'Scrum' },
    icon: ['fas', 'arrows-spin'],
    items: [
      {
        title: 'Scrum Foundation Professional Certificate',
        meta: '2024 · CertiProf',
        image: 'assets/certificadoScrumCertiProf2024.png',
        core: true,
      },
      {
        title: 'Scrum Fundamentals Certified',
        meta: '2020 · SCRUMStudy',
        image: 'assets/certificadoScrumStudy.jpg',
        core: true,
      },
      {
        title: 'Scrum Foundation Professional Certificate',
        meta: '2020 · CertiProf',
        image: 'assets/certificadoScrumCertiProf.jpg',
      },
    ],
  },
  {
    title: { pt: 'DevOps', en: 'DevOps' },
    icon: ['fas', 'infinity'],
    items: [
      { title: 'Docker', meta: '2022 · Full Cycle', image: 'assets/docker.png' },
      {
        title: 'DevOps Essentials Professional Certificate',
        meta: '2020 · CertiProf',
        image: 'assets/CertificateDevOps.jpg',
      },
    ],
  },
];

export const certificateCount = certificateGroups.reduce((total, group) => total + group.items.length, 0);

/** Certificações profissionais principais, sem repetir títulos */
export function coreCertificates(): Certificate[] {
  const seen = new Set<string>();
  return certificateGroups
    .flatMap((group) => group.items)
    .filter((cert) => cert.core && !seen.has(cert.title) && !!seen.add(cert.title));
}
