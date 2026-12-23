import{n as G$1,t as F}from"./chunk-C32wltt9.js";import{$n as rh,A as Ei,Bt as Vc,Dr as yw,E as Du,J as Iu,Jn as ph,Kn as oD,Ln as lu,Pn as lD,Q as KD,S as D,Sn as hh,U as Hp,Ut as Vp,Vn as mh,Wt as Wc,cr as uI,en as aD,g as Bv,gn as fh,h as Bp,kr as zp,ln as cu,n as $o,nn as aw,nr as sD,pr as vD,qn as oh,rr as sw,sr as uD,w as Dh,yn as gh,zn as mD}from"./chunk-BhHKj5N0.js";import{b as E}from"./main-OX5SE5H4.js";import{r as y}from"./chunk-D8z7MCwy.js";import{t as c}from"./chunk-BsT-ESt5.js";import"./chunk-Dl7ELTkV.js";import{i as b,n as S,o as z,r as _,t as A$1}from"./chunk-DeijdCbu.js";import{n as d}from"./chunk-eAB7o4Bu.js";import"./chunk-ZZMtfnzm.js";import{t as de$1}from"./chunk-BN_WyNdV.js";var se={space:{file:`src/app/ai-playground/labs/embedding-lab/embedding.engine.ts`,code:`/** Corpus \u2192 termos \u2192 TF-IDF ajustado \xE0s pr\xF3prias frases \u2192 vetores, matriz de cossenos e PCA 2D */
export function buildSpace(sentences: readonly string[], options: SpaceOptions): EmbeddingSpace {
  const termLists = sentences.map((s) => terms(s, { stopwords: options.stopwords }));
  const model = fitTfIdf(termLists);
  const vectors = termLists.map((t) => vectorize(model, t, options.idf));
  const matrix = similarityMatrix(vectors);
  const pairs: Pair[] = [];
  for (let a = 0; a < sentences.length; a++) for (let b = a + 1; b < sentences.length; b++) pairs.push({ a, b, score: matrix[a][b] });
  pairs.sort((x, y) => y.score - x.score || x.a - y.a || x.b - y.b);
  return { terms: termLists, model, vectors, matrix, projection: pca2d(vectors), pairs };
}`},chunking:{file:`src/app/ai-playground/core/chunking.ts`,code:`/**
 * Janela de \`size\` caracteres que termina no \xFAltimo espa\xE7o da janela (n\xE3o corta palavras quando poss\xEDvel);
 * o pr\xF3ximo chunk come\xE7a \`overlap\` caracteres antes do fim do anterior, ajustado para o in\xEDcio de uma palavra.
 */
export function chunkText(text: string, size: number, overlap: number): TextChunk[] {
  const s = Math.round(Math.min(CHUNK_LIMITS.maxSize, Math.max(CHUNK_LIMITS.minSize, size)));
  const o = Math.round(Math.min(s * CHUNK_LIMITS.maxOverlapRatio, Math.max(0, overlap)));
  const chunks: TextChunk[] = [];
  let start = skipSpace(text, 0);
  let prevEnd = 0;
  while (start < text.length) {
    let end = Math.min(text.length, start + s);
    if (end < text.length) {
      const cut = text.lastIndexOf(' ', end);
      if (cut > start + s * 0.6) end = cut;
    }
    const piece = text.slice(start, end).trimEnd();
    chunks.push({ text: piece, start, end: start + piece.length, overlap: Math.max(0, prevEnd - start) });
    if (end >= text.length) break;
    prevEnd = start + piece.length;
    let next = end - o;
    if (o > 0) {
      const wordStart = text.indexOf(' ', next);
      next = wordStart === -1 || wordStart >= end ? next : wordStart + 1;
    }
    start = skipSpace(text, Math.max(next, start + 1));
  }
  return chunks;
}`},softmax:{file:`src/app/ai-playground/core/sampling.ts`,code:`/** softmax(z\u1D62 / T) com subtra\xE7\xE3o do m\xE1ximo (estabilidade num\xE9rica); T \u2264 0 vira argmax */
export function softmax(logits: readonly number[], temperature = 1): number[] {
  if (!logits.length) return [];
  if (temperature <= 0) {
    const best = logits.indexOf(Math.max(...logits));
    return logits.map((_, i) => (i === best ? 1 : 0));
  }
  const max = Math.max(...logits);
  const exps = logits.map((z) => Math.exp((z - max) / temperature));
  const sum = exps.reduce((s, x) => s + x, 0);
  return exps.map((x) => x / sum);
}`},filters:{file:`src/app/ai-playground/core/sampling.ts`,code:`/** Aplica temperatura, depois Top-K (os k mais prov\xE1veis) e Top-P (o menor prefixo com massa \u2265 p) */
export function distribution(logits: readonly number[], config: SamplingConfig): Distribution {
  const base = softmax(logits, config.temperature);
  const order = base.map((_, i) => i).sort((a, b) => base[b] - base[a] || a - b);
  const removedBy: Removal[] = base.map(() => null);
  const k = config.topK > 0 ? Math.min(config.topK, base.length) : base.length;
  order.slice(k).forEach((i) => (removedBy[i] = 'top-k'));
  let mass = 0;
  for (const i of config.topP < 1 ? order.slice(0, k) : []) {
    if (mass >= config.topP - 1e-12) removedBy[i] = 'top-p';
    else mass += base[i];
  }
  const keptMass = base.reduce((s, p, i) => (removedBy[i] ? s : s + p), 0);
  const probs = base.map((p, i) => (removedBy[i] || keptMass === 0 ? 0 : p / keptMass));
  return { base, probs, removedBy, kept: removedBy.filter((r) => r === null).length, entropy: entropy(probs) };
}`},sample:{file:`src/app/ai-playground/core/sampling.ts`,code:`/** Amostragem por transformada inversa: sorteia u \u2208 [0, 1) e acumula at\xE9 ultrapassar u */
export function sample(probs: readonly number[], random: () => number): number {
  const u = random();
  let acc = 0;
  let last = -1;
  for (let i = 0; i < probs.length; i++) {
    if (probs[i] <= 0) continue;
    acc += probs[i];
    last = i;
    if (u < acc) return i;
  }
  return last;
}`},terms:{file:`src/app/ai-playground/core/text.ts`,code:`/** Termos normalizados: min\xFAsculas, sem acentos, sem stopwords e sem letras isoladas */
export function terms(text: string, options: TermOptions = {}): string[] {
  const removeStop = options.stopwords ?? true;
  return words(text)
    .map((w) => stripAccents(w.toLowerCase()))
    .filter((w) => (w.length > 1 || /\\d/.test(w)) && !(removeStop && STOPWORDS.has(w)));
}`},pieces:{file:`src/app/ai-playground/core/token-pieces.ts`,code:`/**
 * Tokens BPE byte-level nem sempre caem em fronteiras de caractere: "\u{1F916}" (4 bytes UTF-8) pode ser
 * dividido em 3 tokens, e decodificar cada um sozinho daria "\uFFFD". Quando o texto decodificado tem
 * caracteres de substitui\xE7\xE3o, junta os pr\xF3ximos tokens (at\xE9 3) at\xE9 que o caractere fique completo.
 */
export function groupPieces(ids: readonly number[], decode: (ids: number[]) => string): TokenPiece[] {
  const pieces: TokenPiece[] = [];
  let offset = 0;
  for (let i = 0; i < ids.length; ) {
    let group = [ids[i]];
    let text = decode(group);
    const bad = badCount(text);
    if (bad) {
      for (let extra = 1; extra <= 3 && i + extra < ids.length; extra++) {
        const candidate = ids.slice(i, i + extra + 1);
        const decoded = decode(candidate);
        if (badCount(decoded) < bad) {
          group = candidate;
          text = decoded;
          break;
        }
      }
    }
    pieces.push({ ids: group, text, start: offset, end: offset + text.length, bytes: encoder.encode(text).length });
    offset += text.length;
    i += group.length;
  }
  return pieces;
}`},tokenize:{file:`src/app/ai-playground/core/tokenizer.core.ts`,code:`/** Tokens especiais (<|endoftext|> etc.) digitados pelo usu\xE1rio s\xE3o tratados como texto comum */
const options = { disallowedSpecial: new Set<string>() };

export function tokenize(text: string): TokenizeResult {
  const ids = encode(text, options);
  return { ids, pieces: groupPieces(ids, (group) => decode(group)) };
}

export const countTokens = (texts: readonly string[]): number[] => texts.map((t) => encode(t, options).length);`},tfidf:{file:`src/app/ai-playground/core/vector.ts`,code:`/**
 * Ajusta o IDF ao corpus: idf(t) = ln((1 + N) / (1 + df(t))) + 1 (suavizado, como no scikit-learn).
 * Termos presentes em todos os documentos ainda pesam 1; termos raros pesam mais.
 */
export function fitTfIdf(documents: readonly (readonly string[])[]): TfIdfModel {
  const df = new Map<string, number>();
  for (const doc of documents) for (const t of new Set(doc)) df.set(t, (df.get(t) ?? 0) + 1);
  const n = documents.length;
  const idf = new Map<string, number>();
  for (const [t, f] of df) idf.set(t, Math.log((1 + n) / (1 + f)) + 1);
  return { vocabulary: [...df.keys()].sort(), idf, df, documents: n };
}

/** Vetor de um texto: tf(t) \xD7 idf(t); termos fora do vocabul\xE1rio s\xE3o ignorados */
export function vectorize(model: TfIdfModel, termList: readonly string[], useIdf = true): Map<string, number> {
  const v = new Map<string, number>();
  for (const t of termList) {
    const idf = model.idf.get(t);
    if (idf === undefined) continue;
    v.set(t, (v.get(t) ?? 0) + (useIdf ? idf : 1));
  }
  return v;
}`},cosine:{file:`src/app/ai-playground/core/vector.ts`,code:`/** cos(\u03B8) = (A \xB7 B) / (\u2016A\u2016 \u2016B\u2016); 0 quando algum vetor \xE9 nulo */
export function cosine(a: SparseVector, b: SparseVector): number {
  const d = norm(a) * norm(b);
  return d === 0 ? 0 : dot(a, b) / d;
}`},pca:{file:`src/app/ai-playground/core/vector.ts`,code:`/**
 * PCA em 2 dimens\xF5es pela matriz de Gram dos vetores centrados (n \xD7 n, com n pequeno):
 * autovetores por Jacobi; coordenada do ponto i no eixo k = \u221A\u03BBk \xB7 uk[i].
 */
export function pca2d(vectors: readonly SparseVector[]): Projection {
  const n = vectors.length;
  if (n === 0) return { points: [], explained: [0, 0] };
  const terms = [...new Set(vectors.flatMap((v) => [...v.keys()]))];
  const mean = new Map(terms.map((t) => [t, vectors.reduce((s, v) => s + (v.get(t) ?? 0), 0) / n]));
  const centered = vectors.map((v) => terms.map((t) => (v.get(t) ?? 0) - (mean.get(t) ?? 0)));
  const gram = centered.map((a) => centered.map((b) => a.reduce((s, x, k) => s + x * b[k], 0)));
  const { values, vectors: eig } = jacobi(gram);
  const order = values.map((_, i) => i).sort((i, j) => values[j] - values[i]);
  const total = values.reduce((s, v) => s + Math.max(0, v), 0);
  const axis = (k: number) => {
    const idx = order[k];
    if (idx === undefined || values[idx] <= 1e-12) return { coords: new Array<number>(n).fill(0), share: 0 };
    let col = eig.map((row) => row[idx]);
    // Sinal determin\xEDstico: o maior componente em m\xF3dulo fica positivo
    const big = col.reduce((m, x) => (Math.abs(x) > Math.abs(m) ? x : m), 0);
    if (big < 0) col = col.map((x) => -x);
    const s = Math.sqrt(values[idx]);
    return { coords: col.map((x) => x * s), share: total ? values[idx] / total : 0 };
  };
  const a = axis(0);
  const b = axis(1);
  return { points: a.coords.map((x, i) => ({ x, y: b.coords[i] })), explained: [a.share, b.share] };
}`}};var G=[{id:`mixed`,label:c(`Mistas`,`Mixed`),pt:[`O serviço de pagamentos processa pedidos com cartão de crédito.`,`Pedidos pagos com cartão de crédito passam pelo serviço de pagamentos.`,`O gato dorme no sofá da sala.`,`O deploy do serviço de pedidos falhou ontem.`],en:[`The payment service processes orders paid by credit card.`,`Orders paid by credit card go through the payment service.`,`The cat sleeps on the living room sofa.`,`The order service deployment failed yesterday.`]},{id:`similar`,label:c(`Semelhantes`,`Similar`),pt:[`O banco de dados ficou lento durante o pico de acessos.`,`Durante o pico de acessos, o banco de dados ficou lento.`,`O banco de dados respondeu devagar no horário de pico.`],en:[`The database got slow during the traffic peak.`,`During the traffic peak, the database got slow.`,`The database responded slowly at peak time.`]},{id:`different`,label:c(`Diferentes`,`Different`),pt:[`A receita de bolo leva farinha e ovos.`,`O cluster Kubernetes escalou para dez nós.`,`A seleção venceu o jogo de ontem.`],en:[`The cake recipe needs flour and eggs.`,`The Kubernetes cluster scaled to ten nodes.`,`The team won yesterday’s match.`]}];var ce=[{id:`space`,title:c(`Do texto ao espaço vetorial (embedding.engine.ts)`,`From text to vector space (embedding.engine.ts)`)},{id:`terms`,title:c(`Normalização de termos (core/text.ts)`,`Term normalization (core/text.ts)`)},{id:`tfidf`,title:c(`TF-IDF (core/vector.ts)`,`TF-IDF (core/vector.ts)`)},{id:`cosine`,title:c(`Similaridade de cosseno (core/vector.ts)`,`Cosine similarity (core/vector.ts)`)},{id:`pca`,title:c(`Projeção 2D por PCA (core/vector.ts)`,`2D PCA projection (core/vector.ts)`)}];var de={note:c(`Atenção`,`Note`),sentences:c(`Frases`,`Sentences`),sentence:c(`Frase`,`Sentence`),add:c(`Adicionar frase`,`Add sentence`),remove:c(`Remover`,`Remove`),examples:c(`Exemplos`,`Examples`),options:c(`Vetorização`,`Vectorization`),stopwords:c(`Remover palavras vazias (de, o, the…)`,`Remove stopwords (de, o, the…)`),idf:c(`Ponderar por IDF (termos raros pesam mais)`,`Weight by IDF (rare terms weigh more)`),disclaimer:c(`Representação lexical e educacional: TF-IDF compara palavras, não significado. “carro” e “automóvel” não se parecem aqui, ao contrário de embeddings neurais semânticos.`,`Lexical, educational representation: TF-IDF compares words, not meaning. “car” and “automobile” look unrelated here, unlike neural semantic embeddings.`),matrix:c(`Matriz de similaridade (cosseno)`,`Similarity matrix (cosine)`),matrixHint:c(`Clique numa célula para detalhar o par.`,`Click a cell to inspect the pair.`),pair:c(`Par selecionado`,`Selected pair`),formula:c(`Fórmula`,`Formula`),shared:c(`Termos em comum`,`Shared terms`),none:c(`nenhum — vetores ortogonais (similaridade 0%)`,`none — orthogonal vectors (0% similarity)`),vectors:c(`Pesos dos vetores`,`Vector weights`),weightsCaption:c(`Peso TF-IDF de cada termo nas duas frases`,`TF-IDF weight of each term in both sentences`),term:c(`Termo`,`Term`),projection:c(`Projeção 2D (PCA)`,`2D projection (PCA)`),projectionText:c(`Os vetores têm uma dimensão por termo do vocabulário; o PCA projeta-os nos 2 eixos de maior variância.`,`Vectors have one dimension per vocabulary term; PCA projects them onto the 2 axes of greatest variance.`),explained:c(`Variância explicada`,`Explained variance`),ranking:c(`Pares mais semelhantes`,`Most similar pairs`),vocabulary:c(`Termos no vocabulário`,`Vocabulary terms`),dimensions:c(`Dimensões`,`Dimensions`),emptyVector:c(`vetor nulo: nenhum termo após a normalização`,`null vector: no terms after normalization`),chartLabel:c(`Gráfico de dispersão da projeção 2D; a matriz acima traz os mesmos dados em tabela.`,`Scatter plot of the 2D projection; the matrix above has the same data as a table.`)};var me={steps:[c(`Edite as frases, adicione até 8 ou carregue um conjunto de exemplos.`,`Edit the sentences, add up to 8 or load an example set.`),c(`Observe a matriz: cada célula é o cosseno entre duas frases, em porcentagem.`,`Read the matrix: each cell is the cosine between two sentences, as a percentage.`),c(`Clique numa célula para ver a fórmula com os números, os termos em comum e os pesos.`,`Click a cell to see the formula with the numbers, the shared terms and the weights.`),c(`Ligue e desligue stopwords e IDF para ver como a representação muda o resultado.`,`Toggle stopwords and IDF to see how the representation changes the result.`)],what:c(`Um embedding representa um texto como um vetor de números; textos parecidos ficam próximos nesse espaço. Aqui o vetor é TF-IDF: uma dimensão por termo.`,`An embedding represents text as a vector of numbers; similar texts end up close in that space. Here the vector is TF-IDF: one dimension per term.`),how:c(`Cada frase vira uma lista de termos normalizados. O peso de um termo é a frequência na frase (TF) vezes a raridade no conjunto (IDF). A similaridade de cosseno mede o ângulo entre dois vetores: 100% = mesma direção, 0% = nenhum termo em comum.`,`Each sentence becomes a list of normalized terms. A term’s weight is its frequency in the sentence (TF) times its rarity across the set (IDF). Cosine similarity measures the angle between two vectors: 100% = same direction, 0% = no shared terms.`),where:c(`Busca semântica, recomendação, deduplicação, agrupamento de documentos e a etapa de recuperação do RAG.`,`Semantic search, recommendation, deduplication, document clustering and the retrieval step of RAG.`),problem:c(`Computadores não comparam significado de textos diretamente; vetores permitem medir proximidade com álgebra simples e indexar milhões de itens.`,`Computers cannot compare the meaning of texts directly; vectors let us measure closeness with simple algebra and index millions of items.`),corporate:c(`Encontrar chamados duplicados, sugerir artigos da base de conhecimento, agrupar feedback de clientes e buscar contratos e políticas.`,`Finding duplicate tickets, suggesting knowledge base articles, clustering customer feedback and searching contracts and policies.`),algorithms:[{name:c(`TF-IDF suavizado`,`Smoothed TF-IDF`),text:c(`idf = ln((1+N)/(1+df)) + 1, como no scikit-learn.`,`idf = ln((1+N)/(1+df)) + 1, as in scikit-learn.`)},{name:c(`Similaridade de cosseno`,`Cosine similarity`),text:c(`cos θ = (A·B)/(‖A‖‖B‖) sobre vetores esparsos.`,`cos θ = (A·B)/(‖A‖‖B‖) over sparse vectors.`)},{name:c(`PCA por Jacobi`,`PCA via Jacobi`),text:c(`Autovetores da matriz de Gram dos vetores centrados, pelo método de Jacobi, para projetar em 2D.`,`Eigenvectors of the Gram matrix of the centered vectors, via the Jacobi method, to project to 2D.`)}],limitations:[c(`Não captura sinônimos, paráfrases com outras palavras nem a ordem das palavras.`,`It does not capture synonyms, paraphrases with other words or word order.`),c(`O IDF é ajustado só às frases da tela: os pesos mudam quando você adiciona frases.`,`IDF is fitted only to the on-screen sentences: weights change when you add sentences.`),c(`A projeção 2D perde informação; a matriz de cossenos é a medida exata.`,`The 2D projection loses information; the cosine matrix is the exact measure.`)],demoVsProduction:c(`A matemática é real, mas a representação é lexical. Em produção usam-se embeddings neurais (modelos com centenas a milhares de dimensões densas, treinados para capturar significado) e um banco vetorial com busca aproximada (HNSW, IVF).`,`The math is real, but the representation is lexical. Production systems use neural embeddings (models with hundreds to thousands of dense dimensions, trained to capture meaning) and a vector database with approximate search (HNSW, IVF).`)};var A={min:2,max:8,chars:300};function le(a,m){let e=a.map(p=>d(p,{stopwords:m.stopwords})),i=b(e),t=e.map(p=>_(i,p,m.idf)),l=A$1(t),c=[];for(let p=0;p<a.length;p++)for(let b=p+1;b<a.length;b++)c.push({a:p,b,score:l[p][b]});return c.sort((p,b)=>b.score-p.score||p.a-b.a||p.b-b.b),{terms:e,model:i,vectors:t,matrix:l,projection:S(t),pairs:c}}function pe(a,m,e,i){if(!a.length)return[];let t=a.map(M=>M.x),l=a.map(M=>M.y),[c,p]=[Math.min(...t),Math.max(...t)],[b,g]=[Math.min(...l),Math.max(...l)],y=p-c||1,ue=g-b||1;return a.map(M=>({x:p===c?m/2:i+(M.x-c)/y*(m-2*i),y:g===b?e/2:e-i-(M.y-b)/ue*(e-2*i)}))}var xe=(a,m)=>m.id;var ge=(a,m)=>m.a+`-`+m.b;var be=(a,m)=>m.term;function he(a,m){if(a&1&&(Ei(0,`p`,26),KD(1),Vc()),a&2){vD(2);let e=aw(0);Bv(),fh(e.emptyVector)}}function fe(a,m){if(a&1){let e=mD();Ei(0,`li`)(1,`label`,23)(2,`span`)(3,`span`,24),KD(4),Vc(),KD(5),Vc(),Ei(6,`input`,25),zp(`input`,function(t){let l=cu(e).$index,c=vD();return lu(c.edit(l,t.target.value))}),Vc()(),Ei(7,`button`,7),zp(`click`,function(){let t=cu(e).$index,l=vD();return lu(l.remove(t))}),KD(8,`×`),Vc(),oD(9,he,2,1,`p`,26),Vc()}if(a&2){let e=m.$implicit,i=m.$index,t=vD(),l=aw(0),c=aw(1);Bv(4),Wc(`F`,i+1),Bv(),ph(` `,l.sentence,` `,i+1),Bv(),Hp(`maxLength`,t.limits.chars)(`value`,e),Bv(),Hp(`disabled`,t.sentences().length<=t.limits.min),Vp(`aria-label`,l.remove+` F`+(i+1)),Bv(2),sD(c.vectors[i].size?-1:9)}}function ve(a,m){if(a&1){let e=mD();Ei(0,`button`,27),zp(`click`,function(){let t=cu(e).$implicit,l=vD();return lu(l.load(t))}),KD(1),Vc()}if(a&2){let e=m.$implicit,i=vD();Bv(),fh(i.i18n.t(e.label))}}function _e(a,m){if(a&1){let e=mD();Ei(0,`li`)(1,`button`,28),zp(`click`,function(){let t=cu(e).$implicit,l=vD();return lu(l.selectPair(t.a,t.b))}),KD(2),Vc(),KD(3,`: `),Ei(4,`strong`,29),KD(5),Vc()()}if(a&2){let e=m.$implicit,i=vD();Bv(2),ph(`F`,e.a+1,` × F`,e.b+1),Bv(3),fh(i.percent(e.score))}}function Ce(a,m){if(a&1&&(Iu(),Bp(0,`line`,17)),a&2){let e=vD();Vp(`x1`,e.points()[e.pairA()].x)(`y1`,e.points()[e.pairA()].y)(`x2`,e.points()[e.pairB()].x)(`y2`,e.points()[e.pairB()].y)}}function Se(a,m){if(a&1&&(Iu(),Ei(0,`g`,30)(1,`title`),KD(2),Vc(),Bp(3,`circle`,31),Ei(4,`text`,32),KD(5),Vc()()),a&2){let e=m.$implicit,i=m.$index,t=vD();oh(`em-sel`,i===t.pairA()||i===t.pairB()),Vp(`transform`,`translate(`+e.x+` `+e.y+`)`),Bv(2),ph(`F`,i+1,`: `,t.sentences()[i]),Bv(3),Wc(`F`,i+1)}}function we(a,m){if(a&1&&(Ei(0,`th`,22),KD(1),Vc()),a&2){let e=m.$index;Bv(),Wc(`F`,e+1)}}function ye(a,m){if(a&1){let e=mD();Ei(0,`button`,36),zp(`click`,function(){cu(e);let t=vD().$index,l=vD().$index,c=vD();return lu(c.selectPair(l,t))}),KD(1),Vc()}if(a&2){let e=vD(),i=e.$implicit,t=e.$index,l=vD().$index,c=vD();oh(`em-cur`,l===c.pairA()&&t===c.pairB()||l===c.pairB()&&t===c.pairA()),Vp(`aria-label`,`F`+(l+1)+` × F`+(t+1)+`: `+c.percent(i)),Bv(),fh(c.percent(i))}}function Me(a,m){if(a&1&&(Ei(0,`span`),KD(1),Vc()),a&2){let e=vD().$implicit,i=vD(2);Bv(),fh(i.percent(e))}}function ke(a,m){if(a&1&&(Ei(0,`td`),oD(1,ye,2,4,`button`,35)(2,Me,2,1,`span`),Vc()),a&2){let e=m.$implicit,i=m.$index,t=vD().$index,l=vD();rh(`background`,l.shade(e)),Bv(),sD(t!==i?1:2)}}function Ee(a,m){if(a&1&&(Ei(0,`tr`)(1,`th`,33),KD(2),Vc(),lD(3,ke,3,3,`td`,34,aD),Vc()),a&2){let e=m.$implicit,i=m.$index,t=vD();Bv(),Hp(`title`,t.sentences()[i]),Bv(),Wc(`F`,i+1),Bv(),uD(e)}}function Te(a,m){if(a&1&&(Ei(0,`tr`)(1,`th`,43),KD(2),Vc(),Ei(3,`td`)(4,`span`,44),Bp(5,`span`),Vc(),KD(6),Vc(),Ei(7,`td`)(8,`span`,45),Bp(9,`span`),Vc(),KD(10),Vc()()),a&2){let e=m.$implicit;oh(`em-shared`,e.shared),Bv(2),fh(e.term),Bv(3),rh(`width`,e.wa,`%`),Bv(),Wc(` `,e.a.toFixed(2)),Bv(3),rh(`width`,e.wb,`%`),Bv(),Wc(` `,e.b.toFixed(2))}}function Pe(a,m){if(a&1&&(Ei(0,`section`,19)(1,`h2`,4),KD(2),Vc(),Ei(3,`div`,37)(4,`div`)(5,`p`,38),KD(6),Vc(),Ei(7,`p`,39),KD(8),Vc(),Ei(9,`p`,38),KD(10),Vc(),Ei(11,`p`,29),KD(12),Vc()(),Ei(13,`div`)(14,`p`,38),KD(15),Vc(),Ei(16,`div`,40)(17,`table`,41)(18,`caption`),KD(19),Vc(),Ei(20,`thead`)(21,`tr`)(22,`th`,22),KD(23),Vc(),Ei(24,`th`,22),KD(25),Vc(),Ei(26,`th`,22),KD(27),Vc()()(),Ei(28,`tbody`),lD(29,Te,11,9,`tr`,42,be),Vc()()()()()()),a&2){let e=m,i=vD(),t=aw(0);Vp(`aria-label`,t.pair),Bv(2),gh(``,t.pair,`: F`,i.pairA()+1,` × F`,i.pairB()+1,` = `,i.percent(e.cosine)),Bv(4),fh(t.formula),Bv(2),mh(`cos(θ) = (A · B) / (‖A‖ × ‖B‖) = `,e.dot.toFixed(4),` / (`,e.normA.toFixed(4),` × `,e.normB.toFixed(4),`) = `,e.cosine.toFixed(4),` → `,i.percent(e.cosine)),Bv(2),fh(t.shared),Bv(2),fh(e.shared.length?e.shared.join(`, `):t.none),Bv(3),fh(t.vectors),Bv(),Vp(`aria-label`,t.weightsCaption),Bv(3),fh(t.weightsCaption),Bv(4),fh(t.term),Bv(2),Wc(`A = F`,i.pairA()+1),Bv(2),Wc(`B = F`,i.pairB()+1),Bv(2),uD(e.rows)}}var j={width:360,height:240,margin:28};var Ue=(()=>{class a{constructor(){this.i18n=D(E),this.t=y(de),this.education=me,this.code=ce,this.snippets=se,this.sets=G,this.limits=A,this.chart=j,this.sentences=$o(this.setText(G[0])),this.stopwords=$o(!0),this.idf=$o(!0),this.pairA=$o(0),this.pairB=$o(1),this.space=yw(()=>le(this.sentences(),{stopwords:this.stopwords(),idf:this.idf()})),this.detail=yw(()=>{let e=this.space(),i=e.vectors[this.pairA()],t=e.vectors[this.pairB()];if(!i||!t)return null;let l=z(i,t),c=[...new Set([...i.keys(),...t.keys()])],p=Math.max(1e-9,...c.map(g=>Math.max(i.get(g)??0,t.get(g)??0))),b=c.map(g=>({term:g,a:i.get(g)??0,b:t.get(g)??0,shared:i.has(g)&&t.has(g)})).sort((g,y)=>Number(y.shared)-Number(g.shared)||Math.max(y.a,y.b)-Math.max(g.a,g.b)||g.term.localeCompare(y.term)).map(g=>G$1(F({},g),{wa:g.a/p*100,wb:g.b/p*100}));return G$1(F({},l),{rows:b})}),this.points=yw(()=>pe(this.space().projection.points,j.width,j.height,j.margin))}setText(e){return[...this.i18n.lang()===`en`?e.en:e.pt]}load(e){this.sentences.set(this.setText(e)),this.selectPair(0,1)}edit(e,i){this.sentences.update(t=>t.map((l,c)=>c===e?i.slice(0,A.chars):l))}add(){this.sentences().length<A.max&&this.sentences.update(e=>[...e,``])}remove(e){if(this.sentences().length<=A.min)return;this.sentences.update(c=>c.filter((p,b)=>b!==e));let i=this.sentences().length,t=Math.min(this.pairA(),i-1),l=Math.min(this.pairB(),i-1);this.selectPair(t,t===l?(t+1)%i:l)}selectPair(e,i){this.pairA.set(e),this.pairB.set(i)}percent(e){return`${(e*100).toFixed(1)}%`}shade(e){return`color-mix(in srgb, var(--accent) ${Math.round(e*45)}%, var(--surface))`}static{this.ɵfac=function(i){return new(i||a)}}static{this.ɵcmp=uI({type:a,selectors:[[`app-embedding-lab`]],decls:73,vars:39,consts:[[`lab`,`embeddings`,3,`education`,`code`,`snippets`],[1,`ai-sim-note`,`em-disclaimer`],[1,`lab-layout`],[1,`lab-panel`],[1,`lab-h`],[1,`em-list`],[1,`lab-row`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`,`disabled`],[`role`,`group`,1,`lab-row`],[1,`lab-note`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`],[1,`em-opts`],[`type`,`checkbox`,3,`change`,`checked`],[1,`lab-stats`],[1,`lab-list`],[`role`,`img`,1,`ai-chart`,`em-plot`],[`x`,`1`,`y`,`1`,`rx`,`8`,1,`em-frame`],[1,`em-link-line`],[1,`em-pt`,3,`em-sel`],[1,`lab-panel`,`em-gap`],[1,`lab-scroll`],[1,`lab-table`,`em-matrix`],[`scope`,`col`],[1,`lab-field`],[1,`ai-badge`],[`type`,`text`,3,`input`,`maxLength`,`value`],[1,`lab-note`,`em-warn`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`],[`type`,`button`,1,`em-link`,3,`click`],[1,`lab-mono`],[1,`em-pt`],[`r`,`8`],[`x`,`11`,`y`,`4`],[`scope`,`row`,3,`title`],[3,`background`],[`type`,`button`,1,`em-cell`,3,`em-cur`],[`type`,`button`,1,`em-cell`,3,`click`],[1,`lab-two`],[1,`lab-sub`],[1,`lab-code`,`em-formula`],[`tabindex`,`0`,`role`,`region`,1,`lab-scroll`,`em-bars-wrap`,`lab-focus`],[1,`lab-table`,`em-bars`],[3,`em-shared`],[`scope`,`row`],[1,`em-bar`],[1,`em-bar`,`em-b`]],template:function(i,t){if(i&1&&(Dh(0)(1),Ei(2,`app-ai-lab-page`,0)(3,`p`,1)(4,`strong`),KD(5),Vc(),KD(6),Vc(),Ei(7,`div`,2)(8,`section`,3)(9,`h2`,4),KD(10),Vc(),Ei(11,`ol`,5),lD(12,fe,10,8,`li`,null,aD),Vc(),Ei(14,`div`,6)(15,`button`,7),zp(`click`,function(){return t.add()}),KD(16),Vc()(),Ei(17,`div`,8)(18,`span`,9),KD(19),Vc(),lD(20,ve,2,1,`button`,10,xe),Vc(),Ei(22,`fieldset`,11)(23,`legend`,4),KD(24),Vc(),Ei(25,`label`)(26,`input`,12),zp(`change`,function(){return t.stopwords.set(!t.stopwords())}),Vc(),KD(27),Vc(),Ei(28,`label`)(29,`input`,12),zp(`change`,function(){return t.idf.set(!t.idf())}),Vc(),KD(30),Vc()(),Ei(31,`dl`,13)(32,`div`)(33,`dt`),KD(34),Vc(),Ei(35,`dd`),KD(36),Vc()(),Ei(37,`div`)(38,`dt`),KD(39),Vc(),Ei(40,`dd`),KD(41),Vc()()()(),Ei(42,`aside`,3)(43,`h2`,4),KD(44),Vc(),Ei(45,`ol`,14),lD(46,_e,6,3,`li`,null,ge),Vc(),Ei(48,`h2`,4),KD(49),Vc(),Iu(),Ei(50,`svg`,15),Bp(51,`rect`,16),oD(52,Ce,1,4,`:svg:line`,17),lD(53,Se,6,6,`:svg:g`,18,aD),Vc(),Du(),Ei(55,`p`,9),KD(56),Vc()()(),Ei(57,`section`,19)(58,`h2`,4),KD(59),Vc(),Ei(60,`p`,9),KD(61),Vc(),Ei(62,`div`,20)(63,`table`,21)(64,`thead`)(65,`tr`),Bp(66,`td`),lD(67,we,2,1,`th`,22,aD),Vc()(),Ei(69,`tbody`),lD(70,Ee,5,2,`tr`,null,aD),Vc()()()(),oD(72,Pe,31,19,`section`,19),Vc()),i&2){let l,c=sw(t.t());Bv();let p=sw(t.space());Bv(),Hp(`education`,t.education)(`code`,t.code)(`snippets`,t.snippets),Bv(3),Wc(``,c.note,`:`),Bv(),Wc(` `,c.disclaimer),Bv(2),Vp(`aria-label`,c.sentences),Bv(2),fh(c.sentences),Bv(2),uD(t.sentences()),Bv(3),Hp(`disabled`,t.sentences().length>=t.limits.max),Bv(),hh(`+ `,c.add,` (`,t.sentences().length,`/`,t.limits.max,`)`),Bv(),Vp(`aria-label`,c.examples),Bv(2),Wc(``,c.examples,`:`),Bv(),uD(t.sets),Bv(4),fh(c.options),Bv(2),Hp(`checked`,t.stopwords()),Bv(),Wc(` `,c.stopwords),Bv(2),Hp(`checked`,t.idf()),Bv(),Wc(` `,c.idf),Bv(4),fh(c.vocabulary),Bv(2),fh(p.model.vocabulary.length),Bv(3),fh(c.dimensions),Bv(2),fh(p.model.vocabulary.length),Bv(3),fh(c.ranking),Bv(2),uD(p.pairs.slice(0,4)),Bv(3),fh(c.projection),Bv(),Vp(`viewBox`,`0 0 `+t.chart.width+` `+t.chart.height)(`aria-label`,c.chartLabel),Bv(),Vp(`width`,t.chart.width-2)(`height`,t.chart.height-2),Bv(),sD(t.points()[t.pairA()]&&t.points()[t.pairB()]?52:-1),Bv(),uD(t.points()),Bv(3),gh(``,c.projectionText,` `,c.explained,`: `,t.percent(p.projection.explained[0]),` + `,t.percent(p.projection.explained[1]),`.`),Bv(),Vp(`aria-label`,c.matrix),Bv(2),fh(c.matrix),Bv(2),fh(c.matrixHint),Bv(6),uD(t.sentences()),Bv(3),uD(p.matrix),Bv(2),sD((l=t.detail())?72:-1,l)}},dependencies:[de$1],styles:[`.em-disclaimer[_ngcontent-%COMP%]{margin-bottom:16px}.em-list[_ngcontent-%COMP%]{display:grid;gap:8px;margin:0;padding:0;list-style:none}.em-list[_ngcontent-%COMP%]   li[_ngcontent-%COMP%]{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;align-items:end}.em-list[_ngcontent-%COMP%]   .btn-x[_ngcontent-%COMP%]{min-height:38px;padding:6px 12px}.em-warn[_ngcontent-%COMP%]{grid-column:1/-1;color:var(--%NS%warning)}.em-opts[_ngcontent-%COMP%]{display:grid;gap:6px;margin:0;padding:10px 12px;border:1px solid var(--%NS%border);border-radius:var(--%NS%radius-sm);font-size:.88rem}.em-opts[_ngcontent-%COMP%]   legend[_ngcontent-%COMP%]{padding:0 4px}.em-link[_ngcontent-%COMP%]{padding:0;border:0;background:none;color:var(--%NS%accent);font:inherit;cursor:pointer;text-decoration:underline}.em-plot[_ngcontent-%COMP%]{max-width:420px;border-radius:8px}.em-frame[_ngcontent-%COMP%]{fill:var(--%NS%surface-2);stroke:var(--%NS%border)}.em-link-line[_ngcontent-%COMP%]{stroke:var(--%NS%accent-2);stroke-width:2;stroke-dasharray:5 4}.em-pt[_ngcontent-%COMP%]   circle[_ngcontent-%COMP%]{fill:var(--%NS%text-soft);stroke:var(--%NS%surface);stroke-width:2;transition:fill .2s}.em-pt.em-sel[_ngcontent-%COMP%]   circle[_ngcontent-%COMP%]{fill:var(--%NS%accent)}.em-pt[_ngcontent-%COMP%]   text[_ngcontent-%COMP%]{fill:var(--%NS%heading);font-weight:700}.em-gap[_ngcontent-%COMP%]{margin-top:20px}.em-matrix[_ngcontent-%COMP%]   th[_ngcontent-%COMP%], .em-matrix[_ngcontent-%COMP%]   td[_ngcontent-%COMP%]{text-align:center;min-width:64px}.em-matrix[_ngcontent-%COMP%]   td[_ngcontent-%COMP%]{padding:0;font:.82rem var(--%NS%font-mono);color:var(--%NS%heading)}.em-cell[_ngcontent-%COMP%]{width:100%;padding:8px 4px;border:2px solid transparent;background:none;color:inherit;font:inherit;cursor:pointer}.em-cell[_ngcontent-%COMP%]:hover{border-color:var(--%NS%heading)}.em-cur[_ngcontent-%COMP%]{border-color:var(--%NS%heading);font-weight:700}.em-matrix[_ngcontent-%COMP%]   td[_ngcontent-%COMP%] > span[_ngcontent-%COMP%]{display:block;padding:8px 4px}.em-formula[_ngcontent-%COMP%]{white-space:pre-wrap}.em-bars-wrap[_ngcontent-%COMP%]{max-height:320px}.em-bars[_ngcontent-%COMP%]   td[_ngcontent-%COMP%]{white-space:nowrap;font:.78rem var(--%NS%font-mono)}.em-bar[_ngcontent-%COMP%]{display:inline-block;width:80px;height:10px;margin-right:6px;border-radius:5px;background:var(--%NS%surface-2);vertical-align:middle;overflow:hidden}.em-bar[_ngcontent-%COMP%] > span[_ngcontent-%COMP%]{display:block;height:100%;background:var(--%NS%accent);transition:width .25s ease}.em-b[_ngcontent-%COMP%] > span[_ngcontent-%COMP%]{background:var(--%NS%accent-2)}.em-shared[_ngcontent-%COMP%]   th[_ngcontent-%COMP%]{color:var(--%NS%accent)}@media(prefers-reduced-motion:reduce){.em-bar[_ngcontent-%COMP%] > span[_ngcontent-%COMP%], .em-pt[_ngcontent-%COMP%]   circle[_ngcontent-%COMP%]{transition:none}}`]})}}return a})();export{Ue as EmbeddingLabComponent};