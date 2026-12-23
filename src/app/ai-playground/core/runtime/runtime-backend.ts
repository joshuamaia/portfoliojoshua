import { InjectionToken } from '@angular/core';
import { RuntimeRequest, RuntimeResponse } from './runtime.protocol';

type Op = RuntimeRequest extends infer R ? (R extends { id: number } ? Omit<R, 'id'> : never) : never;
export type RuntimeOp = Op;
export type RuntimeEvent = { type: 'progress'; loaded: number; total: number; file: string } | { type: 'token'; text: string };

/** Ponto de troca entre o gerenciador de modelos e o motor de inferência (o worker real ou um falso nos testes) */
export interface RuntimeBackend {
  request(op: RuntimeOp, onEvent?: (event: RuntimeEvent) => void): Promise<unknown>;
  /** Encerra o motor: tudo o que estava carregado é descartado */
  terminate(): void;
}

/** Worker do Transformers.js, criado no primeiro pedido (nunca ao abrir a página) */
export class WorkerRuntimeBackend implements RuntimeBackend {
  private worker?: Worker;
  private nextId = 1;
  private readonly pending = new Map<number, { resolve: (v: unknown) => void; reject: (e: Error) => void; onEvent?: (e: RuntimeEvent) => void }>();

  request(op: RuntimeOp, onEvent?: (event: RuntimeEvent) => void): Promise<unknown> {
    const id = this.nextId++;
    const worker = this.ensure();
    if (op.op === 'interrupt') {
      worker.postMessage({ ...op, id });
      return Promise.resolve(true);
    }
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject, onEvent });
      worker.postMessage({ ...op, id });
    });
  }

  terminate(): void {
    this.worker?.terminate();
    this.worker = undefined;
    for (const p of this.pending.values()) p.reject(new Error('cancelled'));
    this.pending.clear();
  }

  private ensure(): Worker {
    if (this.worker) return this.worker;
    const worker = new Worker(new URL('./model-runtime.worker', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }: MessageEvent<RuntimeResponse>) => {
      const p = this.pending.get(data.id);
      if (!p) return;
      if (data.type === 'done') {
        this.pending.delete(data.id);
        if (data.ok) p.resolve(data.result);
        else p.reject(new Error(data.error));
      } else if (data.type === 'progress') {
        p.onEvent?.({ type: 'progress', loaded: data.loaded, total: data.total, file: data.file });
      } else {
        p.onEvent?.({ type: 'token', text: data.text });
      }
    };
    worker.onerror = (e) => {
      e.preventDefault();
      const error = new Error('worker-error');
      for (const p of this.pending.values()) p.reject(error);
      this.pending.clear();
      this.worker?.terminate();
      this.worker = undefined;
    };
    this.worker = worker;
    return worker;
  }
}

export const RUNTIME_BACKEND = new InjectionToken<() => RuntimeBackend>('RUNTIME_BACKEND', {
  providedIn: 'root',
  factory: () => () => new WorkerRuntimeBackend(),
});
