import { Component, HostListener, signal, ChangeDetectionStrategy, inject } from '@angular/core';
import { profile } from '../data/profile';
import { I18nService } from '../i18n/i18n.service';

@Component({
  selector: 'app-topo',
  templateUrl: './topo.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TopoComponent {
  readonly i18n = inject(I18nService);
  readonly profile = profile;
  readonly scrolled = signal(false);

  @HostListener('window:scroll')
  onScroll(): void {
    this.scrolled.set(window.scrollY > 8);
  }
}
