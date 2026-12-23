/// <reference lib="webworker" />
import { handle } from './tokenizer.core';
import { TokenizerRequest } from './tokenizer.model';

/** O vocabulário (≈ 1 MB) é carregado e executado fora da thread da interface */
addEventListener('message', ({ data }: MessageEvent<TokenizerRequest>) => {
  postMessage(handle(data));
});
