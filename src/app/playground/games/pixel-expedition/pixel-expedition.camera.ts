import { TILE, VIEW_H, VIEW_W } from './pixel-expedition.config';
import { Rect } from './pixel-expedition.vector';

// #region snippet:camera
/**
 * Câmera com suavização exponencial (independente da taxa de quadros),
 * antecipação no sentido do movimento e limites do mundo.
 * No modo infinito, minX só avança: a câmera nunca volta.
 */
export class Camera {
  x = 0;
  y = 0;
  readonly w = VIEW_W;
  readonly h = VIEW_H;
  bounds = { minX: 0, maxX: VIEW_W, minY: 0, maxY: VIEW_H };
  /** Trava minX na posição atual (rolagem só para a frente) */
  ratchet = false;
  /** Rigidez da mola (1/s): maior = segue mais de perto */
  stiffness = 7;

  follow(target: Rect, facing: number, dt: number): void {
    const lookAhead = facing * 2 * TILE;
    const tx = target.x + target.w / 2 - this.w / 2 + lookAhead;
    const ty = target.y + target.h / 2 - this.h * 0.55;
    const k = 1 - Math.exp(-this.stiffness * dt);
    this.x += (tx - this.x) * k;
    this.y += (ty - this.y) * k * 0.8;
    this.clamp();
  }

  snap(target: Rect): void {
    this.x = target.x + target.w / 2 - this.w / 2;
    this.y = target.y + target.h / 2 - this.h * 0.55;
    this.clamp();
  }

  private clamp(): void {
    const b = this.bounds;
    this.x = Math.max(b.minX, Math.min(b.maxX - this.w, this.x));
    this.y = Math.max(b.minY, Math.min(b.maxY - this.h, this.y));
    if (this.ratchet) b.minX = Math.max(b.minX, this.x);
  }

  /** Faixa de tiles visível (culling): só essas células são desenhadas */
  visibleTiles(): { c0: number; c1: number; r0: number; r1: number } {
    return {
      c0: Math.floor(this.x / TILE),
      c1: Math.floor((this.x + this.w - 0.001) / TILE),
      r0: Math.floor(this.y / TILE),
      r1: Math.floor((this.y + this.h - 0.001) / TILE),
    };
  }

  sees(r: Rect, margin = 0): boolean {
    return r.x + r.w > this.x - margin && r.x < this.x + this.w + margin && r.y + r.h > this.y - margin && r.y < this.y + this.h + margin;
  }
}
// #endregion
