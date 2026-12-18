import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faArrowLeft, faHouse } from '@fortawesome/free-solid-svg-icons';
import { I18nService } from '../../i18n/i18n.service';
import { LabGuide, LabId } from '../lab.model';
import { labInfo } from '../labs.catalog';
import { CodeRef, LabCodeComponent } from './lab-code.component';
import { LabStorageService } from './lab-storage.service';
import { engineeringText } from './lab-text';

/**
 * Moldura de todos os laboratórios: voltar ao hub e ao currículo, cabeçalho, conteúdo
 * projetado e o guia (como usar, conceitos, real × simulado). Carrega os estilos
 * compartilhados (.lab-*) com ViewEncapsulation.None: só são baixados com um laboratório.
 */
@Component({
  selector: 'app-lab-page',
  imports: [RouterLink, FontAwesomeModule, LabCodeComponent],
  templateUrl: './lab-page.component.html',
  styleUrl: './lab-page.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LabPageComponent {
  readonly i18n = inject(I18nService);
  readonly ep = engineeringText();
  readonly storageAvailable = inject(LabStorageService).available();

  readonly lab = input.required<LabId>();
  readonly guide = input.required<LabGuide>();
  /** Trechos reais do código do laboratório (opcional) */
  readonly code = input<readonly CodeRef[]>([]);
  readonly snippets = input<Record<string, { file: string; code: string }>>({});

  readonly info = computed(() => labInfo(this.lab()));
  readonly faArrowLeft = faArrowLeft;
  readonly faHouse = faHouse;
}
