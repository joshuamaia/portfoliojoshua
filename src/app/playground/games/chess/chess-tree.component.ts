import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, input, signal } from '@angular/core';
import { formatBound, formatEval } from './chess.format';
import { TreeNode } from './chess.search';

export interface TreeText {
  title: string;
  empty: string;
  depthFilter: string;
  pvOnly: string;
  expandAll: string;
  collapseAll: string;
  cutoff: string;
  pruned: (n: number) => string;
  hidden: (n: number) => string;
  window: string;
  expand: (san: string) => string;
  summary: (nodes: number, cutoffs: number, depth: number) => string;
  note: string;
}

/**
 * Árvore de decisão REAL da última busca: os nós foram registrados pelo próprio
 * alfa-beta (amostragem por profundidade e por número de nós). Cada nó mostra o valor
 * para quem jogou, a janela (α, β) na entrada, se causou corte e quantos irmãos foram podados.
 */
@Component({
  selector: 'app-chess-tree',
  imports: [NgTemplateOutlet],
  template: `
    @let t = text();
    @let root = tree();
    <div class="ct">
      @if (!root || !root.children.length) {
        <p class="ct-empty">{{ t.empty }}</p>
      } @else {
        <p class="ct-summary">{{ t.summary(stats().nodes, stats().cutoffs, stats().depth) }}</p>
        <div class="ct-tools">
          <label>
            {{ t.depthFilter }}
            <select [value]="depth()" (change)="depth.set(+$any($event.target).value)">
              @for (d of depthOptions(); track d) {
                <option [value]="d" [selected]="d === depth()">{{ d }}</option>
              }
            </select>
          </label>
          <label><input type="checkbox" [checked]="pvOnly()" (change)="pvOnly.set($any($event.target).checked)" /> {{ t.pvOnly }}</label>
          <button type="button" class="btn-x btn-ghost-x" (click)="expandAll()">{{ t.expandAll }}</button>
          <button type="button" class="btn-x btn-ghost-x" (click)="collapseAll()">{{ t.collapseAll }}</button>
        </div>
        <ul class="ct-list" role="tree" [attr.aria-label]="t.title">
          <ng-container *ngTemplateOutlet="nodes; context: { $implicit: root }"></ng-container>
        </ul>
        <p class="ct-note">{{ t.note }}</p>
      }
    </div>
    <ng-template #nodes let-parent>
      @for (node of visible(parent); track $index) {
        @let expandable = node.children.length > 0 && node.ply < depth();
        @let isOpen = open().has(node);
        <li role="treeitem" [attr.aria-expanded]="expandable ? isOpen : null" [class.ct-pv]="node.inPv">
          <div class="ct-row">
            @if (expandable) {
              <button type="button" class="ct-toggle" [attr.aria-label]="t.expand(node.san)" [attr.aria-expanded]="isOpen" (click)="toggle(node)">{{ isOpen ? '−' : '+' }}</button>
            } @else {
              <span class="ct-toggle" aria-hidden="true"></span>
            }
            <span class="ct-san">{{ node.san }}</span>
            <span class="ct-score">{{ fmt(node.score) }}</span>
            <span class="ct-win" [attr.title]="t.window">[{{ bound(node.alpha) }}, {{ bound(node.beta) }}]</span>
            @if (node.cutoff) {
              <span class="ct-cut">✂ {{ t.cutoff }}</span>
            }
            @if (node.pruned) {
              <span class="ct-meta">{{ t.pruned(node.pruned) }}</span>
            }
            @if (node.hidden) {
              <span class="ct-meta">{{ t.hidden(node.hidden) }}</span>
            }
          </div>
          @if (expandable && isOpen) {
            <ul role="group">
              <ng-container *ngTemplateOutlet="nodes; context: { $implicit: node }"></ng-container>
            </ul>
          }
        </li>
      }
    </ng-template>
  `,
  styles: `
    .ct {
      display: grid;
      gap: 8px;
      min-width: 0;
    }
    .ct p {
      margin: 0;
      font-size: 0.82rem;
      color: var(--text-soft);
    }
    .ct-tools {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px 12px;
      font-size: 0.85rem;
    }
    .ct-tools select {
      margin-left: 4px;
      padding: 2px 6px;
      border: 1px solid var(--border-strong);
      border-radius: 6px;
      background: var(--surface);
      color: var(--text);
    }
    .ct-list,
    .ct-list ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .ct-list ul {
      margin-left: 14px;
      border-left: 1px dashed var(--border-strong);
      padding-left: 6px;
    }
    .ct-list {
      max-height: 420px;
      overflow: auto;
      font: 0.8rem var(--font-mono);
    }
    .ct-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 2px 8px;
      padding: 2px 0;
    }
    .ct-toggle {
      display: inline-grid;
      place-items: center;
      width: 22px;
      height: 22px;
      flex: none;
      border: 1px solid var(--border-strong);
      border-radius: 4px;
      background: var(--surface);
      color: var(--heading);
      cursor: pointer;
    }
    span.ct-toggle {
      border-color: transparent;
      background: none;
    }
    .ct-san {
      min-width: 4.5ch;
      font-weight: 700;
      color: var(--heading);
    }
    .ct-pv > .ct-row .ct-san {
      color: var(--accent);
      text-decoration: underline;
    }
    .ct-score {
      min-width: 6ch;
      color: var(--heading);
    }
    .ct-win,
    .ct-meta {
      color: var(--text-soft);
    }
    .ct-cut {
      padding: 0 4px;
      border: 1px solid var(--warning);
      border-radius: 4px;
      color: var(--heading);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChessTreeComponent {
  readonly tree = input<TreeNode | null>(null);
  readonly text = input.required<TreeText>();

  readonly depth = signal(2);
  readonly pvOnly = signal(false);
  readonly open = signal(new Set<TreeNode>());

  readonly maxDepth = computed(() => {
    let max = 0;
    const walk = (n: TreeNode) => {
      max = Math.max(max, n.ply);
      n.children.forEach(walk);
    };
    const root = this.tree();
    if (root) walk(root);
    return max;
  });

  readonly depthOptions = computed(() => Array.from({ length: Math.max(1, this.maxDepth()) }, (_, i) => i + 1));

  readonly stats = computed(() => {
    let nodes = 0;
    let cutoffs = 0;
    const walk = (n: TreeNode) => {
      for (const c of n.children) {
        nodes++;
        if (c.cutoff) cutoffs++;
        walk(c);
      }
    };
    const root = this.tree();
    if (root) walk(root);
    return { nodes, cutoffs, depth: this.maxDepth() };
  });

  constructor() {
    // Nova busca: abre só o caminho da variante principal
    effect(() => {
      const root = this.tree();
      const open = new Set<TreeNode>();
      for (let n = root?.children.find((c) => c.inPv); n; n = n.children.find((c) => c.inPv)) open.add(n);
      this.open.set(open);
      this.depth.set(Math.max(1, this.maxDepth()));
    });
  }

  visible(parent: TreeNode): TreeNode[] {
    return this.pvOnly() ? parent.children.filter((c) => c.inPv) : parent.children;
  }

  toggle(node: TreeNode): void {
    const next = new Set(this.open());
    if (next.has(node)) next.delete(node);
    else next.add(node);
    this.open.set(next);
  }

  expandAll(): void {
    const next = new Set<TreeNode>();
    const walk = (n: TreeNode) =>
      n.children.forEach((c) => {
        if (c.children.length && c.ply < this.depth()) next.add(c);
        walk(c);
      });
    const root = this.tree();
    if (root) walk(root);
    this.open.set(next);
  }

  collapseAll(): void {
    this.open.set(new Set());
  }

  readonly fmt = formatEval;
  readonly bound = formatBound;
}
