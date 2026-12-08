import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { certificateGroups, coreCertificates } from '../../data/certificates';
import { I18nService } from '../../i18n/i18n.service';

@Component({
  selector: 'app-certificado',
  templateUrl: './certificado.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CertificadoComponent {
  readonly i18n = inject(I18nService);
  readonly grupos = certificateGroups;
  readonly principais = coreCertificates();
}
