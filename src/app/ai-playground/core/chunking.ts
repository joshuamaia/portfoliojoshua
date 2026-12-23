/** Divisão de documentos em trechos (chunks) com sobreposição — usada pelo RAG Lab */

export const CHUNK_LIMITS = { minSize: 80, maxSize: 1200, maxOverlapRatio: 0.5 } as const;

export interface TextChunk {
  text: string;
  /** Posição no documento original [start, end) */
  start: number;
  end: number;
  /** Quantos caracteres do início repetem o fim do chunk anterior */
  overlap: number;
}

// #region snippet:chunking
/**
 * Janela de `size` caracteres que termina no último espaço da janela (não corta palavras quando possível);
 * o próximo chunk começa `overlap` caracteres antes do fim do anterior, ajustado para o início de uma palavra.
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
}
// #endregion

function skipSpace(text: string, i: number): number {
  while (i < text.length && /\s/.test(text[i])) i++;
  return i;
}
