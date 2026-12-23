import { L } from '../../../i18n/i18n';
import { CodeRef } from '../../../engineering-playground/shared/lab-code.component';
import { AiEducation } from '../../ai-lab.model';
import { l } from '../../shared/ai-text';

export const MAX_INPUT = 4000;

export const DEFAULT_TEXT = 'A tokenização divide o texto em pedaços que o modelo conhece. Tokenization splits text into pieces 🤖';

export const PRESETS: { label: L; text: string }[] = [
  { label: l('Português', 'Portuguese'), text: 'A arquitetura orientada a eventos desacopla os serviços e melhora a escalabilidade da plataforma.' },
  { label: l('Inglês', 'English'), text: 'Event-driven architecture decouples services and improves the platform’s scalability.' },
  { label: l('Código', 'Code'), text: 'const total = items.filter((i) => i.active).reduce((s, i) => s + i.price, 0);' },
  { label: l('Acentos e emojis', 'Accents and emoji'), text: 'Ação, coração, pão — São Paulo 🚀🇧🇷 naïve café' },
  { label: l('Números e datas', 'Numbers and dates'), text: 'Pedido 2026-12-22 #48213: R$ 1.234,56 · 3,14159 · 1000000' },
  { label: l('Palavras raras', 'Rare words'), text: 'Inconstitucionalissimamente, pneumoultramicroscopicossilicovulcanoconiótico.' },
];

/** Pares de frases equivalentes para comparar português × inglês */
export const PAIRS: { pt: string; en: string }[] = [
  { pt: 'Olá, como você está hoje?', en: 'Hello, how are you today?' },
  { pt: 'O sistema processa milhões de transações por dia.', en: 'The system processes millions of transactions per day.' },
  { pt: 'A implementação da autenticação foi concluída com sucesso.', en: 'The authentication implementation was completed successfully.' },
  { pt: 'Precisamos de uma solução escalável e de baixo custo.', en: 'We need a scalable, low-cost solution.' },
  { pt: 'As informações confidenciais devem ser protegidas.', en: 'Confidential information must be protected.' },
];

export const CODE: CodeRef[] = [
  { id: 'tokenize', title: l('Tokenização com cl100k_base (tokenizer.core.ts)', 'Tokenizing with cl100k_base (tokenizer.core.ts)') },
  { id: 'runtime-env', title: l('Downloads restritos ao Hugging Face Hub, com revisão fixada (model-runtime.worker.ts)', 'Downloads restricted to the Hugging Face Hub, with pinned revision (model-runtime.worker.ts)') },
  { id: 'pieces', title: l('Bytes de volta para caracteres (token-pieces.ts)', 'Bytes back to characters (token-pieces.ts)') },
];

