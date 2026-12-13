import { Directive, input, output } from '@angular/core';
import { Direction, swipeDirection } from '../core/direction';

/**
 * Detecta gestos de deslizar (toque ou caneta) sobre o elemento.
 * O elemento deve ter touch-action: none para que o gesto não role a página;
 * por isso a diretiva só é usada nos tabuleiros, nunca no restante do CV.
 */
@Directive({
  selector: '[appSwipe]',
  host: {
    '(pointerdown)': 'onDown($event)',
    '(pointerup)': 'onUp($event)',
    '(pointercancel)': 'start = null',
  },
})
export class SwipeDirective {
  readonly swipeThreshold = input(24);
  readonly appSwipe = output<Direction>();
  /** Toque curto, sem deslocamento */
  readonly tap = output<PointerEvent>();

  start: { x: number; y: number; id: number } | null = null;

  onDown(event: PointerEvent): void {
    if (event.pointerType === 'mouse') return;
    this.start = { x: event.clientX, y: event.clientY, id: event.pointerId };
  }

  onUp(event: PointerEvent): void {
    if (!this.start || this.start.id !== event.pointerId) return;
    const direction = swipeDirection(event.clientX - this.start.x, event.clientY - this.start.y, this.swipeThreshold());
    this.start = null;
    if (direction) this.appSwipe.emit(direction);
    else this.tap.emit(event);
  }
}
