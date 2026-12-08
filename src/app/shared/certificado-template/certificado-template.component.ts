import { Component, Input, TemplateRef, inject, ChangeDetectionStrategy } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { I18nService } from '../../i18n/i18n.service';

@Component({
  selector: 'app-certificado-template',
  templateUrl: './certificado-template.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CertificadoTemplateComponent {
  @Input({ required: true }) titulo!: string;
  @Input({ required: true }) srcImage!: string;
  @Input() meta?: string;

  readonly i18n = inject(I18nService);
  private readonly modalService = inject(NgbModal);

  open(modal: TemplateRef<unknown>): void {
    this.modalService.open(modal, { size: 'xl', centered: true, windowClass: 'modal-x', ariaLabelledBy: 'cert-modal-title' });
  }
}
