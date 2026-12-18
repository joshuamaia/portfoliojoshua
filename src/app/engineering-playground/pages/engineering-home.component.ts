import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { I18nService } from '../../i18n/i18n.service';
import { SharedModule } from '../../shared/shared.module';
import { GAMES } from '../../playground/games.catalog';
import { LABS } from '../labs.catalog';
import { LabIconComponent } from '../shared/lab-icon.component';
import { LabStorageService } from '../shared/lab-storage.service';
import { engineeringText } from '../shared/lab-text';

/** Página principal do Engineering Playground: um card por laboratório */
@Component({
  selector: 'app-engineering-home',
  imports: [RouterLink, FontAwesomeModule, SharedModule, LabIconComponent],
  templateUrl: './engineering-home.component.html',
  styleUrl: './engineering-home.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EngineeringHomeComponent {
  readonly i18n = inject(I18nService);
  readonly ep = engineeringText();
  private readonly storage = inject(LabStorageService);
  readonly labs = LABS;
  readonly gameCount = GAMES.length;
  readonly faArrowRight = faArrowRight;

  readonly confirming = signal(false);
  readonly cleared = signal(false);
  readonly savedCount = computed(() => {
    this.storage.version();
    return this.storage.keys().length;
  });

  clearAll(): void {
    this.storage.clear();
    this.confirming.set(false);
    this.cleared.set(true);
  }
}
