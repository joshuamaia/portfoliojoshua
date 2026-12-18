import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { labText } from '../../../shared/lab-text';
import { DS_TEXT } from '../ds.content';
import { Mark, View } from '../ds.model';
import { LETTERS } from '../graph-ds';

/** Grafo em círculo + lista de adjacência */
@Component({
  selector: 'app-graph-view',
  template: `
    <svg viewBox="0 0 100 100" class="dg-svg" aria-hidden="true">
      @for (e of edges(); track e.key) {
        <line [class]="marks()[e.key] ? 'm-' + marks()[e.key] : ''" [attr.x1]="e.x1" [attr.y1]="e.y1" [attr.x2]="e.x2" [attr.y2]="e.y2" />
      }
      @for (v of view().vertices; track v.id) {
        <g [class]="marks()[v.label] ? 'm-' + marks()[v.label] : ''" [attr.transform]="'translate(' + v.x + ',' + v.y + ')'">
          <circle r="6.5" />
          <text dy="2.4">{{ v.label }}</text>
        </g>
      }
    </svg>
    <p class="lab-h">{{ t().adjacency }}</p>
    <dl class="dg-adj">
      @for (row of adjacency(); track row.label) {
        <div><dt>{{ row.label }}</dt><dd>{{ row.list || '∅' }}</dd></div>
      }
    </dl>
  `,
  styles: `
    .dg-svg{display:block;width:100%;max-width:360px;margin:auto}
    line{stroke:var(--border-strong);stroke-width:.8}
    line.m-visit{stroke:var(--accent);stroke-width:1.6}
    line.m-new{stroke:var(--success);stroke-width:1.6}
    line.m-remove{stroke:var(--danger);stroke-dasharray:2 1.5}
    circle{fill:var(--surface);stroke:var(--border-strong);stroke-width:.8}
    text{fill:var(--heading);font:700 5px var(--font-mono);text-anchor:middle}
    .m-visit circle{fill:var(--accent-soft);stroke:var(--accent);stroke-width:1.4}
    .m-compare circle{fill:var(--warning-soft);stroke:var(--warning);stroke-width:1.4}
    .m-found circle,.m-new circle{fill:var(--success-soft);stroke:var(--success);stroke-width:1.6}
    .m-remove circle{fill:var(--danger-soft);stroke:var(--danger)}
    .dg-adj{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:4px;margin:0;font:.85rem var(--font-mono)}
    .dg-adj div{display:flex;gap:6px}
    .dg-adj dt{font-weight:700;color:var(--heading)}
    .dg-adj dd{margin:0}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GraphViewComponent {
  readonly t = labText(DS_TEXT);
  readonly view = input.required<Extract<View, { kind: 'graph' }>>();
  readonly marks = input<Record<string, Mark>>({});

  readonly edges = computed(() => {
    const pos = new Map(this.view().vertices.map((v) => [v.id, v]));
    return this.view()
      .edges.filter(([a, b]) => pos.has(a) && pos.has(b))
      .map(([a, b]) => {
        const p = pos.get(a)!;
        const q = pos.get(b)!;
        // Recorta a aresta na borda dos círculos para não atravessar vértices translúcidos
        const len = Math.hypot(q.x - p.x, q.y - p.y) || 1;
        const dx = ((q.x - p.x) / len) * 7.5;
        const dy = ((q.y - p.y) / len) * 7.5;
        return { key: `${LETTERS[a]}-${LETTERS[b]}`, x1: p.x + dx, y1: p.y + dy, x2: q.x - dx, y2: q.y - dy };
      });
  });

  readonly adjacency = computed(() =>
    this.view().vertices.map((v) => ({
      label: v.label,
      list: this.view()
        .edges.filter(([a, b]) => a === v.id || b === v.id)
        .map(([a, b]) => LETTERS[a === v.id ? b : a])
        .sort()
        .join(', '),
    })),
  );
}
