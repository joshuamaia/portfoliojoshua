import { Injectable } from '@angular/core';
import { LabStorageService } from '../../engineering-playground/shared/lab-storage.service';

/** Prefixo versionado do AI Playground (separado do Engineering Playground) */
export const AI_STORAGE_PREFIX = 'aiPlayground:v1';

/**
 * localStorage do AI Playground: versões de prompts, pipelines, conversa do Local LLM Lab e cache do
 * Pipeline Lab. Valida ao ler e continua funcionando sem armazenamento. Nada é enviado a servidores.
 */
@Injectable({ providedIn: 'root' })
export class AiStorageService extends LabStorageService {
  protected override readonly prefix: string = AI_STORAGE_PREFIX;
}
