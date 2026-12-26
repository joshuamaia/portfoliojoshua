import { Directive, ElementRef, afterEveryRender, inject, input } from '@angular/core';

/**
 * Substitui [value] em <input type="number">. Com [value], cada tecla gravava de volta o número
 * normalizado: "007" virava "7", "-" ou "1e" (estados intermediários) viravam "0" e números longos
 * apareciam em notação científica, enquanto a pessoa ainda digitava. Aqui o campo só é reescrito
 * quando não está em foco, e ao sair dele (blur), quando o valor ajustado pelo componente aparece.
 */
@Directive({ selector: 'input[numValue]', host: { '(blur)': 'sync()' } })
export class NumberValueDirective {
  readonly numValue = input<number | string | boolean | null | undefined>();
  private readonly el = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;

  constructor() {
    afterEveryRender({
      write: () => {
        if (this.el.ownerDocument.activeElement !== this.el) this.sync();
      },
    });
  }

  sync(): void {
    const v = this.numValue();
    const text = v === null || v === undefined || (typeof v === 'number' && !Number.isFinite(v)) ? '' : String(v);
    if (this.el.value !== text) this.el.value = text;
  }
}
