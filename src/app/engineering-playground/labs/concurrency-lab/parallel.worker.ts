/// <reference lib="webworker" />
import { ParallelRequest, ParallelResponse, countPrimes } from './parallel.core';

// #region snippet:parallel-worker
/** Cada mensagem traz um pedaço do trabalho (ou um contador compartilhado) e recebe uma resposta */
addEventListener('message', ({ data }: MessageEvent<ParallelRequest>) => {
  const t0 = performance.now();
  if (data.type === 'primes') {
    const count = countPrimes(data.from, data.to);
    const reply: ParallelResponse = { type: 'primes', count, ms: performance.now() - t0 };
    return postMessage(reply);
  }
  // Memória compartilhada de verdade: todos os workers escrevem no mesmo inteiro
  const cell = new Int32Array(data.buffer);
  for (let i = 0; i < data.times; i++) {
    if (data.atomic) Atomics.add(cell, 0, 1);
    else cell[0] = cell[0] + 1;
  }
  const reply: ParallelResponse = { type: 'shared', ms: performance.now() - t0 };
  postMessage(reply);
});
// #endregion
