import { generate } from '../../core/test-data';
import { GenerateRequest, GenerateResponse } from './test-data.messages';

/** Worker do Test Data Factory: gera fora da thread da interface e informa o progresso */
addEventListener('message', ({ data }: MessageEvent<GenerateRequest>) => {
  try {
    let last = 0;
    const result = generate(data.schema, data.seed, (p) => {
      const now = performance.now();
      if (p < 1 && now - last < 100) return;
      last = now;
      postMessage({ id: data.id, progress: p });
    });
    postMessage({ id: data.id, ok: true, result } satisfies GenerateResponse);
  } catch (e) {
    postMessage({ id: data.id, ok: false, message: e instanceof Error ? e.message : String(e) } satisfies GenerateResponse);
  }
});
