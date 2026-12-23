import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faArrowRight, faCoins, faMicrochip, faShieldHalved } from '@fortawesome/free-solid-svg-icons';
import { I18nService } from '../../i18n/i18n.service';
import { SharedModule } from '../../shared/shared.module';
import { AI_LABS } from '../ai-labs.catalog';
import { AiIconComponent } from '../shared/ai-icon.component';
import { aiText } from '../shared/ai-text';

/** Página principal do AI Playground: garantias da seção e um card por laboratório do registro central */
@Component({
  selector: 'app-ai-home',
  imports: [RouterLink, FontAwesomeModule, SharedModule, AiIconComponent],
  templateUrl: './ai-home.component.html',
  styleUrl: './ai-home.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AiHomeComponent {
  readonly i18n = inject(I18nService);
  readonly ai = aiText();
  readonly labs = AI_LABS;
  readonly faArrowRight = faArrowRight;
  readonly icons = { local: faMicrochip, noCost: faCoins, noData: faShieldHalved };
}
