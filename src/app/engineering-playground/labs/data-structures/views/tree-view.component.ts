import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { labText } from '../../../shared/lab-text';
import { DS_TEXT } from '../ds.content';
import { Mark, View } from '../ds.model';

const W = 52;
const H = 64;
const TOP = 44;

/** Árvores (BST e heaps): raiz, folhas e arestas pai → filho; heaps mostram também o vetor */
@Component({
  selector: 'app-tree-view',
  template: `
    @let v = view();
    <div class="dt-scroll" tabindex="0" role="region" [attr.aria-label]="t().treeRegion(view().nodes.length)">
      <svg [attr.viewBox]="box()" [attr.width]="width()" class="dt-svg" aria-hidden="true">
        @for (e of edges(); track e.key) {
          <line [attr.x1]="e.x1" [attr.y1]="e.y1" [attr.x2]="e.x2" [attr.y2]="e.y2" />
        }
        @for (n of nodes(); track n.key) {
          <g [class]="'dt-node ' + (marks()[n.key] ? 'm-' + marks()[n.key] : '') + (n.leaf ? ' dt-leaf' : '')" [attr.transform]="n.transform">
            <circle r="19" />
            <text dy="5">{{ n.value }}</text>
            @if (n.root) {
              <text class="dt-tag" dy="-26">{{ t().root }}</text>
            }
          </g>
        }
      </svg>
    </div>
    @if (v.array; as arr) {
      <p class="lab-h">{{ t().arrayView }}</p>
      <ol class="dt-array">
        @for (x of arr; track $index) {
          <li [class]="marks()['' + $index] ? 'm-' + marks()['' + $index] : ''"><b>{{ x }}</b><small>{{ $index }}</small></li>
        }
      </ol>
    }
  `,
  styleUrls: ['./marks.css'],
  styles: `
    .dt-scroll{overflow-x:auto}
    .dt-svg{display:block;height:auto;margin:auto}
    line{stroke:var(--border-strong);stroke-width:2}
    circle{fill:var(--surface);stroke:var(--border-strong);stroke-width:2}
    .dt-leaf circle{stroke-dasharray:4 3}
    text{fill:var(--heading);font:700 13px var(--font-mono);text-anchor:middle}
    .dt-tag{fill:var(--accent);font-size:10px}
    .m-visit circle{fill:var(--accent-soft);stroke:var(--accent)}
    .m-compare circle,.m-swap circle{fill:var(--warning-soft);stroke:var(--warning)}
    .m-found circle,.m-new circle{fill:var(--success-soft);stroke:var(--success);stroke-width:4}
    .m-remove circle{fill:var(--danger-soft);stroke:var(--danger)}
    .dt-array{display:flex;flex-wrap:wrap;gap:4px;margin:0;padding:0;list-style:none}
    .dt-array li{display:grid;justify-items:center;min-width:2.4rem;padding:4px;border:2px solid var(--border-strong);border-radius:6px;font-family:var(--font-mono)}
    .dt-array small{font-size:.62rem;color:var(--text-soft)}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TreeViewComponent {
  readonly t = labText(DS_TEXT);
  readonly view = input.required<Extract<View, { kind: 'tree' }>>();
  readonly marks = input<Record<string, Mark>>({});

  private readonly cols = computed(() => Math.max(1, this.view().nodes.length));
  private readonly rows = computed(() => Math.max(1, ...this.view().nodes.map((n) => n.y + 1)));
  readonly nodes = computed(() => this.view().nodes.map((n) => ({ ...n, transform: `translate(${n.x * W + W / 2},${n.y * H + TOP})` })));
  readonly width = computed(() => this.cols() * W);
  readonly box = computed(() => `0 0 ${this.cols() * W} ${this.rows() * H + TOP - 18}`);
  readonly edges = computed(() => {
    const byKey = new Map(this.view().nodes.map((n) => [n.key, n]));
    return this.view()
      .nodes.filter((n) => n.parent !== null)
      .map((n) => {
        const p = byKey.get(n.parent!)!;
        const [x1, y1, x2, y2] = [p.x * W + W / 2, p.y * H + TOP, n.x * W + W / 2, n.y * H + TOP];
        // Recorta a aresta na borda dos círculos (r = 19 + traço) para não atravessar nós translúcidos
        const len = Math.hypot(x2 - x1, y2 - y1);
        const dx = ((x2 - x1) / len) * 21;
        const dy = ((y2 - y1) / len) * 21;
        return { key: n.key, x1: x1 + dx, y1: y1 + dy, x2: x2 - dx, y2: y2 - dy };
      });
  });
}
