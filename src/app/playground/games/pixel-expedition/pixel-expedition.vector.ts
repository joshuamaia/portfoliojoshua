// #region snippet:vector2d
/**
 * Vetor 2D mutável. A física usa operações "in place" (sem alocar a cada tick);
 * as funções puras existem para testes e cálculos pontuais.
 */
export class Vector2D {
  constructor(
    public x = 0,
    public y = 0,
  ) {}

  set(x: number, y: number): this {
    this.x = x;
    this.y = y;
    return this;
  }

  add(v: Vector2D): this {
    this.x += v.x;
    this.y += v.y;
    return this;
  }

  /** this += v * s (acumula forças e integra velocidades) */
  addScaled(v: Vector2D, s: number): this {
    this.x += v.x * s;
    this.y += v.y * s;
    return this;
  }

  scale(s: number): this {
    this.x *= s;
    this.y *= s;
    return this;
  }

  length(): number {
    return Math.hypot(this.x, this.y);
  }

  clone(): Vector2D {
    return new Vector2D(this.x, this.y);
  }

  static add(a: Vector2D, b: Vector2D): Vector2D {
    return new Vector2D(a.x + b.x, a.y + b.y);
  }

  static sub(a: Vector2D, b: Vector2D): Vector2D {
    return new Vector2D(a.x - b.x, a.y - b.y);
  }

  static dot(a: Vector2D, b: Vector2D): number {
    return a.x * b.x + a.y * b.y;
  }

  static normalize(v: Vector2D): Vector2D {
    const len = v.length();
    return len === 0 ? new Vector2D() : new Vector2D(v.x / len, v.y / len);
  }
}
// #endregion

/** Aproxima `value` de `target` em no máximo `delta` (atrito, aceleração limitada) */
export function approach(value: number, target: number, delta: number): number {
  if (value < target) return Math.min(value + delta, target);
  return Math.max(value - delta, target);
}

export function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
