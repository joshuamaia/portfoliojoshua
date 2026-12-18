import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { labText } from '../../shared/lab-text';
import { CONCURRENCY_TEXT } from './concurrency.content';
import { Run } from './kernel';

const CELL = 14;
const LANE = 26;
const LEFT = 34;
const TOP = 16;
/** Tiques visíveis: a janela acompanha o tique atual */
const WINDOW = 48;

/** Linha do tempo das tarefas: uma faixa por tarefa, uma célula por tique (cor, textura e letra) */
@Component({
  selector: 'app-task-timeline',
  template: `
    <div class="tl-scroll" tabindex="0" role="region" [attr.aria-label]="t().timelineLabel(run().names.join(', '), tick())">
      <svg [attr.viewBox]="'0 0 ' + width + ' ' + height()" role="img" [attr.aria-label]="t().timelineLabel(run().names.join(', '), tick())">
        <defs>
          <pattern id="tl-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" class="tl-wait-bg" /><line x1="0" y1="0" x2="0" y2="6" class="tl-wait-line" /></pattern>
        </defs>
        @for (a of axis(); track a.tick) {
          <text [attr.x]="a.x" y="10" class="tl-axis">{{ a.tick }}</text>
          <line [attr.x1]="a.x" [attr.x2]="a.x" [attr.y1]="top" [attr.y2]="height()" class="tl-grid" />
        }
        @for (lane of lanes(); track lane.name) {
          <text x="2" [attr.y]="lane.y + 17" class="tl-name">{{ lane.name }}</text>
          @for (c of lane.cells; track c.x) {
            <rect [attr.x]="c.x" [attr.y]="lane.y + 3" [attr.width]="c.w" height="20" rx="3" [class]="'tl-' + c.kind" />
            @if (c.letter) {<text [attr.x]="c.x + c.w / 2" [attr.y]="lane.y + 17" [class]="'tl-letter tl-l-' + c.kind">{{ c.letter }}</text>}
          }
        }
        @if (cycleAt(); as x) {<line [attr.x1]="x" [attr.x2]="x" [attr.y1]="top" [attr.y2]="height()" class="tl-cycle" />}
      </svg>
    </div>
  `,
  styles: `
    :host{display:block;min-width:0}
    .tl-scroll{overflow-x:auto}
    svg{display:block;width:100%;min-width:560px;height:auto}
    text{font:600 10px var(--font-mono)}
    .tl-axis{fill:var(--text-soft);text-anchor:middle;font-weight:400}
    .tl-grid{stroke:var(--border);stroke-width:1}
    .tl-name{fill:var(--heading);font-size:11px}
    .tl-letter{text-anchor:middle}
    .tl-running{fill:var(--accent)}
    .tl-lost{fill:var(--danger)}
    .tl-l-running,.tl-l-lost{fill:var(--surface)}
    .tl-ready{fill:var(--surface-2);stroke:var(--border-strong);stroke-width:1}
    .tl-waiting{fill:url(#tl-hatch);stroke:var(--warning);stroke-width:1}
    .tl-sleeping{fill:none;stroke:var(--text-soft);stroke-width:1;stroke-dasharray:2 2}
    .tl-l-done{fill:var(--success);font-size:13px}
    .tl-done{fill:none}
    .tl-wait-bg{fill:var(--warning-soft)}
    .tl-wait-line{stroke:var(--warning);stroke-width:2}
    .tl-cycle{stroke:var(--danger);stroke-width:3}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskTimelineComponent {
  readonly t = labText(CONCURRENCY_TEXT);
  readonly run = input.required<Run>();
  /** Tique atual (0 = antes de começar) */
  readonly tick = input.required<number>();
  readonly top = TOP;
  readonly width = LEFT + WINDOW * CELL + 4;
  readonly height = computed(() => TOP + this.run().names.length * LANE);

  private readonly from = computed(() => Math.max(0, Math.min(this.tick(), this.run().ticks) - WINDOW));
  private readonly visible = computed(() => this.run().frames.slice(this.from(), this.tick()));

  readonly axis = computed(() => Array.from({ length: WINDOW }, (_, i) => this.from() + i + 1).filter((n) => n % 8 === 0).map((n) => ({ tick: n, x: LEFT + (n - this.from() - 0.5) * CELL })));

  readonly lanes = computed(() => {
    const letters = this.t().letter;
    const frames = this.visible();
    return this.run().names.map((name, i) => {
      const cells: { x: number; w: number; kind: string; letter: string }[] = [];
      let last = '';
      frames.forEach((f, k) => {
        const v = f.tasks[i];
        const lost = f.events.some((e) => e.kind === 'lost' && e.task === name);
        const kind = lost ? 'lost' : v.state;
        // Estados sem letra viram um bloco contínuo
        if (kind === last && v.state !== 'running') cells[cells.length - 1].w += CELL;
        else cells.push({ x: LEFT + k * CELL, w: CELL - 1, kind, letter: lost ? '!' : v.state === 'running' ? letters[v.op] : v.state === 'done' ? '✓' : '' });
        last = kind;
      });
      // O símbolo de conclusão fica no início do bloco, e não no meio
      for (const c of cells) if (c.kind === 'done') c.w = CELL - 1;
      return { name, y: TOP + i * LANE, cells };
    });
  });

  readonly cycleAt = computed(() => {
    const k = this.visible().findIndex((f) => f.events.some((e) => e.kind === 'deadlock'));
    return k < 0 ? null : LEFT + (k + 1) * CELL;
  });
}
