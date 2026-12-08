import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { PdfViewerModule } from 'ng2-pdf-viewer';

/** O worker do pdf.js é servido pelo próprio site (sem CDN externa) */
(globalThis as { pdfWorkerSrc?: string }).pdfWorkerSrc = 'assets/pdfjs/pdf.worker.min.mjs';

/**
 * Visualizador de PDF carregado sob demanda (@defer no modal do currículo):
 * o pdf.js só é baixado quando o visitante abre o currículo.
 */
@Component({
  selector: 'app-resume-pdf-viewer',
  imports: [PdfViewerModule],
  template: `<pdf-viewer
    [src]="src()"
    [render-text]="true"
    [original-size]="false"
    style="display: block; width: 100%; height: 100%"
  ></pdf-viewer>`,
  host: { style: 'display: block; height: 100%' },
  // O ng2-pdf-viewer detecta que ficou visível em ngAfterViewChecked: precisa de detecção padrão
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class ResumePdfViewerComponent {
  readonly src = input.required<string>();
}
