import { IconName, IconPrefix } from '@fortawesome/fontawesome-svg-core';
import { UiStrings } from '../i18n/ui-strings';

export interface ExploreSection {
  /** Caminho relativo a /explore */
  path: string;
  /** Chave do título em UiStrings['explore'] */
  key: keyof Pick<UiStrings['explore'], 'architecture' | 'challenges' | 'skills' | 'timeline' | 'resume'>;
  icon: [IconPrefix, IconName];
  /** Conteúdo técnico disponível apenas em inglês */
  englishOnly?: boolean;
}

/** Abas da página Explorar; cada nova funcionalidade entra aqui e em explore.routes.ts. */
export const exploreSections: ExploreSection[] = [
  { path: 'architecture', key: 'architecture', icon: ['fas', 'diagram-project'], englishOnly: true },
  { path: 'challenges', key: 'challenges', icon: ['fas', 'lightbulb'], englishOnly: true },
  { path: 'skills', key: 'skills', icon: ['fas', 'circle-nodes'] },
  { path: 'timeline', key: 'timeline', icon: ['fas', 'timeline'] },
  { path: 'resume', key: 'resume', icon: ['fas', 'file-lines'] },
];
