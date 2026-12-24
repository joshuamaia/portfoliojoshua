import { ChangeDetectionStrategy, Component, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faFileArrowUp } from './fa';
import { I18nService } from '../../i18n/i18n.service';
import { toolsText } from '../tools-strings';
import { TEXT_FILE_LIMIT, checkFile, formatBytes } from './file-io';
import { ToolNotifier } from './tool-notifier.service';

/**
 * Área de importação: arrastar e soltar OU botão de seleção (alternativa acessível por teclado ao
 * drag and drop). Confere tamanho, quantidade e extensão antes de entregar os arquivos; nada é lido
 * aqui nem enviado a lugar algum.
 */
@Component({
  selector: 'app-file-drop',
  imports: [FontAwesomeModule],
  template: `
    @let t = this.t();
    <div
      class="fd-zone"
      [class.fd-over]="over()"
      [class.fd-compact]="compact()"
      (dragenter)="onDrag($event, true)"
      (dragover)="onDrag($event, true)"
      (dragleave)="onDrag($event, false)"
      (drop)="onDrop($event)"
    >
      <fa-icon [icon]="icon" aria-hidden="true"></fa-icon>
      <span>{{ multiple() ? t.dropHereMany : t.dropHere }}</span>
      <button type="button" class="btn-x fd-btn" (click)="picker().nativeElement.click()" [attr.aria-describedby]="hintId">
        {{ label() || (multiple() ? t.chooseFiles : t.chooseFile) }}
      </button>
      <span class="fd-hint" [id]="hintId">{{ hint() ? hint() + ' ' : '' }}{{ t.maxSize(size()) }}</span>
      <input #fileInput type="file" class="visually-hidden" tabindex="-1" aria-hidden="true" [accept]="accept()" [multiple]="multiple()" (change)="onPick($event)" />
    </div>
  `,
  styles: `
    .fd-zone{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 10px;padding:14px;border:2px dashed var(--border-strong);border-radius:var(--radius);background:var(--surface-2);font-size:.88rem;color:var(--text-soft);text-align:center}
    .fd-compact{justify-content:flex-start;padding:8px 10px;text-align:left}
    .fd-over{border-color:var(--accent);background:var(--accent-soft)}
    .fd-zone fa-icon{color:var(--accent)}
    .fd-btn{min-height:36px;padding:6px 12px}
    .fd-hint{flex-basis:100%;font-size:.78rem}
    .fd-compact .fd-hint{flex-basis:auto}
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FileDropComponent {
  private static seq = 0;
  private readonly i18n = inject(I18nService);
  private readonly notifier = inject(ToolNotifier);
  readonly t = toolsText();
  readonly accept = input('');
  readonly multiple = input(false);
  readonly maxBytes = input(TEXT_FILE_LIMIT);
  readonly maxFiles = input(20);
  readonly label = input('');
  readonly hint = input('');
  readonly compact = input(false);
  readonly files = output<File[]>();
  readonly picker = viewChild.required<ElementRef<HTMLInputElement>>('fileInput');
  readonly over = signal(false);
  readonly icon = faFileArrowUp;
  readonly hintId = `fd-hint-${++FileDropComponent.seq}`;

  size(): string {
    return formatBytes(this.maxBytes(), this.i18n.lang());
  }

  onDrag(e: DragEvent, over: boolean): void {
    e.preventDefault();
    this.over.set(over);
  }

  onDrop(e: DragEvent): void {
    e.preventDefault();
    this.over.set(false);
    this.accept_(Array.from(e.dataTransfer?.files ?? []));
  }

  onPick(e: Event): void {
    const el = e.target as HTMLInputElement;
    this.accept_(Array.from(el.files ?? []));
    el.value = ''; // permite escolher o mesmo arquivo de novo
  }

  private accept_(list: File[]): void {
    if (!list.length) return;
    const t = this.t();
    const max = this.multiple() ? this.maxFiles() : 1;
    if (list.length > max) {
      this.notifier.error(t.tooMany(max));
      list = list.slice(0, max);
    }
    const ok: File[] = [];
    for (const f of list) {
      const problem = checkFile(f, this.maxBytes(), this.accept());
      if (problem === 'too-large') this.notifier.error(t.fileTooLarge(f.name, this.size()));
      else if (problem === 'type') this.notifier.error(t.fileType(f.name));
      else ok.push(f);
    }
    if (ok.length) this.files.emit(ok);
  }
}
