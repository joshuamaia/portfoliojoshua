import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { A11yPreferencesService } from './a11y/a11y-preferences.service';
import { SeoService } from './seo/seo.service';
import { scrollToTopOnPageChange } from './shared/scroll-to-top';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AppComponent {
  constructor() {
    scrollToTopOnPageChange();
    // Instanciados aqui para aplicar preferências e metadados desde a primeira página
    inject(A11yPreferencesService);
    inject(SeoService);
  }
}
