import { Component, Input, TemplateRef, computed, inject, ChangeDetectionStrategy } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { ResumePdfViewerComponent } from '../resume-pdf-viewer/resume-pdf-viewer.component';
import { profile } from '../../data/profile';
import { I18nService } from '../../i18n/i18n.service';
import { resumeFile, resumeFileName } from '../../resume/resume-files';

@Component({
  selector: 'app-exibir-download-curriculo',
  templateUrl: './exibir-download-curriculo.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  // Standalone para que o visualizador (pdf.js) seja carregado sob demanda via @defer
  imports: [FontAwesomeModule, ResumePdfViewerComponent],
})
export class ExibirDownloadCurriculoComponent {
  @Input() variant: 'icon' | 'button' = 'icon';

  readonly i18n = inject(I18nService);
  readonly nome = profile.name;

  readonly files = computed(() => {
    const lang = this.i18n.lang();
    return {
      visual: resumeFile('visual', lang),
      visualName: resumeFileName('visual', lang),
      ats: resumeFile('ats', lang),
      atsName: resumeFileName('ats', lang),
    };
  });

  private readonly modalService = inject(NgbModal);

  open(modal: TemplateRef<unknown>): void {
    this.modalService.open(modal, {
      size: 'xl',
      centered: true,
      windowClass: 'modal-x modal-resume',
      ariaLabelledBy: 'resume-modal-title',
    });
  }
}
