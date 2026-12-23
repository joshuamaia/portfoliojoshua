import { L } from '../../../i18n/i18n';
import { CodeRef } from '../../../engineering-playground/shared/lab-code.component';
import { AiEducation } from '../../ai-lab.model';
import { SamplingConfig } from '../../core/sampling';
import { l } from '../../shared/ai-text';

export interface Scenario {
  id: string;
  prompt: L;
  /** Candidatos ao próximo token com logits predefinidos (simulados, escolhidos à mão) */
  candidates: { token: L; logit: number }[];
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'sky',
    prompt: l('O céu hoje está', 'The sky today is'),
    candidates: [
      { token: l(' azul', ' blue'), logit: 4.1 },
      { token: l(' nublado', ' cloudy'), logit: 3.4 },
      { token: l(' limpo', ' clear'), logit: 2.9 },
      { token: l(' cinzento', ' gray'), logit: 2.3 },
      { token: l(' lindo', ' beautiful'), logit: 1.9 },
      { token: l(' escuro', ' dark'), logit: 1.2 },
      { token: l(' estrelado', ' starry'), logit: 0.4 },
      { token: l(' verde', ' green'), logit: -1.2 },
      { token: l(' barulhento', ' noisy'), logit: -2.5 },
    ],
  },
  {
    id: 'code',
    prompt: l('for (let i = 0; i <', 'for (let i = 0; i <'),
    candidates: [
      { token: l(' n', ' n'), logit: 5.2 },
      { token: l(' items', ' items'), logit: 4.6 },
      { token: l(' 10', ' 10'), logit: 3.1 },
      { token: l(' list', ' list'), logit: 2.8 },
      { token: l(' max', ' max'), logit: 2.2 },
      { token: l(' count', ' count'), logit: 1.6 },
      { token: l(' "texto"', ' "text"'), logit: -2.0 },
    ],
  },
  {
    id: 'story',
    prompt: l('Era uma vez um dragão que', 'Once upon a time there was a dragon who'),
    candidates: [
      { token: l(' vivia', ' lived'), logit: 3.0 },
      { token: l(' adorava', ' loved'), logit: 2.7 },
      { token: l(' tinha', ' had'), logit: 2.6 },
      { token: l(' guardava', ' guarded'), logit: 2.4 },
      { token: l(' sonhava', ' dreamed'), logit: 2.2 },
      { token: l(' cantava', ' sang'), logit: 1.6 },
      { token: l(' programava', ' coded'), logit: 0.8 },
      { token: l(' tossia', ' coughed'), logit: 0.3 },
    ],
  },
];

export const PRESETS: { id: string; name: L; config: SamplingConfig }[] = [
  { id: 'greedy', name: l('Determinístico', 'Deterministic'), config: { temperature: 0, topK: 0, topP: 1 } },
  { id: 'precise', name: l('Preciso', 'Precise'), config: { temperature: 0.3, topK: 0, topP: 1 } },
  { id: 'balanced', name: l('Equilibrado', 'Balanced'), config: { temperature: 0.7, topK: 0, topP: 0.9 } },
  { id: 'creative', name: l('Criativo', 'Creative'), config: { temperature: 1.2, topK: 0, topP: 1 } },
  { id: 'limited', name: l('Diverso com Top-K 3', 'Diverse with Top-K 3'), config: { temperature: 1.5, topK: 3, topP: 1 } },
];

export const CODE: CodeRef[] = [
  { id: 'softmax', title: l('Softmax com temperatura (core/sampling.ts)', 'Temperature softmax (core/sampling.ts)') },
  { id: 'filters', title: l('Filtros Top-K e Top-P (core/sampling.ts)', 'Top-K and Top-P filters (core/sampling.ts)') },
  { id: 'sample', title: l('Amostragem por transformada inversa (core/sampling.ts)', 'Inverse transform sampling (core/sampling.ts)') },
];

