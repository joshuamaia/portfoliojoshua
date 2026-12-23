import{n as G,t as F}from"./chunk-C32wltt9.js";import{$n as rh,A as Ei,Bt as Vc,Dr as yw,Jn as ph,Kn as oD,Ln as lu,Pn as lD,Q as KD,S as D,Sn as hh,U as Hp,Ut as Vp,Wt as Wc,cr as uI,en as aD,g as Bv,gn as fh,h as Bp,kr as zp,ln as cu,n as $o,nn as aw,nr as sD,pr as vD,qn as oh,rr as sw,sr as uD,w as Dh,zn as mD}from"./chunk-BhHKj5N0.js";import{b as E$1}from"./main-OX5SE5H4.js";import{r as y}from"./chunk-D8z7MCwy.js";import{t as c}from"./chunk-BsT-ESt5.js";import{t as c$1}from"./chunk-Dk8FW0gT.js";import"./chunk-Dl7ELTkV.js";import"./chunk-ZZMtfnzm.js";import{t as de$1}from"./chunk-BN_WyNdV.js";function f(n,r=1){if(!n.length)return[];if(r<=0){let e=n.indexOf(Math.max(...n));return n.map((s,u)=>u===e?1:0)}let t=Math.max(...n),a=n.map(e=>Math.exp((e-t)/r)),c=a.reduce((e,s)=>e+s,0);return a.map(e=>e/c)}function d(n,r){let t=f(n,r.temperature),a=t.map((o,p)=>p).sort((o,p)=>t[p]-t[o]||o-p),c=t.map(()=>null),e=r.topK>0?Math.min(r.topK,t.length):t.length;a.slice(e).forEach(o=>c[o]=`top-k`);let s=0;for(let o of r.topP<1?a.slice(0,e):[])s>=r.topP-1e-12?c[o]=`top-p`:s+=t[o];let u=t.reduce((o,p,l)=>c[l]?o:o+p,0),m=t.map((o,p)=>c[p]||u===0?0:o/u);return{base:t,probs:m,removedBy:c,kept:c.filter(o=>o===null).length,entropy:i(m)}}function i(n){return n.reduce((r,t)=>t>0?r-t*Math.log2(t):r,0)}function x(n,r){let t=r(),a=0,c=-1;for(let e=0;e<n.length;e++)if(!(n[e]<=0)&&(a+=n[e],c=e,t<a))return e;return c}function M(n,r,t){let a=n.map(()=>0);for(let c=0;c<r;c++){let e=x(n,t);e>=0&&a[e]++}return a}var Q={chunking:{file:`src/app/ai-playground/core/chunking.ts`,code:`/**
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
}`}};var E=[{id:`sky`,prompt:c(`O céu hoje está`,`The sky today is`),candidates:[{token:c(` azul`,` blue`),logit:4.1},{token:c(` nublado`,` cloudy`),logit:3.4},{token:c(` limpo`,` clear`),logit:2.9},{token:c(` cinzento`,` gray`),logit:2.3},{token:c(` lindo`,` beautiful`),logit:1.9},{token:c(` escuro`,` dark`),logit:1.2},{token:c(` estrelado`,` starry`),logit:.4},{token:c(` verde`,` green`),logit:-1.2},{token:c(` barulhento`,` noisy`),logit:-2.5}]},{id:`code`,prompt:c(`for (let i = 0; i <`,`for (let i = 0; i <`),candidates:[{token:c(` n`,` n`),logit:5.2},{token:c(` items`,` items`),logit:4.6},{token:c(` 10`,` 10`),logit:3.1},{token:c(` list`,` list`),logit:2.8},{token:c(` max`,` max`),logit:2.2},{token:c(` count`,` count`),logit:1.6},{token:c(` "texto"`,` "text"`),logit:-2}]},{id:`story`,prompt:c(`Era uma vez um dragão que`,`Once upon a time there was a dragon who`),candidates:[{token:c(` vivia`,` lived`),logit:3},{token:c(` adorava`,` loved`),logit:2.7},{token:c(` tinha`,` had`),logit:2.6},{token:c(` guardava`,` guarded`),logit:2.4},{token:c(` sonhava`,` dreamed`),logit:2.2},{token:c(` cantava`,` sang`),logit:1.6},{token:c(` programava`,` coded`),logit:.8},{token:c(` tossia`,` coughed`),logit:.3}]}];var B=[{id:`greedy`,name:c(`Determinístico`,`Deterministic`),config:{temperature:0,topK:0,topP:1}},{id:`precise`,name:c(`Preciso`,`Precise`),config:{temperature:.3,topK:0,topP:1}},{id:`balanced`,name:c(`Equilibrado`,`Balanced`),config:{temperature:.7,topK:0,topP:.9}},{id:`creative`,name:c(`Criativo`,`Creative`),config:{temperature:1.2,topK:0,topP:1}},{id:`limited`,name:c(`Diverso com Top-K 3`,`Diverse with Top-K 3`),config:{temperature:1.5,topK:3,topP:1}}];var Z=[{id:`softmax`,title:c(`Softmax com temperatura (core/sampling.ts)`,`Temperature softmax (core/sampling.ts)`)},{id:`filters`,title:c(`Filtros Top-K e Top-P (core/sampling.ts)`,`Top-K and Top-P filters (core/sampling.ts)`)},{id:`sample`,title:c(`Amostragem por transformada inversa (core/sampling.ts)`,`Inverse transform sampling (core/sampling.ts)`)}];var Y={scenario:c(`Contexto`,`Context`),simulated:c(`Simulado`,`Simulated`),simulatedText:c(`os logits abaixo foram definidos à mão para a demonstração (não vêm de um modelo). Softmax, filtros e amostragem são calculados de verdade.`,`the logits below were set by hand for the demo (they do not come from a model). Softmax, filters and sampling are actually computed.`),controls:c(`Parâmetros`,`Parameters`),temperature:c(`Temperatura`,`Temperature`),topK:c(`Top-K`,`Top-K`),topKAll:c(`todos`,`all`),topP:c(`Top-P (núcleo)`,`Top-P (nucleus)`),greedy:c(`T = 0: sempre o token mais provável (argmax).`,`T = 0: always the most likely token (argmax).`),formula:c(`Fórmula`,`Formula`),chart:c(`Distribuição do próximo token`,`Next-token distribution`),chartCaption:c(`Probabilidade de cada candidato: original (softmax com T = 1) e final (com temperatura e filtros)`,`Probability of each candidate: original (softmax with T = 1) and final (with temperature and filters)`),token:c(`Token`,`Token`),logit:c(`Logit`,`Logit`),original:c(`Original (T=1)`,`Original (T=1)`),final:c(`Final`,`Final`),removedK:c(`removido pelo Top-K`,`removed by Top-K`),removedP:c(`removido pelo Top-P`,`removed by Top-P`),kept:c(`Candidatos mantidos`,`Candidates kept`),entropy:c(`Entropia (bits)`,`Entropy (bits)`),top:c(`Prob. do 1º`,`Top-1 prob.`),sampling:c(`Amostragem`,`Sampling`),seed:c(`Semente`,`Seed`),sample1:c(`Amostrar 1`,`Sample 1`),sample100:c(`Amostrar 100`,`Sample 100`),sample1000:c(`Amostrar 1 000`,`Sample 1,000`),reset:c(`Zerar`,`Reset`),last:c(`Últimas amostras`,`Latest samples`),histogram:c(`Histograma de frequências`,`Frequency histogram`),histogramCaption:c(`Frequência observada × probabilidade esperada (a linha marca o esperado)`,`Observed frequency vs expected probability (the line marks the expected value)`),observed:c(`Observado`,`Observed`),expected:c(`Esperado`,`Expected`),total:c(`Total de amostras`,`Total samples`),noSamples:c(`Nenhuma amostra ainda com esta configuração.`,`No samples yet with this configuration.`),compare:c(`Comparação entre configurações`,`Configuration comparison`),compareCaption:c(`Métricas calculadas para o contexto atual`,`Metrics computed for the current context`),config:c(`Configuração`,`Configuration`),apply:c(`Aplicar`,`Apply`),current:c(`Atual`,`Current`)};var ee={steps:[c(`Escolha um contexto: cada um traz candidatos ao próximo token com logits predefinidos.`,`Choose a context: each one has next-token candidates with predefined logits.`),c(`Mova a temperatura, o Top-K e o Top-P e veja as probabilidades recalculadas no gráfico.`,`Move temperature, Top-K and Top-P and watch the probabilities recomputed in the chart.`),c(`Amostre 1, 100 ou 1 000 vezes e compare o histograma observado com o esperado.`,`Sample 1, 100 or 1,000 times and compare the observed histogram with the expected one.`),c(`Aplique as configurações da tabela para comparar o modo determinístico com os diversos.`,`Apply the table’s configurations to compare deterministic and diverse modes.`)],what:c(`A cada passo, o modelo produz um logit (pontuação) para cada token do vocabulário; a amostragem decide qual token sai, a partir dessas pontuações.`,`At each step, the model produces a logit (score) for every vocabulary token; sampling decides which token comes out from those scores.`),how:c(`O softmax transforma logits em probabilidades: pᵢ = exp(zᵢ/T) / Σ exp(zⱼ/T). Temperatura baixa concentra a probabilidade no favorito; alta achata a distribuição. Top-K mantém só os K mais prováveis; Top-P mantém o menor grupo cuja soma atinge P. Depois, sorteia-se um token proporcionalmente às probabilidades renormalizadas.`,`Softmax turns logits into probabilities: pᵢ = exp(zᵢ/T) / Σ exp(zⱼ/T). Low temperature concentrates probability on the favorite; high temperature flattens the distribution. Top-K keeps only the K most likely; Top-P keeps the smallest group whose sum reaches P. Then a token is drawn in proportion to the renormalized probabilities.`),where:c(`Em toda geração de texto por LLMs: os parâmetros temperature, top_k e top_p das APIs.`,`In all LLM text generation: the temperature, top_k and top_p parameters of the APIs.`),problem:c(`Controla o equilíbrio entre previsibilidade (respostas consistentes) e diversidade (textos variados), evitando tokens absurdos de cauda longa.`,`It controls the balance between predictability (consistent answers) and diversity (varied text), avoiding absurd long-tail tokens.`),corporate:c(`Temperatura baixa para extração de dados, classificação e código; mais alta para brainstorming e textos de marketing; Top-P para limitar respostas incoerentes.`,`Low temperature for data extraction, classification and code; higher for brainstorming and marketing copy; Top-P to limit incoherent answers.`),algorithms:[{name:c(`Softmax estável`,`Stable softmax`),text:c(`Subtrai o maior logit antes da exponencial para evitar estouro numérico.`,`Subtracts the largest logit before exponentiating to avoid numeric overflow.`)},{name:c(`Top-K e Top-P`,`Top-K and Top-P`),text:c(`Ordenação por probabilidade, corte e renormalização sobre os candidatos mantidos.`,`Sorting by probability, cut-off and renormalization over the kept candidates.`)},{name:c(`Transformada inversa`,`Inverse transform`),text:c(`Sorteio u ∈ [0,1) com gerador mulberry32 de semente fixa, reprodutível.`,`Draw u ∈ [0,1) with a fixed-seed mulberry32 generator, reproducible.`)}],limitations:[c(`Os logits são predefinidos e cobrem só poucos candidatos; um modelo real pontua dezenas de milhares de tokens.`,`Logits are predefined and cover only a few candidates; a real model scores tens of thousands of tokens.`),c(`Mostra um único passo de geração; na prática, cada token escolhido muda os logits do próximo.`,`It shows a single generation step; in practice each chosen token changes the next logits.`),c(`Não inclui penalidades de repetição, presença e frequência, nem min-p ou beam search.`,`It does not include repetition, presence or frequency penalties, nor min-p or beam search.`)],demoVsProduction:c(`A matemática (softmax, Top-K, Top-P, amostragem) é a mesma de produção. O que é simulado são os logits: num LLM eles são calculados pela rede neural a cada token, sobre o vocabulário inteiro, normalmente na GPU.`,`The math (softmax, Top-K, Top-P, sampling) is the same as in production. What is simulated are the logits: in an LLM they are computed by the neural network for every token, over the whole vocabulary, usually on a GPU.`)};var te=(d,c)=>c.id;function oe(d,c){if(d&1){let e=mD();Ei(0,`button`,26),zp(`click`,function(){let s=cu(e).$implicit,r=vD();return lu(r.scenarioId.set(s.id))}),KD(1),Vc()}if(d&2){let e=c.$implicit,p=vD();oh(`lab-on`,e.id===p.scenarioId()),Vp(`aria-pressed`,e.id===p.scenarioId()),Bv(),Wc(``,p.i18n.t(e.prompt),`…`)}}function ae(d,c){if(d&1&&KD(0),d&2){let e=vD();fh(e.rows()[e.current().history[0]].token)}}function ie(d,c){d&1&&KD(0,`▍`)}function re(d,c){if(d&1&&KD(0),d&2){let e=vD().$implicit;vD();let p=aw(0);Wc(` · `,e.removedBy===`top-k`?p.removedK:p.removedP)}}function se(d,c){if(d&1&&(Ei(0,`tr`)(1,`th`,32),KD(2),Vc(),Ei(3,`td`,33),KD(4),Vc(),Ei(5,`td`),Bp(6,`span`,34)(7,`span`,35),Ei(8,`span`,36),KD(9),Ei(10,`strong`),KD(11),Vc(),oD(12,re,1,1),Vc()()()),d&2){let e=c.$implicit,p=vD();oh(`sp-out`,e.removedBy),Bv(2),fh(e.token),Bv(2),fh(e.logit.toFixed(1)),Bv(2),rh(`width`,e.original*100,`%`),Bv(),rh(`width`,e.prob*100,`%`),Bv(2),Wc(``,p.pct(e.original),` → `),Bv(2),fh(p.pct(e.prob)),Bv(),sD(e.removedBy?12:-1)}}function pe(d,c){if(d&1&&(Ei(0,`p`,16),KD(1),Vc()),d&2){vD();let e=aw(0);Bv(),fh(e.greedy)}}function le(d,c){if(d&1&&(Ei(0,`span`,37),KD(1),Vc()),d&2){let e=c.$implicit,p=vD(2);Bv(),fh(p.rows()[e].token)}}function de(d,c){if(d&1&&(KD(0),Ei(1,`span`,33),lD(2,le,2,1,`span`,37,aD),Vc()),d&2){vD();let e=aw(0),p=aw(90);Wc(` · `,e.last,`: `),Bv(2),uD(p.history)}}function ce(d,c){if(d&1&&(Ei(0,`tr`)(1,`th`,32),KD(2),Vc(),Ei(3,`td`,33),KD(4),Vc(),Ei(5,`td`)(6,`span`,38),Bp(7,`span`,39)(8,`span`,40),Vc(),Ei(9,`span`,36),KD(10),Vc()()()),d&2){let e=c.$implicit,p=vD(2);Bv(2),fh(e.token),Bv(2),fh(e.count),Bv(3),rh(`width`,e.freq/e.max*100,`%`),Bv(),rh(`left`,e.expected/e.max*100,`%`),Bv(2),ph(``,p.pct(e.freq),` / `,p.pct(e.expected))}}function me(d,c){if(d&1&&(Ei(0,`div`,9)(1,`table`,10)(2,`caption`),KD(3),Vc(),Ei(4,`thead`)(5,`tr`)(6,`th`,11),KD(7),Vc(),Ei(8,`th`,11),KD(9),Vc(),Ei(10,`th`,11),KD(11),Vc()()(),Ei(12,`tbody`),lD(13,ce,11,8,`tr`,null,aD),Vc()()()),d&2){let e=vD(),p=aw(0);Vp(`aria-label`,p.histogramCaption),Bv(3),fh(p.histogramCaption),Bv(4),fh(p.token),Bv(2),fh(p.observed),Bv(2),ph(``,p.observed,` / `,p.expected),Bv(2),uD(e.histogram())}}function ue(d,c){if(d&1&&(Ei(0,`p`,16),KD(1),Vc()),d&2){vD();let e=aw(0);Bv(),fh(e.noSamples)}}function ge(d,c){if(d&1){let e=mD();Ei(0,`button`,43),zp(`click`,function(){cu(e);let s=vD().$implicit,r=vD();return lu(r.apply(s.config))}),KD(1),Vc()}if(d&2){let e=vD().$implicit;vD();let p=aw(0);Vp(`aria-label`,p.apply+`: `+e.name),Bv(),fh(p.apply)}}function xe(d,c){if(d&1&&(Ei(0,`tr`)(1,`th`,41),KD(2),Vc(),Ei(3,`td`,33),KD(4),Vc(),Ei(5,`td`,33),KD(6),Vc(),Ei(7,`td`,33),KD(8),Vc(),Ei(9,`td`,33),KD(10),Vc(),Ei(11,`td`,33),KD(12),Vc(),Ei(13,`td`,33),KD(14),Vc(),Ei(15,`td`),oD(16,ge,2,2,`button`,42),Vc()()),d&2){let e=c.$implicit,p=vD(),s=aw(0);oh(`sp-cur`,e.id===`current`),Bv(2),fh(e.name),Bv(2),fh(e.config.temperature),Bv(2),fh(e.config.topK||s.topKAll),Bv(2),fh(e.config.topP),Bv(2),ph(``,e.top,` (`,p.pct(e.topProb),`)`),Bv(2),fh(e.kept),Bv(2),fh(e.entropy.toFixed(3)),Bv(2),sD(e.id!==`current`?16:-1)}}var Me=(()=>{class d$1{constructor(){this.i18n=D(E$1),this.t=y(Y),this.education=ee,this.code=Z,this.snippets=Q,this.scenarios=E,this.presets=B,this.scenarioId=$o(E[0].id),this.temperature=$o(1),this.topK=$o(0),this.topP=$o(1),this.seed=$o(42),this.random=c$1(42),this.samples=$o({key:``,counts:[],total:0,history:[]}),this.scenario=yw(()=>E.find(e=>e.id===this.scenarioId())??E[0]),this.config=yw(()=>({temperature:this.temperature(),topK:this.topK(),topP:this.topP()})),this.logits=yw(()=>this.scenario().candidates.map(e=>e.logit)),this.dist=yw(()=>d(this.logits(),this.config())),this.topProb=yw(()=>Math.max(...this.dist().probs)),this.key=yw(()=>JSON.stringify([this.scenarioId(),this.config()])),this.rows=yw(()=>{let e=this.dist(),p=f(this.logits(),1);return this.scenario().candidates.map((s,r)=>({token:this.i18n.t(s.token),logit:s.logit,original:p[r],base:e.base[r],prob:e.probs[r],removedBy:e.removedBy[r]}))}),this.current=yw(()=>{let e=this.samples();return e.key===this.key()?e:{key:this.key(),counts:this.logits().map(()=>0),total:0,history:[]}}),this.histogram=yw(()=>{let e=this.current(),p=this.dist().probs,s=Math.max(1e-9,...p,...e.counts.map(r=>e.total?r/e.total:0));return this.rows().map((r,m)=>({token:r.token,count:e.counts[m]??0,freq:e.total?(e.counts[m]??0)/e.total:0,expected:p[m],max:s}))}),this.comparison=yw(()=>[...B.map(e=>({id:e.id,name:this.i18n.t(e.name),config:e.config})),{id:`current`,name:this.t().current,config:this.config()}].map(e=>{let p=d(this.logits(),e.config),s=p.probs.indexOf(Math.max(...p.probs));return G(F({},e),{top:this.i18n.t(this.scenario().candidates[s].token),topProb:p.probs[s],kept:p.kept,entropy:p.entropy})}))}pct(e){return`${(e*100).toFixed(1)}%`}setSeed(e){let p=Number.isFinite(e)?Math.max(0,Math.min(999999,Math.trunc(e))):0;this.seed.set(p),this.resetSamples()}resetSamples(){this.random=c$1(this.seed()),this.samples.set({key:``,counts:[],total:0,history:[]})}apply(e){this.temperature.set(e.temperature),this.topK.set(e.topK),this.topP.set(e.topP)}draw(e){let p=this.dist().probs,s=this.current(),r=[...s.counts],m=s.history;if(e===1){let f=x(p,this.random);r[f]++,m=[f,...m].slice(0,12)}else M(p,e,this.random).forEach((f,ne)=>r[ne]+=f);this.samples.set({key:s.key,counts:r,total:s.total+e,history:m})}static{this.ɵfac=function(p){return new(p||d$1)}}static{this.ɵcmp=uI({type:d$1,selectors:[[`app-sampling-lab`]],decls:127,vars:63,consts:[[`lab`,`sampling`,3,`education`,`code`,`snippets`],[1,`ai-sim-note`,`sp-note`],[1,`lab-layout`],[1,`lab-panel`],[`role`,`group`,1,`lab-row`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`lab-on`],[1,`sp-prompt`,`lab-mono`],[1,`sp-cursor`],[1,`lab-h`],[`tabindex`,`0`,`role`,`region`,1,`lab-scroll`,`lab-focus`],[1,`lab-table`,`sp-table`],[`scope`,`col`],[3,`sp-out`],[1,`lab-stats`],[1,`ai-range`],[`type`,`range`,`min`,`0`,`max`,`2`,`step`,`0.05`,3,`input`,`value`],[1,`lab-note`],[`type`,`range`,`min`,`0`,`step`,`1`,3,`input`,`max`,`value`],[`type`,`range`,`min`,`0.05`,`max`,`1`,`step`,`0.05`,3,`input`,`value`],[1,`lab-sub`],[1,`lab-code`,`sp-formula`],[1,`lab-panel`,`sp-gap`],[1,`lab-row`],[1,`lab-field`],[`type`,`number`,`min`,`0`,`max`,`999999`,3,`change`,`value`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`click`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`],[`aria-live`,`polite`,1,`lab-note`],[1,`lab-scroll`],[1,`lab-table`],[1,`visually-hidden`],[3,`sp-cur`],[`scope`,`row`,1,`lab-mono`],[1,`lab-mono`],[1,`sp-bar`,`sp-orig`],[1,`sp-bar`,`sp-final`],[1,`sp-val`,`lab-mono`],[1,`ai-badge`,`sp-chip`],[1,`sp-hist`],[1,`sp-hbar`],[1,`sp-exp`],[`scope`,`row`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,`sp-apply`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,`sp-apply`,3,`click`]],template:function(p,s){if(p&1&&(Dh(0),Ei(1,`app-ai-lab-page`,0)(2,`p`,1)(3,`strong`),KD(4),Vc(),KD(5),Vc(),Ei(6,`div`,2)(7,`section`,3)(8,`div`,4),lD(9,oe,2,4,`button`,5,te),Vc(),Ei(11,`p`,6),KD(12),Ei(13,`span`,7),oD(14,ae,1,1)(15,ie,1,0),Vc()(),Ei(16,`h2`,8),KD(17),Vc(),Ei(18,`div`,9)(19,`table`,10)(20,`caption`),KD(21),Vc(),Ei(22,`thead`)(23,`tr`)(24,`th`,11),KD(25),Vc(),Ei(26,`th`,11),KD(27),Vc(),Ei(28,`th`,11),KD(29),Vc()()(),Ei(30,`tbody`),lD(31,se,13,11,`tr`,12,aD),Vc()()(),Ei(33,`dl`,13)(34,`div`)(35,`dt`),KD(36),Vc(),Ei(37,`dd`),KD(38),Vc()(),Ei(39,`div`)(40,`dt`),KD(41),Vc(),Ei(42,`dd`),KD(43),Vc()(),Ei(44,`div`)(45,`dt`),KD(46),Vc(),Ei(47,`dd`),KD(48),Vc()()()(),Ei(49,`aside`,3)(50,`h2`,8),KD(51),Vc(),Ei(52,`label`,14)(53,`span`),KD(54),Ei(55,`output`),KD(56),Vc()(),Ei(57,`input`,15),zp(`input`,function(m){return s.temperature.set(+m.target.value)}),Vc()(),oD(58,pe,2,1,`p`,16),Ei(59,`label`,14)(60,`span`),KD(61),Ei(62,`output`),KD(63),Vc()(),Ei(64,`input`,17),zp(`input`,function(m){return s.topK.set(+m.target.value)}),Vc()(),Ei(65,`label`,14)(66,`span`),KD(67),Ei(68,`output`),KD(69),Vc()(),Ei(70,`input`,18),zp(`input`,function(m){return s.topP.set(+m.target.value)}),Vc()(),Ei(71,`p`,19),KD(72),Vc(),Ei(73,`p`,20),KD(74),Vc()()(),Ei(75,`section`,21)(76,`h2`,8),KD(77),Vc(),Ei(78,`div`,22)(79,`label`,23),KD(80),Ei(81,`input`,24),zp(`change`,function(m){return s.setSeed(+m.target.value)}),Vc()(),Ei(82,`button`,25),zp(`click`,function(){return s.draw(1)}),KD(83),Vc(),Ei(84,`button`,26),zp(`click`,function(){return s.draw(100)}),KD(85),Vc(),Ei(86,`button`,26),zp(`click`,function(){return s.draw(1e3)}),KD(87),Vc(),Ei(88,`button`,26),zp(`click`,function(){return s.resetSamples()}),KD(89),Vc()(),Dh(90),Ei(91,`p`,27),KD(92),Ei(93,`strong`),KD(94),Vc(),oD(95,de,4,1),Vc(),oD(96,me,15,6,`div`,9)(97,ue,2,1,`p`,16),Vc(),Ei(98,`section`,21)(99,`h2`,8),KD(100),Vc(),Ei(101,`div`,28)(102,`table`,29)(103,`caption`),KD(104),Vc(),Ei(105,`thead`)(106,`tr`)(107,`th`,11),KD(108),Vc(),Ei(109,`th`,11),KD(110,`T`),Vc(),Ei(111,`th`,11),KD(112,`K`),Vc(),Ei(113,`th`,11),KD(114,`P`),Vc(),Ei(115,`th`,11),KD(116),Vc(),Ei(117,`th`,11),KD(118),Vc(),Ei(119,`th`,11),KD(120),Vc(),Ei(121,`th`,11)(122,`span`,30),KD(123),Vc()()()(),Ei(124,`tbody`),lD(125,xe,17,11,`tr`,31,te),Vc()()()()()),p&2){let r=sw(s.t()),m=s.dist();Bv(),Hp(`education`,s.education)(`code`,s.code)(`snippets`,s.snippets),Bv(3),Wc(``,r.simulated,`:`),Bv(),Wc(` `,r.simulatedText),Bv(2),Vp(`aria-label`,r.chart),Bv(),Vp(`aria-label`,r.scenario),Bv(),uD(s.scenarios),Bv(3),fh(s.i18n.t(s.scenario().prompt)),Bv(2),sD(s.current().history.length?14:15),Bv(3),fh(r.chart),Bv(),Vp(`aria-label`,r.chartCaption),Bv(3),fh(r.chartCaption),Bv(4),fh(r.token),Bv(2),fh(r.logit),Bv(2),ph(``,r.original,` / `,r.final),Bv(2),uD(s.rows()),Bv(5),fh(r.kept),Bv(2),ph(``,m.kept,`/`,s.rows().length),Bv(3),fh(r.entropy),Bv(2),fh(m.entropy.toFixed(3)),Bv(3),fh(r.top),Bv(2),fh(s.pct(s.topProb())),Bv(),Vp(`aria-label`,r.controls),Bv(2),fh(r.controls),Bv(3),Wc(``,r.temperature,`: `),Bv(2),fh(s.temperature().toFixed(2)),Bv(),Hp(`value`,s.temperature()),Bv(),sD(s.temperature()===0?58:-1),Bv(3),Wc(``,r.topK,`: `),Bv(2),fh(s.topK()||r.topKAll),Bv(),Hp(`max`,s.rows().length)(`value`,s.topK()),Vp(`aria-valuetext`,s.topK()||r.topKAll),Bv(3),Wc(``,r.topP,`: `),Bv(2),fh(s.topP().toFixed(2)),Bv(),Hp(`value`,s.topP()),Bv(2),fh(r.formula),Bv(2),hh(`p\u1D62 = exp(z\u1D62 / T) / \u03A3\u2C7C exp(z\u2C7C / T)
T = `,s.temperature().toFixed(2),` · K = `,s.topK()||r.topKAll,` · P = `,s.topP().toFixed(2)),Bv(),Vp(`aria-label`,r.sampling),Bv(2),fh(r.sampling),Bv(3),fh(r.seed),Bv(),Hp(`value`,s.seed()),Bv(2),fh(r.sample1),Bv(2),fh(r.sample100),Bv(2),fh(r.sample1000),Bv(2),fh(r.reset),Bv();let f=sw(s.current());Bv(2),Wc(``,r.total,`: `),Bv(2),fh(f.total),Bv(),sD(f.history.length?95:-1),Bv(),sD(f.total?96:97),Bv(2),Vp(`aria-label`,r.compare),Bv(2),fh(r.compare),Bv(4),fh(r.compareCaption),Bv(4),fh(r.config),Bv(8),fh(r.top),Bv(2),fh(r.kept),Bv(2),fh(r.entropy),Bv(3),fh(r.apply),Bv(2),uD(s.comparison())}},dependencies:[de$1],styles:[`.sp-note[_ngcontent-%COMP%]{margin-bottom:16px}.sp-prompt[_ngcontent-%COMP%]{margin:0;padding:12px 14px;border-radius:var(--%NS%radius-sm);background:var(--%NS%surface-2);font-size:1rem;color:var(--%NS%heading)}.sp-cursor[_ngcontent-%COMP%]{color:var(--%NS%accent);font-weight:700}.sp-table[_ngcontent-%COMP%]   td[_ngcontent-%COMP%]:last-child{min-width:220px}.sp-bar[_ngcontent-%COMP%]{display:block;height:7px;margin:2px 0;border-radius:4px;transition:width .3s ease}.sp-orig[_ngcontent-%COMP%]{background:var(--%NS%border-strong)}.sp-final[_ngcontent-%COMP%]{background:var(--%NS%accent)}.sp-val[_ngcontent-%COMP%]{font-size:.76rem;color:var(--%NS%text-soft)}.sp-val[_ngcontent-%COMP%]   strong[_ngcontent-%COMP%]{color:var(--%NS%heading)}.sp-out[_ngcontent-%COMP%]   th[_ngcontent-%COMP%], .sp-out[_ngcontent-%COMP%]   .sp-val[_ngcontent-%COMP%]{color:var(--%NS%text-soft);text-decoration:line-through}.sp-out[_ngcontent-%COMP%]   .sp-val[_ngcontent-%COMP%]{text-decoration:none}.sp-formula[_ngcontent-%COMP%]{white-space:pre-wrap}.sp-gap[_ngcontent-%COMP%]{margin-top:20px}.sp-chip[_ngcontent-%COMP%]{margin-right:4px}.sp-hist[_ngcontent-%COMP%]{position:relative;display:block;height:12px;margin:2px 0;border-radius:4px;background:var(--%NS%surface-2)}.sp-hbar[_ngcontent-%COMP%]{position:absolute;inset:0 auto 0 0;border-radius:4px;background:var(--%NS%accent-2);transition:width .3s ease}.sp-exp[_ngcontent-%COMP%]{position:absolute;top:-3px;bottom:-3px;width:2px;margin-left:-1px;background:var(--%NS%heading)}.sp-cur[_ngcontent-%COMP%]{background:var(--%NS%accent-soft)}.sp-apply[_ngcontent-%COMP%]{min-height:32px;padding:4px 10px;font-size:.8rem}@media(prefers-reduced-motion:reduce){.sp-bar[_ngcontent-%COMP%], .sp-hbar[_ngcontent-%COMP%]{transition:none}}`]})}}return d$1})();export{Me as SamplingLabComponent};