/**
 * Utilitários de Canvas compartilhados por Snake e Queda de Blocos.
 * As cores vêm dos tokens CSS do site, então o desenho acompanha os temas
 * claro, escuro e alto contraste sem código específico por tema.
 */

/** Ajusta a resolução interna ao devicePixelRatio (nitidez em telas de alta densidade) */
export function prepareCanvas(canvas: HTMLCanvasElement, width: number, height: number): CanvasRenderingContext2D | null {
  const ratio = Math.min(window.devicePixelRatio || 1, 3);
  const pixelWidth = Math.round(width * ratio);
  const pixelHeight = Math.round(height * ratio);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  const ctx = canvas.getContext('2d');
  ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
  return ctx;
}

/** Lê tokens de cor (ex.: --accent) no elemento; leitura barata o bastante para cada quadro desenhado */
export function themeColors<K extends string>(element: Element, names: Record<K, string>): Record<K, string> {
  const style = getComputedStyle(element);
  const colors = {} as Record<K, string>;
  for (const [key, variable] of Object.entries(names) as [K, string][]) {
    colors[key] = style.getPropertyValue(variable).trim() || '#888';
  }
  return colors;
}

export function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}
