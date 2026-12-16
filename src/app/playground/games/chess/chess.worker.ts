/// <reference lib="webworker" />
import { handleRequest } from './chess.engine';
import { EngineRequest, EngineResponse } from './chess.messages';
import { Searcher } from './chess.search';

// #region snippet:worker
/**
 * O motor roda fora da thread principal: a busca é síncrona e pesada, e a interface
 * continua respondendo. A tabela de transposição vive aqui entre os lances.
 * O cancelamento efetivo é feito pela interface com worker.terminate() (uma busca
 * síncrona não lê mensagens no meio do caminho); requisições fatiadas também
 * respeitam um pedido de cancelamento entre fatias.
 */
const searcher = new Searcher();
let current = 0;

addEventListener('message', ({ data }: MessageEvent<EngineRequest>) => {
  current = data.id;
  const id = data.id;
  handleRequest(
    searcher,
    data,
    (response: EngineResponse) => postMessage(response),
    (fn) => setTimeout(fn, 0),
    () => current !== id,
  );
});
// #endregion
