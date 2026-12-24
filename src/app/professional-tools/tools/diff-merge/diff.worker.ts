import { DiffTimeout, diffLines, diffTokens, merge3 } from '../../core/diff';
import { DiffRequest, DiffResponse } from './diff.messages';

/**
 * Worker do Diff & Merge Studio: comparações grandes rodam fora da thread da interface. O prazo interno
 * (budgetMs) devolve "timeout"; a página ainda pode encerrar o worker (cancelar) a qualquer momento.
 */
addEventListener('message', ({ data }: MessageEvent<DiffRequest>) => {
  const t0 = performance.now();
  const deadline = t0 + data.budgetMs;
  try {
    let res: DiffResponse;
    if (data.type === 'lines') res = { id: data.id, ok: true, type: 'lines', result: diffLines(data.a, data.b, data.opts, deadline), ms: performance.now() - t0 };
    else if (data.type === 'tokens') res = { id: data.id, ok: true, type: 'tokens', result: diffTokens(data.a, data.b, data.mode, data.opts, deadline), ms: performance.now() - t0 };
    else res = { id: data.id, ok: true, type: 'merge3', result: merge3(data.base, data.a, data.b, data.opts, deadline), ms: performance.now() - t0 };
    postMessage(res);
  } catch (e) {
    postMessage({ id: data.id, ok: false, error: e instanceof DiffTimeout ? 'timeout' : 'failed', message: e instanceof Error ? e.message : String(e) } satisfies DiffResponse);
  }
});
