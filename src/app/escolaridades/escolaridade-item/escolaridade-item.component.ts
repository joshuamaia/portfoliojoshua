import { Component, Input, ChangeDetectionStrategy, inject } from '@angular/core';
import { Degree, EducationArea } from '../../data/education';
import { I18nService } from '../../i18n/i18n.service';

/** Áreas que recebem destaque visual (posicionamento profissional) */
const HIGHLIGHT: EducationArea[] = ['architecture', 'leadership', 'engineering', 'fullstack', 'ai'];

@Component({
  selector: 'app-escolaridade-item',
  templateUrl: './escolaridade-item.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EscolaridadeItemComponent {
  readonly i18n = inject(I18nService);
  @Input({ required: true }) item!: Degree;

  get highlighted(): boolean {
    return this.item.areas.some((area) => HIGHLIGHT.includes(area));
  }

  /** Instituição e ano, quando informados */
  get meta(): string {
    return [this.item.institution, this.item.year].filter((v) => v !== undefined && v !== '').join(' · ');
  }

  get areas(): EducationArea[] {
    return this.item.areas.filter((area) => area !== 'other');
  }
}
