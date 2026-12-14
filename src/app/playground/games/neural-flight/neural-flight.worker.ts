/// <reference lib="webworker" />
import { AcceleratorRequest, AcceleratorResponse } from './neural-flight.messages';
import { Trainer } from './neural-flight.simulation';

// #region snippet:worker
/**
 * Modo acelerado: gerações completas sem renderização, fora da thread principal.
 * Cada geração roda em uma tarefa separada (setTimeout), assim o pedido de parada
 * é recebido entre duas gerações.
 */
let trainer: Trainer | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
const send = (message: AcceleratorResponse) => postMessage(message);

function loop(): void {
  if (!trainer) return;
  const stats = trainer.runGeneration();
  if (stats) send({ type: 'progress', stats, snapshot: trainer.snapshot() });
  if (!stats || trainer.done) {
    send({ type: 'finished', snapshot: trainer.snapshot() });
    trainer = null;
    return;
  }
  timer = setTimeout(loop, 0);
}

addEventListener('message', ({ data }: MessageEvent<AcceleratorRequest>) => {
  clearTimeout(timer);
  if (data.type === 'start') {
    trainer = new Trainer(data.snapshot.config, data.snapshot);
    timer = setTimeout(loop, 0);
  } else if (trainer) {
    send({ type: 'stopped', snapshot: trainer.snapshot() });
    trainer = null;
  }
});
// #endregion
