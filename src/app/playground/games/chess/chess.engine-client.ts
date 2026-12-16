import { handleRequest } from './chess.engine';
import { EngineRequest, EngineResponse } from './chess.messages';
import { Searcher } from './chess.search';

type Handler = (response: EngineResponse) => void;
/** Requisição sem o id (o cliente atribui) */
type RequestBody = EngineRequest extends infer R ? (R extends { id: number } ? Omit<R, 'id'> : never) : never;

// #region snippet:engine-client
/**
 * Cliente do motor: atribui um id a cada requisição e entrega a resposta só ao dono dela.
 * Cancelar (reiniciar, desfazer, mudar a dificuldade, importar, sair da página) encerra o
 * worker com terminate() — a única forma de interromper de fato uma busca síncrona — e cria
 * um novo. Respostas atrasadas de ids antigos são descartadas.
 */
export class EngineClient {
  private worker: Worker | null = null;
  private nextId = 1;
  private active: { id: number; handler: Handler } | null = null;
  /** Sem suporte a Web Worker: mesma implementação na thread principal */
  private fallback: Searcher | null = null;
  private fallbackTimer: ReturnType<typeof setTimeout> | undefined;
  /** Quantas vezes o worker foi encerrado para cancelar uma busca (métrica exibida no Modo Desenvolvedor) */
  terminations = 0;

  constructor(private readonly useWorker = typeof Worker !== 'undefined') {
    this.spawn();
  }

  get usesWorker(): boolean {
    return this.worker !== null;
  }

  get busy(): boolean {
    return this.active !== null;
  }

  private spawn(): void {
    if (!this.useWorker) {
      this.fallback ??= new Searcher();
      return;
    }
    try {
      this.worker = new Worker(new URL('./chess.worker', import.meta.url), { type: 'module' });
      this.worker.onmessage = ({ data }: MessageEvent<EngineResponse>) => this.receive(data);
      this.worker.onerror = () => {
        // Falha ao carregar o worker: passa a usar a thread principal
        this.worker?.terminate();
        this.worker = null;
        this.fallback ??= new Searcher();
        const active = this.active;
        this.active = null;
        active?.handler({ type: 'error', id: active.id, message: 'worker' });
      };
    } catch {
      this.worker = null;
      this.fallback = new Searcher();
    }
  }

  /** Envia uma requisição, cancelando a anterior se ainda estiver em andamento. Devolve o id. */
  request(body: RequestBody, handler: Handler): number {
    this.cancel();
    const id = this.nextId++;
    const req = { ...body, id } as EngineRequest;
    this.active = { id, handler };
    if (this.worker) this.worker.postMessage(req);
    else {
      const searcher = (this.fallback ??= new Searcher());
      this.fallbackTimer = setTimeout(() =>
        handleRequest(
          searcher,
          req,
          (r) => this.receive(r),
          (fn) => (this.fallbackTimer = setTimeout(fn, 0)),
          () => this.active?.id !== id,
        ),
      );
    }
    return id;
  }

  /** Interrompe a requisição em andamento (se houver) */
  cancel(): void {
    if (!this.active) return;
    this.active = null;
    clearTimeout(this.fallbackTimer);
    if (this.worker) {
      this.worker.terminate();
      this.terminations++;
      this.worker = null;
      this.spawn();
    }
  }

  destroy(): void {
    this.active = null;
    clearTimeout(this.fallbackTimer);
    this.worker?.terminate();
    this.worker = null;
    this.fallback = null;
  }

  private receive(response: EngineResponse): void {
    const active = this.active;
    if (!active || response.id !== active.id) return;
    if (response.type === 'result' || response.type === 'done' || response.type === 'error') this.active = null;
    active.handler(response);
  }
}
// #endregion
