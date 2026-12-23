import{n as G,t as F$1}from"./chunk-C32wltt9.js";import{A as Ei,Bt as Vc,Dr as yw,Jn as ph,Kn as oD,Ln as lu,Pn as lD,Q as KD,S as D$1,U as Hp,Ut as Vp,Vn as mh,Wt as Wc,cr as uI,g as Bv,gn as fh,kr as zp,l as BD,ln as cu,n as $o,nn as aw,nr as sD,pr as vD,qn as oh,rr as sw,sn as cD,sr as uD,v as Ce$1,w as Dh,zn as mD}from"./chunk-BhHKj5N0.js";import{b as E$1}from"./main-OX5SE5H4.js";import{r as y}from"./chunk-D8z7MCwy.js";import{t as c}from"./chunk-BsT-ESt5.js";import{t as c$1}from"./chunk-Dk8FW0gT.js";import"./chunk-Dl7ELTkV.js";import{a as v$1,i as b,r as _$1}from"./chunk-DeijdCbu.js";import{a as m,i,n as d,r as h}from"./chunk-eAB7o4Bu.js";import"./chunk-ZZMtfnzm.js";import{t as de}from"./chunk-BN_WyNdV.js";import{r as _$2}from"./chunk-C4Km4l0J.js";var he={planner:{file:`src/app/ai-playground/labs/agent-lab/agent.engine.ts`,code:`/** Planejador por regras (sem LLM): o primeiro cen\xE1rio com um termo-chave presente no objetivo define o plano */
export function plan(goal: string): Scenario | null {
  const tokens = new Set(words(stripAccents(goal.toLowerCase())));
  return SCENARIOS.find((s) => s.keywords.some((k) => tokens.has(k))) ?? null;
}`},"state-machine":{file:`src/app/ai-playground/labs/agent-lab/agent.engine.ts`,code:`/** Uma transi\xE7\xE3o da m\xE1quina de estados; fun\xE7\xE3o pura: devolve um novo AgentRun */
export function step(run: AgentRun, config: AgentConfig, random: () => number): AgentRun {
  if (isFinished(run)) return run;
  const r: AgentRun = { ...run, log: [...run.log], statuses: [...run.statuses], metrics: { ...run.metrics } };
  const log = (state: AgentState, text: L, kind: LogEntry['kind'] = 'info') => r.log.push({ n: r.log.length + 1, state, text, kind });
  const current: PlanStep | undefined = r.scenario?.steps[r.stepIndex];
  const fail = (reason: L) => {
    r.state = 'failed';
    r.failure = reason;
    if (current) r.statuses[r.stepIndex] = 'failed';
    log('failed', reason, 'error');
  };

  switch (r.state) {
    case 'goal':
      log('goal', l(\`Objetivo recebido: \u201C\${r.goal}\u201D\`, \`Goal received: \u201C\${r.goal}\u201D\`));
      r.state = 'planning';
      break;
    case 'planning': {
      r.scenario = plan(r.goal);
      if (!r.scenario) {
        fail(l('Nenhuma regra de planejamento corresponde ao objetivo (o agente n\xE3o \u201Centende\u201D texto livre).', 'No planning rule matches the goal (the agent does not \u201Cunderstand\u201D free text).'));
        break;
      }
      r.statuses = r.scenario.steps.map(() => 'pending');
      log('planning', l(\`Regra \u201C\${r.scenario.keywords.join(' | ')}\u201D \u2192 plano \u201C\${r.scenario.name.pt}\u201D com \${r.scenario.steps.length} passos\`, \`Rule \u201C\${r.scenario.keywords.join(' | ')}\u201D \u2192 plan \u201C\${r.scenario.name.en}\u201D with \${r.scenario.steps.length} steps\`));
      r.state = 'select';
      break;
    }
    case 'select': {
      const s = current!;
      r.call = s.input(r.memory, r.lang);
      r.statuses[r.stepIndex] = 'running';
      log('select', l(\`Passo \${r.stepIndex + 1} (\${s.purpose.pt}): ferramenta \u201C\${s.tool}\u201D escolhida pelo plano \u2192 \${display(r.call)}\`, \`Step \${r.stepIndex + 1} (\${s.purpose.en}): tool \u201C\${s.tool}\u201D chosen by the plan \u2192 \${display(r.call)}\`), 'tool');
      r.state = 'execute';
      break;
    }
    case 'execute': {
      if (r.iterations >= config.maxIterations) {
        fail(l(\`Limite de \${config.maxIterations} itera\xE7\xF5es atingido.\`, \`Limit of \${config.maxIterations} iterations reached.\`));
        break;
      }
      r.iterations++;
      r.metrics.toolCalls++;
      const call = r.call!;
      if (config.unavailable === call.tool || random() < config.failureRate) {
        r.metrics.failures++;
        r.observation = { ok: false, summary: config.unavailable === call.tool ? 'ToolUnavailable (503)' : 'Timeout' };
      } else {
        try {
          const result = runTool(call, r.lang);
          r.observation = { ok: true, result, summary: current!.summarize(result, r.lang) };
        } catch (e) {
          r.metrics.failures++;
          r.observation = { ok: false, summary: e instanceof Error ? e.message : 'error' };
        }
      }
      log('execute', l(\`Executando \${display(call)}\`, \`Running \${display(call)}\`), 'tool');
      r.state = 'observe';
      break;
    }
    case 'observe': {
      const o = r.observation!;
      log('observe', o.ok ? l(\`Observa\xE7\xE3o: \${o.summary}\`, \`Observation: \${o.summary}\`) : l(\`Falha simulada: \${o.summary}\`, \`Simulated failure: \${o.summary}\`), o.ok ? 'ok' : 'error');
      r.state = 'evaluate';
      break;
    }
    case 'evaluate': {
      const s = current!;
      const o = r.observation!;
      if (o.ok && s.check(o.result)) {
        r.memory = { ...r.memory, [s.id]: o.result };
        r.statuses[r.stepIndex] = 'done';
        log('evaluate', l(\`Crit\xE9rio do passo \${r.stepIndex + 1} atendido.\`, \`Step \${r.stepIndex + 1} criterion met.\`), 'ok');
        r.stepIndex++;
        r.attempt = 0;
        if (r.stepIndex < r.scenario!.steps.length) r.state = 'select';
        else {
          r.state = 'done';
          r.conclusion = r.scenario!.conclude(r.memory, r.lang);
          log('done', l('Todos os passos conclu\xEDdos: resposta montada a partir das observa\xE7\xF5es.', 'All steps completed: answer built from the observations.'), 'ok');
        }
      } else if (r.attempt < config.retries) {
        r.attempt++;
        r.metrics.retries++;
        log('evaluate', l(\`Resultado insuficiente: nova tentativa \${r.attempt}/\${config.retries}.\`, \`Insufficient result: retry \${r.attempt}/\${config.retries}.\`), 'error');
        r.state = 'execute';
      } else {
        fail(l(\`Passo \${r.stepIndex + 1} falhou ap\xF3s \${config.retries} retentativa(s).\`, \`Step \${r.stepIndex + 1} failed after \${config.retries} retr\${config.retries === 1 ? 'y' : 'ies'}.\`));
      }
      break;
    }
  }
  return r;
}`},"tool-search":{file:`src/app/ai-playground/labs/agent-lab/agent.tools.ts`,code:`export function search(query: string, lang: AgentLang, k = 2): SearchHit[] {
  const docs = ARTICLES.map((a) => terms(\`\${a.title[lang]} \${a.text[lang]}\`));
  const model = fitTfIdf(docs);
  const q = vectorize(model, terms(query));
  return ARTICLES.map((a, i) => ({ id: a.id, title: a.title[lang], score: cosine(q, vectorize(model, docs[i])) }))
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}`},"tool-document":{file:`src/app/ai-playground/labs/agent-lab/agent.tools.ts`,code:`export function analyzeDocument(id: string, lang: AgentLang): DocumentAnalysis {
  const doc = DOCUMENTS[id];
  if (!doc) throw new Error('document-not-found');
  const text = doc[lang];
  const num = (s: string) => Number(lang === 'pt' ? s.replace(/\\./g, '').replace(',', '.') : s.replace(/,/g, ''));
  const amounts = [...text.matchAll(/R\\$\\s?([\\d.,]+\\d)/g)].map((m) => num(m[1]));
  const percentages = [...text.matchAll(/([\\d.,]+)\\s?%/g)].map((m) => num(m[1]));
  const freq = new Map<string, number>();
  for (const t of terms(text)) if (!/\\d/.test(t)) freq.set(t, (freq.get(t) ?? 0) + 1);
  const keyTerms = [...freq].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5).map(([t]) => t);
  return { words: text.split(/\\s+/).length, sentences: sentences(text).length, amounts, percentages, keyTerms };
}`},"tool-data":{file:`src/app/ai-playground/labs/agent-lab/agent.tools.ts`,code:`/** Consulta em mem\xF3ria: filtro por igualdade, agrupamento com contagem ou soma de uma coluna */
export function queryData(q: DataQuery): Row[] {
  const table = TABLES[q.table];
  if (!table) throw new Error('table-not-found');
  const rows = table.filter((r) => Object.entries(q.where ?? {}).every(([k, v]) => r[k] === v));
  if (q.groupBy) {
    const groups = new Map<string | number, number>();
    for (const r of rows) groups.set(r[q.groupBy], (groups.get(r[q.groupBy]) ?? 0) + (q.sum ? Number(r[q.sum]) : 1));
    return [...groups].map(([key, value]) => ({ [q.groupBy!]: key, [q.sum ?? 'count']: value })).sort((a, b) => Number(b[q.sum ?? 'count']) - Number(a[q.sum ?? 'count']));
  }
  if (q.sum) return [{ [q.sum]: rows.reduce((s, r) => s + Number(r[q.sum!]), 0) }];
  return rows;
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
}`}};var be={goal:c(`Objetivo`,`Goal`),planning:c(`Planejamento`,`Planning`),select:c(`Seleção de ferramenta`,`Tool selection`),execute:c(`Execução`,`Execution`),observe:c(`Observação`,`Observation`),evaluate:c(`Avaliação`,`Evaluation`),done:c(`Conclusão`,`Conclusion`),failed:c(`Falhou`,`Failed`)};var ve=[{id:`state-machine`,title:c(`Máquina de estados do agente (agent.engine.ts)`,`Agent state machine (agent.engine.ts)`)},{id:`planner`,title:c(`Planejador por regras (agent.engine.ts)`,`Rule-based planner (agent.engine.ts)`)},{id:`tool-search`,title:c(`Ferramenta de busca (agent.tools.ts)`,`Search tool (agent.tools.ts)`)},{id:`tool-data`,title:c(`Ferramenta de consulta de dados (agent.tools.ts)`,`Data query tool (agent.tools.ts)`)},{id:`tool-document`,title:c(`Ferramenta de análise de documento (agent.tools.ts)`,`Document analysis tool (agent.tools.ts)`)}];var ye={noLlm:c(`Sem LLM`,`No LLM`),noLlmText:c(`o planejamento é feito por regras determinísticas (termos-chave → plano fixo). As ferramentas executam código real sobre dados fictícios; as falhas são simuladas.`,`planning uses deterministic rules (keywords → fixed plan). Tools run real code on fictional data; failures are simulated.`),goal:c(`Objetivo`,`Goal`),scenarios:c(`Cenários`,`Scenarios`),goalHint:c(`Você pode editar o objetivo: o planejador procura termos-chave; sem correspondência, o agente falha no planejamento.`,`You can edit the goal: the planner looks for keywords; with no match, the agent fails at planning.`),settings:c(`Configuração`,`Settings`),failureRate:c(`Taxa de falha simulada`,`Simulated failure rate`),retries:c(`Retentativas por passo`,`Retries per step`),maxIterations:c(`Limite de iterações`,`Iteration limit`),unavailable:c(`Ferramenta indisponível`,`Unavailable tool`),none:c(`nenhuma`,`none`),seed:c(`Semente`,`Seed`),step:c(`Próximo passo`,`Next step`),auto:c(`Executar automaticamente`,`Run automatically`),pause:c(`Pausar`,`Pause`),finish:c(`Executar até o fim`,`Run to the end`),reset:c(`Reiniciar`,`Reset`),flow:c(`Fluxo de execução`,`Execution flow`),loop:c(`↺ próximo passo ou retentativa volta à seleção/execução`,`↺ next step or retry returns to selection/execution`),current:c(`Estado atual`,`Current state`),stepOf:c(`Passo`,`Step`),attempt:c(`Tentativa`,`Attempt`),call:c(`Chamada`,`Call`),observation:c(`Observação`,`Observation`),plan:c(`Plano`,`Plan`),noPlan:c(`O plano aparece depois da etapa de planejamento.`,`The plan appears after the planning stage.`),status:c(`situação`,`status`),pending:c(`pendente`,`pending`),running:c(`em execução`,`running`),doneStatus:c(`concluído`,`done`),failedStatus:c(`falhou`,`failed`),metrics:c(`Métricas`,`Metrics`),iterations:c(`Iterações`,`Iterations`),toolCalls:c(`Chamadas de ferramenta`,`Tool calls`),failures:c(`Falhas`,`Failures`),retriesDone:c(`Retentativas`,`Retries`),success:c(`Sucesso das chamadas`,`Call success`),log:c(`Histórico de ações`,`Action history`),emptyLog:c(`Use “Próximo passo” ou “Executar automaticamente”.`,`Use “Next step” or “Run automatically”.`),conclusion:c(`Conclusão do agente`,`Agent conclusion`),conclusionNote:c(`Texto montado por modelo de frase a partir das observações (não gerado por IA).`,`Text assembled from a sentence template using the observations (not AI-generated).`),failed:c(`Execução interrompida`,`Execution stopped`),tools:c(`Ferramentas disponíveis`,`Available tools`)};var ke={steps:[c(`Escolha um dos quatro cenários (ou edite o objetivo).`,`Pick one of the four scenarios (or edit the goal).`),c(`Avance passo a passo para ver cada transição da máquina de estados, ou execute automaticamente.`,`Step through each state machine transition, or run automatically.`),c(`Aumente a taxa de falha ou torne uma ferramenta indisponível e observe retentativas, limite de iterações e falhas.`,`Raise the failure rate or make a tool unavailable and watch retries, the iteration limit and failures.`),c(`Acompanhe o histórico, as métricas e a conclusão montada a partir das observações.`,`Follow the history, the metrics and the conclusion built from the observations.`)],what:c(`Um agente de IA é um sistema que persegue um objetivo em ciclos: planeja, escolhe uma ferramenta, executa, observa o resultado e decide o próximo passo.`,`An AI agent is a system that pursues a goal in cycles: it plans, chooses a tool, runs it, observes the result and decides the next step.`),how:c(`Aqui o ciclo é uma máquina de estados explícita: Objetivo → Planejamento → Seleção de ferramenta → Execução → Observação → Avaliação, repetindo até a Conclusão. Em agentes reais, um LLM decide o plano e a ferramenta a cada volta (padrão ReAct); neste laboratório, essas decisões vêm de regras fixas, para que cada transição seja previsível e auditável.`,`Here the loop is an explicit state machine: Goal → Planning → Tool selection → Execution → Observation → Evaluation, repeating until the Conclusion. In real agents an LLM decides the plan and the tool on every turn (the ReAct pattern); in this lab those decisions come from fixed rules, so each transition is predictable and auditable.`),where:c(`Assistentes que consultam sistemas internos, automação de suporte, copilotos de código, investigação de incidentes e fluxos de pesquisa.`,`Assistants that query internal systems, support automation, coding copilots, incident investigation and research workflows.`),problem:c(`Tarefas de vários passos exigem buscar dados em fontes diferentes, combinar resultados e lidar com falhas; o ciclo agente organiza isso.`,`Multi-step tasks require fetching data from different sources, combining results and handling failures; the agent loop organizes that.`),corporate:c(`Triagem de incidentes, conciliação de documentos, consultas a ERPs/CRMs, preparação de relatórios e planejamento operacional, com limites, auditoria e aprovação humana.`,`Incident triage, document reconciliation, ERP/CRM lookups, report preparation and operational planning, with limits, auditing and human approval.`),algorithms:[{name:c(`Máquina de estados finita`,`Finite state machine`),text:c(`Função pura step(run) → run: cada transição gera um novo estado e uma entrada no histórico.`,`Pure function step(run) → run: each transition produces a new state and a history entry.`)},{name:c(`Planejamento por regras`,`Rule-based planning`),text:c(`Correspondência de termos-chave normalizados no objetivo com planos predefinidos.`,`Matching normalized keywords in the goal against predefined plans.`)},{name:c(`Retentativa com limite`,`Bounded retry`),text:c(`Falhas e resultados insuficientes são repetidos até N vezes; um limite global de iterações impede laços infinitos.`,`Failures and insufficient results are retried up to N times; a global iteration limit prevents infinite loops.`)},{name:c(`Ferramentas`,`Tools`),text:c(`Busca TF-IDF, avaliador de expressões sem eval, extração por expressões regulares e consulta com filtro/agrupamento.`,`TF-IDF search, an eval-free expression evaluator, regex extraction and a filter/group query.`)}],limitations:[c(`Não há raciocínio: objetivos fora das regras não são atendidos, e o plano não se adapta às observações.`,`There is no reasoning: goals outside the rules are not handled, and the plan does not adapt to observations.`),c(`Dados e documentos são fictícios e pequenos; falhas são sorteadas, não reais.`,`Data and documents are fictional and small; failures are random draws, not real ones.`),c(`A conclusão é um modelo de frase preenchido, não um texto gerado.`,`The conclusion is a filled sentence template, not generated text.`)],demoVsProduction:c(`Em produção, um LLM com chamada de ferramentas (function calling) escolhe ações a cada ciclo; o código ao redor continua sendo esta máquina de estados: limites de iterações e custo, retentativas com backoff, validação das entradas das ferramentas, permissões, registro de auditoria e aprovação humana para ações sensíveis.`,`In production, an LLM with tool calling (function calling) picks actions on each loop; the surrounding code is still this state machine: iteration and cost limits, retries with backoff, tool input validation, permissions, audit logging and human approval for sensitive actions.`)};var z=[{id:`search`,name:c(`busca`,`search`),description:c(`Busca TF-IDF na base de conhecimento fictícia.`,`TF-IDF search in the fictional knowledge base.`)},{id:`calculator`,name:c(`calculadora`,`calculator`),description:c(`Avalia expressões aritméticas com um parser seguro (sem eval).`,`Evaluates arithmetic expressions with a safe parser (no eval).`)},{id:`document`,name:c(`análise de documento`,`document analysis`),description:c(`Conta palavras e frases, extrai valores, percentuais e termos-chave.`,`Counts words and sentences, extracts amounts, percentages and key terms.`)},{id:`data`,name:c(`consulta de dados`,`data query`),description:c(`Filtra, agrupa e soma tabelas em memória.`,`Filters, groups and sums in-memory tables.`)}];var Ce=[{id:`kb-pool`,title:c(`Runbook: pool de conexões esgotado`,`Runbook: connection pool exhausted`),text:c(`Erros 500 com timeout de conexão indicam pool de conexões esgotado. Verifique o tamanho do pool, consultas lentas e vazamento de conexões após deploy. Ação imediata: rollback da versão ou aumento temporário do pool.`,`500 errors with connection timeouts indicate an exhausted connection pool. Check the pool size, slow queries and connection leaks after a deployment. Immediate action: roll back the version or temporarily increase the pool.`)},{id:`kb-gateway`,title:c(`Runbook: timeout no gateway de cartão`,`Runbook: card gateway timeout`),text:c(`Timeouts no gateway de cartão externo geram erros 502 e 504. Ative o circuit breaker e a fila de reprocessamento.`,`Timeouts in the external card gateway cause 502 and 504 errors. Enable the circuit breaker and the retry queue.`)},{id:`kb-kafka`,title:c(`Kafka: visão geral`,`Kafka: overview`),text:c(`Kafka é um log distribuído particionado, com alta vazão, retenção configurável e reprocessamento de eventos. Indicado para streaming e event sourcing; exige mais operação.`,`Kafka is a partitioned distributed log, with high throughput, configurable retention and event replay. Suited to streaming and event sourcing; requires more operations work.`)},{id:`kb-rabbit`,title:c(`RabbitMQ: visão geral`,`RabbitMQ: overview`),text:c(`RabbitMQ é um broker de mensagens com filas, roteamento flexível por exchanges e confirmação por mensagem. Indicado para filas de tarefas e integração; vazão menor que a do Kafka.`,`RabbitMQ is a message broker with queues, flexible exchange routing and per-message acknowledgment. Suited to task queues and integration; lower throughput than Kafka.`)},{id:`kb-sprint`,title:c(`Guia de planejamento de sprint`,`Sprint planning guide`),text:c(`Selecione tarefas por prioridade até atingir a capacidade da equipe em pontos. Deixe 10% da capacidade livre para imprevistos.`,`Select tasks by priority until the team capacity in points is reached. Keep 10% of the capacity free for the unexpected.`)}];function Se(e,o,a=2){let t=Ce.map(u=>d(`${u.title[o]} ${u.text[o]}`)),i=b(t),s=_$1(i,d(e));return Ce.map((u,m)=>({id:u.id,title:u.title[o],score:v$1(s,_$1(i,t[m]))})).filter(u=>u.score>0).sort((u,m)=>m.score-u.score).slice(0,a)}function _e(e){let o=_$2(e,{});if(typeof o!=`number`||!Number.isFinite(o))throw new Error(`not-a-number`);return Math.round(o*100)/100}var Ne={"contrato-001":c(`Contrato CT-001 (fictício) de prestação de serviços de suporte entre Nimbus Systems e Cliente Exemplo. Cláusula 3: o valor mensal é de R$ 12.500. Cláusula 5: o valor será reajustado em 4,5% a cada 12 meses. Cláusula 8: a rescisão antecipada exige aviso de 60 dias.`,`Contract CT-001 (fictional) for support services between Nimbus Systems and Sample Client. Clause 3: the monthly fee is R$ 12,500. Clause 5: the fee will be adjusted by 4.5% every 12 months. Clause 8: early termination requires 60 days’ notice.`)};function $e(e,o){let a=Ne[e];if(!a)throw new Error(`document-not-found`);let t=a[o],i=f=>Number(o===`pt`?f.replace(/\./g,``).replace(`,`,`.`):f.replace(/,/g,``)),s=[...t.matchAll(/R\$\s?([\d.,]+\d)/g)].map(f=>i(f[1])),u=[...t.matchAll(/([\d.,]+)\s?%/g)].map(f=>i(f[1])),m$1=new Map;for(let f of d(t))/\d/.test(f)||m$1.set(f,(m$1.get(f)??0)+1);let b=[...m$1].sort((f,ee)=>ee[1]-f[1]||f[0].localeCompare(ee[0])).slice(0,5).map(([f])=>f);return{words:t.split(/\s+/).length,sentences:m(t).length,amounts:s,percentages:u,keyTerms:b}}var X={incidents:[...Array.from({length:7},(e,o)=>({id:`INC-${101+o}`,service:`payments`,cause:`db-pool-exhausted`,status:500})),{id:`INC-108`,service:`payments`,cause:`card-gateway-timeout`,status:504},{id:`INC-109`,service:`payments`,cause:`card-gateway-timeout`,status:504},{id:`INC-110`,service:`orders`,cause:`db-pool-exhausted`,status:500},{id:`INC-111`,service:`catalog`,cause:`cache-miss-storm`,status:503}],deploys:[{service:`payments`,version:`v2.13`,day:`2026-12-14`},{service:`payments`,version:`v2.14`,day:`2026-12-18`},{service:`orders`,version:`v5.2`,day:`2026-12-17`}],benchmarks:[{broker:`kafka`,throughput:82e4,latencyMs:18},{broker:`rabbitmq`,throughput:46e3,latencyMs:4}],tasks:[{id:`T-1`,title:`API de pagamentos PIX`,status:`pending`,priority:1,points:13},{id:`T-2`,title:`Correção do pool de conexões`,status:`pending`,priority:1,points:5},{id:`T-3`,title:`Painel de métricas`,status:`pending`,priority:2,points:8},{id:`T-4`,title:`Testes de contrato`,status:`pending`,priority:2,points:5},{id:`T-5`,title:`Migração de logs`,status:`pending`,priority:3,points:8},{id:`T-6`,title:`Revisão de acessos`,status:`pending`,priority:3,points:8},{id:`T-7`,title:`Atualizar dependências`,status:`done`,priority:2,points:3}],team:[{member:`Dev A`,points:10},{member:`Dev B`,points:10},{member:`Dev C`,points:8},{member:`Dev D`,points:6}]};function Ie(e){let o=X[e.table];if(!o)throw new Error(`table-not-found`);let a=o.filter(t=>Object.entries(e.where??{}).every(([i,s])=>t[i]===s));if(e.groupBy){let t=new Map;for(let i of a)t.set(i[e.groupBy],(t.get(i[e.groupBy])??0)+(e.sum?Number(i[e.sum]):1));return[...t].map(([i,s])=>({[e.groupBy]:i,[e.sum??`count`]:s})).sort((i,s)=>Number(s[e.sum??`count`])-Number(i[e.sum??`count`]))}return e.sum?[{[e.sum]:a.reduce((t,i)=>t+Number(i[e.sum]),0)}]:a}function we(e){let o=Object.entries(e.where??{}).map(([t,i])=>`${t} = ${JSON.stringify(i)}`).join(` AND `);return`SELECT ${e.groupBy?`${e.groupBy}, ${e.sum?`SUM(${e.sum})`:`COUNT(*)`}`:e.sum?`SUM(${e.sum})`:`*`} FROM ${e.table}${o?` WHERE ${o}`:``}${e.groupBy?` GROUP BY ${e.groupBy}`:``}`}var E=e=>e.tool===`search`?`search("${e.query}")`:e.tool===`calculator`?`calculator("${e.expression}")`:e.tool===`document`?`analyze_document("${e.id}")`:`query_data("${we(e.query)}")`;var L=(e,o)=>`R$ ${e.toLocaleString(o===`pt`?`pt-BR`:`en-US`,{minimumFractionDigits:2,maximumFractionDigits:2})}`;var Me=(e,o)=>`${e.toLocaleString(o===`pt`?`pt-BR`:`en-US`)}%`;var T=(e,o,a)=>e===`pt`?o:a;var Te=e=>e;var v=e=>e;var _=e=>Array.isArray(e)&&e.length>0;var D=e=>typeof e==`number`&&Number.isFinite(e);var F=(e,o)=>Te(e).map(a=>`${a.title} (${(a.score*100).toFixed(0)}%)`).join(`; `)||T(o,`nenhum resultado`,`no results`);var B=e=>v(e).map(o=>Object.values(o).join(` · `)).slice(0,4).join(` | `);function Pe(e){let o=Math.floor(e*.9),a=X.tasks.filter(s=>s.status===`pending`).sort((s,u)=>Number(s.priority)-Number(u.priority)||String(s.id).localeCompare(String(u.id))),t=[],i=0;for(let s of a)i+Number(s.points)>o||(t.push(String(s.id)),i+=Number(s.points));return{ids:t,points:i}}var R=[{id:`documents`,name:c(`Análise de documentos`,`Document analysis`),goal:c(`Analisar o contrato CT-001 e calcular o valor anual com reajuste`,`Analyze contract CT-001 and compute the yearly amount with the adjustment`),keywords:[`contrato`,`contract`,`documento`,`document`],steps:[{id:`read`,tool:`document`,purpose:c(`Ler o contrato e extrair valores`,`Read the contract and extract amounts`),input:()=>({tool:`document`,id:`contrato-001`}),check:e=>e.amounts.length>0,summarize:(e,o)=>{let a=e;return T(o,`${a.words} palavras, ${a.sentences} frases; valores: ${a.amounts.join(`, `)}; percentuais: ${a.percentages.join(`, `)}; termos: ${a.keyTerms.join(`, `)}`,`${a.words} words, ${a.sentences} sentences; amounts: ${a.amounts.join(`, `)}; percentages: ${a.percentages.join(`, `)}; terms: ${a.keyTerms.join(`, `)}`)}},{id:`annual`,tool:`calculator`,purpose:c(`Calcular o valor anual`,`Compute the yearly amount`),input:e=>({tool:`calculator`,expression:`${e.read.amounts[0]} * 12`}),check:D,summarize:e=>String(e)},{id:`adjusted`,tool:`calculator`,purpose:c(`Aplicar o reajuste do ano seguinte`,`Apply next year’s adjustment`),input:e=>({tool:`calculator`,expression:`${e.annual} * (1 + ${e.read.percentages[0]} / 100)`}),check:D,summarize:e=>String(e)}],conclude:(e,o)=>{let a=e.read;return T(o,`O contrato CT-001 prev\xEA ${L(a.amounts[0],o)} por m\xEAs, ou seja, ${L(e.annual,o)} por ano. Com o reajuste de ${Me(a.percentages[0],o)} da cl\xE1usula 5, o ano seguinte custar\xE1 ${L(e.adjusted,o)}.`,`Contract CT-001 sets ${L(a.amounts[0],o)} per month, i.e. ${L(e.annual,o)} per year. With clause 5\u2019s ${Me(a.percentages[0],o)} adjustment, the next year will cost ${L(e.adjusted,o)}.`)}},{id:`incident`,name:c(`Investigação de incidente`,`Incident investigation`),goal:c(`Investigar o incidente de erros 500 no serviço de pagamentos`,`Investigate the incident of 500 errors in the payments service`),keywords:[`incidente`,`incident`,`erro`,`erros`,`error`,`errors`,`falha`,`failure`],steps:[{id:`causes`,tool:`data`,purpose:c(`Agrupar incidentes do serviço por causa`,`Group the service’s incidents by cause`),input:()=>({tool:`data`,query:{table:`incidents`,where:{service:`payments`},groupBy:`cause`}}),check:_,summarize:B},{id:`runbook`,tool:`search`,purpose:c(`Buscar o runbook da causa principal`,`Look up the runbook for the main cause`),input:e=>({tool:`search`,query:String(v(e.causes)[0].cause).replace(/-/g,` `)}),check:_,summarize:F},{id:`deploys`,tool:`data`,purpose:c(`Verificar deploys recentes do serviço`,`Check the service’s recent deployments`),input:()=>({tool:`data`,query:{table:`deploys`,where:{service:`payments`}}}),check:_,summarize:B}],conclude:(e,o)=>{let a=v(e.causes)[0],t=v(e.causes).reduce((u,m)=>u+Number(m.count),0),i=v(e.deploys).at(-1),s=Te(e.runbook)[0];return T(o,`Causa prov\xE1vel: ${a.cause} (${a.count} de ${t} incidentes do servi\xE7o). O \xFAltimo deploy foi ${i.version} em ${i.day}, compat\xEDvel com vazamento de conex\xF5es. Refer\xEAncia: \u201C${s.title}\u201D \u2014 rollback da vers\xE3o ou aumento tempor\xE1rio do pool.`,`Probable cause: ${a.cause} (${a.count} of the service\u2019s ${t} incidents). The last deployment was ${i.version} on ${i.day}, consistent with a connection leak. Reference: \u201C${s.title}\u201D \u2014 roll back the version or temporarily increase the pool.`)}},{id:`research`,name:c(`Pesquisa e consolidação`,`Research and consolidation`),goal:c(`Pesquisar Kafka e RabbitMQ e consolidar uma recomendação de mensageria`,`Research Kafka and RabbitMQ and consolidate a messaging recommendation`),keywords:[`pesquisar`,`pesquisa`,`research`,`comparar`,`compare`,`consolidar`,`consolidate`],steps:[{id:`kafka`,tool:`search`,purpose:c(`Pesquisar Kafka`,`Research Kafka`),input:()=>({tool:`search`,query:`kafka`}),check:_,summarize:F},{id:`rabbit`,tool:`search`,purpose:c(`Pesquisar RabbitMQ`,`Research RabbitMQ`),input:()=>({tool:`search`,query:`rabbitmq`}),check:_,summarize:F},{id:`bench`,tool:`data`,purpose:c(`Consultar o benchmark interno (fictício)`,`Query the internal (fictional) benchmark`),input:()=>({tool:`data`,query:{table:`benchmarks`}}),check:e=>_(e)&&v(e).length===2,summarize:B},{id:`ratio`,tool:`calculator`,purpose:c(`Calcular a razão de vazão`,`Compute the throughput ratio`),input:e=>({tool:`calculator`,expression:`${v(e.bench)[0].throughput} / ${v(e.bench)[1].throughput}`}),check:D,summarize:e=>`${e}\xD7`}],conclude:(e,o)=>{let[a,t]=v(e.bench);return T(o,`Kafka teve vaz\xE3o ${e.ratio}\xD7 maior (${a.throughput} \xD7 ${t.throughput} msg/s) e reten\xE7\xE3o com reprocessamento; RabbitMQ teve lat\xEAncia menor (${t.latencyMs} ms \xD7 ${a.latencyMs} ms) e roteamento flex\xEDvel. Recomenda\xE7\xE3o por regra: Kafka para streaming de eventos de alto volume; RabbitMQ para filas de tarefas.`,`Kafka had ${e.ratio}\xD7 higher throughput (${a.throughput} vs ${t.throughput} msg/s) and retention with replay; RabbitMQ had lower latency (${t.latencyMs} ms vs ${a.latencyMs} ms) and flexible routing. Rule-based recommendation: Kafka for high-volume event streaming; RabbitMQ for task queues.`)}},{id:`planning`,name:c(`Planejamento de tarefas`,`Task planning`),goal:c(`Planejar a sprint com as tarefas pendentes dentro da capacidade da equipe`,`Plan the sprint with the pending tasks within the team’s capacity`),keywords:[`planejar`,`planejamento`,`plan`,`planning`,`sprint`,`tarefas`,`tasks`],steps:[{id:`pending`,tool:`data`,purpose:c(`Listar tarefas pendentes`,`List pending tasks`),input:()=>({tool:`data`,query:{table:`tasks`,where:{status:`pending`}}}),check:_,summarize:(e,o)=>T(o,`${v(e).length} tarefas pendentes`,`${v(e).length} pending tasks`)},{id:`capacity`,tool:`data`,purpose:c(`Somar a capacidade da equipe`,`Sum the team’s capacity`),input:()=>({tool:`data`,query:{table:`team`,sum:`points`}}),check:_,summarize:B},{id:`demand`,tool:`calculator`,purpose:c(`Somar os pontos pendentes`,`Sum the pending points`),input:e=>({tool:`calculator`,expression:v(e.pending).map(o=>o.points).join(` + `)}),check:D,summarize:e=>String(e)},{id:`guide`,tool:`search`,purpose:c(`Consultar o guia de planejamento`,`Look up the planning guide`),input:(e,o)=>({tool:`search`,query:o===`pt`?`planejamento sprint capacidade`:`sprint planning capacity`}),check:_,summarize:F}],conclude:(e,o)=>{let a=Number(v(e.capacity)[0].points),t=Pe(a);return T(o,`Demanda de ${e.demand} pontos para capacidade de ${a}. Pela regra do guia (prioridade, 10% de folga), a sprint inclui ${t.ids.join(`, `)} (${t.points} pontos); as demais tarefas voltam para o backlog.`,`Demand of ${e.demand} points for a capacity of ${a}. Following the guide\u2019s rule (priority, 10% slack), the sprint includes ${t.ids.join(`, `)} (${t.points} points); the other tasks go back to the backlog.`)}}];var Ee=[`goal`,`planning`,`select`,`execute`,`observe`,`evaluate`,`done`];var U={maxGoal:200,maxRetries:3,minIterations:3,maxIterations:20,maxFailureRate:.6};function Le(e,o){return{goal:e.trim().slice(0,U.maxGoal),lang:o,state:`goal`,scenario:null,stepIndex:0,attempt:0,iterations:0,statuses:[],memory:{},call:null,observation:null,log:[],metrics:{toolCalls:0,failures:0,retries:0},conclusion:null,failure:null}}function Re(e){let o=new Set(h(i(e.toLowerCase())));return R.find(a=>a.keywords.some(t=>o.has(t)))??null}function Oe(e,o){switch(e.tool){case`search`:return Se(e.query,o);case`calculator`:return _e(e.expression);case`document`:return $e(e.id,o);case`data`:return Ie(e.query)}}var K=e=>e.state===`done`||e.state===`failed`;function Z(e,o,a){if(K(e))return e;let t=G(F$1({},e),{log:[...e.log],statuses:[...e.statuses],metrics:F$1({},e.metrics)}),i=(m,b,f=`info`)=>t.log.push({n:t.log.length+1,state:m,text:b,kind:f}),s=t.scenario?.steps[t.stepIndex],u=m=>{t.state=`failed`,t.failure=m,s&&(t.statuses[t.stepIndex]=`failed`),i(`failed`,m,`error`)};switch(t.state){case`goal`:i(`goal`,c(`Objetivo recebido: \u201C${t.goal}\u201D`,`Goal received: \u201C${t.goal}\u201D`)),t.state=`planning`;break;case`planning`:if(t.scenario=Re(t.goal),!t.scenario){u(c(`Nenhuma regra de planejamento corresponde ao objetivo (o agente não “entende” texto livre).`,`No planning rule matches the goal (the agent does not “understand” free text).`));break}t.statuses=t.scenario.steps.map(()=>`pending`),i(`planning`,c(`Regra \u201C${t.scenario.keywords.join(` | `)}\u201D \u2192 plano \u201C${t.scenario.name.pt}\u201D com ${t.scenario.steps.length} passos`,`Rule \u201C${t.scenario.keywords.join(` | `)}\u201D \u2192 plan \u201C${t.scenario.name.en}\u201D with ${t.scenario.steps.length} steps`)),t.state=`select`;break;case`select`:{let m=s;t.call=m.input(t.memory,t.lang),t.statuses[t.stepIndex]=`running`,i(`select`,c(`Passo ${t.stepIndex+1} (${m.purpose.pt}): ferramenta \u201C${m.tool}\u201D escolhida pelo plano \u2192 ${E(t.call)}`,`Step ${t.stepIndex+1} (${m.purpose.en}): tool \u201C${m.tool}\u201D chosen by the plan \u2192 ${E(t.call)}`),`tool`),t.state=`execute`;break}case`execute`:{if(t.iterations>=o.maxIterations){u(c(`Limite de ${o.maxIterations} itera\xE7\xF5es atingido.`,`Limit of ${o.maxIterations} iterations reached.`));break}t.iterations++,t.metrics.toolCalls++;let m=t.call;if(o.unavailable===m.tool||a()<o.failureRate)t.metrics.failures++,t.observation={ok:!1,summary:o.unavailable===m.tool?`ToolUnavailable (503)`:`Timeout`};else try{let b=Oe(m,t.lang);t.observation={ok:!0,result:b,summary:s.summarize(b,t.lang)}}catch(b){t.metrics.failures++,t.observation={ok:!1,summary:b instanceof Error?b.message:`error`}}i(`execute`,c(`Executando ${E(m)}`,`Running ${E(m)}`),`tool`),t.state=`observe`;break}case`observe`:{let m=t.observation;i(`observe`,m.ok?c(`Observa\xE7\xE3o: ${m.summary}`,`Observation: ${m.summary}`):c(`Falha simulada: ${m.summary}`,`Simulated failure: ${m.summary}`),m.ok?`ok`:`error`),t.state=`evaluate`;break}case`evaluate`:{let m=s,b=t.observation;b.ok&&m.check(b.result)?(t.memory=G(F$1({},t.memory),{[m.id]:b.result}),t.statuses[t.stepIndex]=`done`,i(`evaluate`,c(`Crit\xE9rio do passo ${t.stepIndex+1} atendido.`,`Step ${t.stepIndex+1} criterion met.`),`ok`),t.stepIndex++,t.attempt=0,t.stepIndex<t.scenario.steps.length?t.state=`select`:(t.state=`done`,t.conclusion=t.scenario.conclude(t.memory,t.lang),i(`done`,c(`Todos os passos concluídos: resposta montada a partir das observações.`,`All steps completed: answer built from the observations.`),`ok`))):t.attempt<o.retries?(t.attempt++,t.metrics.retries++,i(`evaluate`,c(`Resultado insuficiente: nova tentativa ${t.attempt}/${o.retries}.`,`Insufficient result: retry ${t.attempt}/${o.retries}.`),`error`),t.state=`execute`):u(c(`Passo ${t.stepIndex+1} falhou ap\xF3s ${o.retries} retentativa(s).`,`Step ${t.stepIndex+1} failed after ${o.retries} retr${o.retries===1?`y`:`ies`}.`));break}}return t}function Ae(e,o,a){let t=e;for(let i=0;i<500&&!K(t);i++)t=Z(t,o,a);return t}var Q=(e,o)=>o.id;var je=(e,o)=>o.n;function qe(e,o){if(e&1){let a=mD();Ei(0,`button`,12),zp(`click`,function(){let i=cu(a).$implicit,s=vD();return lu(s.choose(i))}),KD(1),Vc()}if(e&2){let a=o.$implicit,t=vD();oh(`lab-on`,t.goal()===t.i18n.t(a.goal)),Vp(`aria-pressed`,t.goal()===t.i18n.t(a.goal)),Bv(),fh(t.i18n.t(a.name))}}function ze(e,o){if(e&1&&(Ei(0,`li`,37)(1,`span`,38),KD(2),Vc(),KD(3),Vc()),e&2){let a=o.$implicit,t=o.$index;vD();let i=aw(1),s=aw(2);oh(`ag-on`,i.state===a)(`ag-fail`,i.state===`failed`&&t===6),Vp(`aria-current`,i.state===a?`step`:null),Bv(2),fh(t+1),Bv(),Wc(``,i.state===`failed`&&t===6?s.failed:s[a],` `)}}function De(e,o){if(e&1&&KD(0),e&2){vD();let a=aw(0),t=aw(1);mh(` · `,a.stepOf,` `,t.stepIndex+1,`/`,t.scenario.steps.length,` · `,a.attempt,` `,t.attempt+1,` `)}}function Fe(e,o){if(e&1&&(Ei(0,`p`,20),KD(1),Vc()),e&2){let a=vD(),t=aw(0),i=aw(1);Bv(),ph(``,t.call,`: `,a.display(i.call))}}function Be(e,o){if(e&1&&(Ei(0,`p`,20),KD(1),Vc()),e&2){vD();let a=aw(0),t=aw(1);oh(`ag-err`,!t.observation.ok),Bv(),ph(``,a.observation,`: `,t.observation.summary)}}function Ue(e,o){if(e&1&&(Ei(0,`section`,22)(1,`h3`,18),KD(2),Vc(),Ei(3,`p`),KD(4),Vc(),Ei(5,`p`,16),KD(6),Vc()()),e&2){vD();let a=aw(0),t=aw(1);Vp(`aria-label`,a.conclusion),Bv(2),fh(a.conclusion),Bv(2),fh(t.conclusion),Bv(2),fh(a.conclusionNote)}}function Ke(e,o){if(e&1&&(Ei(0,`p`,23)(1,`strong`),KD(2),Vc(),KD(3),Vc()),e&2){let a=vD(),t=aw(0),i=aw(1);Bv(2),Wc(``,t.failed,`:`),Bv(),Wc(` `,a.i18n.t(i.failure))}}function Qe(e,o){if(e&1&&(Ei(0,`li`)(1,`span`,19),KD(2),Vc(),KD(3),Ei(4,`span`,40),KD(5),Vc()()),e&2){let a=o.$implicit,t=o.$index,i=vD(2),s=aw(1);BD(`ag-`+s.statuses[t]),Bv(2),fh(i.toolName(a.tool)),Bv(),Wc(` `,i.i18n.t(a.purpose),` `),Bv(2),fh(i.statusText()[s.statuses[t]])}}function Ge(e,o){if(e&1&&(Ei(0,`ol`,24),lD(1,Qe,6,5,`li`,39,Q),Vc()),e&2){vD();let a=aw(1);Bv(),uD(a.scenario.steps)}}function Ve(e,o){if(e&1&&(Ei(0,`p`,16),KD(1),Vc()),e&2){vD();let a=aw(0);Bv(),fh(a.noPlan)}}function He(e,o){if(e&1&&(Ei(0,`option`,31),KD(1),Vc()),e&2){let a=o.$implicit,t=vD();Hp(`value`,a.id),Bv(),fh(t.i18n.t(a.name))}}function Ye(e,o){if(e&1&&(Ei(0,`div`)(1,`dt`),KD(2),Vc(),Ei(3,`dd`),KD(4),Vc()()),e&2){let a=o.$implicit,t=vD();Bv(2),fh(t.i18n.t(a.name)),Bv(2),fh(t.i18n.t(a.description))}}function Je(e,o){if(e&1&&(Ei(0,`li`)(1,`span`,41),KD(2),Vc(),Ei(3,`span`,19),KD(4),Vc(),KD(5),Vc()),e&2){let a=o.$implicit,t=vD(2),i=aw(2);BD(`ag-`+a.kind),Bv(2),Wc(`#`,a.n),Bv(2),fh(i[a.state]),Bv(),Wc(` `,t.i18n.t(a.text))}}function We(e,o){if(e&1&&(Ei(0,`ol`,36),lD(1,Je,6,5,`li`,39,je),Vc()),e&2){vD();let a=aw(0),t=aw(1);Vp(`aria-label`,a.log),Bv(),uD(t.log)}}function Xe(e,o){if(e&1&&(Ei(0,`p`,16),KD(1),Vc()),e&2){vD();let a=aw(0);Bv(),fh(a.emptyLog)}}var Ze=650;var Et=(()=>{class e{constructor(){this.i18n=D$1(E$1),this.t=y(ye),this.stateNames=y(be),this.education=ke,this.code=ve,this.snippets=he,this.scenarios=R,this.tools=z,this.cycle=Ee,this.limits=U,this.display=E,this.goal=$o(this.i18n.t(R[0].goal)),this.failureRate=$o(0),this.retries=$o(2),this.maxIterations=$o(12),this.unavailable=$o(null),this.seed=$o(7),this.auto=$o(!1),this.run=$o(this.fresh()),this.random=c$1(7),this.config=yw(()=>({failureRate:this.failureRate(),retries:this.retries(),maxIterations:this.maxIterations(),unavailable:this.unavailable()})),this.finished=yw(()=>K(this.run())),this.successRate=yw(()=>{let a=this.run().metrics;return a.toolCalls?(a.toolCalls-a.failures)/a.toolCalls:0}),this.statusText=yw(()=>{let a=this.t();return{pending:a.pending,running:a.running,done:a.doneStatus,failed:a.failedStatus}}),D$1(Ce$1).onDestroy(()=>this.stop())}fresh(){return Le(this.goal(),this.i18n.lang()===`en`?`en`:`pt`)}choose(a){this.goal.set(this.i18n.t(a.goal)),this.reset()}editGoal(a){this.goal.set(a.slice(0,U.maxGoal)),this.reset()}reset(){this.stop(),this.random=c$1(this.seed()),this.run.set(this.fresh())}next(){this.run.update(a=>Z(a,this.config(),this.random)),this.finished()&&this.stop()}finish(){this.stop(),this.run.update(a=>Ae(a,this.config(),this.random))}toggleAuto(){if(this.auto()){this.stop();return}this.finished()&&this.reset(),this.auto.set(!0),this.timer=setInterval(()=>this.next(),Ze)}setSeed(a){this.seed.set(Number.isFinite(a)?Math.max(0,Math.min(999999,Math.trunc(a))):0),this.reset()}setUnavailable(a){this.unavailable.set(z.some(t=>t.id===a)?a:null)}toolName(a){return this.i18n.t(z.find(t=>t.id===a).name)}stop(){clearInterval(this.timer),this.timer=void 0,this.auto.set(!1)}static{this.ɵfac=function(t){return new(t||e)}}static{this.ɵcmp=uI({type:e,selectors:[[`app-agent-lab`]],decls:118,vars:69,consts:[[`lab`,`agent`,3,`education`,`code`,`snippets`],[1,`ai-sim-note`,`ag-note`],[1,`lab-layout`],[1,`lab-panel`],[`role`,`group`,1,`lab-row`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`lab-on`],[1,`lab-field`],[1,`lab-h`],[`type`,`text`,`aria-describedby`,`ag-goal-hint`,3,`change`,`maxLength`,`value`],[`id`,`ag-goal-hint`,1,`lab-note`],[1,`lab-row`,`ag-controls`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`click`,`disabled`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`,`disabled`],[1,`ag-flow`],[1,`ag-state`,3,`ag-on`,`ag-fail`],[1,`lab-note`],[`aria-live`,`polite`,1,`ag-current`],[1,`lab-sub`],[1,`ai-badge`],[1,`lab-mono`],[1,`lab-mono`,3,`ag-err`],[1,`ag-conclusion`],[`role`,`alert`,1,`lab-error`],[1,`ag-plan`],[1,`ai-range`],[`type`,`range`,`min`,`0`,`step`,`0.05`,3,`input`,`max`,`value`],[`type`,`range`,`min`,`0`,`step`,`1`,3,`input`,`max`,`value`],[`type`,`range`,`step`,`1`,3,`input`,`min`,`max`,`value`],[3,`change`,`value`],[`value`,``],[3,`value`],[`type`,`number`,`min`,`0`,`max`,`999999`,3,`change`,`value`],[1,`lab-stats`],[1,`lab-concepts`,`ag-tools`],[1,`lab-panel`,`ag-gap`],[`tabindex`,`0`,1,`ag-log`,`lab-focus`],[1,`ag-state`],[1,`ag-dot`],[3,`class`],[1,`ag-status`],[1,`lab-mono`,`ag-n`]],template:function(t,i){if(t&1&&(Dh(0)(1)(2),Ei(3,`app-ai-lab-page`,0)(4,`p`,1)(5,`strong`),KD(6),Vc(),KD(7),Vc(),Ei(8,`div`,2)(9,`section`,3)(10,`div`,4),lD(11,qe,2,4,`button`,5,Q),Vc(),Ei(13,`label`,6)(14,`span`,7),KD(15),Vc(),Ei(16,`input`,8),zp(`change`,function(u){return i.editGoal(u.target.value)}),Vc()(),Ei(17,`p`,9),KD(18),Vc(),Ei(19,`div`,10)(20,`button`,11),zp(`click`,function(){return i.next()}),KD(21),Vc(),Ei(22,`button`,12),zp(`click`,function(){return i.toggleAuto()}),KD(23),Vc(),Ei(24,`button`,13),zp(`click`,function(){return i.finish()}),KD(25),Vc(),Ei(26,`button`,12),zp(`click`,function(){return i.reset()}),KD(27),Vc()(),Ei(28,`h2`,7),KD(29),Vc(),Ei(30,`ol`,14),lD(31,ze,4,7,`li`,15,cD),Vc(),Ei(33,`p`,16),KD(34),Vc(),Ei(35,`div`,17)(36,`p`,18),KD(37),Ei(38,`span`,19),KD(39),Vc(),oD(40,De,1,5),Vc(),oD(41,Fe,2,2,`p`,20),oD(42,Be,2,4,`p`,21),Vc(),oD(43,Ue,7,4,`section`,22)(44,Ke,4,2,`p`,23),Ei(45,`h2`,7),KD(46),Vc(),oD(47,Ge,3,0,`ol`,24)(48,Ve,2,1,`p`,16),Vc(),Ei(49,`aside`,3)(50,`h2`,7),KD(51),Vc(),Ei(52,`label`,25)(53,`span`),KD(54),Ei(55,`output`),KD(56),Vc()(),Ei(57,`input`,26),zp(`input`,function(u){return i.failureRate.set(+u.target.value)}),Vc()(),Ei(58,`label`,25)(59,`span`),KD(60),Ei(61,`output`),KD(62),Vc()(),Ei(63,`input`,27),zp(`input`,function(u){return i.retries.set(+u.target.value)}),Vc()(),Ei(64,`label`,25)(65,`span`),KD(66),Ei(67,`output`),KD(68),Vc()(),Ei(69,`input`,28),zp(`input`,function(u){return i.maxIterations.set(+u.target.value)}),Vc()(),Ei(70,`label`,6),KD(71),Ei(72,`select`,29),zp(`change`,function(u){return i.setUnavailable(u.target.value)}),Ei(73,`option`,30),KD(74),Vc(),lD(75,He,2,2,`option`,31,Q),Vc()(),Ei(77,`label`,6),KD(78),Ei(79,`input`,32),zp(`change`,function(u){return i.setSeed(+u.target.value)}),Vc()(),Ei(80,`h2`,7),KD(81),Vc(),Ei(82,`dl`,33)(83,`div`)(84,`dt`),KD(85),Vc(),Ei(86,`dd`),KD(87),Vc()(),Ei(88,`div`)(89,`dt`),KD(90),Vc(),Ei(91,`dd`),KD(92),Vc()(),Ei(93,`div`)(94,`dt`),KD(95),Vc(),Ei(96,`dd`),KD(97),Vc()(),Ei(98,`div`)(99,`dt`),KD(100),Vc(),Ei(101,`dd`),KD(102),Vc()(),Ei(103,`div`)(104,`dt`),KD(105),Vc(),Ei(106,`dd`),KD(107),Vc()()(),Ei(108,`h2`,7),KD(109),Vc(),Ei(110,`dl`,34),lD(111,Ye,5,2,`div`,null,Q),Vc()()(),Ei(113,`section`,35)(114,`h2`,7),KD(115),Vc(),oD(116,We,3,1,`ol`,36)(117,Xe,2,1,`p`,16),Vc()()),t&2){let s=sw(i.t());Bv();let u=sw(i.run());Bv();let m=sw(i.stateNames());Bv(),Hp(`education`,i.education)(`code`,i.code)(`snippets`,i.snippets),Bv(3),Wc(``,s.noLlm,`:`),Bv(),Wc(` `,s.noLlmText),Bv(2),Vp(`aria-label`,s.goal),Bv(),Vp(`aria-label`,s.scenarios),Bv(),uD(i.scenarios),Bv(4),fh(s.goal),Bv(),Hp(`maxLength`,i.limits.maxGoal)(`value`,i.goal()),Bv(2),fh(s.goalHint),Bv(2),Hp(`disabled`,i.finished()||i.auto()),Bv(),fh(s.step),Bv(),Vp(`aria-pressed`,i.auto()),Bv(),fh(i.auto()?s.pause:s.auto),Bv(),Hp(`disabled`,i.finished()),Bv(),fh(s.finish),Bv(2),fh(s.reset),Bv(2),fh(s.flow),Bv(2),uD(i.cycle),Bv(3),fh(s.loop),Bv(3),Wc(``,s.current,`: `),Bv(),oh(`ag-bad`,u.state===`failed`),Bv(),fh(m[u.state]),Bv(),sD(u.scenario&&!i.finished()?40:-1),Bv(),sD(u.call&&!i.finished()?41:-1),Bv(),sD(u.observation&&!i.finished()?42:-1),Bv(),sD(u.state===`done`?43:u.state===`failed`?44:-1),Bv(3),fh(s.plan),Bv(),sD(u.scenario?47:48),Bv(4),fh(s.settings),Bv(3),Wc(``,s.failureRate,`: `),Bv(2),Wc(``,(i.failureRate()*100).toFixed(0),`%`),Bv(),Hp(`max`,i.limits.maxFailureRate)(`value`,i.failureRate()),Bv(3),Wc(``,s.retries,`: `),Bv(2),fh(i.retries()),Bv(),Hp(`max`,i.limits.maxRetries)(`value`,i.retries()),Bv(3),Wc(``,s.maxIterations,`: `),Bv(2),fh(i.maxIterations()),Bv(),Hp(`min`,i.limits.minIterations)(`max`,i.limits.maxIterations)(`value`,i.maxIterations()),Bv(2),Wc(``,s.unavailable,` `),Bv(),Hp(`value`,i.unavailable()??``),Bv(2),fh(s.none),Bv(),uD(i.tools),Bv(3),fh(s.seed),Bv(),Hp(`value`,i.seed()),Bv(2),fh(s.metrics),Bv(4),fh(s.iterations),Bv(2),ph(``,u.iterations,`/`,i.maxIterations()),Bv(3),fh(s.toolCalls),Bv(2),fh(u.metrics.toolCalls),Bv(3),fh(s.failures),Bv(2),fh(u.metrics.failures),Bv(3),fh(s.retriesDone),Bv(2),fh(u.metrics.retries),Bv(3),fh(s.success),Bv(2),fh(u.metrics.toolCalls?(i.successRate()*100).toFixed(0)+`%`:`—`),Bv(2),fh(s.tools),Bv(2),uD(i.tools),Bv(2),Vp(`aria-label`,s.log),Bv(2),ph(``,s.log,` (`,u.log.length,`)`),Bv(),sD(u.log.length?116:117)}},dependencies:[de],styles:[`.ag-note[_ngcontent-%COMP%]{margin-bottom:16px}.ag-controls[_ngcontent-%COMP%]   .btn-x[_ngcontent-%COMP%]:disabled{opacity:.55;cursor:not-allowed}.ag-flow[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none}.ag-state[_ngcontent-%COMP%]{display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border:1px solid var(--%NS%border);border-radius:999px;background:var(--%NS%surface-2);font-size:.82rem;color:var(--%NS%text-soft);transition:background-color .25s,border-color .25s,transform .25s}.ag-state[_ngcontent-%COMP%]:not(:last-child):after{content:"\\2192";margin-left:4px;color:var(--%NS%text-soft)}.ag-dot[_ngcontent-%COMP%]{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:var(--%NS%border-strong);color:var(--%NS%heading);font:700 .7rem var(--%NS%font-mono)}.ag-on[_ngcontent-%COMP%]{border-color:var(--%NS%accent);background:var(--%NS%accent-soft);color:var(--%NS%heading);font-weight:700;transform:scale(1.05)}.ag-on[_ngcontent-%COMP%]   .ag-dot[_ngcontent-%COMP%]{background:var(--%NS%accent);color:var(--%NS%on-accent)}.ag-fail[_ngcontent-%COMP%]{border-color:var(--%NS%danger);background:var(--%NS%danger-soft);color:var(--%NS%heading)}.ag-current[_ngcontent-%COMP%]{display:grid;gap:4px;padding:10px 12px;border:1px solid var(--%NS%border);border-radius:var(--%NS%radius-sm)}.ag-current[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{margin:0}.ag-bad[_ngcontent-%COMP%]{background:var(--%NS%danger-soft)}.ag-err[_ngcontent-%COMP%]{color:var(--%NS%danger)}.ag-conclusion[_ngcontent-%COMP%]{padding:12px 14px;border-left:4px solid var(--%NS%success);border-radius:0 var(--%NS%radius-sm) var(--%NS%radius-sm) 0;background:var(--%NS%success-soft);color:var(--%NS%heading)}.ag-conclusion[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{margin:6px 0 0}.ag-plan[_ngcontent-%COMP%]{display:grid;gap:6px;margin:0;padding-left:22px;font-size:.9rem}.ag-plan[_ngcontent-%COMP%]   li[_ngcontent-%COMP%]{padding:4px 0}.ag-status[_ngcontent-%COMP%]{margin-left:6px;font:600 .74rem var(--%NS%font-mono);color:var(--%NS%text-soft)}.ag-running[_ngcontent-%COMP%]   .ag-status[_ngcontent-%COMP%]{color:var(--%NS%accent)}.ag-done[_ngcontent-%COMP%]   .ag-status[_ngcontent-%COMP%]{color:var(--%NS%success)}.ag-failed[_ngcontent-%COMP%]   .ag-status[_ngcontent-%COMP%]{color:var(--%NS%danger)}.ag-tools[_ngcontent-%COMP%]{padding:0}.ag-gap[_ngcontent-%COMP%]{margin-top:20px}.ag-log[_ngcontent-%COMP%]{display:grid;gap:4px;max-height:360px;overflow:auto;margin:0;padding:0;list-style:none;font-size:.86rem}.ag-log[_ngcontent-%COMP%]   li[_ngcontent-%COMP%]{padding:5px 8px;border-left:3px solid var(--%NS%border-strong);overflow-wrap:anywhere}.ag-log[_ngcontent-%COMP%]   .ag-tool[_ngcontent-%COMP%]{border-color:var(--%NS%accent)}.ag-log[_ngcontent-%COMP%]   .ag-ok[_ngcontent-%COMP%]{border-color:var(--%NS%success)}.ag-log[_ngcontent-%COMP%]   .ag-error[_ngcontent-%COMP%]{border-color:var(--%NS%danger)}.ag-n[_ngcontent-%COMP%]{color:var(--%NS%text-soft)}@media(prefers-reduced-motion:reduce){.ag-state[_ngcontent-%COMP%]{transition:none}.ag-on[_ngcontent-%COMP%]{transform:none}}`]})}}return e})();export{Et as AgentLabComponent};