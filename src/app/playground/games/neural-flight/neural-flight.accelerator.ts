import { AcceleratorRequest, AcceleratorResponse } from './neural-flight.messages';
import { Trainer, TrainerSnapshot } from './neural-flight.simulation';

/**
 * Encapsula o Web Worker do modo acelerado. Sem suporte a workers (ou se o worker falhar),
 * executa as gerações na thread principal, uma por tarefa, com a mesma interface e o mesmo resultado.
 */
export class Accelerator {
  private worker: Worker | null = null;
  private fallback: Trainer | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private running = false;

  constructor(private readonly onMessage: (message: AcceleratorResponse) => void) {
    if (typeof Worker === 'undefined') return;
    try {
      this.worker = new Worker(new URL('./neural-flight.worker', import.meta.url), { type: 'module' });
      this.worker.onmessage = ({ data }: MessageEvent<AcceleratorResponse>) => this.receive(data);
      this.worker.onerror = () => {
        this.worker?.terminate();
        this.worker = null;
      };
    } catch {
      this.worker = null;
    }
  }

  get usesWorker(): boolean {
    return this.worker !== null;
  }

  get active(): boolean {
    return this.running;
  }

  start(snapshot: TrainerSnapshot): void {
    this.running = true;
    if (this.worker) {
      this.post({ type: 'start', snapshot });
    } else {
      this.fallback = new Trainer(snapshot.config, snapshot);
      this.timer = setTimeout(() => this.fallbackLoop(), 0);
    }
  }

  stop(): void {
    if (!this.running) return;
    if (this.worker) {
      this.post({ type: 'stop' });
    } else if (this.fallback) {
      clearTimeout(this.timer);
      const snapshot = this.fallback.snapshot();
      this.fallback = null;
      this.receive({ type: 'stopped', snapshot });
    }
  }

  destroy(): void {
    clearTimeout(this.timer);
    this.worker?.terminate();
    this.worker = null;
    this.fallback = null;
    this.running = false;
  }

  private post(message: AcceleratorRequest): void {
    this.worker?.postMessage(message);
  }

  private receive(message: AcceleratorResponse): void {
    if (message.type !== 'progress') this.running = false;
    this.onMessage(message);
  }

  private fallbackLoop(): void {
    const trainer = this.fallback;
    if (!trainer) return;
    const stats = trainer.runGeneration();
    if (stats) this.receive({ type: 'progress', stats, snapshot: trainer.snapshot() });
    if (!stats || trainer.done) {
      this.fallback = null;
      this.receive({ type: 'finished', snapshot: trainer.snapshot() });
      return;
    }
    this.timer = setTimeout(() => this.fallbackLoop(), 0);
  }
}
