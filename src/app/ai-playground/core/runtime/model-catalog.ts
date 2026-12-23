import { L } from '../../../i18n/i18n';

/** Tarefas executadas por modelos reais no navegador (Transformers.js) */
export type ModelTask = 'text-generation' | 'feature-extraction';

/** Onde o modelo roda: placa de vídeo (WebGPU) ou processador (WebAssembly) */
export type ModelDevice = 'webgpu' | 'wasm';

/** Quantização (nome usado pelo Transformers.js para escolher o arquivo ONNX) */
export type ModelDtype = 'q4f16' | 'q4' | 'q8';

/** Tarefas avaliadas com o modelo real (respostas inspecionadas, temperatura 0) */
export type ModelCapability = 'chat-en' | 'chat-pt' | 'json' | 'rag' | 'plan';
/** ok: respondeu certo nos testes · weak: às vezes certo, às vezes errado · fail: não serve · untested: não avaliado */
export type CapabilityLevel = 'ok' | 'weak' | 'fail' | 'untested';
export const CAPABILITIES: ModelCapability[] = ['chat-en', 'chat-pt', 'json', 'rag', 'plan'];

export interface ModelVariant {
  dtype: ModelDtype;
  /** Tamanho do arquivo ONNX em MB (medido no repositório, na revisão fixada) */
  sizeMb: number;
}

export interface LocalModel {
  id: string;
  task: ModelTask;
  name: string;
  /** Repositório público no Hugging Face Hub */
  repo: string;
  /** Commit fixado: o mesmo arquivo é baixado sempre, mesmo que o repositório mude */
  revision: string;
  family: string;
  parameters: string;
  license: string;
  licenseUrl: string;
  languages: L;
  description: L;
  /** Tokens de contexto suportados pelo modelo (max_position_embeddings) */
  contextTokens: number;
  /** Dimensão dos vetores (só embeddings) */
  dimensions?: number;
  /** Arquivos auxiliares (tokenizador e configuração), em MB */
  extraMb: number;
  /** Variante por dispositivo; webgpu tenta q4f16 (exige shader-f16) e depois q4 */
  variants: { webgpu: ModelVariant[]; wasm: ModelVariant };
  /** Memória recomendada (GB); abaixo disso a tela desaconselha o download */
  recommendedMemoryGb: number;
  /** Sem WebGPU, só é oferecido quando o desempenho em WebAssembly continua aceitável */
  wasmAllowed: boolean;
  /** Capacidades verificadas com o modelo real (só modelos de texto); nada aqui é presumido */
  verified?: Record<ModelCapability, CapabilityLevel>;
}

/** Runtime do ONNX em WebAssembly, servido pelo próprio site (baixado uma vez, junto com o primeiro modelo) */
export const ORT_RUNTIME = { version: '1.31.0-dev.20260914', sizeMb: 26.9, path: 'assets/ort/' } as const;

export const MODEL_HOST = 'https://huggingface.co';

