import { CodeRef } from '../../../engineering-playground/shared/lab-code.component';
import { AiEducation } from '../../ai-lab.model';
import { l } from '../../shared/ai-text';

export const DEFAULT_TEXT = { pt: 'O gato sentou no tapete porque ele estava cansado', en: 'The cat sat on the mat because it was tired' };

export const STAGES = [
  { id: 'text', name: l('Texto', 'Text') },
  { id: 'tokens', name: l('Tokens', 'Tokens') },
  { id: 'embeddings', name: l('Embeddings (+ posição)', 'Embeddings (+ position)') },
  { id: 'qkv', name: l('Q, K e V', 'Q, K and V') },
  { id: 'scores', name: l('QKᵀ', 'QKᵀ') },
  { id: 'scaled', name: l('÷ √dₖ e máscara', '÷ √dₖ and mask') },
  { id: 'softmax', name: l('Softmax', 'Softmax') },
  { id: 'output', name: l('Saída ponderada', 'Weighted output') },
] as const;

export const CODE: CodeRef[] = [
  { id: 'sdpa', title: l('Scaled Dot-Product Attention (attention.ts)', 'Scaled Dot-Product Attention (attention.ts)') },
  { id: 'matrix', title: l('Produto matricial e softmax por linha com máscara (linalg.ts)', 'Matrix product and masked row softmax (linalg.ts)') },
  { id: 'multihead', title: l('Multi-head simplificado (attention.ts)', 'Simplified multi-head (attention.ts)') },
  { id: 'positional', title: l('Positional encoding senoidal (attention.ts)', 'Sinusoidal positional encoding (attention.ts)') },
];

export const TEXT = {
  input: l('Texto (os primeiros 12 tokens entram na atenção)', 'Text (the first 12 tokens enter the attention)'),
  truncated: l('Só os primeiros {n} tokens foram usados, para as matrizes caberem na tela.', 'Only the first {n} tokens were used, so the matrices fit on screen.'),
  educationalNote: l(
    'Os cálculos são reais (produtos matriciais, divisão por √dₖ, máscara e softmax), mas os embeddings e os pesos Wq, Wk e Wv são educacionais: vetores pequenos gerados por semente, não os de um Transformer treinado. Por isso os padrões de atenção não têm significado linguístico.',
    'The computations are real (matrix products, division by √dₖ, mask and softmax), but the embeddings and the Wq, Wk and Wv weights are educational: small seeded vectors, not a trained Transformer’s. That is why the attention patterns carry no linguistic meaning.',
  ),
  dModel: l('d_model (dimensão dos embeddings)', 'd_model (embedding size)'),
  dK: l('dₖ (dimensão de Q e K por cabeça)', 'dₖ (Q and K size per head)'),
  heads: l('Cabeças', 'Heads'),
  head: l('Cabeça', 'Head'),
  seed: l('Semente', 'Seed'),
  positional: l('Somar positional encoding', 'Add positional encoding'),
  causal: l('Máscara causal (decoder)', 'Causal mask (decoder)'),
  stage: l('Etapa', 'Stage'),
  step: l('Próxima etapa', 'Next stage'),
  back: l('Etapa anterior', 'Previous stage'),
  auto: l('Executar automaticamente', 'Run automatically'),
  pause: l('Pausar', 'Pause'),
  all: l('Mostrar tudo', 'Show all'),
  selectToken: l('Token da consulta (linha)', 'Query token (row)'),
  embeddingsCap: l('X: embeddings educacionais {pe} (tokens × d_model)', 'X: educational embeddings {pe} (tokens × d_model)'),
  withPe: l('+ positional encoding', '+ positional encoding'),
  peCap: l('Positional encoding senoidal (posição × dimensão)', 'Sinusoidal positional encoding (position × dimension)'),
  qCap: l('Q = X · Wq', 'Q = X · Wq'),
  kCap: l('K = X · Wk', 'K = X · Wk'),
  vCap: l('V = X · Wv', 'V = X · Wv'),
  scoresCap: l('Scores QKᵀ (consulta × chave)', 'QKᵀ scores (query × key)'),
  scaledCap: l('QKᵀ / √{dk} {mask}', 'QKᵀ / √{dk} {mask}'),
  maskOn: l('com máscara causal (−∞ = posição futura bloqueada)', 'with causal mask (−∞ = blocked future position)'),
  weightsCap: l('Pesos de atenção = softmax por linha (cada linha soma 1)', 'Attention weights = row softmax (each row sums to 1)'),
  outputCap: l('Saída = pesos · V', 'Output = weights · V'),
  concatCap: l('Concatenação das cabeças (tokens × cabeças·dₖ)', 'Heads concatenated (tokens × heads·dₖ)'),
  detail: l('Cálculo da célula selecionada', 'Selected cell computation'),
  pickCell: l('Chave (coluna)', 'Key (column)'),
  rowSum: l('Soma da linha', 'Row sum'),
  links: l('Relações do token selecionado (espessura = peso)', 'Selected token’s relations (thickness = weight)'),
  linksAlt: l('{q} presta mais atenção em: {list}', '{q} attends most to: {list}'),
  compare: l('Bidirecional × causal (cabeça 1)', 'Bidirectional vs causal (head 1)'),
  bidirectional: l('Self-attention bidirecional (encoder)', 'Bidirectional self-attention (encoder)'),
  causalTitle: l('Causal self-attention (decoder)', 'Causal self-attention (decoder)'),
  edit: l('Editar pesos da cabeça 1', 'Edit head 1 weights'),
  editNote: l('Mude um valor e veja todas as matrizes seguintes mudarem na hora.', 'Change a value and watch every following matrix update at once.'),
  reset: l('Restaurar pela semente', 'Restore from seed'),
  matrixLabel: l('{m}[{i}][{j}]', '{m}[{i}][{j}]'),
  loading: l('Tokenizando…', 'Tokenizing…'),
} as const;

