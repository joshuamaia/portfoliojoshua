import { L } from '../../../i18n/i18n';
import { CodeRef } from '../../../engineering-playground/shared/lab-code.component';
import { AiEducation } from '../../ai-lab.model';
import { l } from '../../shared/ai-text';

export interface SentenceSet {
  id: 'similar' | 'different' | 'mixed' | 'synonyms';
  label: L;
  pt: string[];
  en: string[];
}

export const SETS: SentenceSet[] = [
  {
    id: 'mixed',
    label: l('Mistas', 'Mixed'),
    pt: [
      'O serviço de pagamentos processa pedidos com cartão de crédito.',
      'Pedidos pagos com cartão de crédito passam pelo serviço de pagamentos.',
      'O gato dorme no sofá da sala.',
      'O deploy do serviço de pedidos falhou ontem.',
    ],
    en: [
      'The payment service processes orders paid by credit card.',
      'Orders paid by credit card go through the payment service.',
      'The cat sleeps on the living room sofa.',
      'The order service deployment failed yesterday.',
    ],
  },
  {
    id: 'similar',
    label: l('Semelhantes', 'Similar'),
    pt: [
      'O banco de dados ficou lento durante o pico de acessos.',
      'Durante o pico de acessos, o banco de dados ficou lento.',
      'O banco de dados respondeu devagar no horário de pico.',
    ],
    en: [
      'The database got slow during the traffic peak.',
      'During the traffic peak, the database got slow.',
      'The database responded slowly at peak time.',
    ],
  },
  {
    id: 'different',
    label: l('Diferentes', 'Different'),
    pt: ['A receita de bolo leva farinha e ovos.', 'O cluster Kubernetes escalou para dez nós.', 'A seleção venceu o jogo de ontem.'],
    en: ['The cake recipe needs flour and eggs.', 'The Kubernetes cluster scaled to ten nodes.', 'The team won yesterday’s match.'],
  },
  {
    id: 'synonyms',
    label: l('Sinônimos (lexical × semântico)', 'Synonyms (lexical vs semantic)'),
    pt: ['Comprei um automóvel novo.', 'Adquiri um carro zero.', 'O cachorro late no quintal.', 'A fatura do cartão venceu.'],
    en: ['I bought a new automobile.', 'I purchased a brand-new car.', 'The dog barks in the yard.', 'The card bill is due.'],
  },
];

export const CODE: CodeRef[] = [
  { id: 'space', title: l('Do texto ao espaço vetorial (embedding.engine.ts)', 'From text to vector space (embedding.engine.ts)') },
  { id: 'terms', title: l('Normalização de termos (core/text.ts)', 'Term normalization (core/text.ts)') },
  { id: 'tfidf', title: l('TF-IDF (core/vector.ts)', 'TF-IDF (core/vector.ts)') },
  { id: 'cosine', title: l('Similaridade de cosseno (core/vector.ts)', 'Cosine similarity (core/vector.ts)') },
  { id: 'pca', title: l('Projeção 2D por PCA (core/vector.ts)', '2D PCA projection (core/vector.ts)') },
];

