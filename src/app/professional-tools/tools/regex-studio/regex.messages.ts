import { RegexRun } from '../../core/regex';

/** Mensagens trocadas entre o Regex Studio e o seu worker */
export interface RegexRequest {
  id: number;
  pattern: string;
  flags: string;
  text: string;
  replacement: string | null;
}

export type RegexResponse = { id: number; ok: true; run: RegexRun } | { id: number; ok: false; message: string };