export const EDUCATION: AiEducation = {
  steps: [
    l('Digite uma frase: ela é tokenizada com o tokenizador real (cl100k_base).', 'Type a sentence: it is tokenized with the real tokenizer (cl100k_base).'),
    l('Avance as etapas (ou execute automaticamente) e acompanhe cada matriz: embeddings, Q, K, V, QKᵀ, a divisão por √dₖ, a máscara, o softmax e a saída.', 'Step through the stages (or run automatically) and follow each matrix: embeddings, Q, K, V, QKᵀ, the division by √dₖ, the mask, the softmax and the output.'),
    l('Escolha um token da consulta para ver suas relações e o cálculo de uma célula.', 'Pick a query token to see its relations and one cell’s computation.'),
    l('Ligue a máscara causal, mude o número de cabeças e edite os pesos para observar o efeito imediato.', 'Turn on the causal mask, change the number of heads and edit the weights to see the immediate effect.'),
  ],
  what: l(
    'Atenção é o mecanismo central do Transformer: cada token calcula, para todos os outros, o quanto deve “olhar” para eles, e combina os vetores correspondentes de acordo com esses pesos.',
    'Attention is the Transformer’s core mechanism: each token computes, for every other token, how much it should “look” at it, and combines the corresponding vectors according to those weights.',
  ),
  how: l(
    'Os embeddings X são projetados em três papéis: Query (o que procuro), Key (o que ofereço) e Value (o que entrego). O produto Q·Kᵀ mede a compatibilidade entre consultas e chaves; dividir por √dₖ evita valores grandes que saturariam o softmax; a máscara causal impede olhar o futuro; o softmax transforma cada linha em pesos que somam 1; a saída é a média de V ponderada por esses pesos. No multi-head, várias projeções aprendem relações diferentes em paralelo.',
    'The embeddings X are projected into three roles: Query (what I look for), Key (what I offer) and Value (what I deliver). The product Q·Kᵀ measures query–key compatibility; dividing by √dₖ avoids large values that would saturate the softmax; the causal mask prevents looking ahead; softmax turns each row into weights summing to 1; the output is the average of V weighted by those weights. In multi-head, several projections learn different relations in parallel.',
  ),
  where: l(
    'Em todos os LLMs (GPT, Llama, Qwen, Claude), em tradutores, em modelos de embeddings (BERT), em visão computacional (ViT) e em modelos de áudio.',
    'In every LLM (GPT, Llama, Qwen, Claude), in translators, in embedding models (BERT), in computer vision (ViT) and in audio models.',
  ),
  problem: l(
    'Redes recorrentes processavam o texto em sequência e esqueciam dependências longas. A atenção relaciona quaisquer duas posições diretamente e em paralelo, o que permite treinar em GPUs com contextos longos.',
    'Recurrent networks processed text sequentially and forgot long dependencies. Attention relates any two positions directly and in parallel, which allows training on GPUs with long contexts.',
  ),
  corporate: l(
    'Entender atenção explica custos e limites de produção: o custo cresce com o quadrado do tamanho do contexto, o KV cache ocupa memória por token e técnicas como FlashAttention e janelas deslizantes são decisões de arquitetura de inferência.',
    'Understanding attention explains production costs and limits: cost grows with the square of the context size, the KV cache takes memory per token, and techniques like FlashAttention and sliding windows are inference architecture decisions.',
  ),
  math: l(
    'Q = XWq, K = XWk, V = XWv\nAttention(Q, K, V) = softmax(QKᵀ / √dₖ + M) · V, com M = 0 (permitido) ou −∞ (mascarado)\nsoftmax(z)ᵢ = e^(zᵢ − max z) / Σⱼ e^(zⱼ − max z)\nPE(pos, 2i) = sin(pos / 10000^(2i/d)); PE(pos, 2i+1) = cos(pos / 10000^(2i/d))\nCusto: O(n² · dₖ) por cabeça, para n tokens.',
    'Q = XWq, K = XWk, V = XWv\nAttention(Q, K, V) = softmax(QKᵀ / √dₖ + M) · V, with M = 0 (allowed) or −∞ (masked)\nsoftmax(z)ᵢ = e^(zᵢ − max z) / Σⱼ e^(zⱼ − max z)\nPE(pos, 2i) = sin(pos / 10000^(2i/d)); PE(pos, 2i+1) = cos(pos / 10000^(2i/d))\nCost: O(n² · dₖ) per head, for n tokens.',
  ),
  algorithms: [
    { name: l('Scaled Dot-Product Attention', 'Scaled Dot-Product Attention'), text: l('Produto matricial, escala por 1/√dₖ, máscara aditiva e softmax estável por linha (subtração do máximo).', 'Matrix product, 1/√dₖ scaling, additive mask and a stable row softmax (max subtraction).') },
    { name: l('Máscara causal', 'Causal mask'), text: l('Matriz triangular inferior: o token i só enxerga j ≤ i. É a atenção dos decoders (geração de texto).', 'Lower-triangular matrix: token i only sees j ≤ i. It is the decoders’ attention (text generation).') },
    { name: l('Multi-head', 'Multi-head'), text: l('Cada cabeça tem Wq, Wk e Wv próprios; as saídas são concatenadas. No Transformer real, uma projeção W_O as combina (omitida aqui).', 'Each head has its own Wq, Wk and Wv; outputs are concatenated. In the real Transformer, a W_O projection combines them (omitted here).') },
    { name: l('Positional encoding', 'Positional encoding'), text: l('Senos e cossenos de frequências diferentes somados aos embeddings, para a atenção (que ignora a ordem) saber a posição.', 'Sines and cosines of different frequencies added to the embeddings, so attention (which ignores order) knows the position.') },
  ],
  technologies: ['Transformer', 'BERT (encoder)', 'GPT/Llama (decoder)', 'FlashAttention', 'KV cache', 'RoPE'],
  examples: [
    l('Ligue a máscara causal: a primeira linha passa a ter peso 1 só no próprio token.', 'Turn on the causal mask: the first row then has weight 1 only on its own token.'),
    l('Desligue o positional encoding e repita uma palavra: os dois tokens iguais passam a ter linhas idênticas.', 'Turn off positional encoding and repeat a word: the two identical tokens then have identical rows.'),
    l('Multiplique um valor de Wq por 10: o softmax fica mais “pontudo” para aquele token.', 'Multiply a Wq value by 10: the softmax becomes “peakier” for that token.'),
  ],
  limitations: [
    l('Pesos e embeddings são aleatórios (por semente), não treinados: os padrões não refletem gramática nem significado.', 'Weights and embeddings are random (seeded), not trained: the patterns reflect neither grammar nor meaning.'),
    l('Dimensões minúsculas (d_model até 8 e 12 tokens), para caber na tela; modelos reais usam milhares de dimensões e dezenas de cabeças.', 'Tiny dimensions (d_model up to 8 and 12 tokens), to fit on screen; real models use thousands of dimensions and dozens of heads.'),
    l('Sem W_O, conexões residuais, normalização e camada feed-forward: só o bloco de atenção.', 'No W_O, residual connections, normalization or feed-forward layer: only the attention block.'),
    l('Modelos modernos costumam usar RoPE (rotação) em vez do encoding senoidal somado mostrado aqui.', 'Modern models usually use RoPE (rotation) instead of the added sinusoidal encoding shown here.'),
  ],
  demoVsProduction: l(
    'Aqui cada matriz é calculada em JavaScript para ser exibida. Em produção, a atenção roda em GPU com kernels fundidos (FlashAttention), precisão reduzida, KV cache e lotes de várias requisições, sem materializar a matriz n × n inteira.',
    'Here every matrix is computed in JavaScript to be displayed. In production, attention runs on a GPU with fused kernels (FlashAttention), reduced precision, a KV cache and batches of requests, without materializing the full n × n matrix.',
  ),
};
