import { ModelDevice, ModelDtype, ModelTask } from './model-catalog';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface GenerateOptions {
  temperature: number;
  topP: number;
  maxNewTokens: number;
  /** Penalidade de repetição (1 = desligada; validada entre 1 e 2 no worker) */
  repetitionPenalty?: number;
}

export interface GenerateResult {
  text: string;
  promptTokens: number;
  outputTokens: number;
  /** Tempo até o primeiro token (ms) */
  ttftMs: number;
  totalMs: number;
  tokensPerSecond: number;
  stop: 'eos' | 'length' | 'interrupted';
}

export interface ModelRef {
  modelId: string;
  repo: string;
  revision: string;
}

/** Mensagens página → worker */
export type RuntimeRequest =
  | ({ id: number; op: 'load'; task: ModelTask; device: ModelDevice; dtype: ModelDtype } & ModelRef)
  | ({ id: number; op: 'load-tokenizer' } & ModelRef)
  | { id: number; op: 'generate'; modelId: string; messages: ChatMessage[]; options: GenerateOptions }
  | { id: number; op: 'count-chat'; modelId: string; messages: ChatMessage[] }
  | { id: number; op: 'embed'; modelId: string; texts: string[] }
  | { id: number; op: 'tokenize'; modelId: string; text: string }
  | { id: number; op: 'interrupt' }
  | { id: number; op: 'unload'; modelId: string };

export interface TokenizedText {
  ids: number[];
  /** Texto de cada token (bytes incompletos agrupados, como no tokenizador local) */
  pieces: { ids: number[]; text: string; start: number; end: number; bytes: number[] }[];
  vocabularySize: number;
}

/** Mensagens worker → página */
export type RuntimeResponse =
  | { id: number; type: 'progress'; loaded: number; total: number; file: string }
  | { id: number; type: 'token'; text: string }
  | { id: number; type: 'done'; ok: true; result: unknown }
  | { id: number; type: 'done'; ok: false; error: string };

/** Limites validados no worker (a página também valida antes de enviar) */
export const RUNTIME_LIMITS = {
  messages: 40,
  chars: 24000,
  embedTexts: 256,
  embedChars: 2000,
  maxNewTokens: 1024,
} as const;
