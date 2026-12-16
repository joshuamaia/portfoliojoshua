import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, input, output, signal, untracked, viewChild } from '@angular/core';
import { PIECE_SHAPES } from './chess.pieces';

/** Casa no índice 0..63 da interface: fileira * 8 + coluna (a1 = 0, h8 = 63) */
export type Sq64 = number;

export interface BoardMove {
  from: Sq64;
  to: Sq64;
  /** 0 = sem promoção; 2..5 = cavalo, bispo, torre, dama */
  promo: number;
}

export interface BoardArrow {
  from: Sq64;
  to: Sq64;
  kind: 'pv' | 'threat' | 'pin' | 'best';
}

export interface BoardText {
  board: string;
  promotion: string;
  promoNames: Record<number, string>;
  squareLabel: (square: string, piece: string | null, state: string) => string;
  pieceName: (piece: number) => string;
  selected: string;
  legalTarget: string;
  lastMove: string;
  check: string;
  cancel: string;
}

const FILES = 'abcdefgh';
export const squareName64 = (s: Sq64): string => FILES[s & 7] + ((s >> 3) + 1);

/**
 * Tabuleiro em SVG/CSS: clique-clique, arrastar (mouse e toque via Pointer Events) e
 * teclado (setas movem o cursor, Enter/Espaço selecionam e jogam, Esc cancela).
 * Só desenha e captura intenções: quem decide se o lance é legal é o componente pai.
 */
