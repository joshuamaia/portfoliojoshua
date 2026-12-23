import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { TokenizeResult, TokenizerRequest, TokenizerResponse } from './tokenizer.model';

type Pending = { resolve: (value: TokenizeResult | number[]) => void; reject: (error: Error) => void };

/**
 * Cliente do tokenizador: um Web Worker criado sob demanda e compartilhado pelos laboratórios
 * (Tokenization, RAG e Context Window). Sem suporte a Worker, carrega o mesmo código na página.
 */
@Injectable({ providedIn: 'root' })
export class TokenizerService {
  readonly status = signal<'idle' | 'loading' | 'ready' | 'error'>('idle');
  private worker?: Worker;
  private local?: Promise<typeof import('./tokenizer.core')>;
  private readonly pending = new Map<number, Pending>();
  private nextId = 1;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.dispose());
  }

  tokenize(text: string): Promise<TokenizeResult> {
    return this.send({ id: this.nextId++, op: 'tokenize', text }) as Promise<TokenizeResult>;
  }

  count(texts: string[]): Promise<number[]> {
    return texts.length ? (this.send({ id: this.nextId++, op: 'count', texts }) as Promise<number[]>) : Promise.resolve([]);
  }

  /** Encerra o worker e rejeita o que estiver pendente (o próximo pedido cria outro) */
  dispose(): void {
    this.worker?.terminate();
    this.worker = undefined;
    for (const p of this.pending.values()) p.reject(new Error('disposed'));
    this.pending.clear();
  }

  private send(request: TokenizerRequest): Promise<TokenizeResult | number[]> {
    if (this.status() === 'idle') this.status.set('loading');
    if (typeof Worker === 'undefined') {
      this.local ??= import('./tokenizer.core');
      return this.local.then((core) => this.settle(core.handle(request)));
    }
    return new Promise((resolve, reject) => {
      this.pending.set(request.id, { resolve, reject });
      this.ensureWorker().postMessage(request);
    });
  }

  private ensureWorker(): Worker {
    if (this.worker) return this.worker;
    const worker = new Worker(new URL('./tokenizer.worker', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }: MessageEvent<TokenizerResponse>) => {
      const p = this.pending.get(data.id);
      this.pending.delete(data.id);
      if (!p) return;
      try {
        p.resolve(this.settle(data));
      } catch (e) {
        p.reject(e as Error);
      }
    };
    worker.onerror = () => {
      this.status.set('error');
      this.dispose();
    };
    this.worker = worker;
    return worker;
  }

  private settle(response: TokenizerResponse): TokenizeResult | number[] {
    if (!response.ok) throw new Error(response.error);
    this.status.set('ready');
    return response.result;
  }
}
