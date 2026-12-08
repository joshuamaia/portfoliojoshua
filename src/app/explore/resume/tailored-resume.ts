/*
 * O currículo direcionado usa o mesmo construtor do currículo completo
 * (src/app/resume/resume-document.ts), com um perfil de foco.
 */
export {
  buildResume as buildTailoredResume,
  experienceRelevance,
  knownTechnologies,
  missingFocus,
} from '../../resume/resume-document';
export type { Relevance, ResumeDoc as TailoredResume } from '../../resume/resume-document';
