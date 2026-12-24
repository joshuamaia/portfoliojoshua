import { CustomRule, Detection, PiiType, PrivacyState, Replacement, Strategy, StructuredItem } from '../../core/privacy';

/** Página → worker */
export interface PrivacyRequest {
  id: number;
  items: StructuredItem[];
  /** Propriedades/colunas/elementos tratados por inteiro (só em documentos estruturados) */
  properties: string[];
  types: PiiType[];
  custom: CustomRule[];
  strategies: Partial<Record<PiiType, Strategy>>;
  state: PrivacyState;
  /** Chave HMAC da sessão (32 bytes aleatórios, nunca persistida) */
  hmacKey: Uint8Array;
}

export type ItemDetection = Detection & { item: number };

/** Worker → página */
export type PrivacyResponse =
  | { id: number; ok: true; outputs: string[]; detections: ItemDetection[]; replacements: Replacement[]; state: PrivacyState; truncated: boolean; ms: number }
  | { id: number; ok: false; code: 'custom-rule'; index: number; message: string }
  | { id: number; ok: false; code: 'error'; message: string };

export type PrivacyJob = Omit<PrivacyRequest, 'id'>;
