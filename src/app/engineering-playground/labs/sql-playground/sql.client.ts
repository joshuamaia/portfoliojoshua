import { SqlRequestBody, SqlResponse } from './sql.messages';

export type ClientFailure = 'timeout' | 'cancelled' | 'unsupported' | 'crashed';

/** Erro de infraestrutura do cliente (distinto de erro de SQL, que chega como resposta 'error') */
export class SqlClientError extends Error {
  constructor(readonly kind: ClientFailure) {
    super(kind);
  }
}

/** Tempo máximo de uma requisição antes de o worker ser encerrado */
export const QUERY_TIMEOUT_MS = 5000;
/** Primeira carga inclui baixar e compilar o WebAssembly (~690 kB) */
export const INIT_TIMEOUT_MS = 30000;

interface Pending {
  id: number;
  resolve: (r: SqlResponse) => void;
  reject: (e: SqlClientError) => void;
  timer: ReturnType<typeof setTimeout>;
}

// #region snippet:client
/**
 * Cliente do worker: uma requisição por vez, com prazo. Uma consulta síncrona dentro do worker
 * não pode ser interrompida por mensagem, então cancelar (ou estourar o prazo) significa
 * terminate() + criar um worker novo — o banco em memória volta ao estado inicial.
 */
export class SqlClient {
  private worker: Worker | null = null;
  private pending: Pending | null = null;
  private nextId = 1;
  /** Quantas vezes o worker foi recriado (cancelamentos e prazos estourados) */
  restarts = 0;

  constructor(private readonly factory: () => Worker = () => new Worker(new URL('./sql.worker', import.meta.url), { type: 'module' })) {}

  get busy(): boolean {
    return this.pending !== null;
  }

  request(body: SqlRequestBody, timeoutMs = QUERY_TIMEOUT_MS): Promise<SqlResponse> {
    if (this.pending) this.abort('cancelled');
    const worker = this.ensure();
    if (!worker) return Promise.reject(new SqlClientError('unsupported'));
    const id = this.nextId++;
    return new Promise<SqlResponse>((resolve, reject) => {
      const timer = setTimeout(() => this.abort('timeout'), timeoutMs);
      this.pending = { id, resolve, reject, timer };
      worker.postMessage({ ...body, id });
    });
  }

  /** Interrompe a requisição em andamento recriando o worker */
  cancel(): void {
    if (this.pending) this.abort('cancelled');
  }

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
      w.onmessage = ({ data }: MessageEvent<SqlResponse>) => this.receive(data);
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

  private receive(res: SqlResponse): void {
    const p = this.pending;
    if (!p || p.id !== res.id) return; // resposta de uma requisição já abandonada
    clearTimeout(p.timer);
    this.pending = null;
    p.resolve(res);
  }

  private abort(kind: ClientFailure): void {
    const p = this.pending;
    this.pending = null;
    this.worker?.terminate();
    this.worker = null;
    this.restarts++;
    if (p) {
      clearTimeout(p.timer);
      p.reject(new SqlClientError(kind));
    }
  }
}
// #endregion
