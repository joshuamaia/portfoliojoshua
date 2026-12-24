import { Directive, ElementRef, afterEveryRender, inject, input } from '@angular/core';

/**
 * Valor controlado de <select> cujas opções vêm de @for. Com [value], o Angular aplica o valor
 * antes de as opções existirem (o @for das opções roda depois do binding do select) e o
 * navegador acaba mostrando a primeira opção — divergindo do estado real. Aqui o valor é
 * reaplicado depois de cada renderização, quando as opções já existem.
 */
@Directive({ selector: 'select[ptValue]' })
export class SelectValueDirective {
  readonly ptValue = input.required<string>();
  private readonly el = inject<ElementRef<HTMLSelectElement>>(ElementRef).nativeElement;

  constructor() {
    afterEveryRender({
      write: () => {
        const v = this.ptValue();
        if (this.el.value !== v) this.el.value = v;
      },
    });
  }
}
