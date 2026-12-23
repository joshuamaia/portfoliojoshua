/**
 * Modo demonstrativo do Local LLM Lab: NÃO é inferência. Escolhe uma resposta pré-escrita por palavras-chave,
 * sorteia a variante com softmax/Top-P reais sobre pontuações fixas, corta no limite de tokens com o tokenizador
 * real e reproduz o texto token a token numa velocidade simulada. A tela sempre identifica o resultado como simulado.
 */
import { L } from '../../../i18n/i18n';
import { stripAccents, words } from '../../core/text';
import { distribution, rng, sample } from '../../core/sampling';
import { l } from '../../shared/ai-text';

interface DemoTopic {
  id: string;
  keywords: string[];
  /** Variantes da mais provável para a menos provável (pontuações fixas 2, 1, 0) */
  variants: L[];
}

export const DEMO_TOPICS: DemoTopic[] = [
  {
    id: 'llm',
    keywords: ['llm', 'modelo', 'model', 'linguagem', 'language', 'transformer'],
    variants: [
      l('Um LLM (Large Language Model) é uma rede neural Transformer treinada para prever o próximo token de um texto. Na inferência, ele repete essa previsão: gera um token, acrescenta ao contexto e calcula o seguinte, até um token de parada ou o limite de saída.', 'An LLM (Large Language Model) is a Transformer neural network trained to predict the next token of a text. At inference it repeats that prediction: it generates a token, appends it to the context and computes the next one, until a stop token or the output limit.'),
      l('Pense num LLM como um autocompletar muito grande: bilhões de parâmetros aprendidos em textos, usados para estimar a probabilidade de cada próximo token. A “criatividade” vem da amostragem dessas probabilidades.', 'Think of an LLM as a very large autocomplete: billions of parameters learned from text, used to estimate the probability of each next token. The “creativity” comes from sampling those probabilities.'),
      l('LLMs são modelos estatísticos de linguagem. Eles não consultam fatos: geram texto plausível a partir de padrões aprendidos, por isso podem errar com confiança.', 'LLMs are statistical language models. They do not look up facts: they generate plausible text from learned patterns, which is why they can be confidently wrong.'),
    ],
  },
  {
    id: 'quantization',
    keywords: ['quantizacao', 'quantization', 'quantizar', 'quantize', 'q4', 'int8', 'q8'],
    variants: [
      l('Quantização guarda os pesos com menos bits: em vez de 16 ou 32 bits por peso, 8 (q8) ou 4 (q4). O arquivo fica de 2 a 8 vezes menor e a inferência mais rápida, com alguma perda de qualidade.', 'Quantization stores weights with fewer bits: instead of 16 or 32 bits per weight, 8 (q8) or 4 (q4). The file becomes 2 to 8 times smaller and inference faster, with some quality loss.'),
      l('Quantizar é trocar precisão por tamanho: um modelo de 135 milhões de parâmetros cai de cerca de 540 MB (fp32) para cerca de 120 MB em q4f16.', 'Quantizing trades precision for size: a 135-million-parameter model goes from about 540 MB (fp32) to about 120 MB in q4f16.'),
      l('Na quantização q4, grupos de pesos compartilham uma escala, e cada peso vira um inteiro de 4 bits. É o que torna possível rodar modelos no navegador.', 'In q4 quantization, groups of weights share a scale and each weight becomes a 4-bit integer. That is what makes running models in the browser possible.'),
    ],
  },
  {
    id: 'webgpu',
    keywords: ['webgpu', 'gpu', 'webassembly', 'wasm', 'navegador', 'browser'],
    variants: [
      l('WebGPU é a API do navegador para usar a placa de vídeo em cálculos gerais. Multiplicações de matrizes, que dominam a inferência, ficam muito mais rápidas que no processador (WebAssembly).', 'WebGPU is the browser API for using the graphics card for general computation. Matrix multiplications, which dominate inference, run much faster than on the CPU (WebAssembly).'),
      l('Sem WebGPU, o ONNX Runtime usa WebAssembly no processador: funciona, mas gera poucos tokens por segundo em modelos maiores.', 'Without WebGPU, ONNX Runtime uses WebAssembly on the CPU: it works, but yields few tokens per second on larger models.'),
      l('O suporte a WebGPU varia: Chrome e Edge recentes no desktop costumam ter; em outros navegadores e celulares, nem sempre.', 'WebGPU support varies: recent Chrome and Edge on desktop usually have it; other browsers and phones not always.'),
    ],
  },
  {
    id: 'rag',
    keywords: ['rag', 'retrieval', 'recuperacao', 'documentos', 'documents', 'contexto', 'context'],
    variants: [
      l('RAG (Retrieval-Augmented Generation) busca trechos relevantes numa base de documentos e os coloca no prompt, para o modelo responder com base neles e citar as fontes.', 'RAG (Retrieval-Augmented Generation) searches a document base for relevant passages and puts them in the prompt, so the model answers from them and cites the sources.'),
      l('Com RAG, o conhecimento fica fora do modelo: atualizar a base não exige retreinar. A qualidade depende muito da recuperação.', 'With RAG, knowledge lives outside the model: updating the base needs no retraining. Quality depends heavily on retrieval.'),
      l('RAG reduz alucinações, mas não as elimina: o modelo ainda pode ignorar ou distorcer o contexto recebido.', 'RAG reduces hallucinations but does not remove them: the model can still ignore or distort the context it receives.'),
    ],
  },
  {
    id: 'default',
    keywords: [],
    variants: [
      l('Esta é uma resposta simulada do modo demonstrativo: nenhum modelo foi executado. Para uma resposta real, carregue um modelo no painel acima (o download só começa depois da sua confirmação).', 'This is a simulated answer from the demo mode: no model was run. For a real answer, load a model in the panel above (the download only starts after you confirm).'),
      l('Modo demonstrativo: respostas pré-escritas sobre LLMs, quantização, WebGPU e RAG. Pergunte sobre um desses temas ou carregue um modelo real.', 'Demo mode: pre-written answers about LLMs, quantization, WebGPU and RAG. Ask about one of these topics or load a real model.'),
      l('Sem modelo carregado, este texto vem de uma lista fixa. Os parâmetros de amostragem ainda mudam qual variante aparece.', 'With no model loaded, this text comes from a fixed list. The sampling parameters still change which variant appears.'),
    ],
  },
];

export interface DemoChoice {
  topic: string;
  variant: number;
  /** Probabilidades das variantes depois de temperatura e Top-P (cálculo real) */
  probs: number[];
  text: L;
}

// #region snippet:demo
/** Tema por palavra-chave e variante sorteada por softmax(T) + Top-P sobre pontuações fixas [2, 1, 0] */
export function chooseDemo(prompt: string, temperature: number, topP: number, seed: number): DemoChoice {
  const tokens = new Set(words(stripAccents(prompt.toLowerCase())));
  const topic = DEMO_TOPICS.find((t) => t.keywords.some((k) => tokens.has(k))) ?? DEMO_TOPICS[DEMO_TOPICS.length - 1];
  const dist = distribution([2, 1, 0], { temperature, topK: 0, topP });
  const variant = sample(dist.probs, rng(seed));
  return { topic: topic.id, variant, probs: dist.probs, text: topic.variants[variant] };
}
// #endregion

/** Velocidade simulada da reprodução (tokens por segundo) */
export const DEMO_SPEEDS = [8, 20, 60] as const;
