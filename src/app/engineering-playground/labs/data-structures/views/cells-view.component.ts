import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { labText } from '../../../shared/lab-text';
import { DS_TEXT } from '../ds.content';
import { Mark, View } from '../ds.model';

/** Vetor, pilha (vertical), fila e fila circular */
@Component({
  selector: 'app-cells-view',
  template: `
    @let v = view();
    <ol class="dc-row" [class.dc-stack]="stack()">
      @for (c of v.cells; track $index) {
        <li class="dc-slot">
          <span class="dc-ptr">{{ pointersAt()[$index] }}</span>
          <span [class]="'dc-cell ' + (marks()[$index] ? 'm-' + marks()[$index] : '') + (c.value === null ? ' dc-empty' : '')">{{ c.value ?? '·' }}</span>
          <small>{{ $index }}</small>
        </li>
      }
    </ol>
    @if (v.ring) {
      <p class="lab-note">↺ {{ t().wrap }}</p>
    }
  `,
  styleUrls: ['./marks.css'],
  styles: `
    .dc-row{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none}
    .dc-stack{flex-direction:column-reverse;align-items:center}
    .dc-slot{display:grid;justify-items:center;gap:2px}
    .dc-stack .dc-slot{grid-template-columns:3rem 3.4rem 1.5rem;align-items:center}
    .dc-cell{display:grid;place-items:center;min-width:3rem;height:3rem;padding:0 4px;border:2px solid var(--border-strong);border-radius:8px;background:var(--surface);font:700 1rem var(--font-mono);color:var(--heading)}
    .dc-empty{border-style:dashed;color:var(--text-soft);font-weight:400}
    .dc-ptr{min-height:1.2em;font:600 .7rem var(--font-mono);color:var(--accent)}
    small{font:.68rem var(--font-mono);color:var(--text-soft)}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CellsViewComponent {
  readonly t = labText(DS_TEXT);
  readonly view = input.required<Extract<View, { kind: 'cells' }>>();
  readonly marks = input<Record<string, Mark>>({});
  readonly stack = computed(() => this.view().pointers.some((p) => p.name === 'top'));
  readonly pointersAt = computed(() => {
    const out: Record<number, string> = {};
    for (const p of this.view().pointers) out[p.at] = out[p.at] ? `${out[p.at]}, ${p.name}` : p.name;
    return out;
  });
}
