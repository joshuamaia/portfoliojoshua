import{c as M,n as G,t as F}from"./chunk-C32wltt9.js";import{A as Ei,Bt as Vc,Dr as yw,Jn as ph,Kn as oD,Ln as lu,Pn as lD,Q as KD,Qt as _D,S as D$1,Sn as hh,U as Hp,Ut as Vp,Wt as Wc,X as Jp,bt as RP,cr as uI,en as aD,g as Bv,gn as fh,h as Bp,in as bD,kr as zp,l as BD,ln as cu,n as $o,nn as aw,nr as sD,pr as vD,qn as oh,rr as sw,sr as uD,w as Dh,zn as mD}from"./chunk-BhHKj5N0.js";import{b as E}from"./main-OX5SE5H4.js";import{r as y}from"./chunk-D8z7MCwy.js";import{t as c}from"./chunk-BsT-ESt5.js";import"./chunk-Dl7ELTkV.js";import{r as h}from"./chunk-eAB7o4Bu.js";import"./chunk-ZZMtfnzm.js";import{t as de$1}from"./chunk-BN_WyNdV.js";import{n as y$1,t as k}from"./chunk-PbiqocyU.js";import{t as a}from"./chunk-6X12ZH4f.js";var oe={chunking:{file:`src/app/ai-playground/core/chunking.ts`,code:`/**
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
}`}};var D=4e3;var q=`A tokenização divide o texto em pedaços que o modelo conhece. Tokenization splits text into pieces 🤖`;var ie=[{label:c(`Português`,`Portuguese`),text:`A arquitetura orientada a eventos desacopla os serviços e melhora a escalabilidade da plataforma.`},{label:c(`Inglês`,`English`),text:`Event-driven architecture decouples services and improves the platform’s scalability.`},{label:c(`Código`,`Code`),text:`const total = items.filter((i) => i.active).reduce((s, i) => s + i.price, 0);`},{label:c(`Acentos e emojis`,`Accents and emoji`),text:`Ação, coração, pão — São Paulo 🚀🇧🇷 naïve café`},{label:c(`Números e datas`,`Numbers and dates`),text:`Pedido 2026-12-22 #48213: R$ 1.234,56 · 3,14159 · 1000000`},{label:c(`Palavras raras`,`Rare words`),text:`Inconstitucionalissimamente, pneumoultramicroscopicossilicovulcanoconiótico.`}];var B=[{pt:`Olá, como você está hoje?`,en:`Hello, how are you today?`},{pt:`O sistema processa milhões de transações por dia.`,en:`The system processes millions of transactions per day.`},{pt:`A implementação da autenticação foi concluída com sucesso.`,en:`The authentication implementation was completed successfully.`},{pt:`Precisamos de uma solução escalável e de baixo custo.`,en:`We need a scalable, low-cost solution.`},{pt:`As informações confidenciais devem ser protegidas.`,en:`Confidential information must be protected.`}];var ae=[{id:`tokenize`,title:c(`Tokenização com cl100k_base (tokenizer.core.ts)`,`Tokenizing with cl100k_base (tokenizer.core.ts)`)},{id:`pieces`,title:c(`Bytes de volta para caracteres (token-pieces.ts)`,`Bytes back to characters (token-pieces.ts)`)}];var re={input:c(`Texto a tokenizar`,`Text to tokenize`),inputHint:c(`A tokenização acontece a cada tecla. Clique no texto para localizar o token correspondente.`,`Tokenization happens on every keystroke. Click in the text to find the matching token.`),presets:c(`Exemplos`,`Examples`),clear:c(`Limpar`,`Clear`),reset:c(`Restaurar exemplo`,`Restore example`),tokens:c(`Tokens`,`Tokens`),view:c(`Exibir`,`Show`),viewText:c(`Texto`,`Text`),viewIds:c(`IDs`,`IDs`),showSpaces:c(`Mostrar espaços (·) e quebras (↵)`,`Show spaces (·) and line breaks (↵)`),listLabel:c(`Tokens do texto; use as setas para navegar`,`Text tokens; use the arrow keys to navigate`),empty:c(`Digite um texto para ver os tokens.`,`Type some text to see its tokens.`),loading:c(`Carregando o vocabulário (≈ 1 MB, uma vez)…`,`Loading the vocabulary (≈ 1 MB, once)…`),error:c(`Não foi possível tokenizar o texto neste navegador.`,`The text could not be tokenized in this browser.`),stats:c(`Métricas`,`Metrics`),chars:c(`Caracteres`,`Characters`),words:c(`Palavras`,`Words`),bytes:c(`Bytes UTF-8`,`UTF-8 bytes`),ratio:c(`Caract./token`,`Chars/token`),selected:c(`Token selecionado`,`Selected token`),id:c(`ID(s)`,`ID(s)`),position:c(`Posição no texto`,`Position in text`),hex:c(`Bytes`,`Bytes`),multi:c(`Um único caractere ocupou vários tokens: o BPE trabalha com bytes, e este caractere tem vários bytes em UTF-8.`,`A single character took several tokens: BPE works on bytes, and this character has several bytes in UTF-8.`),inContext:c(`No texto original`,`In the original text`),compare:c(`Português × inglês`,`Portuguese vs English`),compareText:c(`O vocabulário cl100k_base foi treinado com mais texto em inglês: frases equivalentes em português costumam gerar mais tokens (custo e espaço de contexto maiores).`,`The cl100k_base vocabulary was trained on more English text: equivalent Portuguese sentences usually produce more tokens (higher cost and more context space).`),compareCaption:c(`Tokens por frase equivalente (contagem real com cl100k_base)`,`Tokens per equivalent sentence (real count with cl100k_base)`),sentencePt:c(`Português`,`Portuguese`),sentenceEn:c(`Inglês`,`English`),diff:c(`Diferença`,`Difference`),total:c(`Total`,`Total`),tokenizerTitle:c(`Qual tokenizador?`,`Which tokenizer?`),tokenizerText:c(`cl100k_base: BPE byte-level com 100 256 tokens, usado pela família GPT-4 / GPT-3.5, pela biblioteca de código aberto gpt-tokenizer (MIT), executada num Web Worker com o vocabulário embutido no site. Nenhuma chamada a API.`,`cl100k_base: byte-level BPE with 100,256 tokens, used by the GPT-4 / GPT-3.5 family, via the open-source gpt-tokenizer library (MIT), running in a Web Worker with the vocabulary bundled with the site. No API calls.`),otherModels:c(`Outros modelos (Claude, Gemini, Llama, Mistral…) usam vocabulários e regras próprios: o mesmo texto gera outra quantidade de tokens e outros IDs. Use estas contagens como referência educacional, não como a contagem de outro modelo.`,`Other models (Claude, Gemini, Llama, Mistral…) use their own vocabularies and rules: the same text yields a different number of tokens and different IDs. Use these counts as an educational reference, not as another model’s count.`)};var se={steps:[c(`Digite ou cole um texto, ou escolha um exemplo: os tokens aparecem coloridos enquanto você digita.`,`Type or paste text, or pick an example: tokens appear colored as you type.`),c(`Alterne entre ver o texto de cada token e o seu ID numérico no vocabulário.`,`Switch between each token’s text and its numeric ID in the vocabulary.`),c(`Clique num token (ou use as setas) para ver ID, bytes e posição; clique no texto para achar o token daquele ponto.`,`Click a token (or use the arrow keys) to see its ID, bytes and position; click in the text to find the token at that point.`),c(`Compare frases equivalentes em português e inglês na tabela.`,`Compare equivalent Portuguese and English sentences in the table.`)],what:c(`Tokenização é a conversão do texto em uma sequência de inteiros (tokens) de um vocabulário fixo. É a única forma de um modelo de linguagem “ler” e “escrever”.`,`Tokenization turns text into a sequence of integers (tokens) from a fixed vocabulary. It is the only way a language model “reads” and “writes”.`),how:c(`O BPE (Byte Pair Encoding) parte dos bytes UTF-8 do texto e aplica, por ordem de prioridade, as fusões aprendidas no treinamento: pares frequentes viram um único token. Antes disso, uma expressão regular separa palavras, números e pontuação. Palavras comuns viram um token; palavras raras são divididas em pedaços.`,`BPE (Byte Pair Encoding) starts from the text’s UTF-8 bytes and applies, by priority, the merges learned in training: frequent pairs become a single token. Before that, a regular expression splits words, numbers and punctuation. Common words become one token; rare words are split into pieces.`),where:c(`Em todo modelo de linguagem: cobrança por token, limite da janela de contexto, limites de saída e embeddings.`,`In every language model: per-token billing, context window limits, output limits and embeddings.`),problem:c(`Representa qualquer texto (qualquer idioma, código, emojis) com um vocabulário finito e sem palavras desconhecidas, equilibrando tamanho do vocabulário e comprimento das sequências.`,`It represents any text (any language, code, emoji) with a finite vocabulary and no unknown words, balancing vocabulary size and sequence length.`),corporate:c(`Estimar custo de uso de LLMs, dimensionar prompts e documentos para caber no contexto, comparar custo entre idiomas e definir limites de entrada em produtos.`,`Estimating LLM usage costs, sizing prompts and documents to fit the context, comparing cost across languages and setting input limits in products.`),algorithms:[{name:c(`BPE byte-level`,`Byte-level BPE`),text:c(`Fusões por ranking aplicadas aos bytes de cada pedaço, implementadas pela biblioteca gpt-tokenizer.`,`Rank-ordered merges applied to the bytes of each piece, implemented by the gpt-tokenizer library.`)},{name:c(`Pré-tokenização por regex`,`Regex pre-tokenization`),text:c(`A expressão regular do cl100k_base separa palavras, números (até 3 dígitos) e pontuação antes das fusões.`,`The cl100k_base regular expression splits words, numbers (up to 3 digits) and punctuation before merging.`)},{name:c(`Reagrupamento UTF-8`,`UTF-8 regrouping`),text:c(`Código próprio (token-pieces.ts) junta tokens cujo texto só é válido em conjunto, para mapear cada token à sua posição no texto.`,`Own code (token-pieces.ts) joins tokens whose text is only valid together, to map each token to its position in the text.`)}],limitations:[c(`Mostra um único tokenizador (cl100k_base); modelos de outros fornecedores tokenizam diferente.`,`It shows a single tokenizer (cl100k_base); other vendors’ models tokenize differently.`),c(`Não inclui os tokens extras que as APIs de chat acrescentam por mensagem.`,`It does not include the extra tokens chat APIs add per message.`),c(`Entrada limitada a 4 000 caracteres para manter a visualização fluida.`,`Input limited to 4,000 characters to keep the view smooth.`)],demoVsProduction:c(`A tokenização é real e idêntica à do cl100k_base. Em produção, conte tokens com o tokenizador do modelo que será usado (ou com o endpoint de contagem do fornecedor) e some a sobrecarga do formato de chat.`,`Tokenization is real and identical to cl100k_base. In production, count tokens with the tokenizer of the model you will use (or the vendor’s counting endpoint) and add the chat format overhead.`)};var le=[`list`];function de(l,m){if(l&1){let e=mD();Ei(0,`button`,11),zp(`click`,function(){let n=cu(e).$implicit,p=vD();return lu(p.setText(n.text))}),KD(1),Vc()}if(l&2){let e=m.$implicit,s=vD();Bv(),fh(s.i18n.t(e.label))}}function pe(l,m){if(l&1&&(Ei(0,`p`,16),KD(1),Vc()),l&2){vD();let e=aw(0);Bv(),fh(e.error)}}function me(l,m){if(l&1&&(Ei(0,`p`,17),KD(1),Vc()),l&2){vD();let e=aw(0);Bv(),fh(e.empty)}}function ue(l,m){if(l&1&&(Ei(0,`p`,18),KD(1),Vc()),l&2){vD();let e=aw(0);Bv(),fh(e.loading)}}function xe(l,m){if(l&1){let e=mD();Ei(0,`span`,27),zp(`click`,function(){let n=cu(e).$index,p=vD(2);return lu(p.select(n))}),KD(1),Vc()}if(l&2){let e=m.$implicit,s=m.$index,n=vD(2);BD(`tz-tok tz-c`+s%6),oh(`tz-on`,s===n.selected()),Hp(`tabindex`,s===n.selected()?0:-1)(`title`,`#`+s+` · ID `+e.ids.join(`, `)),Vp(`data-i`,s)(`aria-selected`,s===n.selected()),Bv(),fh(n.view()===`ids`?e.ids.join(` `):n.display(e.text))}}function be(l,m){if(l&1){let e=mD();Ei(0,`div`,25,1),zp(`keydown`,function(n){cu(e);let p=vD();return lu(p.onKey(n))}),lD(2,xe,2,9,`span`,26,aD),Vc()}if(l&2){let e=vD(),s=aw(0);Vp(`aria-label`,s.listLabel),Bv(2),uD(e.pieces())}}function ge(l,m){if(l&1&&(Ei(0,`p`,22),KD(1),Vc()),l&2){vD(2);let e=aw(0);Bv(),fh(e.multi)}}function he(l,m){if(l&1&&(Ei(0,`p`,28)(1,`span`),KD(2),Vc()(),Ei(3,`dl`,29)(4,`div`)(5,`dt`),KD(6),Vc(),Ei(7,`dd`),KD(8),Vc()(),Ei(9,`div`)(10,`dt`),KD(11),Vc(),Ei(12,`dd`),KD(13),Vc()(),Ei(14,`div`)(15,`dt`),KD(16),Vc(),Ei(17,`dd`),KD(18),Vc()()(),Ei(19,`p`,30),KD(20),Vc(),oD(21,ge,2,1,`p`,22),Ei(22,`p`,31),KD(23),Vc(),Ei(24,`p`,32),KD(25),Ei(26,`mark`,33),KD(27),Vc(),KD(28),Vc()),l&2){let e=m,s=vD(),n=aw(0);Bv(),BD(`tz-tok tz-c`+s.selected()%6),Bv(),fh(s.display(e.piece.text)),Bv(4),fh(n.id),Bv(2),fh(e.piece.ids.join(`, `)),Bv(3),fh(n.position),Bv(2),ph(``,e.piece.start,`–`,e.piece.end),Bv(3),fh(n.bytes),Bv(2),fh(e.piece.bytes),Bv(2),ph(``,n.hex,`: `,e.hex),Bv(),sD(e.piece.ids.length>1?21:-1),Bv(2),fh(n.inContext),Bv(2),fh(e.before),Bv(2),fh(e.piece.text),Bv(),fh(e.after)}}function fe(l,m){if(l&1&&(Ei(0,`p`,17),KD(1),Vc()),l&2){vD();let e=aw(0);Bv(),fh(e.empty)}}function ve(l,m){if(l&1){let e=mD();Ei(0,`tr`)(1,`td`)(2,`button`,38),zp(`click`,function(){let n=cu(e).$implicit,p=vD(2);return lu(p.setText(n.pt))}),KD(3),Vc()(),Ei(4,`td`,37),KD(5),Vc(),Ei(6,`td`,39)(7,`button`,38),zp(`click`,function(){let n=cu(e).$implicit,p=vD(2);return lu(p.setText(n.en))}),KD(8),Vc()(),Ei(9,`td`,37),KD(10),Vc(),Ei(11,`td`,37),KD(12),Vc()()}if(l&2){let e=m.$implicit;Bv(3),fh(e.pt),Bv(2),fh(e.ptTokens),Bv(3),fh(e.en),Bv(2),fh(e.enTokens),Bv(2),ph(``,e.ptTokens-e.enTokens>0?`+`:``,``,e.ptTokens-e.enTokens)}}function ke(l,m){if(l&1&&(Ei(0,`div`,24)(1,`table`,34)(2,`caption`),KD(3),Vc(),Ei(4,`thead`)(5,`tr`)(6,`th`,35),KD(7),Vc(),Ei(8,`th`,35),KD(9),Vc(),Ei(10,`th`,35),KD(11),Vc(),Ei(12,`th`,35),KD(13),Vc(),Ei(14,`th`,35),KD(15),Vc()()(),Ei(16,`tbody`),lD(17,ve,13,6,`tr`,null,aD),Vc(),Ei(19,`tfoot`)(20,`tr`)(21,`th`,36),KD(22),Vc(),Ei(23,`td`,37),KD(24),Vc(),Bp(25,`td`),Ei(26,`td`,37),KD(27),Vc(),Ei(28,`td`,37),KD(29),Vc()()()()()),l&2){let e=m;vD();let s=aw(0);Bv(3),fh(s.compareCaption),Bv(4),fh(s.sentencePt),Bv(2),fh(s.tokens),Bv(2),fh(s.sentenceEn),Bv(2),fh(s.tokens),Bv(2),fh(s.diff),Bv(2),uD(e.rows),Bv(5),fh(s.total),Bv(2),fh(e.pt),Bv(3),fh(e.en),Bv(2),fh(e.en?`+`+((e.pt/e.en-1)*100).toFixed(0)+`%`:``)}}function _e(l,m){if(l&1&&(Ei(0,`p`,16),KD(1),Vc()),l&2){vD();let e=aw(0);Bv(),fh(e.error)}}function Te(l,m){if(l&1&&(Ei(0,`p`,18),KD(1),Vc()),l&2){vD();let e=aw(0);Bv(),fh(e.loading)}}var ce=new TextEncoder;var Ve=(()=>{class l{constructor(){this.i18n=D$1(E),this.tokenizer=D$1(k),this.t=y(re),this.education=se,this.code=ae,this.snippets=oe,this.presets=ie,this.pairs=B,this.maxInput=D,this.tokenizerInfo=a,this.text=$o(q),this.view=$o(`text`),this.showSpaces=$o(!0),this.selected=$o(0),this.list=RP(`list`),this.result=y$1({params:()=>this.text(),loader:e=>this.tokenizer.tokenize(e)}),this.pieces=yw(()=>this.result.value()?.pieces??[]),this.tokenCount=yw(()=>this.pieces().reduce((e,s)=>e+s.ids.length,0)),this.stats=yw(()=>{let e=this.text(),s=[...e].length,n=this.tokenCount();return{chars:s,words:h(e).length,bytes:ce.encode(e).length,tokens:n,ratio:n?s/n:0}}),this.current=yw(()=>{let e=this.pieces(),s=e[Math.min(this.selected(),e.length-1)];if(!s)return null;let n=this.text(),p=Math.max(0,s.start-40),x=Math.min(n.length,s.end+40);return{piece:s,hex:[...ce.encode(s.text)].map(d=>d.toString(16).padStart(2,`0`).toUpperCase()).join(` `),before:(p>0?`…`:``)+n.slice(p,s.start),after:n.slice(s.end,x)+(x<n.length?`…`:``)}}),this.comparison=y$1({params:()=>B,loader:e=>M(this,null,function*(){let s=yield this.tokenizer.count(e.flatMap(d=>[d.pt,d.en])),n=e.map((d,b)=>G(F({},d),{ptTokens:s[2*b],enTokens:s[2*b+1]}));return{rows:n,pt:n.reduce((d,b)=>d+b.ptTokens,0),en:n.reduce((d,b)=>d+b.enTokens,0)}})}),this.summary=yw(()=>{let e=this.stats();return this.i18n.lang()===`en`?`${e.tokens} tokens for ${e.chars} characters.`:`${e.tokens} tokens para ${e.chars} caracteres.`})}setText(e){this.text.set(e.slice(0,D)),this.selected.set(0)}reset(){this.setText(q),this.view.set(`text`),this.showSpaces.set(!0)}display(e){return this.showSpaces()?e.replace(/ /g,`·`).replace(/\t/g,`→`).replace(/\n/g,`\u21B5
`):e}fromCaret(e){let s=e.selectionStart??0,n=this.pieces().findIndex(p=>s>=p.start&&s<p.end);n>=0&&this.selected.set(n)}select(e,s=!1){let n=this.pieces().length;if(!n)return;let p=Math.max(0,Math.min(n-1,e));this.selected.set(p),s&&queueMicrotask(()=>this.list()?.nativeElement.querySelector(`[data-i="${p}"]`)?.focus())}onKey(e){let s={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1};if(e.key in s)this.select(this.selected()+s[e.key],!0);else if(e.key===`Home`)this.select(0,!0);else if(e.key===`End`)this.select(this.pieces().length-1,!0);else return;e.preventDefault()}static{this.ɵfac=function(s){return new(s||l)}}static{this.ɵcmp=uI({type:l,selectors:[[`app-tokenization-lab`]],viewQuery:function(s,n){s&1&&Jp(n.list,le,5),s&2&&bD()},decls:80,vars:47,consts:[[`area`,``],[`list`,``],[`lab`,`tokenization`,3,`education`,`code`,`snippets`],[1,`lab-layout`],[1,`lab-panel`],[1,`lab-field`,`tz-input`],[1,`lab-h`],[`rows`,`5`,`aria-describedby`,`tz-hint`,3,`input`,`click`,`keyup`,`maxLength`,`value`],[`id`,`tz-hint`,1,`lab-note`],[`role`,`group`,1,`lab-row`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`],[1,`lab-row`,`tz-tools`],[1,`lab-h`,`tz-grow`],[1,`tz-check`],[`type`,`checkbox`,3,`change`,`checked`],[`role`,`alert`,1,`lab-error`],[1,`lab-note`],[`role`,`status`,1,`lab-note`],[`role`,`listbox`,1,`tz-tokens`],[`aria-live`,`polite`,1,`visually-hidden`],[1,`lab-stats`],[1,`ai-sim-note`],[1,`lab-panel`,`tz-compare`],[1,`lab-scroll`],[`role`,`listbox`,1,`tz-tokens`,3,`keydown`],[`role`,`option`,3,`class`,`tz-on`,`tabindex`,`title`],[`role`,`option`,3,`click`,`tabindex`,`title`],[1,`tz-big`],[1,`lab-stats`,`tz-detail`],[1,`lab-mono`,`tz-hex`],[1,`lab-sub`],[1,`lab-mono`,`tz-context`],[1,`ai-hit`],[1,`lab-table`],[`scope`,`col`],[`scope`,`row`],[1,`lab-mono`],[`type`,`button`,1,`tz-link`,3,`click`],[`lang`,`en`]],template:function(s,n){if(s&1){let p=mD();Dh(0),Ei(1,`app-ai-lab-page`,2)(2,`div`,3)(3,`section`,4)(4,`label`,5)(5,`span`,6),KD(6),Vc(),Ei(7,`textarea`,7,0),zp(`input`,function(){cu(p);let d=_D(8);return lu(n.setText(d.value))})(`click`,function(){cu(p);let d=_D(8);return lu(n.fromCaret(d))})(`keyup`,function(){cu(p);let d=_D(8);return lu(n.fromCaret(d))}),Vc()(),Ei(9,`p`,8),KD(10),Vc(),Ei(11,`div`,9),lD(12,de,2,1,`button`,10,aD),Ei(14,`button`,11),zp(`click`,function(){return n.setText(``)}),KD(15),Vc(),Ei(16,`button`,11),zp(`click`,function(){return n.reset()}),KD(17),Vc()(),Ei(18,`div`,12)(19,`h2`,13),KD(20),Vc(),Ei(21,`div`,9)(22,`button`,11),zp(`click`,function(){return n.view.set(`text`)}),KD(23),Vc(),Ei(24,`button`,11),zp(`click`,function(){return n.view.set(`ids`)}),KD(25),Vc()(),Ei(26,`label`,14)(27,`input`,15),zp(`change`,function(){return n.showSpaces.set(!n.showSpaces())}),Vc(),KD(28),Vc()(),oD(29,pe,2,1,`p`,16)(30,me,2,1,`p`,17)(31,ue,2,1,`p`,18)(32,be,4,1,`div`,19),Ei(33,`p`,20),KD(34),Vc(),Ei(35,`dl`,21)(36,`div`)(37,`dt`),KD(38),Vc(),Ei(39,`dd`),KD(40),Vc()(),Ei(41,`div`)(42,`dt`),KD(43),Vc(),Ei(44,`dd`),KD(45),Vc()(),Ei(46,`div`)(47,`dt`),KD(48),Vc(),Ei(49,`dd`),KD(50),Vc()(),Ei(51,`div`)(52,`dt`),KD(53),Vc(),Ei(54,`dd`),KD(55),Vc()(),Ei(56,`div`)(57,`dt`),KD(58),Vc(),Ei(59,`dd`),KD(60),Vc()()()(),Ei(61,`aside`,4)(62,`h2`,6),KD(63),Vc(),oD(64,he,29,17)(65,fe,2,1,`p`,17),Ei(66,`h2`,6),KD(67),Vc(),Ei(68,`p`,17),KD(69),Vc(),Ei(70,`p`,22),KD(71),Vc()()(),Ei(72,`section`,23)(73,`h2`,6),KD(74),Vc(),Ei(75,`p`,17),KD(76),Vc(),oD(77,ke,30,10,`div`,24)(78,_e,2,1,`p`,16)(79,Te,2,1,`p`,18),Vc()()}if(s&2){let p,x,d=sw(n.t()),b=n.stats();Bv(),Hp(`education`,n.education)(`code`,n.code)(`snippets`,n.snippets),Bv(2),Vp(`aria-label`,d.input),Bv(3),fh(d.input),Bv(),Hp(`maxLength`,n.maxInput)(`value`,n.text()),Bv(3),hh(``,d.inputHint,` (`,n.text().length,`/`,n.maxInput,`)`),Bv(),Vp(`aria-label`,d.presets),Bv(),uD(n.presets),Bv(3),fh(d.clear),Bv(2),fh(d.reset),Bv(3),fh(d.tokens),Bv(),Vp(`aria-label`,d.view),Bv(),oh(`lab-on`,n.view()===`text`),Vp(`aria-pressed`,n.view()===`text`),Bv(),fh(d.viewText),Bv(),oh(`lab-on`,n.view()===`ids`),Vp(`aria-pressed`,n.view()===`ids`),Bv(),fh(d.viewIds),Bv(2),Hp(`checked`,n.showSpaces()),Bv(),Wc(` `,d.showSpaces),Bv(),sD(n.result.error()?29:n.text()?n.result.hasValue()?32:31:30),Bv(5),fh(n.summary()),Bv(4),fh(d.tokens),Bv(2),fh(b.tokens),Bv(3),fh(d.chars),Bv(2),fh(b.chars),Bv(3),fh(d.words),Bv(2),fh(b.words),Bv(3),fh(d.bytes),Bv(2),fh(b.bytes),Bv(3),fh(d.ratio),Bv(2),fh(b.ratio.toFixed(2)),Bv(3),fh(d.selected),Bv(),sD((p=n.current())?64:65,p),Bv(3),fh(d.tokenizerTitle),Bv(2),fh(d.tokenizerText),Bv(2),fh(d.otherModels),Bv(),Vp(`aria-label`,d.compare),Bv(2),fh(d.compare),Bv(2),fh(d.compareText),Bv(),sD((x=n.comparison.value())?77:n.comparison.error()?78:79,x)}},dependencies:[de$1],styles:[`.tz-input[_ngcontent-%COMP%]   textarea[_ngcontent-%COMP%]{resize:vertical;font:.95rem/1.5 var(--%NS%font-mono)}.tz-tools[_ngcontent-%COMP%]{align-items:center}.tz-grow[_ngcontent-%COMP%]{flex:1 1 auto}.tz-check[_ngcontent-%COMP%]{display:inline-flex;gap:6px;align-items:center;font-size:.85rem;color:var(--%NS%text-soft)}.tz-tokens[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;gap:3px;max-height:340px;overflow:auto;padding:10px;border:1px solid var(--%NS%border);border-radius:var(--%NS%radius-sm);background:var(--%NS%surface-2);white-space:pre-wrap;font:.92rem/1.6 var(--%NS%font-mono)}.tz-tok[_ngcontent-%COMP%]{display:inline-block;padding:1px 3px;border-radius:4px;color:var(--%NS%heading);cursor:pointer;border:1px solid transparent;overflow-wrap:anywhere}.tz-c0[_ngcontent-%COMP%]{background:#3b82f633}.tz-c1[_ngcontent-%COMP%]{background:#22c55e38}.tz-c2[_ngcontent-%COMP%]{background:#eab30840}.tz-c3[_ngcontent-%COMP%]{background:#ec489933}.tz-c4[_ngcontent-%COMP%]{background:#8b5cf638}.tz-c5[_ngcontent-%COMP%]{background:#14b8a63d}.tz-on[_ngcontent-%COMP%]{border-color:var(--%NS%heading);box-shadow:0 0 0 2px var(--%NS%accent)}.tz-tok[_ngcontent-%COMP%]:focus-visible{outline:3px solid var(--%NS%accent);outline-offset:1px}.tz-big[_ngcontent-%COMP%]{margin:0;font:1.4rem var(--%NS%font-mono);white-space:pre-wrap}.tz-detail[_ngcontent-%COMP%]{grid-template-columns:repeat(auto-fill,minmax(90px,1fr))}.tz-hex[_ngcontent-%COMP%], .tz-context[_ngcontent-%COMP%]{margin:0;white-space:pre-wrap}.tz-compare[_ngcontent-%COMP%]{margin-top:20px}.tz-link[_ngcontent-%COMP%]{padding:0;border:0;background:none;color:var(--%NS%accent);text-align:left;font:inherit;cursor:pointer;text-decoration:underline;text-underline-offset:2px}`]})}}return l})();export{Ve as TokenizationLabComponent};