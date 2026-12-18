import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Mark, View } from '../ds.model';

/** Listas ligadas: nós, ponteiros next/prev, head, tail e null */
@Component({
  selector: 'app-list-view',
  template: `
    @let v = view();
    <ol class="dl-row">
      @for (n of v.nodes; track n.id; let first = $first; let last = $last) {
        <li class="dl-item">
          <span class="dl-ptr">{{ first ? 'head' : '' }}{{ first && last ? ', ' : '' }}{{ last ? 'tail' : '' }}</span>
          <span [class]="'dl-node ' + (marks()['n' + n.id] ? 'm-' + marks()['n' + n.id] : '')">
            @if (v.doubly) {
              <i>prev</i>
            }
            <b>{{ n.value }}</b><i>next</i>
          </span>
        </li>
        <li class="dl-arrow" aria-hidden="true">{{ v.doubly ? '⇄' : '→' }}</li>
      }
      <li class="dl-null">null</li>
    </ol>
  `,
  styleUrls: ['./marks.css'],
  styles: `
    .dl-row{display:flex;flex-wrap:wrap;align-items:flex-end;gap:4px;margin:0;padding:0;list-style:none}
    .dl-item{display:grid;justify-items:center;gap:2px}
    .dl-ptr{min-height:1.2em;font:600 .7rem var(--font-mono);color:var(--accent)}
    .dl-node{display:flex;align-items:center;gap:6px;padding:8px 10px;border:2px solid var(--border-strong);border-radius:8px;background:var(--surface)}
    .dl-node b{font:700 1rem var(--font-mono);color:var(--heading)}
    .dl-node i{font:.62rem var(--font-mono);color:var(--text-soft)}
    .dl-arrow{align-self:center;padding-top:1.2em;font-size:1.2rem;color:var(--text-soft)}
    .dl-null{align-self:center;padding-top:1.2em;font:600 .8rem var(--font-mono);color:var(--text-soft)}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListViewComponent {
  readonly view = input.required<Extract<View, { kind: 'list' }>>();
  readonly marks = input<Record<string, Mark>>({});
}
