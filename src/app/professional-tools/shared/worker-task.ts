/**
 * Executor genérico de tarefas em Web Worker com prazo e cancelamento. Código síncrono dentro do
 * worker (uma regex com backtracking, um diff enorme, uma consulta SQL) não pode ser interrompido
 * por mensagem: cancelar ou estourar o prazo significa terminate() e criar outro worker depois.
 */

export type WorkerFailure = 'timeout' | 'cancelled' | 'unsupported' | 'crashed';

export class WorkerTaskError extends Error {
  constructor(readonly kind: WorkerFailure) {
    super(kind);
  }
}

interface Pending<R> {
  id: number;
  resolve: (r: R) => void;
  reject: (e: WorkerTaskError) => void;
  timer: ReturnType<typeof setTimeout>;
  onProgress?: (fraction: number) => void;
}

/** Mensagens trocadas: a requisição leva um id; a resposta devolve o mesmo id */
export interface WorkerEnvelope {
  id: number;
}

/** Mensagem intermediária de progresso (não encerra a requisição) */
export interface WorkerProgress {
  id: number;
  progress: number;
}

export class WorkerTask<Req extends object, Res extends WorkerEnvelope> {
  private worker: Worker | null = null;
  private pending: Pending<Res> | null = null;
  private nextId = 1;
  /** Quantas vezes o worker foi encerrado por cancelamento ou prazo */
  restarts = 0;

  constructor(private readonly factory: () => Worker) {}

  get busy(): boolean {
    return this.pending !== null;
  }

  /** Uma requisição por vez: uma nova cancela a anterior */
  run(body: Req, timeoutMs: number, transfer: Transferable[] = [], onProgress?: (fraction: number) => void): Promise<Res> {
    if (this.pending) this.abort('cancelled');
    const worker = this.ensure();
    if (!worker) return Promise.reject(new WorkerTaskError('unsupported'));
    const id = this.nextId++;
    return new Promise<Res>((resolve, reject) => {
      const timer = setTimeout(() => this.abort('timeout'), timeoutMs);
      this.pending = { id, resolve, reject, timer, onProgress };
      worker.postMessage({ ...body, id }, transfer);
    });
  }

  cancel(): void {
    if (this.pending) this.abort('cancelled');
  }

  /** Encerra o worker (ao sair da ferramenta) */
  dispose(): void {
    this.cancel();
    this.worker?.terminate();
    this.worker = null;
  }

  private ensure(): Worker | null {
    if (this.worker) return this.worker;
    if (typeof Worker === 'undefined') return null;
    try {
      const w = this.factory();
      w.onmessage = ({ data }: MessageEvent<Res | WorkerProgress>) => this.receive(data);
      w.onerror = (e) => {
        e.preventDefault();
        this.abort('crashed');
      };
      this.worker = w;
      return w;
    } catch {
      return null;
    }
  }

  private receive(res: Res | WorkerProgress): void {
    const p = this.pending;
    if (!p || p.id !== res.id) return;
    if ('progress' in res && typeof res.progress === 'number' && !('ok' in res)) {
      p.onProgress?.(res.progress);
      return;
    }
    clearTimeout(p.timer);
    this.pending = null;
    p.resolve(res as Res);
  }

  private abort(kind: WorkerFailure): void {
    const p = this.pending;
    this.pending = null;
    if (p) clearTimeout(p.timer);
    this.worker?.terminate();
    this.worker = null;
    this.restarts++;
    p?.reject(new WorkerTaskError(kind));
  }
}
