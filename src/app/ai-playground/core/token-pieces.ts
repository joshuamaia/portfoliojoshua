/** Agrupa IDs de tokens BPE em pedaços de texto com posição no original (byte-level → caracteres) */

export interface TokenPiece {
  /** Um ou mais IDs: um caractere multibyte (emoji, por exemplo) pode ocupar vários tokens */
  ids: number[];
  text: string;
  /** Posição no texto original, em unidades UTF-16 [start, end) */
  start: number;
  end: number;
  bytes: number;
}

const REPLACEMENT = /\uFFFD/g;
const badCount = (s: string): number => s.match(REPLACEMENT)?.length ?? 0;
const encoder = new TextEncoder();

// #region snippet:pieces
/**
 * Tokens BPE byte-level nem sempre caem em fronteiras de caractere: "🤖" (4 bytes UTF-8) pode ser
 * dividido em 3 tokens, e decodificar cada um sozinho daria "�". Quando o texto decodificado tem
 * caracteres de substituição, junta os próximos tokens (até 3) até que o caractere fique completo.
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
}
// #endregion
