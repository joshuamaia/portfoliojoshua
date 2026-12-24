import { DataSchema, GenerateResult } from '../../core/test-data';

/** Mensagens entre o Test Data Factory e o worker de geração */
export interface GenerateRequest {
  id: number;
  schema: DataSchema;
  seed: string;
}

export type GenerateResponse = { id: number; ok: true; result: GenerateResult } | { id: number; ok: false; message: string };
