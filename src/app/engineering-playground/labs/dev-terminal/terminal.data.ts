import { certificateGroups } from '../../../data/certificates';
import { courses, degrees } from '../../../data/education';
import { experiences, formatPeriod } from '../../../data/experience';
import { profile } from '../../../data/profile';
import { projects } from '../../../data/projects';
import { skillGroups } from '../../../data/skills';
import { Lang, tr } from '../../../i18n/i18n';
import { resumeFile } from '../../../resume/resume-files';

/**
 * Visão do currículo usada pelo terminal, montada a partir da fonte única de dados
 * (src/app/data). Nada é copiado ou reescrito: só traduzido para o idioma atual.
 */
export interface TerminalData {
  name: string;
  title: string;
  subtitle: string;
  summary: string[];
  location: string;
  availability: string;
  years: number;
  languages: { name: string; level: string }[];
  links: { linkedin?: string; github?: string; website?: string };
  experiences: { company: string; role?: string; client?: string; period: string; current: boolean; activities: string[]; technologies: string[] }[];
  skills: { title: string; items: string[] }[];
  projects: { id: string; name: string; description: string; problem: string; highlights: string[]; technologies: string[]; repository: string }[];
  degrees: { title: string; institution?: string; year?: number; inProgress: boolean }[];
  courses: { title: string; provider?: string }[];
  certifications: { group: string; items: string[] }[];
  resume: { visual: string; ats: string };
}

export function terminalData(lang: Lang): TerminalData {
  const t = (text: Parameters<typeof tr>[0]) => tr(text, lang);
  return {
    name: profile.name,
    title: t(profile.title),
    subtitle: t(profile.subtitle),
    summary: profile.summary.map(t),
    location: t(profile.location),
    availability: t(profile.availability),
    years: profile.yearsOfExperience,
    languages: profile.languages.map((l) => ({ name: t(l.name), level: t(l.level) })),
    links: { ...profile.links },
    experiences: experiences.map((e) => ({
      company: e.company,
      role: e.role ? t(e.role) : undefined,
      client: e.client ? t(e.client) : undefined,
      period: formatPeriod(e, lang),
      current: !e.end,
      activities: e.activities.map(t),
      technologies: e.technologies,
    })),
    skills: skillGroups.map((g) => ({ title: t(g.title), items: g.items.map((i) => t(i.name)) })),
    projects: projects.map((p) => ({
      id: p.id,
      name: p.name,
      description: t(p.description),
      problem: t(p.problem),
      highlights: p.highlights.map(t),
      technologies: p.technologies,
      repository: p.repository,
    })),
    degrees: degrees.map((d) => ({ title: t(d.title), institution: d.institution, year: d.year, inProgress: !!d.inProgress })),
    courses: courses.map((c) => ({ title: c.title, provider: c.provider })),
    certifications: certificateGroups.map((g) => ({ group: t(g.title), items: g.items.map((c) => c.title) })),
    resume: { visual: resumeFile('visual', lang), ats: resumeFile('ats', lang) },
  };
}
