import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { EncodingId, TokenizeResult, TokenizerRequest, TokenizerResponse } from './tokenizer.model';

type Result = TokenizeResult | number[] | number;
type Pending = { resolve: (value: Result) => void; reject: (error: Error) => void };

/**
 * Cliente do tokenizador: um Web Worker criado sob demanda e compartilhado pelos laboratórios
 * (Tokenization, RAG, Context Window, Attention, Prompt e Pipeline). Sem suporte a Worker, carrega o
 * mesmo código na página. Cada vocabulário é baixado uma vez e fica na memória do worker.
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

  /** Vocabulários já carregados nesta sessão (o próximo uso não baixa nada) */
  readonly loaded = signal<ReadonlySet<EncodingId>>(new Set());

  tokenize(text: string, encoding: EncodingId = 'cl100k_base'): Promise<TokenizeResult> {
    return this.track(encoding, this.send({ id: this.nextId++, op: 'tokenize', text, encoding }) as Promise<TokenizeResult>);
  }

  count(texts: string[], encoding: EncodingId = 'cl100k_base'): Promise<number[]> {
    return texts.length ? this.track(encoding, this.send({ id: this.nextId++, op: 'count', texts, encoding }) as Promise<number[]>) : Promise.resolve([]);
  }

  vocabularySize(encoding: EncodingId): Promise<number> {
    return this.track(encoding, this.send({ id: this.nextId++, op: 'info', encoding }) as Promise<number>);
  }

  private track<T>(encoding: EncodingId, p: Promise<T>): Promise<T> {
    return p.then((v) => {
      if (!this.loaded().has(encoding)) this.loaded.set(new Set([...this.loaded(), encoding]));
      return v;
    });
  }

  /** Encerra o worker e rejeita o que estiver pendente (o próximo pedido cria outro) */
  dispose(): void {
    this.worker?.terminate();
    this.worker = undefined;
    this.loaded.set(new Set());
    for (const p of this.pending.values()) p.reject(new Error('disposed'));
    this.pending.clear();
  }

  private send(request: TokenizerRequest): Promise<Result> {
    if (this.status() === 'idle') this.status.set('loading');
    if (typeof Worker === 'undefined') {
      this.local ??= import('./tokenizer.core');
      return this.local.then(async (core) => this.settle(await core.handle(request)));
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

  private settle(response: TokenizerResponse): Result {
    if (!response.ok) throw new Error(response.error);
    this.status.set('ready');
    return response.result;
  }
}