@Component({
  selector: 'app-chess-board',
  templateUrl: './chess-board.component.html',
  styleUrl: './chess-board.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChessBoardComponent {
  /** 64 códigos de peça (tipo | cor << 3), índice a1..h8 */
  readonly pieces = input.required<readonly number[]>();
  readonly flipped = input(false);
  readonly interactive = input(false);
  readonly legal = input<readonly BoardMove[]>([]);
  readonly lastMove = input<{ from: Sq64; to: Sq64 } | null>(null);
  readonly checkSquare = input<Sq64 | null>(null);
  readonly arrows = input<readonly BoardArrow[]>([]);
  /** Controle de casas: positivo = brancas, negativo = pretas (mapa de calor) */
  readonly heat = input<readonly number[] | null>(null);
  /** Casas atacadas pelo adversário (camada de ataques) */
  readonly attacked = input<readonly Sq64[]>([]);
  readonly text = input.required<BoardText>();
  readonly move = output<BoardMove>();

  readonly boardEl = viewChild.required<ElementRef<HTMLElement>>('boardEl');

  readonly selected = signal<Sq64 | null>(null);
  readonly cursor = signal<Sq64>(12);
  readonly promotion = signal<{ from: Sq64; to: Sq64; options: number[] } | null>(null);
  readonly drag = signal<{ from: Sq64; x: number; y: number; moved: boolean } | null>(null);
  /** Animação do último lance: deslocamento inicial em casas (antes de deslizar até o destino) */
  readonly anim = signal<{ to: Sq64; dx: number; dy: number; run: boolean } | null>(null);

  readonly shapeOf = (p: number) => PIECE_SHAPES[p & 7];
  readonly rankOf = (s: Sq64) => s >> 3;
  readonly squareName = squareName64;
  readonly id = `cb-${Math.random().toString(36).slice(2, 8)}`;

  /** Ordem de exibição das casas (de cima para baixo, da esquerda para a direita) */
  readonly order = computed(() => {
    const list: Sq64[] = [];
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const rank = this.flipped() ? row : 7 - row;
        const file = this.flipped() ? 7 - col : col;
        list.push(rank * 8 + file);
      }
    }
    return list;
  });

  readonly rows = computed(() => Array.from({ length: 8 }, (_, r) => this.order().slice(r * 8, r * 8 + 8)));

  readonly targets = computed(() => {
    const from = this.selected();
    const set = new Set<Sq64>();
    if (from === null) return set;
    for (const m of this.legal()) if (m.from === from) set.add(m.to);
    return set;
  });

  readonly movable = computed(() => new Set(this.legal().map((m) => m.from)));
  readonly attackedSet = computed(() => new Set(this.attacked()));

  readonly heatMax = computed(() => Math.max(1, ...(this.heat() ?? [0]).map(Math.abs)));

  constructor() {
    // Ao mudar o último lance, a peça desliza da origem até o destino
    effect(() => {
      const last = this.lastMove();
      untracked(() => {
        this.selected.set(null);
        this.promotion.set(null);
        if (!last || this.drag()?.moved) {
          this.anim.set(null);
          return;
        }
        const [fx, fy] = this.coords(last.from);
        const [tx, ty] = this.coords(last.to);
        this.anim.set({ to: last.to, dx: fx - tx, dy: fy - ty, run: false });
        requestAnimationFrame(() => requestAnimationFrame(() => this.anim.update((a) => (a ? { ...a, run: true } : a))));
      });
    });
    // Posição nova sem lance (navegação, importação): cancela seleção pendente
    effect(() => {
      this.pieces();
      untracked(() => {
        if (this.selected() !== null && !this.movable().has(this.selected()!)) this.selected.set(null);
      });
    });
  }

  /** Coluna/linha visuais (0..7) da casa, considerando a orientação */
  coords(s: Sq64): [number, number] {
    const file = s & 7;
    const rank = s >> 3;
    return this.flipped() ? [7 - file, rank] : [file, 7 - rank];
  }

  center(s: Sq64): [number, number] {
    const [x, y] = this.coords(s);
    return [x * 10 + 5, y * 10 + 5];
  }

  pieceTransform(s: Sq64): string | null {
    const d = this.drag();
    if (d && d.from === s && d.moved) {
      const [x, y] = this.coords(s);
      return `translate(${d.x - (x + 0.5) * 100}%, ${d.y - (y + 0.5) * 100}%)`;
    }
    const a = this.anim();
    if (a && a.to === s && !a.run) return `translate(${a.dx * 100}%, ${a.dy * 100}%)`;
    return null;
  }

  isLight(s: Sq64): boolean {
    return ((s & 7) + (s >> 3)) % 2 === 1;
  }

  heatStyle(s: Sq64): string | null {
    const heat = this.heat();
    if (!heat || !heat[s]) return null;
    const alpha = Math.min(0.55, (Math.abs(heat[s]) / this.heatMax()) * 0.55);
    return heat[s] > 0 ? `rgba(37, 125, 224, ${alpha.toFixed(2)})` : `rgba(244, 114, 48, ${alpha.toFixed(2)})`;
  }

  cellLabel(s: Sq64): string {
    const t = this.text();
    const p = this.pieces()[s];
    const state: string[] = [];
    if (this.selected() === s) state.push(t.selected);
    if (this.targets().has(s)) state.push(t.legalTarget);
    const last = this.lastMove();
    if (last && (last.from === s || last.to === s)) state.push(t.lastMove);
    if (this.checkSquare() === s) state.push(t.check);
    return t.squareLabel(squareName64(s), p ? t.pieceName(p) : null, state.join(', '));
  }

  // ───────────── Entrada ─────────────

  private squareAt(event: PointerEvent): Sq64 | null {
    const rect = this.boardEl().nativeElement.getBoundingClientRect();
    const x = Math.floor(((event.clientX - rect.left) / rect.width) * 8);
    const y = Math.floor(((event.clientY - rect.top) / rect.height) * 8);
    if (x < 0 || x > 7 || y < 0 || y > 7) return null;
    const file = this.flipped() ? 7 - x : x;
    const rank = this.flipped() ? y : 7 - y;
    return rank * 8 + file;
  }

  onPointerDown(event: PointerEvent): void {
    if (!this.interactive() || this.promotion() || event.button !== 0) return;
    const s = this.squareAt(event);
    if (s === null) return;
    const selected = this.selected();
    if (selected !== null && this.targets().has(s)) {
      this.tryMove(selected, s);
      return;
    }
    if (this.movable().has(s)) {
      this.selected.set(s);
      this.cursor.set(s);
      const rect = this.boardEl().nativeElement.getBoundingClientRect();
      this.drag.set({ from: s, x: ((event.clientX - rect.left) / rect.width) * 800, y: ((event.clientY - rect.top) / rect.height) * 800, moved: false });
      this.boardEl().nativeElement.setPointerCapture?.(event.pointerId);
      event.preventDefault();
    } else this.selected.set(null);
  }

  onPointerMove(event: PointerEvent): void {
    const d = this.drag();
    if (!d) return;
    const rect = this.boardEl().nativeElement.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 800;
    const y = ((event.clientY - rect.top) / rect.height) * 800;
    const moved = d.moved || Math.hypot(x - d.x, y - d.y) > 12;
    // Coordenadas em centésimos de casa (100 = uma casa): o transform da peça usa a mesma escala
    this.drag.set({ from: d.from, x: moved ? x : d.x, y: moved ? y : d.y, moved });
  }

  onPointerUp(event: PointerEvent): void {
    const d = this.drag();
    this.drag.set(null);
    if (!d || !d.moved) return;
    const s = this.squareAt(event);
    if (s !== null && s !== d.from && this.targets().has(s)) this.tryMove(d.from, s, true);
  }

  onKeydown(event: KeyboardEvent): void {
    if (this.promotion()) return;
    const c = this.cursor();
    const [x, y] = this.coords(c);
    const go = (nx: number, ny: number) => {
      const cx = Math.max(0, Math.min(7, nx));
      const cy = Math.max(0, Math.min(7, ny));
      const file = this.flipped() ? 7 - cx : cx;
      const rank = this.flipped() ? cy : 7 - cy;
      this.cursor.set(rank * 8 + file);
    };
    switch (event.key) {
      case 'ArrowUp':
        go(x, y - 1);
        break;
      case 'ArrowDown':
        go(x, y + 1);
        break;
      case 'ArrowLeft':
        go(x - 1, y);
        break;
      case 'ArrowRight':
        go(x + 1, y);
        break;
      case 'Home':
        go(0, y);
        break;
      case 'End':
        go(7, y);
        break;
      case 'Enter':
      case ' ': {
        if (!this.interactive()) return;
        const selected = this.selected();
        if (selected !== null && this.targets().has(c)) this.tryMove(selected, c);
        else if (this.movable().has(c)) this.selected.set(selected === c ? null : c);
        else this.selected.set(null);
        break;
      }
      case 'Escape':
        if (this.selected() === null) return;
        this.selected.set(null);
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  private tryMove(from: Sq64, to: Sq64, dragged = false): void {
    const options = this.legal()
      .filter((m) => m.from === from && m.to === to)
      .map((m) => m.promo);
    if (!options.length) return;
    if (options.some((p) => p > 0)) {
      this.promotion.set({ from, to, options: [5, 4, 3, 2].filter((p) => options.includes(p)) });
      // Foco vai para a primeira opção (dama) do diálogo de promoção
      setTimeout(() => this.boardEl().nativeElement.parentElement?.querySelector<HTMLButtonElement>('.cb-promo-btn')?.focus());
      return;
    }
    this.selected.set(null);
    if (dragged) this.anim.set(null);
    this.move.emit({ from, to, promo: 0 });
  }

  choosePromotion(piece: number): void {
    const p = this.promotion();
    if (!p) return;
    this.promotion.set(null);
    this.selected.set(null);
    this.move.emit({ from: p.from, to: p.to, promo: piece });
  }

  cancelPromotion(): void {
    this.promotion.set(null);
    this.selected.set(null);
    this.boardEl().nativeElement.focus();
  }

  arrowPath(a: BoardArrow): { x1: number; y1: number; x2: number; y2: number } {
    const [x1, y1] = this.center(a.from);
    const [x2, y2] = this.center(a.to);
    // Encurta a ponta para não cobrir a peça de destino por inteiro
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    const k = (len - 3) / len;
    return { x1, y1, x2: x1 + (x2 - x1) * k, y2: y1 + (y2 - y1) * k };
  }
}