export const TEXT = {
  note: l('Atenção', 'Note'),
  sentences: l('Frases', 'Sentences'),
  sentence: l('Frase', 'Sentence'),
  add: l('Adicionar frase', 'Add sentence'),
  remove: l('Remover', 'Remove'),
  examples: l('Exemplos', 'Examples'),
  options: l('Vetorização', 'Vectorization'),
  stopwords: l('Remover palavras vazias (de, o, the…)', 'Remove stopwords (de, o, the…)'),
  idf: l('Ponderar por IDF (termos raros pesam mais)', 'Weight by IDF (rare terms weigh more)'),
  disclaimer: l(
    'Representação lexical e educacional: TF-IDF compara palavras, não significado. “carro” e “automóvel” não se parecem aqui, ao contrário de embeddings neurais semânticos.',
    'Lexical, educational representation: TF-IDF compares words, not meaning. “car” and “automobile” look unrelated here, unlike neural semantic embeddings.',
  ),
  matrix: l('Matriz de similaridade (cosseno)', 'Similarity matrix (cosine)'),
  matrixHint: l('Clique numa célula para detalhar o par.', 'Click a cell to inspect the pair.'),
  pair: l('Par selecionado', 'Selected pair'),
  formula: l('Fórmula', 'Formula'),
  shared: l('Termos em comum', 'Shared terms'),
  none: l('nenhum — vetores ortogonais (similaridade 0%)', 'none — orthogonal vectors (0% similarity)'),
  vectors: l('Pesos dos vetores', 'Vector weights'),
  weightsCaption: l('Peso TF-IDF de cada termo nas duas frases', 'TF-IDF weight of each term in both sentences'),
  term: l('Termo', 'Term'),
  projection: l('Projeção 2D (PCA)', '2D projection (PCA)'),
  projectionText: l('Os vetores têm uma dimensão por termo do vocabulário; o PCA projeta-os nos 2 eixos de maior variância.', 'Vectors have one dimension per vocabulary term; PCA projects them onto the 2 axes of greatest variance.'),
  explained: l('Variância explicada', 'Explained variance'),
  ranking: l('Pares mais semelhantes', 'Most similar pairs'),
  vocabulary: l('Termos no vocabulário', 'Vocabulary terms'),
  dimensions: l('Dimensões', 'Dimensions'),
  emptyVector: l('vetor nulo: nenhum termo após a normalização', 'null vector: no terms after normalization'),
  chartLabel: l('Gráfico de dispersão da projeção 2D; a matriz acima traz os mesmos dados em tabela.', 'Scatter plot of the 2D projection; the matrix above has the same data as a table.'),
  semantic: l('Lexical (TF-IDF) × semântico (modelo local)', 'Lexical (TF-IDF) vs semantic (local model)'),
  semanticText: l('O TF-IDF continua sendo o padrão. Carregue um modelo de embeddings abaixo para calcular, no navegador, vetores semânticos das mesmas frases. Os dois espaços são mostrados separados: vetores de técnicas diferentes nunca são comparados entre si.', 'TF-IDF remains the default. Load an embedding model below to compute, in the browser, semantic vectors for the same sentences. The two spaces are shown separately: vectors from different techniques are never compared to each other.'),
  semanticLoading: l('Gerando embeddings no navegador…', 'Generating embeddings in the browser…'),
  semanticError: l('Não foi possível gerar os embeddings.', 'The embeddings could not be generated.'),
  semanticPairs: l('Cosseno por par nos dois espaços', 'Cosine per pair in both spaces'),
  colPair: l('Par', 'Pair'),
  colLexical: l('Lexical (TF-IDF)', 'Lexical (TF-IDF)'),
  colSemantic: l('Semântico ({m})', 'Semantic ({m})'),
  colDelta: l('Diferença', 'Difference'),
  semanticProjection: l('PCA do espaço semântico ({m}, {d} dimensões)', 'PCA of the semantic space ({m}, {d} dimensions)'),
  semanticChart: l('Frases projetadas do espaço semântico em 2D', 'Sentences projected from the semantic space into 2D'),
  semanticNote: l('Cossenos semânticos tendem a ser positivos mesmo para frases sem relação; compare a ordem dos pares, não só os valores.', 'Semantic cosines tend to be positive even for unrelated sentences; compare the order of the pairs, not just the values.'),
};

