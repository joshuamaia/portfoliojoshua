import { Signal } from '@angular/core';
import { labText } from '../../engineering-playground/shared/lab-text';
import { AI_STRINGS, AiStrings } from '../ai-strings';

export { labPairs, labText } from '../../engineering-playground/shared/lab-text';
export { l } from '../../engineering-playground/lab.model';

/** Textos compartilhados do AI Playground no idioma atual */
export function aiText(): Signal<AiStrings> {
  return labText(AI_STRINGS);
}
