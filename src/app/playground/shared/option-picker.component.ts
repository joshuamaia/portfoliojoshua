import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

export interface PickerOption<T extends string = string> {
  value: T;
  label: string;
}

let nextId = 0;

/**
 * Grupo de botões de rádio nativos com aparência segmentada: dificuldade, modo de jogo…
 * Rádios nativos mantêm o comportamento esperado de teclado (setas dentro do grupo).
 */
@Component({
  selector: 'app-option-picker',
  template: `
    <fieldset class="op" [disabled]="disabled()">
      <legend class="op-legend">{{ label() }}</legend>
      <div class="op-options">
        @for (option of options(); track option.value) {
          <label class="op-option">
            <input
              type="radio"
              [name]="name"
              [value]="option.value"
              [checked]="value() === option.value"
              (change)="value.set(option.value)"
            />
            <span>{{ option.label }}</span>
          </label>
        }
      </div>
    </fieldset>
  `,
  styles: `
    .op {
      margin: 0;
      padding: 0;
      border: 0;
      min-width: 0;
    }
    .op-legend {
      float: none;
      width: auto;
      margin: 0 0 8px;
      padding: 0;
      font: 500 0.75rem var(--font-mono);
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--text-soft);
    }
    .op-options {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      padding: 4px;
      border: 1px solid var(--border-strong);
      border-radius: 12px;
      background: var(--surface-2);
    }
    .op-option {
      position: relative;
      flex: 1 1 auto;
      min-width: 0;
    }
    .op-option input {
      position: absolute;
      inset: 0;
      opacity: 0;
      margin: 0;
      cursor: pointer;
    }
    .op-option span {
      display: block;
      padding: 8px 6px;
      border-radius: 9px;
      white-space: nowrap;
      border: 1px solid transparent;
      text-align: center;
      font-weight: 600;
      font-size: 0.88rem;
      color: var(--text);
      transition: background-color 0.2s ease, color 0.2s ease;
    }
    .op-option input:checked + span {
      background: var(--surface);
      color: var(--accent);
      border-color: var(--accent-border);
      box-shadow: var(--shadow-sm);
    }
    .op-option input:focus-visible + span {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }
    .op[disabled] .op-option span {
      opacity: 0.6;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OptionPickerComponent<T extends string = string> {
  readonly label = input.required<string>();
  readonly options = input.required<PickerOption<T>[]>();
  readonly disabled = input(false);
  readonly value = model.required<T>();
  readonly name = `pg-option-${nextId++}`;
}