export const TEXT = {
  scenario: l('Contexto', 'Context'),
  simulated: l('Simulado', 'Simulated'),
  simulatedText: l('os logits abaixo foram definidos à mão para a demonstração (não vêm de um modelo). Softmax, filtros e amostragem são calculados de verdade.', 'the logits below were set by hand for the demo (they do not come from a model). Softmax, filters and sampling are actually computed.'),
  controls: l('Parâmetros', 'Parameters'),
  temperature: l('Temperatura', 'Temperature'),
  topK: l('Top-K', 'Top-K'),
  topKAll: l('todos', 'all'),
  topP: l('Top-P (núcleo)', 'Top-P (nucleus)'),
  greedy: l('T = 0: sempre o token mais provável (argmax).', 'T = 0: always the most likely token (argmax).'),
  formula: l('Fórmula', 'Formula'),
  chart: l('Distribuição do próximo token', 'Next-token distribution'),
  chartCaption: l('Probabilidade de cada candidato: original (softmax com T = 1) e final (com temperatura e filtros)', 'Probability of each candidate: original (softmax with T = 1) and final (with temperature and filters)'),
  token: l('Token', 'Token'),
  logit: l('Logit', 'Logit'),
  original: l('Original (T=1)', 'Original (T=1)'),
  final: l('Final', 'Final'),
  removedK: l('removido pelo Top-K', 'removed by Top-K'),
  removedP: l('removido pelo Top-P', 'removed by Top-P'),
  kept: l('Candidatos mantidos', 'Candidates kept'),
  entropy: l('Entropia (bits)', 'Entropy (bits)'),
  top: l('Prob. do 1º', 'Top-1 prob.'),
  sampling: l('Amostragem', 'Sampling'),
  seed: l('Semente', 'Seed'),
  sample1: l('Amostrar 1', 'Sample 1'),
  sample100: l('Amostrar 100', 'Sample 100'),
  sample1000: l('Amostrar 1 000', 'Sample 1,000'),
  reset: l('Zerar', 'Reset'),
  last: l('Últimas amostras', 'Latest samples'),
  histogram: l('Histograma de frequências', 'Frequency histogram'),
  histogramCaption: l('Frequência observada × probabilidade esperada (a linha marca o esperado)', 'Observed frequency vs expected probability (the line marks the expected value)'),
  observed: l('Observado', 'Observed'),
  expected: l('Esperado', 'Expected'),
  total: l('Total de amostras', 'Total samples'),
  noSamples: l('Nenhuma amostra ainda com esta configuração.', 'No samples yet with this configuration.'),
  compare: l('Comparação entre configurações', 'Configuration comparison'),
  compareCaption: l('Métricas calculadas para o contexto atual', 'Metrics computed for the current context'),
  config: l('Configuração', 'Configuration'),
  apply: l('Aplicar', 'Apply'),
  current: l('Atual', 'Current'),
  editor: l('Editar logits e candidatos', 'Edit logits and candidates'),
  editorText: l('Altere os logits, renomeie ou remova candidatos e adicione novos (de 2 a 12). Tudo é recalculado na hora com o softmax estável.', 'Change the logits, rename or remove candidates and add new ones (2 to 12). Everything is recomputed at once with the stable softmax.'),
  addCandidate: l('Adicionar candidato', 'Add candidate'),
  removeCandidate: l('Remover', 'Remove'),
  newToken: l(' novo', ' new'),
  restoreScenario: l('Restaurar cenário', 'Restore scenario'),
  shapes: l('Distribuições prontas', 'Preset distributions'),
  shapeUniform: l('Uniforme', 'Uniform'),
  shapePeaked: l('Muito confiante', 'Very confident'),
  shapeTail: l('Cauda longa (Zipf)', 'Long tail (Zipf)'),
  shapeBimodal: l('Duas opções fortes', 'Two strong options'),
  shapeHuge: l('Logits × 100 (testa o softmax estável)', 'Logits × 100 (tests the stable softmax)'),
  stableNote: l('Com logits na casa de centenas, exp(z) estouraria (Infinity). O softmax estável subtrai o maior logit antes da exponencial, e as probabilidades continuam corretas.', 'With logits in the hundreds, exp(z) would overflow (Infinity). The stable softmax subtracts the largest logit before exponentiating, and the probabilities stay correct.'),
  tokenLabel: l('Token {n}', 'Token {n}'),
  logitLabel: l('Logit do token {n}', 'Logit of token {n}'),
  edited: l('Cenário editado', 'Edited scenario'),
};

