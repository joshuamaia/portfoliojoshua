import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  input,
  output,
  viewChild,
} from '@angular/core';
import { playgroundText } from './playground-text';

export type ResultKind = 'win' | 'lose' | 'draw';

let nextId = 0;

/**
 * Modal de fim de partida (vitória, derrota ou empate) com <dialog> nativo:
 * foco preso no modal, Escape fecha e o foco volta ao elemento de origem.
 */
@Component({
  selector: 'app-result-dialog',
  template: `
    @let pg = this.pg();
    <dialog
      #dialog
      [class]="'rd rd-' + kind()"
      [attr.aria-labelledby]="id + '-title'"
      [attr.aria-describedby]="id + '-message'"
      (close)="onClosed()"
    >
      <h2 class="rd-title" [id]="id + '-title'">{{ heading() || pg.dialog[kind()] }}</h2>
      <p class="rd-message" [id]="id + '-message'">{{ message() }}</p>
      @if (newRecord()) {
        <p class="rd-record">{{ pg.dialog.newRecord }}</p>
      }
      <ng-content></ng-content>
      <div class="rd-actions">
        <button type="button" class="btn-x btn-primary-x" (click)="playAgain.emit()">{{ pg.dialog.playAgain }}</button>
        <button type="button" class="btn-x btn-ghost-x" (click)="dialog.close()">{{ pg.dialog.close }}</button>
      </div>
    </dialog>
  `,
  styles: `
    .rd {
      width: min(420px, calc(100vw - 32px));
      padding: 28px;
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-lg);
      background: var(--surface);
      color: var(--text);
      box-shadow: var(--shadow-lg);
      text-align: center;
    }
    .rd::backdrop {
      background: rgba(5, 8, 15, 0.55);
    }
    .rd[open] {
      animation: rd-in 0.25s var(--ease);
    }
    @keyframes rd-in {
      from {
        opacity: 0;
        transform: translateY(12px) scale(0.97);
      }
    }
    .rd-title {
      margin: 0 0 8px;
      font-size: 1.6rem;
      font-weight: 800;
    }
    .rd-win .rd-title {
      color: var(--success);
    }
    .rd-lose .rd-title {
      color: var(--danger);
    }
    .rd-message {
      margin: 0 0 12px;
    }
    .rd-record {
      display: inline-block;
      margin: 0 0 12px;
      padding: 4px 12px;
      border-radius: 999px;
      background: var(--warning-soft);
      color: var(--warning);
      font-weight: 700;
    }
    .rd-actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 10px;
      margin-top: 16px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResultDialogComponent {
  readonly pg = playgroundText();
  readonly id = `pg-result-${nextId++}`;

  readonly open = input(false);
  readonly kind = input<ResultKind>('win');
  /** Título opcional; o padrão depende de kind */
  readonly heading = input('');
  readonly message = input('');
  readonly newRecord = input(false);

  readonly playAgain = output<void>();
  readonly closed = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private returnFocus: HTMLElement | null = null;

  constructor() {
    effect(() => {
      const dialog = this.dialog().nativeElement;
      if (this.open() && !dialog.open) {
        this.returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        dialog.showModal();
      } else if (!this.open() && dialog.open) {
        dialog.close();
      }
    });
  }

  onClosed(): void {
    this.closed.emit();
    const target = this.returnFocus;
    this.returnFocus = null;
    if (target?.isConnected) target.focus({ preventScroll: true });
  }
}
