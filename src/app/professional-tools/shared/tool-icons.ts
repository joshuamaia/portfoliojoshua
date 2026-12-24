import { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import {
  faAsterisk,
  faCalculator,
  faClock,
  faCodeCompare,
  faDatabase,
  faDice,
  faFileCode,
  faFilePdf,
  faKey,
  faPlug,
  faRightLeft,
  faUserShield,
} from './fa';
import { ToolId } from '../tool.model';

/** Ícone de cada ferramenta (biblioteca Font Awesome já usada no site); importado só pelo hub e pela moldura */
export const TOOL_ICONS: Record<ToolId, IconDefinition> = {
  'json-studio': faFileCode,
  'regex-studio': faAsterisk,
  'cron-studio': faClock,
  'data-converter': faRightLeft,
  'diff-merge': faCodeCompare,
  'test-data-factory': faDice,
  'sql-studio': faDatabase,
  'jwt-security': faKey,
  'api-contract': faPlug,
  'data-privacy': faUserShield,
  'document-studio': faFilePdf,
  'career-salary': faCalculator,
};
