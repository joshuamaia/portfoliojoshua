import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { profile } from '../data/profile';
import { I18nService } from '../i18n/i18n.service';

@Component({
  selector: 'app-rodape',
  templateUrl: './rodape.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class RodapeComponent {
  readonly i18n = inject(I18nService);
  readonly profile = profile;
  readonly year = new Date().getFullYear();
}
