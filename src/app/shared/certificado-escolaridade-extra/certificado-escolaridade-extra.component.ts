import { Component, Input, TemplateRef, inject, ChangeDetectionStrategy } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { I18nService } from '../../i18n/i18n.service';

@Component({
  selector: 'app-certificado-escolaridade-extra',
  templateUrl: './certificado-escolaridade-extra.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CertificadoEscolaridadeExtraComponent {
  readonly i18n = inject(I18nService);
  @Input({ required: true }) titulo!: string;
  @Input() provider?: string;
  /** Imagem do certificado; cursos sem certificado digitalizado não abrem modal */
  @Input() srcImage?: string;
  @Input() descricao = '';

  private readonly modalService = inject(NgbModal);

  open(modal: TemplateRef<unknown>): void {
    this.modalService.open(modal, { size: 'xl', centered: true, windowClass: 'modal-x', ariaLabelledBy: 'course-modal-title' });
  }
}
