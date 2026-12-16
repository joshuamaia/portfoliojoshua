import { Routes } from '@angular/router';
import { L } from '../i18n/i18n';
import { GameId } from './game.model';
import { gameInfo } from './games.catalog';

/** Título da aba: "<jogo> · Dev Playground" (o SeoService acrescenta o nome do autor) */
function title(id: GameId): L {
  const name = gameInfo(id).name;
  return { pt: `${name.pt} · Dev Playground`, en: `${name.en} · Dev Playground` };
}

/**
 * Cada jogo é um chunk lazy independente: abrir um jogo não baixa os demais
 * (o Three.js, por exemplo, só é baixado na rota do cubo).
 */
export const PLAYGROUND_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./home/playground-home.component').then((m) => m.PlaygroundHomeComponent),
  },
  {
    path: 'tic-tac-toe',
    data: { seoTitle: title('tic-tac-toe') },
    loadComponent: () => import('./games/tic-tac-toe/tic-tac-toe.component').then((m) => m.TicTacToeComponent),
  },
  {
    path: 'memory',
    data: { seoTitle: title('memory') },
    loadComponent: () => import('./games/memory/memory.component').then((m) => m.MemoryComponent),
  },
  {
    path: 'snake',
    data: { seoTitle: title('snake') },
    loadComponent: () => import('./games/snake/snake.component').then((m) => m.SnakeComponent),
  },
  {
    path: 'number-merge',
    data: { seoTitle: title('number-merge') },
    loadComponent: () => import('./games/number-merge/number-merge.component').then((m) => m.NumberMergeComponent),
  },
  {
    path: 'block-drop',
    data: { seoTitle: title('block-drop') },
    loadComponent: () => import('./games/block-drop/block-drop.component').then((m) => m.BlockDropComponent),
  },
  {
    path: 'minesweeper',
    data: { seoTitle: title('minesweeper') },
    loadComponent: () => import('./games/minesweeper/minesweeper.component').then((m) => m.MinesweeperComponent),
  },
  {
    path: 'sudoku',
    data: { seoTitle: title('sudoku') },
    loadComponent: () => import('./games/sudoku/sudoku.component').then((m) => m.SudokuComponent),
  },
  {
    path: 'cube',
    data: { seoTitle: title('cube') },
    loadComponent: () => import('./games/cube/cube.component').then((m) => m.CubeComponent),
  },
  {
    path: 'maze-chase',
    data: { seoTitle: title('maze-chase') },
    loadComponent: () => import('./games/maze-chase/maze-chase.component').then((m) => m.MazeChaseComponent),
  },
  {
    path: 'neural-flight',
    data: { seoTitle: title('neural-flight') },
    loadComponent: () => import('./games/neural-flight/neural-flight.component').then((m) => m.NeuralFlightComponent),
  },
  {
    path: 'pixel-expedition',
    data: { seoTitle: title('pixel-expedition') },
    loadComponent: () => import('./games/pixel-expedition/pixel-expedition.component').then((m) => m.PixelExpeditionComponent),
  },
  {
    path: 'chess',
    data: { seoTitle: title('chess') },
    loadComponent: () => import('./games/chess/chess.component').then((m) => m.ChessComponent),
  },
];
