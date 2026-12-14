import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ARCHITECTURE, FLAP_THRESHOLD } from './neural-flight.config';
import { weightHiddenOutput, weightInputHidden } from './neural-flight.network';

/** Cópia do estado da rede em um instante (o componente pai atualiza ~10×/s, não a cada quadro) */
export interface NetworkSnapshot {
  genome: Float64Array;
  inputs: Float64Array;
  hidden: Float64Array;
  output: number;
}

const W = 340;
const H = 250;
const COLUMNS = [100, 205, 292];

interface Edge {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  positive: boolean;
  width: number;
  opacity: number;
}

const rows = (n: number) => Array.from({ length: n }, (_, i) => 22 + ((H - 44) * (i + 0.5)) / n);

/**
 * Rede 5 → 8 → 1 desenhada em SVG: ligações azuis (peso positivo) ou vermelhas (negativo),
 * espessura proporcional ao |peso|; neurônios preenchidos conforme a ativação atual.
 */
@Component({
  selector: 'app-network-view',
  template: `
    @let s = snapshot();
    <figure class="nv">
      <svg [attr.viewBox]="'0 0 ' + width + ' ' + height" role="img" [attr.aria-label]="summary()">
        @for (e of edges(); track $index) {
          <line [attr.x1]="e.x1" [attr.y1]="e.y1" [attr.x2]="e.x2" [attr.y2]="e.y2" [class]="e.positive ? 'nv-pos' : 'nv-neg'" [attr.stroke-width]="e.width" [attr.stroke-opacity]="e.opacity" />
        }
        @for (y of inputRows; track $index; let i = $index) {
          <circle [attr.cx]="columns[0]" [attr.cy]="y" r="11" class="nv-node" [attr.fill-opacity]="activity(s?.inputs?.[i])" />
          <text [attr.x]="columns[0] - 18" [attr.y]="y + 3" text-anchor="end" class="nv-label">{{ inputLabels()[i] }}</text>
          <text [attr.x]="columns[0]" [attr.y]="y + 3" text-anchor="middle" class="nv-value">{{ value(s?.inputs?.[i]) }}</text>
        }
        @for (y of hiddenRows; track $index; let i = $index) {
          <circle [attr.cx]="columns[1]" [attr.cy]="y" r="9" class="nv-node" [attr.fill-opacity]="activity(s?.hidden?.[i])" />
        }
        <circle [attr.cx]="columns[2]" [attr.cy]="outputRow" r="16" [class]="'nv-node nv-out' + (flap() ? ' nv-on' : '')" [attr.fill-opacity]="s ? 0.2 + s.output * 0.8 : 0.1" />
        <text [attr.x]="columns[2]" [attr.y]="outputRow + 3" text-anchor="middle" class="nv-value">{{ s ? s.output.toFixed(2) : '—' }}</text>
        <text [attr.x]="columns[2]" [attr.y]="outputRow + 32" text-anchor="middle" class="nv-label nv-strong">{{ outputLabel() }}</text>
      </svg>
      <figcaption class="nv-legend">
        <span><svg width="16" height="4" aria-hidden="true"><line x1="0" y1="2" x2="16" y2="2" class="nv-pos" stroke-width="2" /></svg>{{ positiveLabel() }}</span>
        <span><svg width="16" height="4" aria-hidden="true"><line x1="0" y1="2" x2="16" y2="2" class="nv-neg" stroke-width="2" /></svg>{{ negativeLabel() }}</span>
      </figcaption>
    </figure>
  `,
  styles: `
    .nv {
      --pos: #257de0;
      --neg: #ec4647;
      margin: 0;
      display: grid;
      gap: 4px;
    }
    :host-context([data-bs-theme='dark']) .nv {
      --pos: #338ced;
      --neg: #eb6263;
    }
    svg {
      width: 100%;
      height: auto;
    }
    .nv-pos {
      stroke: var(--pos);
    }
    .nv-neg {
      stroke: var(--neg);
    }
    .nv-node {
      fill: var(--accent);
      stroke: var(--border-strong);
      stroke-width: 1.5;
    }
    .nv-out.nv-on {
      stroke: var(--accent);
      stroke-width: 3;
    }
    .nv-label {
      font: 500 9px var(--font-mono);
      fill: var(--text-soft);
    }
    .nv-strong {
      fill: var(--heading);
      font-weight: 700;
    }
    .nv-value {
      font: 600 7.5px var(--font-mono);
      fill: var(--heading);
    }
    .nv-legend {
      display: flex;
      gap: 14px;
      font-size: 0.78rem;
      color: var(--text-soft);
    }
    .nv-legend span {
      white-space: nowrap;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NetworkViewComponent {
  readonly snapshot = input<NetworkSnapshot | null>(null);
  readonly inputLabels = input.required<readonly string[]>();
  readonly outputLabel = input.required<string>();
  readonly positiveLabel = input.required<string>();
  readonly negativeLabel = input.required<string>();
  readonly description = input.required<string>();

  readonly width = W;
  readonly height = H;
  readonly columns = COLUMNS;
  readonly inputRows = rows(ARCHITECTURE[0]);
  readonly hiddenRows = rows(ARCHITECTURE[1]);
  readonly outputRow = H / 2;

  readonly flap = computed(() => (this.snapshot()?.output ?? 0) > FLAP_THRESHOLD);

  readonly summary = computed(() => {
    const s = this.snapshot();
    return s ? `${this.description()} ${this.outputLabel()}: ${s.output.toFixed(2)}.` : this.description();
  });

  /** Ligações recalculadas só quando o genoma muda (troca de agente ou de geração) */
  readonly edges = computed<Edge[]>(
    () => {
      const genome = this.snapshot()?.genome;
      if (!genome) return [];
      const edges: Edge[] = [];
      const push = (x1: number, y1: number, x2: number, y2: number, w: number) =>
        edges.push({ x1, y1, x2, y2, positive: w >= 0, width: 0.5 + Math.min(4, Math.abs(w) * 1.5), opacity: 0.25 + Math.min(0.7, Math.abs(w) * 0.35) });
      this.hiddenRows.forEach((hy, h) => {
        this.inputRows.forEach((iy, i) => push(COLUMNS[0], iy, COLUMNS[1], hy, weightInputHidden(genome, h, i)));
        push(COLUMNS[1], hy, COLUMNS[2], this.outputRow, weightHiddenOutput(genome, h));
      });
      return edges;
    },
    { equal: (a, b) => a.length === b.length && a.every((e, i) => e.width === b[i].width && e.positive === b[i].positive) },
  );

  activity(v: number | undefined): number {
    return v === undefined ? 0.1 : 0.12 + Math.min(1, Math.abs(v)) * 0.8;
  }

  value(v: number | undefined): string {
    return v === undefined ? '' : v.toFixed(1);
  }
}