export const EDUCATION: AiEducation = {
  steps: [
    l('Escolha um contexto: cada um traz candidatos ao próximo token com logits predefinidos.', 'Choose a context: each one has next-token candidates with predefined logits.'),
    l('Mova a temperatura, o Top-K e o Top-P e veja as probabilidades recalculadas no gráfico.', 'Move temperature, Top-K and Top-P and watch the probabilities recomputed in the chart.'),
    l('Amostre 1, 100 ou 1 000 vezes e compare o histograma observado com o esperado.', 'Sample 1, 100 or 1,000 times and compare the observed histogram with the expected one.'),
    l('Aplique as configurações da tabela para comparar o modo determinístico com os diversos.', 'Apply the table’s configurations to compare deterministic and diverse modes.'),
  ],
  what: l('A cada passo, o modelo produz um logit (pontuação) para cada token do vocabulário; a amostragem decide qual token sai, a partir dessas pontuações.', 'At each step, the model produces a logit (score) for every vocabulary token; sampling decides which token comes out from those scores.'),
  how: l(
    'O softmax transforma logits em probabilidades: pᵢ = exp(zᵢ/T) / Σ exp(zⱼ/T). Temperatura baixa concentra a probabilidade no favorito; alta achata a distribuição. Top-K mantém só os K mais prováveis; Top-P mantém o menor grupo cuja soma atinge P. Depois, sorteia-se um token proporcionalmente às probabilidades renormalizadas.',
    'Softmax turns logits into probabilities: pᵢ = exp(zᵢ/T) / Σ exp(zⱼ/T). Low temperature concentrates probability on the favorite; high temperature flattens the distribution. Top-K keeps only the K most likely; Top-P keeps the smallest group whose sum reaches P. Then a token is drawn in proportion to the renormalized probabilities.',
  ),
  where: l('Em toda geração de texto por LLMs: os parâmetros temperature, top_k e top_p das APIs.', 'In all LLM text generation: the temperature, top_k and top_p parameters of the APIs.'),
  problem: l('Controla o equilíbrio entre previsibilidade (respostas consistentes) e diversidade (textos variados), evitando tokens absurdos de cauda longa.', 'It controls the balance between predictability (consistent answers) and diversity (varied text), avoiding absurd long-tail tokens.'),
  corporate: l('Temperatura baixa para extração de dados, classificação e código; mais alta para brainstorming e textos de marketing; Top-P para limitar respostas incoerentes.', 'Low temperature for data extraction, classification and code; higher for brainstorming and marketing copy; Top-P to limit incoherent answers.'),
  algorithms: [
    { name: l('Softmax estável', 'Stable softmax'), text: l('Subtrai o maior logit antes da exponencial para evitar estouro numérico.', 'Subtracts the largest logit before exponentiating to avoid numeric overflow.') },
    { name: l('Top-K e Top-P', 'Top-K and Top-P'), text: l('Ordenação por probabilidade, corte e renormalização sobre os candidatos mantidos.', 'Sorting by probability, cut-off and renormalization over the kept candidates.') },
    { name: l('Transformada inversa', 'Inverse transform'), text: l('Sorteio u ∈ [0,1) com gerador mulberry32 de semente fixa, reprodutível.', 'Draw u ∈ [0,1) with a fixed-seed mulberry32 generator, reproducible.') },
  ],
  math: l(
    'softmax(zᵢ / T) = e^((zᵢ − max z) / T) / Σⱼ e^((zⱼ − max z) / T); T = 0 → argmax.\nTop-K: mantém os K maiores; Top-P: o menor conjunto com Σ p ≥ P; depois, renormaliza p′ᵢ = pᵢ / Σ p mantidos.\nAmostragem: u ~ U(0, 1) com semente; escolhe o primeiro i com Σ_{j≤i} p′ⱼ ≥ u.',
    'softmax(zᵢ / T) = e^((zᵢ − max z) / T) / Σⱼ e^((zⱼ − max z) / T); T = 0 → argmax.\nTop-K: keeps the K largest; Top-P: the smallest set with Σ p ≥ P; then renormalize p′ᵢ = pᵢ / Σ kept p.\nSampling: u ~ U(0, 1) with a seed; picks the first i with Σ_{j≤i} p′ⱼ ≥ u.',
  ),
  technologies: ['Softmax estável', 'Temperature', 'Top-K', 'Top-P (nucleus)', 'PRNG com semente (mulberry32)'],
  examples: [
    l('Coloque T = 0: a escolha é sempre o maior logit, em qualquer semente.', 'Set T = 0: the choice is always the largest logit, whatever the seed.'),
    l('Rode 1.000 amostras e compare a frequência observada com a probabilidade teórica.', 'Run 1,000 samples and compare the observed frequency with the theoretical probability.'),
  ],
  limitations: [
    l('Os logits são predefinidos e cobrem só poucos candidatos; um modelo real pontua dezenas de milhares de tokens.', 'Logits are predefined and cover only a few candidates; a real model scores tens of thousands of tokens.'),
    l('Mostra um único passo de geração; na prática, cada token escolhido muda os logits do próximo.', 'It shows a single generation step; in practice each chosen token changes the next logits.'),
    l('Não inclui penalidades de repetição, presença e frequência, nem min-p ou beam search.', 'It does not include repetition, presence or frequency penalties, nor min-p or beam search.'),
  ],
  demoVsProduction: l(
    'A matemática (softmax, Top-K, Top-P, amostragem) é a mesma de produção. O que é simulado são os logits: num LLM eles são calculados pela rede neural a cada token, sobre o vocabulário inteiro, normalmente na GPU.',
    'The math (softmax, Top-K, Top-P, sampling) is the same as in production. What is simulated are the logits: in an LLM they are computed by the neural network for every token, over the whole vocabulary, usually on a GPU.',
  ),
};
