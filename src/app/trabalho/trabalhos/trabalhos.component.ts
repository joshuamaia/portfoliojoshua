import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { experiences } from '../../data/experience';
import { profile } from '../../data/profile';
import { I18nService } from '../../i18n/i18n.service';

@Component({
  selector: 'app-trabalhos',
  templateUrl: './trabalhos.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TrabalhosComponent {
  readonly i18n = inject(I18nService);
  readonly experiences = experiences;
  readonly profile = profile;
}
