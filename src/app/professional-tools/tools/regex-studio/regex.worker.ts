import { runRegex } from '../../core/regex';
import { RegexRequest, RegexResponse } from './regex.messages';

/**
 * Worker do Regex Studio: executa o RegExp fora da thread da interface. Uma expressão com
 * backtracking catastrófico trava só este worker, que a página encerra (terminate) ao estourar o prazo.
 */
addEventListener('message', ({ data }: MessageEvent<RegexRequest>) => {
  try {
    postMessage({ id: data.id, ok: true, run: runRegex(data.pattern, data.flags, data.text, data.replacement) } satisfies RegexResponse);
  } catch (e) {
    postMessage({ id: data.id, ok: false, message: e instanceof Error ? e.message : String(e) } satisfies RegexResponse);
  }
});
