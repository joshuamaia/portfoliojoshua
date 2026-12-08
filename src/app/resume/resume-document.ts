import { certificateGroups, coreCertificates } from '../data/certificates';
import { courses, degrees } from '../data/education';
import { Experience, experiences, formatPeriod } from '../data/experience';
import { profile } from '../data/profile';
import { projects } from '../data/projects';
import { ResumeProfile } from '../data/resume-profiles';
import { SkillItem, normalizeTech, skillGroups } from '../data/skills';
import { Lang, tr } from '../i18n/i18n';

/*
 * Documento de currículo resolvido em um idioma. É a única estrutura usada pela
 * prévia web, pelos PDFs (versões visual e ATS) e pelo currículo direcionado.
 * Não depende do Angular: também é usado no build (scripts/generate-cv.mjs).
 */

export type Relevance = 'high' | 'medium' | 'low';

export interface ResumeSkillGroup {
  title: string;
  items: string[];
  highlighted: string[];
}

export interface ResumeExperience {
  company: string;
  role?: string;
  client?: string;
  period: string;
  activities: string[];
  technologies: string[];
  relevance?: Relevance;
  matched?: string[];
}

export interface ResumeProject {
  name: string;
  description: string;
  technologies: string[];
  url: string;
}

export interface ResumeEducation {
  title: string;
  detail?: string;
  inProgress: boolean;
}

export interface ResumeLabels {
  summary: string;
  skills: string;
  experience: string;
  projects: string;
  certifications: string;
  certifiedCourses: string;
  education: string;
  inProgress: string;
  completed: string;
  courses: string;
  languages: string;
  technologies: string;
  focusAreas: string;
  focus: string;
  contact: string;
}

export interface ResumeDoc {
  lang: Lang;
  profileId: string;
  fileName: string;
  name: string;
  title: string;
  subtitle: string;
  location: string;
  availability: string;
  years: string;
  contacts: { label: string; url: string; display: string }[];
  summary: string[];
  focus?: { title: string; areas: string[] };
  skills: ResumeSkillGroup[];
  experience: ResumeExperience[];
  projects: ResumeProject[];
  certifications: string[];
  certifiedCourses: string[];
  education: ResumeEducation[];
  courses: string[];
  languages: string[];
  labels: ResumeLabels;
}

const LABELS: Record<Lang, ResumeLabels> = {
  'pt-BR': {
    summary: 'Resumo profissional',
    skills: 'Competências técnicas',
    experience: 'Experiência profissional',
    projects: 'Projetos autorais selecionados',
    certifications: 'Certificações',
    certifiedCourses: 'Cursos certificados',
    education: 'Formação acadêmica',
    inProgress: 'em andamento',
    completed: 'Concluídas',
    courses: 'Cursos complementares',
    languages: 'Idiomas',
    technologies: 'Tecnologias',
    focusAreas: 'Áreas de foco',
    focus: 'Foco',
    contact: 'Contato',
  },
  en: {
    summary: 'Professional summary',
    skills: 'Technical skills',
    experience: 'Professional experience',
    projects: 'Selected personal projects',
    certifications: 'Certifications',
    certifiedCourses: 'Certified courses',
    education: 'Education',
    inProgress: 'in progress',
    completed: 'Completed',
    courses: 'Complementary courses',
    languages: 'Languages',
    technologies: 'Technologies',
    focusAreas: 'Focus areas',
    focus: 'Focus',
    contact: 'Contact',
  },
};

/** Nomes de todas as competências e tecnologias declaradas no portfólio (normalizados) */
export function knownTechnologies(): Set<string> {
  const names = new Set<string>();
  for (const group of skillGroups) {
    for (const item of group.items) {
      const base = typeof item.name === 'string' ? [item.name] : [item.name.pt, item.name.en];
      [...base, ...(item.aliases ?? [])].forEach((n) => names.add(normalizeTech(n)));
    }
  }
  experiences.forEach((job) => job.technologies.forEach((t) => names.add(normalizeTech(t))));
  projects.forEach((project) => project.technologies.forEach((t) => names.add(normalizeTech(t))));
  return names;
}

/** Temas de foco do perfil que ainda não têm dados no portfólio */
export function missingFocus(resumeProfile: ResumeProfile, lang: Lang = 'en'): string[] {
  const known = knownTechnologies();
  return resumeProfile.focus
    .filter((area) => !area.terms.some((term) => known.has(normalizeTech(term))))
    .map((area) => tr(area.label, lang));
}

