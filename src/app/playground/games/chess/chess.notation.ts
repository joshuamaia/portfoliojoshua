import { FLAG_CAPTURE, FLAG_CASTLE, Piece, Position, fileOf, moveFlags, moveFrom, movePromo, moveTo, pieceType, rankOf, squareName } from './chess.board';

const SAN_LETTERS = ['', '', 'N', 'B', 'R', 'Q', 'K'];

// #region snippet:san
/**
 * Notação algébrica padrão (SAN). A desambiguação só é usada quando outra peça do
 * mesmo tipo também pode ir à mesma casa: primeiro pela coluna, depois pela fileira,
 * e pelas duas quando nenhuma basta (ex.: três damas). Sufixo + para xeque e # para mate.
 */
export function toSan(pos: Position, move: number, legal: readonly number[] = pos.generateLegal()): string {
  const from = moveFrom(move);
  const to = moveTo(move);
  const flags = moveFlags(move);
  const type = pieceType(pos.board[from]);
  let san: string;
  if (flags & FLAG_CASTLE) san = to > from ? 'O-O' : 'O-O-O';
  else if (type === Piece.Pawn) {
    san = flags & FLAG_CAPTURE ? 'abcdefgh'[fileOf(from)] + 'x' + squareName(to) : squareName(to);
    const promo = movePromo(move);
    if (promo) san += '=' + SAN_LETTERS[promo];
  } else {
    const rivals = legal.filter((m) => m !== move && moveTo(m) === to && pieceType(pos.board[moveFrom(m)]) === type).map(moveFrom);
    let disambiguation = '';
    if (rivals.length) {
      const sameFile = rivals.some((s) => fileOf(s) === fileOf(from));
      const sameRank = rivals.some((s) => rankOf(s) === rankOf(from));
      if (!sameFile) disambiguation = 'abcdefgh'[fileOf(from)];
      else if (!sameRank) disambiguation = String(rankOf(from) + 1);
      else disambiguation = squareName(from);
    }
    san = SAN_LETTERS[type] + disambiguation + (flags & FLAG_CAPTURE ? 'x' : '') + squareName(to);
  }
  pos.make(move);
  if (pos.inCheck()) san += pos.generateLegal().length ? '+' : '#';
  pos.unmake();
  return san;
}
// #endregion

/** Forma canônica para comparar SAN: sem xeque/mate/anotações, roque com letra O, promoção com "=" */
export function normalizeSan(text: string): string {
  let s = text.trim().replace(/[+#!?]+$/g, '').replace(/e\.p\.$/i, '').replace(/0/g, 'O');
  s = s.replace(/^([a-h](?:x[a-h])?[18])([NBRQ])$/, '$1=$2');
  return s;
}

/** Converte SAN em lance legal (0 se não existir ou for ambíguo) */
export function parseSan(pos: Position, text: string): number {
  const target = normalizeSan(text);
  if (!target) return 0;
  const legal = pos.generateLegal();
  let found = 0;
  for (const m of legal) {
    if (normalizeSan(toSan(pos, m, legal)) !== target) continue;
    if (found) return 0;
    found = m;
  }
  if (found) return found;
  // Aceita desambiguação desnecessária (ex.: "Ngf3" quando só um cavalo pode ir a f3)
  const match = /^([NBRQK])([a-h]?)([1-8]?)(x?)([a-h][1-8])$/.exec(target);
  if (!match) return 0;
  const [, letter, file, rank, , dest] = match;
  const type = SAN_LETTERS.indexOf(letter);
  const candidates = legal.filter((m) => {
    const from = moveFrom(m);
    return (
      pieceType(pos.board[from]) === type &&
      squareName(moveTo(m)) === dest &&
      (!file || 'abcdefgh'[fileOf(from)] === file) &&
      (!rank || String(rankOf(from) + 1) === rank)
    );
  });
  return candidates.length === 1 ? candidates[0] : 0;
}