export const EDUCATION: AiEducation = {
  steps: [
    l('Edite as frases, adicione até 8 ou carregue um conjunto de exemplos.', 'Edit the sentences, add up to 8 or load an example set.'),
    l('Observe a matriz: cada célula é o cosseno entre duas frases, em porcentagem.', 'Read the matrix: each cell is the cosine between two sentences, as a percentage.'),
    l('Clique numa célula para ver a fórmula com os números, os termos em comum e os pesos.', 'Click a cell to see the formula with the numbers, the shared terms and the weights.'),
    l('Ligue e desligue stopwords e IDF para ver como a representação muda o resultado.', 'Toggle stopwords and IDF to see how the representation changes the result.'),
  ],
  what: l('Um embedding representa um texto como um vetor de números; textos parecidos ficam próximos nesse espaço. Aqui o vetor é TF-IDF: uma dimensão por termo.', 'An embedding represents text as a vector of numbers; similar texts end up close in that space. Here the vector is TF-IDF: one dimension per term.'),
  how: l(
    'Cada frase vira uma lista de termos normalizados. O peso de um termo é a frequência na frase (TF) vezes a raridade no conjunto (IDF). A similaridade de cosseno mede o ângulo entre dois vetores: 100% = mesma direção, 0% = nenhum termo em comum.',
    'Each sentence becomes a list of normalized terms. A term’s weight is its frequency in the sentence (TF) times its rarity across the set (IDF). Cosine similarity measures the angle between two vectors: 100% = same direction, 0% = no shared terms.',
  ),
  where: l('Busca semântica, recomendação, deduplicação, agrupamento de documentos e a etapa de recuperação do RAG.', 'Semantic search, recommendation, deduplication, document clustering and the retrieval step of RAG.'),
  problem: l('Computadores não comparam significado de textos diretamente; vetores permitem medir proximidade com álgebra simples e indexar milhões de itens.', 'Computers cannot compare the meaning of texts directly; vectors let us measure closeness with simple algebra and index millions of items.'),
  corporate: l('Encontrar chamados duplicados, sugerir artigos da base de conhecimento, agrupar feedback de clientes e buscar contratos e políticas.', 'Finding duplicate tickets, suggesting knowledge base articles, clustering customer feedback and searching contracts and policies.'),
  algorithms: [
    { name: l('TF-IDF suavizado', 'Smoothed TF-IDF'), text: l('idf = ln((1+N)/(1+df)) + 1, como no scikit-learn.', 'idf = ln((1+N)/(1+df)) + 1, as in scikit-learn.') },
    { name: l('Similaridade de cosseno', 'Cosine similarity'), text: l('cos θ = (A·B)/(‖A‖‖B‖) sobre vetores esparsos.', 'cos θ = (A·B)/(‖A‖‖B‖) over sparse vectors.') },
    { name: l('PCA por Jacobi', 'PCA via Jacobi'), text: l('Autovetores da matriz de Gram dos vetores centrados, pelo método de Jacobi, para projetar em 2D.', 'Eigenvectors of the Gram matrix of the centered vectors, via the Jacobi method, to project to 2D.') },
  ],
  math: l(
    'TF-IDF: w(t, d) = tf(t, d) · log((1 + N) / (1 + df(t))) + 1\ncos(a, b) = a · b / (‖a‖ ‖b‖)\nPCA: projeção nos dois autovetores de maior autovalor da matriz de covariância.\nEmbedding semântico: média dos vetores dos tokens (mean pooling), normalizada para ‖v‖ = 1.',
    'TF-IDF: w(t, d) = tf(t, d) · log((1 + N) / (1 + df(t))) + 1\ncos(a, b) = a · b / (‖a‖ ‖b‖)\nPCA: projection onto the two largest-eigenvalue eigenvectors of the covariance matrix.\nSemantic embedding: mean of the token vectors (mean pooling), normalized to ‖v‖ = 1.',
  ),
  technologies: ['TF-IDF', 'Sentence Transformers (MiniLM)', 'Transformers.js', 'PCA', 'Bancos vetoriais'],
  examples: [
    l('“carro” e “automóvel” têm similaridade zero no TF-IDF (sem termos em comum) e alta no modo semântico.', '“car” and “automobile” have zero similarity in TF-IDF (no shared terms) and a high one in semantic mode.'),
    l('Projete as frases em 2D nos dois espaços: os grupos mudam porque cada técnica mede coisas diferentes.', 'Project the sentences in 2D in both spaces: the groups change because each technique measures different things.'),
  ],
  limitations: [
    l('Não captura sinônimos, paráfrases com outras palavras nem a ordem das palavras.', 'It does not capture synonyms, paraphrases with other words or word order.'),
    l('O IDF é ajustado só às frases da tela: os pesos mudam quando você adiciona frases.', 'IDF is fitted only to the on-screen sentences: weights change when you add sentences.'),
    l('A projeção 2D perde informação; a matriz de cossenos é a medida exata.', 'The 2D projection loses information; the cosine matrix is the exact measure.'),
  ],
  demoVsProduction: l(
    'A matemática é real, mas a representação é lexical. Em produção usam-se embeddings neurais (modelos com centenas a milhares de dimensões densas, treinados para capturar significado) e um banco vetorial com busca aproximada (HNSW, IVF).',
    'The math is real, but the representation is lexical. Production systems use neural embeddings (models with hundreds to thousands of dense dimensions, trained to capture meaning) and a vector database with approximate search (HNSW, IVF).',
  ),
};