export function experienceRelevance(job: Experience, resumeProfile: ResumeProfile): { relevance: Relevance; matched: string[] } {
  const keywords = new Set(resumeProfile.keywords.map(normalizeTech));
  const matched = job.technologies.filter((tech) => keywords.has(normalizeTech(tech)));
  const relevance: Relevance = matched.length >= 4 ? 'high' : matched.length >= 1 ? 'medium' : 'low';
  return { relevance, matched };
}

export function tailoredFileName(lang: Lang, resumeProfile?: ResumeProfile): string {
  const suffix = resumeProfile ? `_${resumeProfile.fileSuffix}` : '';
  return `Joshua_Maia_Rodrigues_CV${suffix}_${lang === 'en' ? 'EN' : 'PT-BR'}.pdf`;
}

/**
 * Monta o currículo no idioma pedido. Com um perfil, reordena competências e
 * tecnologias e marca a relevância das experiências, sem alterar nenhum dado.
 */
export function buildResume(lang: Lang, resumeProfile?: ResumeProfile): ResumeDoc {
  const t = (text: Parameters<typeof tr>[0]) => tr(text, lang);
  const keywords = new Set((resumeProfile?.keywords ?? []).map(normalizeTech));
  const prioritized = (items: string[]) =>
    resumeProfile
      ? [...items.filter((i) => keywords.has(normalizeTech(i))), ...items.filter((i) => !keywords.has(normalizeTech(i)))]
      : items;

  const order = (id: string) => {
    const index = resumeProfile?.skillOrder.indexOf(id) ?? -1;
    return index < 0 ? Number.MAX_SAFE_INTEGER : index;
  };
  const groups = resumeProfile ? [...skillGroups].sort((a, b) => order(a.id) - order(b.id)) : skillGroups;
  const itemName = (item: SkillItem) => t(item.name);

  const missing = resumeProfile ? new Set(missingFocus(resumeProfile, lang)) : new Set<string>();
  const coreTitles = new Set(coreCertificates().map((c) => c.title));
  const otherCerts = [...new Set(certificateGroups.flatMap((g) => g.items).filter((c) => !coreTitles.has(c.title)).map((c) => c.title))];

  return {
    lang,
    profileId: resumeProfile?.id ?? 'standard',
    fileName: tailoredFileName(lang, resumeProfile),
    name: profile.name,
    title: t(profile.title),
    subtitle: t(profile.subtitle),
    location: t(profile.location),
    availability: t(profile.availability),
    years: lang === 'en' ? `${profile.yearsOfExperience} years of experience` : `${profile.yearsOfExperience} anos de experiência`,
    contacts: [
      { label: 'LinkedIn', url: profile.links.linkedin, display: 'linkedin.com/in/joshuamaia' },
      { label: 'GitHub', url: profile.links.github, display: 'github.com/joshuamaia' },
      { label: lang === 'en' ? 'Portfolio' : 'Portfólio', url: profile.links.website, display: 'joshuamr.com.br' },
    ],
    summary: profile.summary.map(t),
    focus: resumeProfile
      ? {
          title: t(resumeProfile.focusTitle),
          areas: resumeProfile.focus.map((a) => t(a.label)).filter((label) => !missing.has(label)),
        }
      : undefined,
    skills: groups.map((group) => {
      const items = group.items.map(itemName);
      return {
        title: t(group.title),
        items: prioritized(items),
        highlighted: items.filter((i) => keywords.has(normalizeTech(i))),
      };
    }),
    experience: experiences.map((job) => {
      const relevance = resumeProfile ? experienceRelevance(job, resumeProfile) : undefined;
      return {
        company: job.company,
        role: job.role ? t(job.role) : undefined,
        client: job.client ? t(job.client) : undefined,
        period: formatPeriod(job, lang),
        activities: job.activities.map(t),
        technologies: prioritized(job.technologies),
        relevance: relevance?.relevance,
        matched: relevance?.matched,
      };
    }),
    projects: projects
      .filter((p) => p.featured)
      .map((p) => ({ name: p.name, description: t(p.description), technologies: p.technologies, url: p.repository })),
    certifications: coreCertificates().map((c) => (c.meta ? `${c.title} — ${c.meta}` : c.title)),
    certifiedCourses: otherCerts,
    education: [...degrees]
      .sort((a, b) => Number(!!b.inProgress) - Number(!!a.inProgress) || (b.year ?? 0) - (a.year ?? 0))
      .map((d) => ({
        title: t(d.title),
        detail: [d.institution, d.year].filter((v) => v !== undefined && v !== '').join(' · ') || undefined,
        inProgress: !!d.inProgress,
      })),
    courses: courses.filter((c) => c.inPdf).map((c) => (c.provider ? `${c.title} (${c.provider})` : c.title)),
    languages: profile.languages.map((l) => `${t(l.name)}: ${t(l.level)}`),
    labels: LABELS[lang],
  };
}
