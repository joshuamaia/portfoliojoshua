import { analyzeMove, runComparison } from './chess.analysis';
import { positionFromFen } from './chess.fen';
import { EngineRequest, EngineResponse } from './chess.messages';
import { Searcher } from './chess.search';

/**
 * Executa uma requisição do motor. Usado pelo Web Worker e, sem suporte a workers,
 * pela thread principal: a mesma implementação nos dois casos.
 * Requisições longas (comparação, análise) são fatiadas: `schedule` agenda o próximo passo,
 * e `cancelled()` interrompe entre um passo e outro.
 */
export function handleRequest(searcher: Searcher, req: EngineRequest, post: (r: EngineResponse) => void, schedule: (fn: () => void) => void, cancelled: () => boolean): void {
  try {
    switch (req.type) {
      case 'search': {
        const result = searcher.search(positionFromFen(req.fen), req.options, req.history, (info) => post({ type: 'progress', id: req.id, info }), req.ttMb);
        post({ type: 'result', id: req.id, result });
        return;
      }
      case 'compare': {
        const queue = [...req.variants];
        const step = () => {
          if (cancelled()) return;
          const variant = queue.shift();
          if (!variant) return post({ type: 'done', id: req.id });
          post({ type: 'compare-row', id: req.id, row: runComparison(req.fen, variant, req.mode, req.depth, req.timeMs) });
          schedule(step);
        };
        step();
        return;
      }
      case 'analyze': {
        let index = 0;
        const step = () => {
          if (cancelled()) return;
          const item = req.items[index];
          if (!item) return post({ type: 'done', id: req.id });
          const analysis = analyzeMove(searcher, item.fenBefore, item.uci, item.history, req.options);
          index++;
          post({ type: 'analysis', id: req.id, nodeId: item.nodeId, analysis, index, total: req.items.length });
          schedule(step);
        };
        step();
        return;
      }
      case 'clear':
        searcher.clearTables();
        post({ type: 'done', id: req.id });
        return;
    }
  } catch (e) {
    post({ type: 'error', id: req.id, message: e instanceof Error ? e.message : String(e) });
  }
}
