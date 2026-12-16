import { Position, moveToUci } from './chess.board';
import { START_FEN, positionFromFen, toFen } from './chess.fen';
import { toSan } from './chess.notation';

/** Análise de um lance feita pelo motor local (preenchida no modo Análise) */
export interface MoveAnalysis {
  /** Avaliação da posição depois do lance, em centipeões do ponto de vista das brancas */
  eval: number;
  /** Avaliação do melhor lance segundo o motor, do ponto de vista das brancas */
  bestEval: number;
  best: string;
  bestSan: string;
  pv: string[];
  depth: number;
  /** Perda em centipeões em relação ao melhor lance, do ponto de vista de quem jogou */
  loss: number;
  classification: MoveClass;
}

export type MoveClass = 'best' | 'good' | 'inaccuracy' | 'mistake' | 'blunder';

export interface MoveNode {
  readonly id: number;
  readonly parent: MoveNode | null;
  readonly children: MoveNode[];
  /** Lance codificado (0 na raiz) */
  readonly move: number;
  readonly uci: string;
  readonly san: string;
  readonly fen: string;
  /** Chave de repetição da posição depois do lance */
  readonly key: string;
  readonly ply: number;
  comment: string;
  nags: number[];
  analysis?: MoveAnalysis;
}

// #region snippet:game-tree
/**
 * Histórico em árvore: cada nó guarda o lance, a FEN resultante e a chave de repetição.
 * O primeiro filho é a linha principal; os demais são variantes. Navegar é só trocar
 * o nó atual, e a contagem de repetições percorre o caminho da raiz até o nó.
 */
export class GameTree {
  private nextId = 1;
  readonly root: MoveNode;
  current: MoveNode;
  readonly startFen: string;

  constructor(startFen = START_FEN) {
    const pos = positionFromFen(startFen);
    this.startFen = toFen(pos);
    this.root = { id: 0, parent: null, children: [], move: 0, uci: '', san: '', fen: this.startFen, key: pos.repetitionKey(), ply: 0, comment: '', nags: [] };
    this.current = this.root;
  }

  position(node: MoveNode = this.current): Position {
    return positionFromFen(node.fen);
  }

  /**
   * Joga um lance legal a partir do nó atual. Se o lance já existe como filho, apenas navega
   * até ele; senão cria um novo nó (linha principal se não houver filhos, variante caso contrário).
   */
  play(move: number, from: MoveNode = this.current): MoveNode {
    const existing = from.children.find((c) => c.move === move);
    if (existing) return (this.current = existing);
    const pos = positionFromFen(from.fen);
    const san = toSan(pos, move);
    pos.make(move);
    const node: MoveNode = {
      id: this.nextId++,
      parent: from,
      children: [],
      move,
      uci: moveToUci(move),
      san,
      fen: toFen(pos),
      key: pos.repetitionKey(),
      ply: from.ply + 1,
      comment: '',
      nags: [],
    };
    from.children.push(node);
    return (this.current = node);
  }

  /** Remove tudo depois do nó (usado ao desfazer lances contra o computador) */
  truncate(node: MoveNode): void {
    node.children.length = 0;
    this.current = node;
  }

  /** Remove o nó e sua subárvore */
  remove(node: MoveNode): void {
    if (!node.parent) return;
    const siblings = node.parent.children;
    siblings.splice(siblings.indexOf(node), 1);
    if (this.isAncestor(node, this.current)) this.current = node.parent;
  }

  /** Torna a variante a linha principal do seu ponto de partida */
  promote(node: MoveNode): void {
    if (!node.parent) return;
    const siblings = node.parent.children;
    siblings.splice(siblings.indexOf(node), 1);
    siblings.unshift(node);
  }

  isAncestor(ancestor: MoveNode, node: MoveNode | null): boolean {
    for (let n = node; n; n = n.parent) if (n === ancestor) return true;
    return false;
  }

  path(node: MoveNode = this.current): MoveNode[] {
    const result: MoveNode[] = [];
    for (let n: MoveNode | null = node; n; n = n.parent) result.unshift(n);
    return result;
  }

  /** Linha principal a partir da raiz (sempre o primeiro filho) */
  mainline(): MoveNode[] {
    const line: MoveNode[] = [];
    for (let n = this.root.children[0]; n; n = n.children[0]) line.push(n);
    return line;
  }

  /** O nó está na linha principal? */
  onMainline(node: MoveNode): boolean {
    for (let n = node; n.parent; n = n.parent) if (n.parent.children[0] !== n) return false;
    return true;
  }

  /** Quantas vezes a posição do nó ocorreu no caminho desde o início (inclusive ela) */
  repetitions(node: MoveNode = this.current): number {
    let count = 0;
    for (let n: MoveNode | null = node; n; n = n.parent) if (n.key === node.key) count++;
    return count;
  }

  /** Chaves das posições anteriores (para reivindicação com lance anunciado) */
  keys(node: MoveNode = this.current): string[] {
    return this.path(node).map((n) => n.key);
  }

  /** Chave Zobrist (hi/lo) das posições do caminho, para detectar repetições dentro da busca */
  hashHistory(node: MoveNode = this.current): [number, number][] {
    return this.path(node).map((n) => {
      const p = positionFromFen(n.fen);
      return [p.hashHi, p.hashLo];
    });
  }

  find(id: number): MoveNode | null {
    const stack = [this.root];
    while (stack.length) {
      const n = stack.pop()!;
      if (n.id === id) return n;
      stack.push(...n.children);
    }
    return null;
  }

  count(): number {
    let total = 0;
    const stack = [...this.root.children];
    while (stack.length) {
      const n = stack.pop()!;
      total++;
      stack.push(...n.children);
    }
    return total;
  }
}
// #endregion

export function moveNumberLabel(node: MoveNode, startFen: string): string {
  const startPly = startPlyOf(startFen);
  const ply = startPly + node.ply - 1;
  const number = Math.floor(ply / 2) + 1;
  return ply % 2 === 0 ? `${number}.` : `${number}...`;
}

/** Meio-lance absoluto da posição inicial (0 = brancas no lance 1) */
export function startPlyOf(fen: string): number {
  const parts = fen.split(' ');
  return (Number(parts[5] ?? 1) - 1) * 2 + (parts[1] === 'b' ? 1 : 0);
}
