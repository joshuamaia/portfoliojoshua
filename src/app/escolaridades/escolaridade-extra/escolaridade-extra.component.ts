import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { courses } from '../../data/education';
import { I18nService } from '../../i18n/i18n.service';

@Component({
  selector: 'app-escolaridade-extra',
  templateUrl: './escolaridade-extra.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EscolaridadeExtraComponent {
  readonly i18n = inject(I18nService);
  readonly cursos = courses;
}
