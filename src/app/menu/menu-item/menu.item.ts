import { IconName, IconPrefix } from '@fortawesome/fontawesome-svg-core';
import { UiStrings } from '../../i18n/ui-strings';

export interface MenuItem {
  /** Chave do texto em UiStrings['nav'] */
  key: keyof Pick<UiStrings['nav'], 'home' | 'experience' | 'projects' | 'education' | 'certificates' | 'explore' | 'playground' | 'engineering' | 'ai' | 'tools'>;
  icon: [IconPrefix, IconName];
  routerLink: string;
  /** false mantém o item ativo também nas rotas filhas (padrão: true) */
  exact?: boolean;
}
