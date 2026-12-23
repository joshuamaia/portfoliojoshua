/// <reference lib="webworker" />
/*
 * Inferência local com Transformers.js (Apache-2.0) + ONNX Runtime Web (MIT).
 * Único arquivo que conhece a biblioteca: a página conversa com ele por mensagens (runtime.protocol.ts).
 * Rede: só o Hugging Face Hub (arquivos do modelo, na revisão fixada) e o próprio site (runtime WebAssembly).
 * Nenhum texto do visitante sai do navegador: prompts, documentos e respostas ficam neste worker.
 */
import {
  AutoTokenizer,
  InterruptableStoppingCriteria,
  PreTrainedTokenizer,
  TextStreamer,
  env,
  pipeline,
  type FeatureExtractionPipeline,
  type ProgressInfo,
  type TextGenerationPipeline,
} from '@huggingface/transformers';
import { groupPieces } from '../token-pieces';
import { LOCAL_MODELS } from './model-catalog';
import { ChatMessage, GenerateOptions, GenerateResult, RUNTIME_LIMITS, RuntimeRequest, RuntimeResponse } from './runtime.protocol';

const ORIGIN = self.location.origin;
const ALLOWED_HOSTS = [/^https:\/\/huggingface\.co\//, /^https:\/\/([a-z0-9-]+\.)+hf\.co\//, /^https:\/\/([a-z0-9-]+\.)+huggingface\.co\//];

// #region snippet:runtime-env
env.allowLocalModels = false;
env.allowRemoteModels = true;
env.useBrowserCache = true;
/** Runtime WebAssembly servido pelo próprio site (sem CDN) */
const ort = env.backends.onnx as { wasm?: { wasmPaths?: unknown; numThreads?: number } };
if (ort.wasm) {
  ort.wasm.wasmPaths = { mjs: `${ORIGIN}/assets/ort/ort-wasm-simd-threaded.asyncify.mjs`, wasm: `${ORIGIN}/assets/ort/ort-wasm-simd-threaded.asyncify.wasm` };
  if (!self.crossOriginIsolated) ort.wasm.numThreads = 1;
}
/** Revisão fixada de cada repositório do catálogo */
const PINNED = new Map(LOCAL_MODELS.map((m) => [m.repo, m.revision]));
/**
 * Toda requisição passa por aqui: só o Hub e o próprio site são permitidos, e no Hub só os repositórios do
 * catálogo. Algumas consultas internas da biblioteca pedem a revisão "main" (ignorando a opção revision):
 * elas são reescritas para o commit fixado, para nunca baixar uma versão diferente da documentada.
 */
const nativeFetch = self.fetch.bind(self);
function pinUrl(raw: string): string | null {
  if (raw.startsWith(ORIGIN + '/')) return raw;
  if (!ALLOWED_HOSTS.some((re) => re.test(raw))) return null;
  const m = /^https:\/\/huggingface\.co\/([^/]+\/[^/]+)\/resolve\/([^/]+)\/(.+)$/.exec(raw);
  if (!m) return raw.startsWith('https://huggingface.co/') && !raw.startsWith('https://huggingface.co/api/resolve-cache/') ? null : raw;
  const pinned = PINNED.get(m[1]);
  if (!pinned) return null;
  return `https://huggingface.co/${m[1]}/resolve/${pinned}/${m[3]}`;
}
env.fetch = (input: string | URL, init?: RequestInit) => {
  const url = pinUrl(String(input));
  if (!url) return Promise.reject(new Error('blocked-host'));
  return nativeFetch(url, { ...init, credentials: 'omit', referrerPolicy: 'no-referrer' });
};
// #endregion

const generators = new Map<string, TextGenerationPipeline>();
const extractors = new Map<string, FeatureExtractionPipeline>();
const tokenizers = new Map<string, PreTrainedTokenizer>();
const stopper = new InterruptableStoppingCriteria();
let running = false;

const post = (message: RuntimeResponse) => postMessage(message);

function progress(id: number) {
  const files = new Map<string, { loaded: number; total: number }>();
  return (info: ProgressInfo) => {
    if (info.status !== 'progress') return;
    files.set(info.file, { loaded: info.loaded, total: info.total });
    let loaded = 0;
    let total = 0;
    for (const f of files.values()) {
      loaded += f.loaded;
      total += f.total;
    }
    post({ id, type: 'progress', loaded, total, file: info.file });
  };
}

function tokenizerOf(modelId: string): PreTrainedTokenizer {
  const t = tokenizers.get(modelId) ?? generators.get(modelId)?.tokenizer ?? extractors.get(modelId)?.tokenizer;
  if (!t) throw new Error('not-loaded');
  return t;
}

const vocabSizes = new WeakMap<PreTrainedTokenizer, number>();
/** Tamanho do vocabulário (calculado uma vez por tokenizador) */
function vocabSize(tokenizer: PreTrainedTokenizer): number {
  let size = vocabSizes.get(tokenizer);
  if (size === undefined) {
    const vocab: unknown = tokenizer.get_vocab();
    size = vocab instanceof Map ? vocab.size : Object.keys((vocab as object) ?? {}).length;
    vocabSizes.set(tokenizer, size);
  }
  return size;
}

function checkText(text: unknown, max: number): string {
  if (typeof text !== 'string') throw new Error('invalid-input');
  if (text.length > max) throw new Error('too-long');
  return text;
}

async function handle(req: RuntimeRequest): Promise<unknown> {
  switch (req.op) {
    case 'load': {
      const options = { device: req.device, dtype: req.dtype, revision: req.revision, progress_callback: progress(req.id) };
      if (req.task === 'text-generation') {
        if (!generators.has(req.modelId)) generators.set(req.modelId, (await pipeline('text-generation', req.repo, options)) as TextGenerationPipeline);
      } else if (!extractors.has(req.modelId)) {
        extractors.set(req.modelId, (await pipeline('feature-extraction', req.repo, options)) as FeatureExtractionPipeline);
      }
      return true;
    }
    case 'load-tokenizer': {
      if (!tokenizers.has(req.modelId)) {
        tokenizers.set(req.modelId, await AutoTokenizer.from_pretrained(req.repo, { revision: req.revision, progress_callback: progress(req.id) }));
      }
      return true;
    }
    case 'tokenize': {
      const tokenizer = tokenizerOf(req.modelId);
      const text = checkText(req.text, RUNTIME_LIMITS.chars);
      const ids = tokenizer.encode(text, { add_special_tokens: false });
      return { ids, pieces: groupPieces(ids, (group) => tokenizer.decode(group)), vocabularySize: vocabSize(tokenizer) };
    }
    case 'count-chat': {
      const tokenizer = tokenizerOf(req.modelId);
      req.messages.forEach((m) => checkText(m.content, RUNTIME_LIMITS.chars));
      const ids = tokenizer.apply_chat_template(req.messages, { add_generation_prompt: true, tokenize: true, return_tensor: false }) as number[];
      return ids.length;
    }
    case 'embed': {
      const extractor = extractors.get(req.modelId);
      if (!extractor) throw new Error('not-loaded');
      if (!Array.isArray(req.texts) || req.texts.length > RUNTIME_LIMITS.embedTexts) throw new Error('invalid-input');
      req.texts.forEach((t) => checkText(t, RUNTIME_LIMITS.embedChars));
      if (!req.texts.length) return [];
      const output = await extractor(req.texts, { pooling: 'mean', normalize: true });
      return output.tolist() as number[][];
    }
    case 'generate':
      return generate(req.id, req.modelId, req.messages, req.options);
    case 'unload': {
      for (const map of [generators, extractors] as Map<string, { dispose(): Promise<unknown> }>[]) {
        const model = map.get(req.modelId);
        if (model) {
          await model.dispose();
          map.delete(req.modelId);
        }
      }
      tokenizers.delete(req.modelId);
      return true;
    }
    case 'interrupt':
      stopper.interrupt();
      return true;
  }
}

// #region snippet:generate
async function generate(id: number, modelId: string, messages: ChatMessage[], options: GenerateOptions): Promise<GenerateResult> {
  const generator = generators.get(modelId);
  if (!generator) throw new Error('not-loaded');
  if (running) throw new Error('busy');
  if (!Array.isArray(messages) || !messages.length || messages.length > RUNTIME_LIMITS.messages) throw new Error('invalid-input');
  messages.forEach((m) => checkText(m.content, RUNTIME_LIMITS.chars));
  const maxNewTokens = Math.max(1, Math.min(RUNTIME_LIMITS.maxNewTokens, Math.round(options.maxNewTokens)));
  const promptIds = generator.tokenizer.apply_chat_template(messages, { add_generation_prompt: true, tokenize: true, return_tensor: false }) as number[];
  const start = performance.now();
  let first = 0;
  let outputTokens = 0;
  let text = '';
  const streamer = new TextStreamer(generator.tokenizer, {
    skip_prompt: true,
    skip_special_tokens: true,
    callback_function: (chunk: string) => {
      text += chunk;
      post({ id, type: 'token', text: chunk });
    },
    token_callback_function: () => {
      if (!first) first = performance.now();
      outputTokens++;
    },
  });
  stopper.reset();
  running = true;
  try {
    const sample = options.temperature > 0;
    await generator(messages, {
      max_new_tokens: maxNewTokens,
      do_sample: sample,
      repetition_penalty: Number.isFinite(options.repetitionPenalty) ? Math.max(1, Math.min(2, options.repetitionPenalty ?? 1)) : 1,
      ...(sample ? { temperature: options.temperature, top_p: options.topP } : {}),
      streamer,
      stopping_criteria: [stopper],
    });
  } finally {
    running = false;
  }
  const end = performance.now();
  const decodeMs = first ? end - first : 0;
  return {
    text,
    promptTokens: promptIds.length,
    outputTokens,
    ttftMs: Math.round((first || end) - start),
    totalMs: Math.round(end - start),
    tokensPerSecond: outputTokens > 1 && decodeMs > 0 ? +((outputTokens - 1) / (decodeMs / 1000)).toFixed(1) : 0,
    stop: stopper.interrupted ? 'interrupted' : outputTokens >= maxNewTokens ? 'length' : 'eos',
  };
}
// #endregion

addEventListener('message', async ({ data }: MessageEvent<RuntimeRequest>) => {
  try {
    const result = await handle(data);
    if (data.op !== 'interrupt') post({ id: data.id, type: 'done', ok: true, result });
  } catch (e) {
    post({ id: data.id, type: 'done', ok: false, error: e instanceof Error ? e.message : String(e) });
  }
});
