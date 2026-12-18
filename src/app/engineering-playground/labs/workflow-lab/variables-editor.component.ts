import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { labPairs } from '../../shared/lab-text';
import { isVariableName } from './expression';
import { WF_TEXT } from './workflow.content';
import { Value, Variables } from './workflow.model';

/** Texto digitado → valor: número, verdadeiro/falso ou texto curto; null quando recusado */
export function parseValue(text: string): Value | null {
  const t = text.trim();
  if (t === 'true' || t === 'false') return t === 'true';
  if (/^-?\d{1,12}([.,]\d{1,6})?$/.test(t)) return Number(t.replace(',', '.'));
  return t.length <= 100 ? t : null;
}

/** Lista editável de variáveis do processo (nome e valor) */
@Component({
  selector: 'app-variables-editor',
  template: `
    @let t = this.t();
    @for (v of entries(); track v[0]) {
      <label class="lab-field"><span class="lab-mono">{{ v[0] }}</span><input [value]="v[1]" [disabled]="disabled()" maxlength="100" (change)="change(v[0], $any($event.target).value)" /></label>
    } @empty {<p class="lab-note">{{ t.noVariables }}</p>}
    @if (!disabled()) {
      <form class="lab-row" (submit)="$event.preventDefault(); change(name.value, value.value) && (name.value = value.value = '')">
        <label class="lab-field ve-new">{{ t.variable }}<input #name maxlength="40" autocomplete="off" /></label>
        <label class="lab-field ve-new">{{ t.value }}<input #value maxlength="100" autocomplete="off" /></label>
        <button type="submit" class="btn-x btn-ghost-x">{{ t.addVariable }}</button>
      </form>
    }
    @if (invalid()) {<p class="lab-error" role="alert">{{ t.badVariable }}</p>}
  `,
  styles: `:host{display:grid;gap:8px} .ve-new{flex:1 1 90px} .ve-new input{width:100%}`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VariablesEditorComponent {
  readonly variables = input.required<Variables>();
  readonly disabled = input(false);
  readonly set = output<{ name: string; value: Value }>();
  readonly t = labPairs(WF_TEXT);
  readonly entries = computed(() => Object.entries(this.variables()));
  readonly invalid = signal(false);

  change(name: string, text: string): boolean {
    const value = parseValue(text);
    const ok = isVariableName(name.trim()) && value !== null;
    this.invalid.set(!ok);
    if (ok) this.set.emit({ name: name.trim(), value });
    return ok;
  }
}
