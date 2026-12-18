import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { Diagram, DiagramNode } from './pattern.model';

const W = 150;
const H = 46;
const COL = 190;
const ROW = 84;
const PAD = 8;

/** Ponto da borda da caixa no caminho entre dois centros */
function clip(from: { x: number; y: number }, to: { x: number; y: number }, gap: number): { x: number; y: number } {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const k = Math.min(dx ? (W / 2 + gap) / Math.abs(dx) : Infinity, dy ? (H / 2 + gap) / Math.abs(dy) : Infinity, 1);
  return { x: from.x + dx * k, y: from.y + dy * k };
}

/** Diagrama do padrão: nós, dependências e o objeto ativo no passo atual */
@Component({
  selector: 'app-pattern-diagram',
  template: `
    <div class="pd-scroll" role="region" tabindex="0" [attr.aria-label]="label()">
    <svg [attr.viewBox]="box()" role="img" [attr.aria-label]="label()" [style.max-width.px]="width()">
      <defs>
        <marker id="pd-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="pd-head" /></marker>
      </defs>
      @for (e of lines(); track $index) {
        <line [attr.x1]="e.a.x" [attr.y1]="e.a.y" [attr.x2]="e.b.x" [attr.y2]="e.b.y" class="pd-edge" [class.pd-dashed]="e.dashed" [class.pd-live]="e.live" marker-end="url(#pd-arrow)" />
      }
      @for (n of boxes(); track n.id) {
        <g [attr.transform]="n.at" [class]="'pd-node pd-' + n.kind" [class.pd-on]="n.id === active()">
          <rect [attr.width]="w" [attr.height]="h" [attr.rx]="n.kind === 'store' ? 20 : 8" />
          <text [attr.x]="w / 2" y="19" class="pd-kind">{{ kinds()[n.kind] }}</text>
          <text [attr.x]="w / 2" y="35" class="pd-name" [attr.textLength]="n.fit" lengthAdjust="spacingAndGlyphs">{{ n.text }}</text>
        </g>
      }
    </svg>
    </div>
  `,
  styles: `
    :host{display:block}
    .pd-scroll{overflow-x:auto}
    svg{display:block;width:100%;min-width:300px;height:auto;margin:0 auto}
    .pd-edge{stroke:var(--text-soft);stroke-width:1.6}
    .pd-dashed{stroke-dasharray:5 4}
    .pd-live{stroke:var(--accent);stroke-width:3}
    .pd-head{fill:var(--text-soft)}
    rect{fill:var(--surface);stroke:var(--border-strong);stroke-width:1.5}
    .pd-client rect{stroke:var(--accent-2)}
    .pd-abstract rect{stroke:var(--accent);stroke-dasharray:6 3}
    .pd-class rect{stroke:var(--accent)}
    .pd-store rect{stroke:var(--success)}
    .pd-on rect{fill:var(--accent-soft);stroke:var(--accent);stroke-width:4}
    text{text-anchor:middle}
    .pd-kind{font:9.5px var(--font-mono);fill:var(--text-soft)}
    .pd-name{font:600 12px var(--font);fill:var(--heading)}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatternDiagramComponent {
  private readonly i18n = inject(I18nService);
  readonly diagram = input.required<Diagram>();
  readonly active = input<string | null>(null);
  readonly previous = input<string | null>(null);
  readonly kinds = input.required<Record<DiagramNode['kind'], string>>();
  readonly label = input.required<string>();
  readonly w = W;
  readonly h = H;

  private readonly bounds = computed(() => {
    const nodes = this.diagram().nodes;
    const cols = nodes.map((n) => n.col);
    const rows = nodes.map((n) => n.row);
    const min = Math.min(...cols);
    return { min, w: (Math.max(...cols) - min) * COL + W + PAD * 2, h: Math.max(...rows) * ROW + H + PAD * 2 };
  });
  readonly box = computed(() => `0 0 ${this.bounds().w} ${this.bounds().h}`);
  readonly width = computed(() => this.bounds().w * 1.25);

  private center(n: DiagramNode): { x: number; y: number } {
    return { x: PAD + (n.col - this.bounds().min) * COL + W / 2, y: PAD + n.row * ROW + H / 2 };
  }

  readonly boxes = computed(() =>
    this.diagram().nodes.map((n) => {
      const c = this.center(n);
      const text = this.i18n.t(n.label);
      return { id: n.id, kind: n.kind, text, at: `translate(${c.x - W / 2},${c.y - H / 2})`, fit: text.length > 21 ? W - 14 : null };
    }),
  );

  readonly lines = computed(() => {
    const byId = new Map(this.diagram().nodes.map((n) => [n.id, n]));
    const [a, p] = [this.active(), this.previous()];
    return this.diagram().edges.flatMap((e) => {
      const from = byId.get(e.from);
      const to = byId.get(e.to);
      if (!from || !to) return [];
      const [x, y] = [this.center(from), this.center(to)];
      const live = !!a && !!p && a !== p && ((e.from === p && e.to === a) || (e.from === a && e.to === p));
      return [{ a: clip(x, y, 2), b: clip(y, x, 4), dashed: !!e.dashed, live }];
    });
  });
}