export const TEXT = {
  input: l('Texto a tokenizar', 'Text to tokenize'),
  inputHint: l('A tokenização acontece a cada tecla. Clique no texto para localizar o token correspondente.', 'Tokenization happens on every keystroke. Click in the text to find the matching token.'),
  presets: l('Exemplos', 'Examples'),
  clear: l('Limpar', 'Clear'),
  reset: l('Restaurar exemplo', 'Restore example'),
  tokens: l('Tokens', 'Tokens'),
  view: l('Exibir', 'Show'),
  viewText: l('Texto', 'Text'),
  viewIds: l('IDs', 'IDs'),
  showSpaces: l('Mostrar espaços (·) e quebras (↵)', 'Show spaces (·) and line breaks (↵)'),
  listLabel: l('Tokens do texto; use as setas para navegar', 'Text tokens; use the arrow keys to navigate'),
  empty: l('Digite um texto para ver os tokens.', 'Type some text to see its tokens.'),
  loading: l('Carregando o vocabulário (≈ 1 MB, uma vez)…', 'Loading the vocabulary (≈ 1 MB, once)…'),
  error: l('Não foi possível tokenizar o texto neste navegador.', 'The text could not be tokenized in this browser.'),
  stats: l('Métricas', 'Metrics'),
  chars: l('Caracteres', 'Characters'),
  words: l('Palavras', 'Words'),
  bytes: l('Bytes UTF-8', 'UTF-8 bytes'),
  ratio: l('Caract./token', 'Chars/token'),
  selected: l('Token selecionado', 'Selected token'),
  id: l('ID(s)', 'ID(s)'),
  position: l('Posição no texto', 'Position in text'),
  hex: l('Bytes', 'Bytes'),
  multi: l('Um único caractere ocupou vários tokens: o BPE trabalha com bytes, e este caractere tem vários bytes em UTF-8.', 'A single character took several tokens: BPE works on bytes, and this character has several bytes in UTF-8.'),
  inContext: l('No texto original', 'In the original text'),
  compare: l('Português × inglês', 'Portuguese vs English'),
  compareText: l(
    'O vocabulário cl100k_base foi treinado com mais texto em inglês: frases equivalentes em português costumam gerar mais tokens (custo e espaço de contexto maiores).',
    'The cl100k_base vocabulary was trained on more English text: equivalent Portuguese sentences usually produce more tokens (higher cost and more context space).',
  ),
  compareCaption: l('Tokens por frase equivalente (contagem real com cl100k_base)', 'Tokens per equivalent sentence (real count with cl100k_base)'),
  sentencePt: l('Português', 'Portuguese'),
  sentenceEn: l('Inglês', 'English'),
  diff: l('Diferença', 'Difference'),
  total: l('Total', 'Total'),
  tokenizerTitle: l('Qual tokenizador?', 'Which tokenizer?'),
  tokenizerText: l(
    'cl100k_base: BPE byte-level com 100 256 tokens, usado pela família GPT-4 / GPT-3.5, pela biblioteca de código aberto gpt-tokenizer (MIT), executada num Web Worker com o vocabulário embutido no site. Nenhuma chamada a API.',
    'cl100k_base: byte-level BPE with 100,256 tokens, used by the GPT-4 / GPT-3.5 family, via the open-source gpt-tokenizer library (MIT), running in a Web Worker with the vocabulary bundled with the site. No API calls.',
  ),
  otherModels: l(
    'Outros modelos (Claude, Gemini, Llama, Mistral…) usam vocabulários e regras próprios: o mesmo texto gera outra quantidade de tokens e outros IDs. Use estas contagens como referência educacional, não como a contagem de outro modelo.',
    'Other models (Claude, Gemini, Llama, Mistral…) use their own vocabularies and rules: the same text yields a different number of tokens and different IDs. Use these counts as an educational reference, not as another model’s count.',
  ),
  encoding: l('Vocabulário', 'Vocabulary'),
  encodingHint: l('Os quatro vocabulários são servidos por este site e carregados só quando escolhidos.', 'The four vocabularies are served by this site and loaded only when chosen.'),
  cross: l('Comparação entre tokenizadores', 'Tokenizer comparison'),
  crossText: l('O mesmo texto em vocabulários diferentes: quantidade de tokens, tamanho do vocabulário e como o texto foi cortado. Contagens reais, feitas no seu navegador.', 'The same text in different vocabularies: token count, vocabulary size and how the text was split. Real counts, computed in your browser.'),
  crossLoad: l('Comparar os 4 vocabulários locais (≈ 4,8 MB, servidos por este site)', 'Compare the 4 local vocabularies (≈ 4.8 MB, served by this site)'),
  crossCaption: l('Tokens do texto atual por tokenizador', 'Tokens of the current text per tokenizer'),
  colTokenizer: l('Tokenizador', 'Tokenizer'),
  colFamily: l('Família / modelos', 'Family / models'),
  colAlgo: l('Algoritmo', 'Algorithm'),
  colVocab: l('Vocabulário', 'Vocabulary'),
  colTokens: l('Tokens', 'Tokens'),
  colPieces: l('Primeiros tokens', 'First tokens'),
  colSource: l('Origem', 'Source'),
  sourceSite: l('este site', 'this site'),
  sourceHub: l('Hugging Face Hub (após confirmação)', 'Hugging Face Hub (after confirmation)'),
  modelTokenizers: l('Tokenizadores de modelos abertos (opcional)', 'Open-model tokenizers (optional)'),
  modelTokenizersText: l('Baixa só os arquivos do tokenizador (não o modelo) do Hugging Face Hub, depois da sua confirmação. Ficam no cache do navegador: não são baixados de novo. Se o LLM correspondente já estiver carregado, o tokenizador dele é reaproveitado.', 'Downloads only the tokenizer files (not the model) from the Hugging Face Hub, after your confirmation. They stay in the browser cache: not downloaded again. If the matching LLM is already loaded, its tokenizer is reused.'),
  loadTokenizer: l('Baixar tokenizador ({mb} MB)', 'Download tokenizer ({mb} MB)'),
  confirmTokenizer: l('Confirmar download de {mb} MB de huggingface.co', 'Confirm {mb} MB download from huggingface.co'),
  cancel: l('Cancelar', 'Cancel'),
  loadingTokenizer: l('Baixando… {p}', 'Downloading… {p}'),
  tokenizerReady: l('pronto', 'ready'),
  tokenizerError: l('Falha ao baixar o tokenizador (sem conexão ou bloqueado). Tente de novo.', 'Failed to download the tokenizer (offline or blocked). Try again.'),
  retry: l('Tentar de novo', 'Try again'),
};

