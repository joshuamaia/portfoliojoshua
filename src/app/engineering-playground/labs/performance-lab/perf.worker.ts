/// <reference lib="webworker" />
import { PerfRequest, PerfResponse, crunch } from './perf.core';

/** Recebe um pedaço do vetor (transferido, sem cópia), processa e devolve a soma e o próprio pedaço */
addEventListener('message', ({ data }: MessageEvent<PerfRequest>) => {
  const reply: PerfResponse = { sum: crunch(data.values, data.complexity), values: data.values };
  postMessage(reply, { transfer: [data.values.buffer] });
});
