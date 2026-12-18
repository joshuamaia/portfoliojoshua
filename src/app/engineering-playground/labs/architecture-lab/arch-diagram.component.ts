import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { bfs, pathTo } from '../algorithm-lab/graph-core';
import { Dot, StationView } from './sim.engine';
import { BreakerState, NodeKind } from './sim.model';

export interface DiagramNode {
  id: string;
  kind: NodeKind;
  kindLabel: string;
  label: string;
  x: number;
  y: number;
  view: StationView | null;
  /** Linha de status já traduzida (uso/fila, acertos, mensagens) */
  status: string;
  /** 0..1 para a barra de utilização (null = sem barra) */
  load: number | null;
}

export interface DiagramEdge {
  from: string;
  to: string;
  async: boolean;
}

const COL = 172;
const ROW = 128;
const BOX_W = 136;
const BOX_H = 74;
/** Espaço acima da primeira linha (selo do Circuit Breaker) */
const TOP = 24;

/** Divide o rótulo em até duas linhas para caber na caixa */
function wrap(text: string, max = 19): string[] {
  if (text.length <= max) return [text];
  const words = text.split(' ');
  let first = '';
  while (words.length && (first + ' ' + words[0]).trim().length <= max) first = (first + ' ' + words.shift()).trim();
  const rest = words.join(' ');
  return [first || text.slice(0, max), rest.length > max ? rest.slice(0, max - 1) + '…' : rest].filter(Boolean);
}

