/// <reference lib="webworker" />
import { seededRng } from '../../core/random';
import { generate } from './sudoku.logic';
import { GenerateRequest, GenerateResponse } from './sudoku.generator';

// #region snippet:worker
/** Gera desafios fora da thread principal: a interface continua responsiva */
addEventListener('message', ({ data }: MessageEvent<GenerateRequest>) => {
  const puzzle = generate(data.level, seededRng(data.seed));
  postMessage({ id: data.id, puzzle } satisfies GenerateResponse);
});
// #endregion
