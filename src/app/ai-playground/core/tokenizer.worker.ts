/// <reference lib="webworker" />
import { handle } from './tokenizer.core';
import { TokenizerRequest } from './tokenizer.model';

/** Os vocabulários (0,6 a 2,4 MB) são carregados e executados fora da thread da interface */
addEventListener('message', async ({ data }: MessageEvent<TokenizerRequest>) => {
  postMessage(await handle(data));
});
