import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { I18nService } from '../i18n/i18n.service';
import { ThemeService } from '../menu/theme.service';
import { A11yPreferencesService, MAX_SCALE, MIN_SCALE } from './a11y-preferences.service';
import { VLibrasService } from './vlibras.service';

/**
 * Botão flutuante e painel de acessibilidade (diálogo modal nativo):
 * foco preso no diálogo, Escape fecha e o foco volta ao botão que o abriu.
 */
@Component({
  selector: 'app-a11y-panel',
  imports: [FontAwesomeModule, RouterLink],
  templateUrl: './a11y-panel.component.html',
  styleUrl: './a11y-panel.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class A11yPanelComponent {
  readonly i18n = inject(I18nService);
  readonly a11y = inject(A11yPreferencesService);
  readonly theme = inject(ThemeService);
  readonly vlibras = inject(VLibrasService);

  readonly ui = computed(() => this.i18n.ui().a11y);
  readonly prefs = this.a11y.prefs;
  readonly canIncrease = computed(() => this.prefs().textScale < MAX_SCALE);
  readonly canDecrease = computed(() => this.prefs().textScale > MIN_SCALE);

  /** Mensagem anunciada por leitores de tela após ações sem mudança de foco */
  readonly announcement = signal('');

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private opener: HTMLElement | null = null;

  constructor() {
    // Restaura o VLibras em novos acessos se o visitante o ativou antes
    if (this.a11y.prefs().vlibras) queueMicrotask(() => this.vlibras.load());
  }

  open(event: Event): void {
    this.opener = event.currentTarget as HTMLElement;
    const dialog = this.dialog().nativeElement;
    if (!dialog.open) dialog.showModal();
  }

  close(): void {
    this.dialog().nativeElement.close();
  }

  /** Disparado pelo evento "close" (botão, Escape ou clique fora) */
  onClosed(): void {
    this.opener?.focus();
  }

  /** Clique no fundo (fora da caixa do diálogo) fecha o painel */
  onDialogClick(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) this.close();
  }

  increase(): void {
    this.a11y.increaseText();
    this.announceSize();
  }

  decrease(): void {
    this.a11y.decreaseText();
    this.announceSize();
  }

  resetSize(): void {
    this.a11y.resetText();
    this.announceSize();
  }

  reset(): void {
    this.a11y.reset();
    this.announcement.set(this.ui().resetDone);
  }

  async enableVLibras(): Promise<void> {
    if (!this.prefs().vlibras) this.a11y.toggle('vlibras');
    await this.vlibras.load();
    const state = this.vlibras.state();
    this.announcement.set(state === 'ready' ? this.ui().vlibrasActive : state === 'error' ? this.ui().vlibrasError : '');
  }

  private announceSize(): void {
    this.announcement.set(this.ui().sizeAnnounce(this.a11y.textPercent()));
  }
}
