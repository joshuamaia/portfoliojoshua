import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { labText } from '../../shared/lab-text';
import { CONCURRENCY_TEXT } from './concurrency.content';
import { Frame } from './kernel';

const SIZE = 300;
const NODE = 19;

/** Grafo de alocação: tarefas (círculos) e recursos (quadrados), com o ciclo de espera em destaque */
@Component({
  selector: 'app-wait-graph',
  template: `
    @let t = this.t();
    <svg [attr.viewBox]="'0 0 ' + size + ' ' + size" role="img" [attr.aria-label]="summary()">
      <defs>
        <marker id="wg-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" class="wg-head" /></marker>
      </defs>
      @for (e of edges(); track $index) {
        <line [attr.x1]="e.x1" [attr.y1]="e.y1" [attr.x2]="e.x2" [attr.y2]="e.y2" [class]="'wg-edge' + (e.wait ? ' wg-wait' : '') + (e.hot ? ' wg-hot' : '')" marker-end="url(#wg-arrow)" />
      }
      @for (n of nodes(); track n.id) {
        @if (n.task) {<circle [attr.cx]="n.x" [attr.cy]="n.y" [attr.r]="r" [class.wg-hot]="n.hot" />}
        @else {<rect [attr.x]="n.x - r" [attr.y]="n.y - r + 3" [attr.width]="r * 2" [attr.height]="r * 2 - 6" rx="4" [class.wg-hot]="n.hot" />}
        <text [attr.x]="n.x" [attr.y]="n.y + 4">{{ n.id }}</text>
      }
    </svg>
    <p class="lab-note">{{ t.graphLabel }}</p>
    <p [class]="frame().cycle.length ? 'lab-error' : 'lab-note'">{{ frame().cycle.length ? t.cycle(loop()) : t.noCycle }}</p>
  `,
  styles: `
    :host{display:grid;gap:8px}
    svg{width:100%;max-width:300px;height:auto;margin:0 auto}
    circle,rect{fill:var(--surface);stroke:var(--accent);stroke-width:2}
    rect{stroke:var(--accent-2)}
    text{font:700 11px var(--font-mono);fill:var(--heading);text-anchor:middle}
    .wg-edge{stroke:var(--text-soft);stroke-width:2}
    .wg-wait{stroke-dasharray:5 4}
    .wg-hot{stroke:var(--danger);stroke-width:3}
    .wg-head{fill:var(--text-soft)}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WaitGraphComponent {
  readonly t = labText(CONCURRENCY_TEXT);
  readonly names = input.required<readonly string[]>();
  readonly frame = input.required<Frame>();
  readonly size = SIZE;
  readonly r = NODE;

  readonly loop = computed(() => [...this.frame().cycle, this.frame().cycle[0]].join(' → '));
  readonly summary = computed(() => {
    const t = this.t();
    return `${t.graph}. ${this.frame().resources.map((r) => `${r.id}: ${t.holders} ${r.holders.join(', ') || t.free}; ${t.waitingList} ${r.waiting.join(', ') || t.nobody}`).join('. ')}`;
  });

  readonly nodes = computed(() => {
    const cycle = new Set(this.frame().cycle);
    const res = this.frame().resources;
    const ids = Array.from({ length: Math.max(this.names().length, res.length) }, (_, i) => [res[i]?.id, this.names()[i]]).flat().filter((x): x is string => !!x);
    return ids.map((id, i) => {
      const a = (i / ids.length) * 2 * Math.PI - Math.PI / 2;
      const r = res.find((x) => x.id === id);
      const hot = r ? r.holders.some((h) => cycle.has(h)) && r.waiting.some((w) => cycle.has(w)) : cycle.has(id);
      return { id, task: !r, hot, x: SIZE / 2 + Math.cos(a) * 118, y: SIZE / 2 + Math.sin(a) * 118 };
    });
  });

  readonly edges = computed(() => {
    const at = new Map(this.nodes().map((n) => [n.id, n]));
    const line = (from: string, to: string, wait: boolean) => {
      const a = at.get(from)!;
      const b = at.get(to)!;
      const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const ux = ((b.x - a.x) / d) * (NODE + 3);
      const uy = ((b.y - a.y) / d) * (NODE + 3);
      return { x1: a.x + ux, y1: a.y + uy, x2: b.x - ux, y2: b.y - uy, wait, hot: a.hot && b.hot };
    };
    return this.frame().resources.flatMap((r) => [...r.holders.map((h) => line(r.id, h, false)), ...r.waiting.map((w) => line(w, r.id, true))]);
  });
}
