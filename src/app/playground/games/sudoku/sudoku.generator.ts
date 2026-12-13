import { mathRng, seededRng } from '../../core/random';
import { Level } from '../../playground-strings';
import { Puzzle, generate } from './sudoku.logic';

export interface GenerateRequest {
  id: number;
  level: Level;
  seed: number;
}

export interface GenerateResponse {
  id: number;
  puzzle: Puzzle;
}

/**
 * Encapsula o Web Worker de geração. Sem suporte a workers (ou se o worker falhar),
 * gera na thread principal dentro de um setTimeout, mantendo a mesma interface.
 * Só a resposta do pedido mais recente é entregue.
 */
export class SudokuGenerator {
  private worker: Worker | null = null;
  private latest = 0;
  private resolveLatest: ((puzzle: Puzzle) => void) | null = null;
  private pending: GenerateRequest | null = null;

  constructor() {
    if (typeof Worker === 'undefined') return;
    try {
      this.worker = new Worker(new URL('./sudoku.worker', import.meta.url), { type: 'module' });
      this.worker.onmessage = ({ data }: MessageEvent<GenerateResponse>) => {
        if (data.id === this.latest) {
          this.pending = null;
          this.resolveLatest?.(data.puzzle);
        }
      };
      this.worker.onerror = () => {
        // Worker indisponível (ex.: bloqueado por política): conclui o pedido na thread principal
        this.worker?.terminate();
        this.worker = null;
        if (this.pending) this.runLocally(this.pending);
      };
    } catch {
      this.worker = null;
    }
  }

  get usesWorker(): boolean {
    return this.worker !== null;
  }

  generate(level: Level): Promise<Puzzle> {
    const id = ++this.latest;
    const seed = Math.floor(mathRng() * 2 ** 32);
    return new Promise((resolve) => {
      this.resolveLatest = resolve;
      this.pending = { id, level, seed };
      if (this.worker) this.worker.postMessage(this.pending);
      else this.runLocally(this.pending);
    });
  }

  private runLocally(request: GenerateRequest): void {
    setTimeout(() => {
      if (request.id !== this.latest) return;
      this.pending = null;
      this.resolveLatest?.(generate(request.level, seededRng(request.seed)));
    }, 0);
  }

  destroy(): void {
    this.worker?.terminate();
    this.worker = null;
    this.resolveLatest = null;
    this.latest++;
  }
}