@Component({
  selector: 'app-arch-diagram',
  template: `
    <div class="ad-scroll">
      <svg [attr.viewBox]="'0 0 ' + width() + ' ' + height()" [attr.width]="width()" class="ad-svg" role="img" [attr.aria-label]="label()">
        <defs>
          <marker id="ad-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" class="ad-arrowhead" />
          </marker>
        </defs>
        @for (e of edgeLines(); track e.key) {
          <line [attr.x1]="e.x1" [attr.y1]="e.y1" [attr.x2]="e.x2" [attr.y2]="e.y2" class="ad-edge" [class.ad-async]="e.async" marker-end="url(#ad-arrow)" />
        }
        @if (badge(); as b) {
          <g [attr.transform]="b.transform" [class]="'ad-cb ad-cb-' + b.state">
            <rect x="-42" y="-11" width="84" height="22" rx="11" />
            <text dy="4">{{ b.text }}</text>
          </g>
        }
        @for (n of boxes(); track n.id) {
          <g [attr.transform]="n.transform" [class]="'ad-node ad-' + n.kind">
            <rect [attr.x]="-boxW / 2" [attr.y]="-boxH / 2" [attr.width]="boxW" [attr.height]="boxH" rx="10" class="ad-box" />
            <text class="ad-kind" [attr.y]="-boxH / 2 + 14">{{ n.kindLabel }}</text>
            @for (line of n.lines; track $index) {
              <text class="ad-label" [attr.y]="n.labelY + $index * 15">{{ line }}</text>
            }
            @if (n.status) {
              <text class="ad-status" [attr.y]="boxH / 2 - 10">{{ n.status }}</text>
            }
            @if (n.load !== null) {
              <rect [attr.x]="-boxW / 2 + 8" [attr.y]="boxH / 2 - 5" [attr.width]="boxW - 16" height="3" rx="1.5" class="ad-track" />
              <rect [attr.x]="-boxW / 2 + 8" [attr.y]="boxH / 2 - 5" [attr.width]="(boxW - 16) * n.load" height="3" rx="1.5" [class]="'ad-load ' + n.loadClass" />
            }
            @for (i of n.instances; track $index) {
              <g [attr.transform]="i.transform" [class]="'ad-inst ' + i.cls">
                <circle r="5" />
                @if (i.cls === 'down') {
                  <path d="M-3,-3 L3,3 M3,-3 L-3,3" />
                }
              </g>
            }
          </g>
        }
        @for (d of dotPoints(); track d.id) {
          <circle r="4.5" [attr.cx]="d.x" [attr.cy]="d.y" [class]="'ad-dot ad-dot-' + d.kind" />
        }
      </svg>
    </div>
  `,
  styles: `
    :host{display:block}
    .ad-scroll{overflow-x:auto;padding:4px 0}
    .ad-svg{display:block;max-width:100%;height:auto;margin:auto}
    .ad-edge{stroke:var(--border-strong);stroke-width:2}
    .ad-async{stroke-dasharray:6 5}
    .ad-arrowhead{fill:var(--border-strong)}
    .ad-box{fill:var(--surface);stroke:var(--border-strong);stroke-width:2}
    .ad-client .ad-box,.ad-frontend .ad-box,.ad-bff .ad-box{stroke:#0284c7}
    .ad-gateway .ad-box,.ad-lb .ad-box{stroke:#7c3aed}
    .ad-service .ad-box,.ad-worker .ad-box{stroke:var(--accent)}
    .ad-db .ad-box,.ad-cache .ad-box{stroke:#059669}
    .ad-broker .ad-box,.ad-queue .ad-box{stroke:#d97706}
    .ad-external .ad-box{stroke:#be123c;stroke-dasharray:6 4}
    text{text-anchor:middle;fill:var(--heading)}
    .ad-kind{font:600 9.5px var(--font-mono);text-transform:uppercase;letter-spacing:.06em;fill:var(--text-soft)}
    .ad-label{font-size:12px;font-weight:700}
    .ad-status{font:10.5px var(--font-mono);fill:var(--text)}
    .ad-track{fill:var(--border)}
    .ad-load.ok{fill:#16a34a}
    .ad-load.warn{fill:#d97706}
    .ad-load.hot{fill:#dc2626}
    .ad-inst circle{fill:var(--accent);stroke:var(--accent);stroke-width:1.5}
    .ad-inst.warming circle{fill:var(--surface)}
    .ad-inst.draining circle{fill:var(--surface);stroke-dasharray:2 2}
    .ad-inst.down circle{fill:var(--surface);stroke:#dc2626}
    .ad-inst path{stroke:#dc2626;stroke-width:1.5}
    .ad-cb rect{stroke-width:2}
    .ad-cb text{font:700 10.5px var(--font-mono)}
    .ad-cb-closed rect{fill:#dcfce7;stroke:#16a34a}
    .ad-cb-open rect{fill:#fee2e2;stroke:#dc2626}
    .ad-cb-half-open rect{fill:#fef3c7;stroke:#d97706}
    .ad-cb text{fill:#111827}
    .ad-dot{stroke:var(--surface);stroke-width:1.5}
    .ad-dot-request{fill:#2563eb}
    .ad-dot-async{fill:#d97706}
    .ad-dot-ok{fill:#16a34a}
    .ad-dot-fallback{fill:#ca8a04}
    .ad-dot-error,.ad-dot-rejected,.ad-dot-timeout{fill:#dc2626}
    :host-context(html[data-bs-theme='dark']) .ad-dot-request{fill:#60a5fa}
    :host-context(html[data-bs-theme='dark']) .ad-dot-ok{fill:#4ade80}
    :host-context(html[data-bs-theme='dark']) .ad-dot-error,:host-context(html[data-bs-theme='dark']) .ad-dot-rejected{fill:#f87171}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArchDiagramComponent {
  readonly nodes = input.required<DiagramNode[]>();
  readonly edges = input.required<DiagramEdge[]>();
  readonly dots = input<Dot[]>([]);
  readonly breaker = input<{ from: string; to: string; state: BreakerState; text: string } | null>(null);
  readonly label = input.required<string>();

  readonly boxW = BOX_W;
  readonly boxH = BOX_H;

  readonly width = computed(() => (Math.max(0, ...this.nodes().map((n) => n.x)) + 1) * COL);
  /** Linhas usadas pelo cenário (cenários de uma linha não deixam espaço vazio acima) */
  private readonly minY = computed(() => Math.min(...this.nodes().map((n) => n.y)));
  readonly height = computed(() => (Math.max(0, ...this.nodes().map((n) => n.y)) - this.minY() + 1) * ROW + TOP);
  private readonly centers = computed(() => new Map(this.nodes().map((n) => [n.id, { x: n.x * COL + COL / 2, y: (n.y - this.minY()) * ROW + ROW / 2 + TOP - 10 }])));

  readonly boxes = computed(() =>
    this.nodes().map((n) => {
      const c = this.centers().get(n.id)!;
      const lines = wrap(n.label);
      const count = n.view?.instances.length ?? 0;
      return {
        ...n,
        lines,
        labelY: lines.length > 1 ? -8 : 0,
        transform: `translate(${c.x},${c.y})`,
        loadClass: (n.load ?? 0) >= 0.9 ? 'hot' : (n.load ?? 0) >= 0.7 ? 'warn' : 'ok',
        instances:
          count > 1 || n.view?.instances.some((i) => !i.alive)
            ? n.view!.instances.map((i, k) => ({
                transform: `translate(${(k - (count - 1) / 2) * 14},${BOX_H / 2 + 12})`,
                cls: !i.alive ? 'down' : i.draining ? 'draining' : i.warming ? 'warming' : 'active',
              }))
            : [],
      };
    }),
  );

  /** Arestas recortadas na borda das caixas, para a seta não ficar escondida */
  readonly edgeLines = computed(() =>
    this.edges().map((e) => {
      const a = this.centers().get(e.from)!;
      const b = this.centers().get(e.to)!;
      const [x1, y1] = this.clip(a, b);
      const [x2, y2] = this.clip(b, a);
      return { key: `${e.from}-${e.to}`, x1, y1, x2, y2, async: e.async };
    }),
  );

  readonly badge = computed(() => {
    const b = this.breaker();
    if (!b) return null;
    const a = this.centers().get(b.from);
    const c = this.centers().get(b.to);
    if (!a || !c) return null;
    return { transform: `translate(${(a.x + c.x) / 2},${Math.min(a.y, c.y) - BOX_H / 2 - 14})`, state: b.state, text: b.text };
  });

  // #region snippet:dot-route
  /**
   * Rota visual entre dois nós: respostas voltam ao cliente atravessando os componentes do
   * caminho. A rota é o menor caminho no grafo de arestas (o mesmo BFS do Algorithm Lab),
   * e cada trecho vai de borda a borda das caixas.
   */
  private readonly routes = computed(() => {
    const ids = this.nodes().map((n) => n.id);
    const index = new Map(ids.map((id, i) => [id, i]));
    const adj: number[][] = ids.map(() => []);
    for (const e of this.edges()) {
      const a = index.get(e.from)!;
      const b = index.get(e.to)!;
      adj[a].push(b);
      adj[b].push(a);
    }
    const cache = new Map<string, { x1: number; y1: number; x2: number; y2: number; len: number }[]>();
    return (from: string, to: string) => {
      const key = from + '>' + to;
      if (!cache.has(key)) {
        const s = index.get(from);
        const g = index.get(to);
        let hops = s === undefined || g === undefined ? [] : pathTo(bfs(s, (v) => adj[v], g).parent, s, g).map((i) => ids[i]);
        if (hops.length < 2) hops = [from, to];
        const centers = this.centers();
        cache.set(
          key,
          hops.slice(1).map((id, i) => {
            const a = centers.get(hops[i])!;
            const b = centers.get(id)!;
            const [x1, y1] = this.clip(a, b);
            const [x2, y2] = this.clip(b, a);
            return { x1, y1, x2, y2, len: Math.hypot(x2 - x1, y2 - y1) };
          }),
        );
      }
      return cache.get(key)!;
    };
  });

  readonly dotPoints = computed(() => {
    const route = this.routes();
    return this.dots().flatMap((d) => {
      if (!this.centers().has(d.from) || !this.centers().has(d.to)) return [];
      const segs = route(d.from, d.to);
      let rest = d.progress * segs.reduce((s, x) => s + x.len, 0);
      for (const g of segs) {
        if (rest <= g.len || g === segs[segs.length - 1]) {
          const f = g.len ? Math.min(1, rest / g.len) : 0;
          return [{ id: d.id, kind: d.kind, x: g.x1 + (g.x2 - g.x1) * f, y: g.y1 + (g.y2 - g.y1) * f }];
        }
        rest -= g.len;
      }
      return [];
    });
  });
  // #endregion

  private clip(from: { x: number; y: number }, to: { x: number; y: number }): [number, number] {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const sx = dx ? BOX_W / 2 / Math.abs(dx) : Infinity;
    const sy = dy ? BOX_H / 2 / Math.abs(dy) : Infinity;
    const s = Math.min(sx, sy) + 0.04;
    return [from.x + dx * s, from.y + dy * s];
  }
}
