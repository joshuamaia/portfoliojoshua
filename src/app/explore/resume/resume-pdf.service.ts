import { Injectable } from '@angular/core';
import { ResumeDoc } from '../../resume/resume-document';
import { writeAtsResume } from '../../resume/resume-pdf';

export { pdfSafe } from '../../resume/resume-pdf';

/**
 * Gera o PDF do currículo direcionado (versão ATS: uma coluna, texto selecionável).
 * O jsPDF é carregado apenas quando o visitante pede o arquivo.
 */
@Injectable({ providedIn: 'root' })
export class ResumePdfService {
  async generate(resume: ResumeDoc): Promise<Blob> {
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
    writeAtsResume(doc, resume);
    return doc.output('blob');
  }

  download(blob: Blob, fileName: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
