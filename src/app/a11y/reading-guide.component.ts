import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { A11yPreferencesService } from './a11y-preferences.service';

/** Altura da faixa de leitura, em pixels */
const BAND = 56;

/**
 * Guia de leitura: escurece a tela acima e abaixo de uma faixa que acompanha o
 * ponteiro (mouse, toque) e o foco do teclado. Puramente visual (aria-hidden).
 */
@Component({
  selector: 'app-reading-guide',
  template: `
    @if (enabled()) {
      <div class="rg-mask rg-top" [style.height.px]="top()" aria-hidden="true"></div>
      <div class="rg-band" [style.top.px]="top()" [style.height.px]="band" aria-hidden="true"></div>
      <div class="rg-mask rg-bottom" [style.top.px]="top() + band" aria-hidden="true"></div>
    }
  `,
  styles: `
    .rg-mask,
    .rg-band {
      position: fixed;
      left: 0;
      right: 0;
      z-index: 1040;
      pointer-events: none;
    }
    .rg-mask {
      background: rgba(0, 0, 0, 0.55);
    }
    .rg-top {
      top: 0;
    }
    .rg-bottom {
      bottom: 0;
    }
    .rg-band {
      border-top: 2px solid var(--accent);
      border-bottom: 2px solid var(--accent);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReadingGuideComponent {
  private readonly prefs = inject(A11yPreferencesService).prefs;
  private readonly document = inject(DOCUMENT);

  readonly band = BAND;
  readonly enabled = computed(() => this.prefs().readingGuide);
  private readonly y = signal(200);
  readonly top = computed(() => Math.max(0, this.y() - BAND / 2));

  constructor() {
    const onPointer = (event: PointerEvent) => this.y.set(event.clientY);
    const onFocus = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      const rect = target?.getBoundingClientRect?.();
      if (rect) this.y.set(rect.top + rect.height / 2);
    };
    effect((onCleanup) => {
      if (!this.enabled()) return;
      this.document.addEventListener('pointermove', onPointer, { passive: true });
      this.document.addEventListener('focusin', onFocus);
      onCleanup(() => {
        this.document.removeEventListener('pointermove', onPointer);
        this.document.removeEventListener('focusin', onFocus);
      });
    });
    inject(DestroyRef).onDestroy(() => {
      this.document.removeEventListener('pointermove', onPointer);
      this.document.removeEventListener('focusin', onFocus);
    });
  }
}
