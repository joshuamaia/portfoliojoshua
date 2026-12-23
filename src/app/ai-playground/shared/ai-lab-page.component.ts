import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faArrowLeft, faHouse, faMicrochip } from '@fortawesome/free-solid-svg-icons';
import { I18nService } from '../../i18n/i18n.service';
import { CodeRef, LabCodeComponent } from '../../engineering-playground/shared/lab-code.component';
import { AiEducation, AiLabId } from '../ai-lab.model';
import { aiLabInfo } from '../ai-labs.catalog';
import { AiBadgesComponent } from './ai-badges.component';
import { aiText } from './ai-text';

/**
 * Moldura dos laboratórios de IA: voltar ao hub e ao currículo, cabeçalho com o que é real
 * e o que é simulado, conteúdo projetado e o conteúdo educacional. Reaproveita os estilos
 * .lab-* do Engineering Playground (ViewEncapsulation.None) e acrescenta os .ai-*.
 */
@Component({
  selector: 'app-ai-lab-page',
  imports: [RouterLink, FontAwesomeModule, LabCodeComponent, AiBadgesComponent],
  templateUrl: './ai-lab-page.component.html',
  styleUrls: ['../../engineering-playground/shared/lab-page.component.css', './ai-lab-page.component.css'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AiLabPageComponent {
  readonly i18n = inject(I18nService);
  readonly ai = aiText();

  readonly lab = input.required<AiLabId>();
  readonly education = input.required<AiEducation>();
  readonly code = input<readonly CodeRef[]>([]);
  readonly snippets = input<Record<string, { file: string; code: string }>>({});
  /** Uma vez aberta, a seção de código continua montada (preserva a aba escolhida) */
  readonly codeOpened = signal(false);

  onCodeToggle(event: Event): void {
    if ((event.target as HTMLDetailsElement).open) this.codeOpened.set(true);
  }

  readonly info = computed(() => aiLabInfo(this.lab()));
  readonly faArrowLeft = faArrowLeft;
  readonly faHouse = faHouse;
  readonly faMicrochip = faMicrochip;
}
