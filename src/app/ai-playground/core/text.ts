/** Normalização de texto compartilhada pelos laboratórios (vetorização, RAG, agente) */

const STOPWORDS = new Set(
  (
    // português
    'a o as os um uma uns umas de do da dos das no na nos nas em ao aos à às por para pelo pela pelos pelas com sem e ou que se ' +
    'é são foi era ser está estão tem têm ter há mais menos muito muita como mas também já não sim seu sua seus suas meu minha ' +
    'quanto quanta quantos quantas devo deve devem posso pode podem preciso precisa funciona ' +
    'este esta isto esse essa isso aquele aquela entre sobre até após quando onde qual quais cada todo toda todos todas ' +
    // inglês
    'the an of to in on at by for with without and or that this these those is are was were be been being it its as from ' +
    'has have had do does did not no yes your our their my his her they we you he she them us than then there here what which who ' +
    'should must can may does why ' +
    'when where how all each any some can will would should could into about over after before'
  )
    .split(' ')
    .map((w) => stripAccents(w)),
);

/** Remove acentos (NFD + marcas combinantes) */
export function stripAccents(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '');
}

/** Palavras como aparecem no texto (letras e dígitos Unicode) */
export function words(text: string): string[] {
  return text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? [];
}

export interface TermOptions {
  /** Remove palavras muito frequentes (pt e en) — padrão: true */
  stopwords?: boolean;
}

// #region snippet:terms
/** Termos normalizados: minúsculas, sem acentos, sem stopwords e sem letras isoladas */
export function terms(text: string, options: TermOptions = {}): string[] {
  const removeStop = options.stopwords ?? true;
  return words(text)
    .map((w) => stripAccents(w.toLowerCase()))
    .filter((w) => (w.length > 1 || /\d/.test(w)) && !(removeStop && STOPWORDS.has(w)));
}
// #endregion

export const isStopword = (term: string): boolean => STOPWORDS.has(stripAccents(term.toLowerCase()));

export interface Sentence {
  text: string;
  start: number;
  end: number;
}

/** Divide em frases (., !, ? ou quebra de linha), preservando as posições no texto original */
export function sentences(text: string): Sentence[] {
  const out: Sentence[] = [];
  const re = /[^.!?\n]+[.!?]*/g;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    const raw = m[0];
    const lead = raw.length - raw.trimStart().length;
    const trimmed = raw.trim();
    if (trimmed) out.push({ text: trimmed, start: m.index + lead, end: m.index + lead + trimmed.length });
  }
  return out;
}

export interface Segment {
  text: string;
  hit: boolean;
}

/** Divide o texto em trechos marcados/não marcados pelos termos dados (para <mark> sem innerHTML) */
export function highlight(text: string, hits: ReadonlySet<string>): Segment[] {
  if (!hits.size) return [{ text, hit: false }];
  const out: Segment[] = [];
  let last = 0;
  const re = /[\p{L}\p{N}]+/gu;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (!hits.has(stripAccents(m[0].toLowerCase()))) continue;
    if (m.index > last) out.push({ text: text.slice(last, m.index), hit: false });
    out.push({ text: m[0], hit: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last), hit: false });
  return out;
}
