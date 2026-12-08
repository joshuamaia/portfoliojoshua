import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { Project } from '../data/projects';
import { I18nService } from '../i18n/i18n.service';

/** Card acessível de projeto autoral: título como heading e links com nome descritivo. */
@Component({
  selector: 'app-project-card',
  imports: [FontAwesomeModule],
  templateUrl: './project-card.component.html',
  styleUrl: './project-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectCardComponent {
  readonly i18n = inject(I18nService);
  readonly project = input.required<Project>();
  /** Versão resumida (página inicial): sem o problema e com menos tecnologias */
  readonly compact = input(false);
  /** Nível do título dentro da página */
  readonly headingLevel = input<2 | 3>(3);
}
