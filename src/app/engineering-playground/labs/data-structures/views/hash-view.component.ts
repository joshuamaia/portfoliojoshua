import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { labText } from '../../../shared/lab-text';
import { DS_TEXT } from '../ds.content';
import { Mark, View } from '../ds.model';

/** Buckets com encadeamento: colisões aparecem como listas com mais de uma chave */
@Component({
  selector: 'app-hash-view',
  template: `
    @let v = view();
    <p class="lab-note">{{ t().loadFactor(v.size, v.buckets.length) }} · {{ t().collisions(collisions()) }}</p>
    <ol class="dh-table">
      @for (b of v.buckets; track $index; let bi = $index) {
        <li class="dh-row">
          <span [class]="'dh-bucket ' + (marks()['b' + bi] ? 'm-' + marks()['b' + bi] : '') + (b.length > 1 ? ' dh-coll' : '')">{{ bi }}</span>
          @for (k of b; track k; let i = $index) {
            <span class="dh-arrow" aria-hidden="true">→</span>
            <span [class]="'dh-key ' + (marks()[bi + ':' + i] ? 'm-' + marks()[bi + ':' + i] : '')">{{ k }}</span>
          }
        </li>
      }
    </ol>
  `,
  styleUrls: ['./marks.css'],
  styles: `
    .dh-table{display:grid;gap:4px;margin:0;padding:0;list-style:none}
    .dh-row{display:flex;flex-wrap:wrap;align-items:center;gap:4px}
    .dh-bucket,.dh-key{display:grid;place-items:center;min-width:2.4rem;height:2.2rem;padding:0 6px;border:2px solid var(--border-strong);border-radius:6px;font:700 .9rem var(--font-mono);color:var(--heading);background:var(--surface)}
    .dh-bucket{background:var(--surface-2);color:var(--text-soft)}
    .dh-coll{border-color:var(--warning);border-style:dashed}
    .dh-arrow{color:var(--text-soft)}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HashViewComponent {
  readonly t = labText(DS_TEXT);
  readonly view = input.required<Extract<View, { kind: 'hash' }>>();
  readonly marks = input<Record<string, Mark>>({});
  readonly collisions = computed(() => this.view().buckets.filter((b) => b.length > 1).length);
}
