import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faArrowRight, faCircleCheck, faCoins, faMicrochip, faShieldHalved } from '@fortawesome/free-solid-svg-icons';
import { I18nService } from '../../i18n/i18n.service';
import { SharedModule } from '../../shared/shared.module';
import { AI_CATEGORIES, AI_LABS } from '../ai-labs.catalog';
import { AI_CATEGORY_NAMES } from '../ai-strings';
import { AiBadgesComponent } from '../shared/ai-badges.component';
import { AiIconComponent } from '../shared/ai-icon.component';
import { AiStorageService } from '../shared/ai-storage.service';
import { aiText } from '../shared/ai-text';

/** Página principal do AI Playground: garantias, laboratórios por categoria (registro central) e dados salvos */
@Component({
  selector: 'app-ai-home',
  imports: [RouterLink, FontAwesomeModule, SharedModule, AiIconComponent, AiBadgesComponent],
  templateUrl: './ai-home.component.html',
  styleUrl: './ai-home.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AiHomeComponent {
  readonly i18n = inject(I18nService);
  private readonly storage = inject(AiStorageService);
  readonly ai = aiText();
  readonly labs = AI_LABS;
  readonly categories = AI_CATEGORIES.map((id) => ({ id, labs: AI_LABS.filter((l) => l.category === id) }));
  readonly categoryNames = AI_CATEGORY_NAMES;
  readonly faArrowRight = faArrowRight;
  readonly icons = { local: faMicrochip, noCost: faCoins, noData: faShieldHalved, consent: faCircleCheck };
  readonly cleared = signal(false);
  readonly hasData = computed(() => (this.storage.version(), this.storage.keys().length > 0));

  clear(): void {
    this.storage.clear();
    this.cleared.set(true);
  }
}