export const LOCAL_MODELS: readonly LocalModel[] = [
  {
    id: 'smollm2-135m',
    task: 'text-generation',
    name: 'SmolLM2 135M Instruct',
    repo: 'HuggingFaceTB/SmolLM2-135M-Instruct',
    revision: '12fd25f77366fa6b3b4b768ec3050bf629380bac',
    family: 'Llama (SmolLM2)',
    parameters: '135M',
    license: 'Apache-2.0',
    licenseUrl: 'https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct',
    languages: { pt: 'Inglês (entende pouco português)', en: 'English (little Portuguese)' },
    description: {
      pt: 'O menor: baixa rápido e roda até sem WebGPU, mas as respostas são simples e às vezes erradas.',
      en: 'The smallest: quick to download and runs even without WebGPU, but answers are simple and sometimes wrong.',
    },
    contextTokens: 8192,
    extraMb: 2.2,
    variants: { webgpu: [{ dtype: 'q4f16', sizeMb: 118 }, { dtype: 'q4', sizeMb: 182 }], wasm: { dtype: 'q8', sizeMb: 137 } },
    recommendedMemoryGb: 2,
    wasmAllowed: true,
    verified: { 'chat-en': 'weak', 'chat-pt': 'weak', json: 'fail', rag: 'fail', plan: 'fail' },
  },
  {
    id: 'smollm2-360m',
    task: 'text-generation',
    name: 'SmolLM2 360M Instruct',
    repo: 'HuggingFaceTB/SmolLM2-360M-Instruct',
    revision: 'a10cc1512eabd3dde888204e902eca88bddb4951',
    family: 'Llama (SmolLM2)',
    parameters: '360M',
    license: 'Apache-2.0',
    licenseUrl: 'https://huggingface.co/HuggingFaceTB/SmolLM2-360M-Instruct',
    languages: { pt: 'Inglês', en: 'English' },
    description: {
      pt: 'Respostas melhores que o 135M, com o mesmo tokenizador. Recomendado com WebGPU.',
      en: 'Better answers than the 135M, with the same tokenizer. Recommended with WebGPU.',
    },
    contextTokens: 8192,
    extraMb: 2.2,
    variants: { webgpu: [{ dtype: 'q4f16', sizeMb: 273 }, { dtype: 'q4', sizeMb: 388 }], wasm: { dtype: 'q8', sizeMb: 365 } },
    recommendedMemoryGb: 4,
    wasmAllowed: true,
    // plan: JSON sempre válido nos testes, mas com passos sem relação com o objetivo
    verified: { 'chat-en': 'ok', 'chat-pt': 'fail', json: 'ok', rag: 'weak', plan: 'weak' },
  },
  {
    id: 'qwen2.5-0.5b',
    task: 'text-generation',
    name: 'Qwen2.5 0.5B Instruct',
    repo: 'onnx-community/Qwen2.5-0.5B-Instruct',
    revision: '22942cb7d7ba4cc81bb4673549ca4d4614469b5e',
    family: 'Qwen2.5',
    parameters: '0.5B',
    license: 'Apache-2.0',
    licenseUrl: 'https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct',
    languages: { pt: 'Multilíngue (inclui português)', en: 'Multilingual (includes Portuguese)' },
    description: {
      pt: 'O mais capaz e o único que respondeu bem em português nos testes. Só com WebGPU: em WebAssembly fica lento demais.',
      en: 'The most capable and the only one that answered well in Portuguese in the tests. WebGPU only: too slow on WebAssembly.',
    },
    contextTokens: 32768,
    extraMb: 7.1,
    // Só q4 no WebGPU: a variante q4f16 (483 MB) gerou texto sem sentido em todas as perguntas numa GPU Intel Gen-12LP
    // com shader-f16, enquanto a q4 (ativações em 32 bits) respondeu corretamente às mesmas perguntas
    variants: { webgpu: [{ dtype: 'q4', sizeMb: 786 }], wasm: { dtype: 'q8', sizeMb: 512 } },
    recommendedMemoryGb: 8,
    wasmAllowed: false,
    // plan: confunde as ferramentas (usa “data” para tudo); a validação recusou 9 de 10 planos
    verified: { 'chat-en': 'ok', 'chat-pt': 'ok', json: 'ok', rag: 'weak', plan: 'fail' },
  },
  {
    id: 'minilm-l6',
    task: 'feature-extraction',
    name: 'all-MiniLM-L6-v2',
    repo: 'Xenova/all-MiniLM-L6-v2',
    revision: '751bff37182d3f1213fa05d7196b954e230abad9',
    family: 'Sentence Transformers (BERT)',
    parameters: '22M',
    license: 'Apache-2.0',
    licenseUrl: 'https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2',
    languages: { pt: 'Inglês', en: 'English' },
    description: {
      pt: 'Embeddings semânticos de 384 dimensões; pequeno e rápido, treinado em inglês.',
      en: '384-dimensional semantic embeddings; small and fast, trained on English.',
    },
    contextTokens: 512,
    dimensions: 384,
    extraMb: 0.7,
    variants: { webgpu: [{ dtype: 'q8', sizeMb: 23 }], wasm: { dtype: 'q8', sizeMb: 23 } },
    recommendedMemoryGb: 1,
    wasmAllowed: true,
  },
  {
    id: 'multilingual-minilm-l12',
    task: 'feature-extraction',
    name: 'paraphrase-multilingual-MiniLM-L12-v2',
    repo: 'Xenova/paraphrase-multilingual-MiniLM-L12-v2',
    revision: '2c4055b12046f11709e9df2c122e59ffbdc2f900',
    family: 'Sentence Transformers (BERT)',
    parameters: '118M',
    license: 'Apache-2.0',
    licenseUrl: 'https://huggingface.co/sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2',
    languages: { pt: 'Mais de 50 idiomas (inclui português)', en: '50+ languages (includes Portuguese)' },
    description: {
      pt: 'Embeddings semânticos de 384 dimensões em mais de 50 idiomas: entende que “carro” e “automóvel” são parecidos.',
      en: '384-dimensional semantic embeddings in 50+ languages: it knows “car” and “automobile” are close.',
    },
    contextTokens: 128,
    dimensions: 384,
    extraMb: 31.8,
    variants: { webgpu: [{ dtype: 'q8', sizeMb: 118 }], wasm: { dtype: 'q8', sizeMb: 118 } },
    recommendedMemoryGb: 2,
    wasmAllowed: true,
  },
];

export function localModel(id: string): LocalModel | undefined {
  return LOCAL_MODELS.find((m) => m.id === id);
}

export const modelsFor = (task: ModelTask): LocalModel[] => LOCAL_MODELS.filter((m) => m.task === task);
