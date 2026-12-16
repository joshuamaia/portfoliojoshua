export const enum Bound {
  None = 0,
  Exact = 1,
  /** Limite inferior: houve corte beta, o valor real é ≥ score */
  Lower = 2,
  /** Limite superior: nenhum lance superou alfa, o valor real é ≤ score */
  Upper = 3,
}

/** Bytes por entrada: chave (8) + lance (4) + valor (4) + profundidade, limite e idade (3) */
export const TT_ENTRY_BYTES = 19;

export interface TTStats {
  entries: number;
  bytes: number;
  used: number;
  probes: number;
  hits: number;
  stores: number;
  replacements: number;
  /** Escritas recusadas pela política de substituição */
  rejected: number;
  /** Sondagens em uma posição ocupada por outra chave */
  collisions: number;
}

export interface TTEntry {
  move: number;
  score: number;
  depth: number;
  bound: Bound;
}

// #region snippet:transposition-table
/**
 * Tabela de transposição com memória fixa (vetores tipados, sem objetos por entrada).
 * Índice = parte baixa do hash Zobrist & (tamanho − 1); a chave completa (64 bits)
 * confirma a posição. Substituição: entrada vazia ou de uma busca anterior (idade
 * diferente) é sempre substituída; na mesma busca, só por profundidade maior ou igual.
 */
export class TranspositionTable {
  readonly size: number;
  private readonly mask: number;
  private readonly keyHi: Int32Array;
  private readonly keyLo: Int32Array;
  private readonly moves: Int32Array;
  private readonly scores: Int32Array;
  private readonly depths: Int8Array;
  private readonly bounds: Uint8Array;
  private readonly ages: Uint8Array;
  private age = 1;
  private used = 0;
  probes = 0;
  hits = 0;
  stores = 0;
  replacements = 0;
  rejected = 0;
  collisions = 0;

  /** @param sizeMb memória aproximada; o número de entradas é arredondado para potência de 2 */
  constructor(sizeMb = 4) {
    const target = Math.max(1024, Math.floor((sizeMb * 1024 * 1024) / TT_ENTRY_BYTES));
    this.size = 2 ** Math.floor(Math.log2(target));
    this.mask = this.size - 1;
    this.keyHi = new Int32Array(this.size);
    this.keyLo = new Int32Array(this.size);
    this.moves = new Int32Array(this.size);
    this.scores = new Int32Array(this.size);
    this.depths = new Int8Array(this.size);
    this.bounds = new Uint8Array(this.size);
    this.ages = new Uint8Array(this.size);
  }

  /** Nova busca: as entradas antigas continuam úteis, mas passam a ser substituíveis */
  newSearch(): void {
    this.age = (this.age % 255) + 1;
    this.probes = this.hits = this.stores = this.replacements = this.rejected = this.collisions = 0;
  }

  clear(): void {
    this.bounds.fill(0);
    this.ages.fill(0);
    this.used = 0;
    this.newSearch();
  }

  probe(hi: number, lo: number): TTEntry | null {
    this.probes++;
    const i = lo & this.mask;
    if (this.bounds[i] === Bound.None) return null;
    if (this.keyHi[i] !== hi || this.keyLo[i] !== lo) {
      this.collisions++;
      return null;
    }
    this.hits++;
    return { move: this.moves[i], score: this.scores[i], depth: this.depths[i], bound: this.bounds[i] as Bound };
  }

  store(hi: number, lo: number, depth: number, score: number, bound: Bound, move: number): void {
    const i = lo & this.mask;
    const occupied = this.bounds[i] !== Bound.None;
    const same = occupied && this.keyHi[i] === hi && this.keyLo[i] === lo;
    if (occupied && this.ages[i] === this.age && depth < this.depths[i] && !(same && bound === Bound.Exact)) {
      this.rejected++;
      return;
    }
    if (!occupied) this.used++;
    else if (!same) this.replacements++;
    this.keyHi[i] = hi;
    this.keyLo[i] = lo;
    // Mantém o lance anterior se a nova entrada (da mesma posição) não tiver um
    this.moves[i] = move || (same ? this.moves[i] : 0);
    this.scores[i] = score;
    this.depths[i] = depth;
    this.bounds[i] = bound;
    this.ages[i] = this.age;
    this.stores++;
  }

  stats(): TTStats {
    return {
      entries: this.size,
      bytes: this.size * TT_ENTRY_BYTES,
      used: this.used,
      probes: this.probes,
      hits: this.hits,
      stores: this.stores,
      replacements: this.replacements,
      rejected: this.rejected,
      collisions: this.collisions,
    };
  }
}
// #endregion
