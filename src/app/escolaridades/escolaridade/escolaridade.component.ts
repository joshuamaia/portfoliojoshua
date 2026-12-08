import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { degrees } from '../../data/education';
import { I18nService } from '../../i18n/i18n.service';

@Component({
  selector: 'app-escolaridade',
  templateUrl: './escolaridade.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EscolaridadeComponent {
  readonly i18n = inject(I18nService);
  readonly emAndamento = degrees.filter((d) => d.inProgress);
  /** Concluídas, das mais recentes para as mais antigas (sem ano por último) */
  readonly concluidas = degrees
    .filter((d) => !d.inProgress)
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
}
