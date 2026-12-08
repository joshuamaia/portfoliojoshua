import { Lang } from '../i18n/i18n';

export type ResumeKind = 'visual' | 'ats';

/**
 * PDFs gerados no build a partir da fonte única de dados (npm run cv).
 * Nomes estáveis para links externos: visual (apresentação) e ATS (texto simples, uma coluna).
 */
export function resumeFile(kind: ResumeKind, lang: Lang): string {
  return `assets/cv/${resumeFileName(kind, lang)}`;
}

export function resumeFileName(kind: ResumeKind, lang: Lang): string {
  return `Joshua_Maia_Rodrigues_CV_${kind === 'ats' ? 'ATS_' : ''}${lang === 'en' ? 'EN' : 'PT-BR'}.pdf`;
}