export const EDUCATION: AiEducation = {
  steps: [
    l('Digite ou cole um texto, ou escolha um exemplo: os tokens aparecem coloridos enquanto você digita.', 'Type or paste text, or pick an example: tokens appear colored as you type.'),
    l('Alterne entre ver o texto de cada token e o seu ID numérico no vocabulário.', 'Switch between each token’s text and its numeric ID in the vocabulary.'),
    l('Clique num token (ou use as setas) para ver ID, bytes e posição; clique no texto para achar o token daquele ponto.', 'Click a token (or use the arrow keys) to see its ID, bytes and position; click in the text to find the token at that point.'),
    l('Compare frases equivalentes em português e inglês na tabela.', 'Compare equivalent Portuguese and English sentences in the table.'),
  ],
  what: l('Tokenização é a conversão do texto em uma sequência de inteiros (tokens) de um vocabulário fixo. É a única forma de um modelo de linguagem “ler” e “escrever”.', 'Tokenization turns text into a sequence of integers (tokens) from a fixed vocabulary. It is the only way a language model “reads” and “writes”.'),
  how: l(
    'O BPE (Byte Pair Encoding) parte dos bytes UTF-8 do texto e aplica, por ordem de prioridade, as fusões aprendidas no treinamento: pares frequentes viram um único token. Antes disso, uma expressão regular separa palavras, números e pontuação. Palavras comuns viram um token; palavras raras são divididas em pedaços.',
    'BPE (Byte Pair Encoding) starts from the text’s UTF-8 bytes and applies, by priority, the merges learned in training: frequent pairs become a single token. Before that, a regular expression splits words, numbers and punctuation. Common words become one token; rare words are split into pieces.',
  ),
  where: l('Em todo modelo de linguagem: cobrança por token, limite da janela de contexto, limites de saída e embeddings.', 'In every language model: per-token billing, context window limits, output limits and embeddings.'),
  problem: l('Representa qualquer texto (qualquer idioma, código, emojis) com um vocabulário finito e sem palavras desconhecidas, equilibrando tamanho do vocabulário e comprimento das sequências.', 'It represents any text (any language, code, emoji) with a finite vocabulary and no unknown words, balancing vocabulary size and sequence length.'),
  corporate: l('Estimar custo de uso de LLMs, dimensionar prompts e documentos para caber no contexto, comparar custo entre idiomas e definir limites de entrada em produtos.', 'Estimating LLM usage costs, sizing prompts and documents to fit the context, comparing cost across languages and setting input limits in products.'),
  algorithms: [
    { name: l('BPE byte-level', 'Byte-level BPE'), text: l('Fusões por ranking aplicadas aos bytes de cada pedaço, implementadas pela biblioteca gpt-tokenizer.', 'Rank-ordered merges applied to the bytes of each piece, implemented by the gpt-tokenizer library.') },
    { name: l('Pré-tokenização por regex', 'Regex pre-tokenization'), text: l('A expressão regular do cl100k_base separa palavras, números (até 3 dígitos) e pontuação antes das fusões.', 'The cl100k_base regular expression splits words, numbers (up to 3 digits) and punctuation before merging.') },
    { name: l('Reagrupamento UTF-8', 'UTF-8 regrouping'), text: l('Código próprio (token-pieces.ts) junta tokens cujo texto só é válido em conjunto, para mapear cada token à sua posição no texto.', 'Own code (token-pieces.ts) joins tokens whose text is only valid together, to map each token to its position in the text.') },
  ],
  math: l(
    'BPE: parte dos bytes e aplica, em ordem, as fusões aprendidas no treino (o par mais frequente vira um novo token).\nTokens por palavra = tokens / palavras; bytes por token = bytes UTF-8 / tokens.\nCusto estimado = tokens × preço por token (sempre por tokenizador: o mesmo texto gera contagens diferentes).',
    'BPE: starts from bytes and applies, in order, the merges learned in training (the most frequent pair becomes a new token).\nTokens per word = tokens / words; bytes per token = UTF-8 bytes / tokens.\nEstimated cost = tokens × price per token (always per tokenizer: the same text yields different counts).',
  ),
  technologies: ['BPE (byte-level)', 'gpt-tokenizer (cl100k, o200k, p50k, r50k)', 'Tokenizadores Hugging Face (SmolLM2, Qwen2.5)', 'Web Workers'],
  examples: [
    l('Compare o mesmo texto em o200k_base e r50k_base: o vocabulário maior costuma gerar menos tokens em português.', 'Compare the same text in o200k_base and r50k_base: the larger vocabulary usually yields fewer tokens in Portuguese.'),
    l('Emojis e acentos viram vários tokens de bytes em vocabulários antigos.', 'Emoji and accents become several byte tokens in older vocabularies.'),
  ],
  limitations: [
    l('Mostra um único tokenizador (cl100k_base); modelos de outros fornecedores tokenizam diferente.', 'It shows a single tokenizer (cl100k_base); other vendors’ models tokenize differently.'),
    l('Não inclui os tokens extras que as APIs de chat acrescentam por mensagem.', 'It does not include the extra tokens chat APIs add per message.'),
    l('Entrada limitada a 4 000 caracteres para manter a visualização fluida.', 'Input limited to 4,000 characters to keep the view smooth.'),
  ],
  demoVsProduction: l(
    'A tokenização é real e idêntica à do cl100k_base. Em produção, conte tokens com o tokenizador do modelo que será usado (ou com o endpoint de contagem do fornecedor) e some a sobrecarga do formato de chat.',
    'Tokenization is real and identical to cl100k_base. In production, count tokens with the tokenizer of the model you will use (or the vendor’s counting endpoint) and add the chat format overhead.',
  ),
};
