import type { jsPDF } from 'jspdf';
import { ResumeDoc } from './resume-document';

/*
 * Escrita dos PDFs do currículo com jsPDF. Sem dependência do Angular: usado pelo
 * site (currículo direcionado) e pelo build (scripts/generate-cv.mjs).
 *
 * - ATS: uma coluna, texto selecionável, títulos de seção explícitos, links clicáveis.
 * - Visual: cabeçalho em faixa e duas colunas (lateral com competências).
 *
 * Limitação: o jsPDF não gera PDF com tags (PDF/UA) nem incorpora as fontes padrão
 * (Helvetica). São definidos idioma, título, autor, assunto e palavras-chave.
 */

type Rgb = [number, number, number];

const A4_WIDTH = 210;
const A4_HEIGHT = 297;
const ACCENT: Rgb = [37, 52, 140];
const TEXT: Rgb = [30, 41, 59];
const SOFT: Rgb = [71, 85, 105];
const HEADER_BG: Rgb = [24, 32, 56];
const HEADER_TEXT: Rgb = [255, 255, 255];
const HEADER_SOFT: Rgb = [214, 222, 255];
const SIDEBAR_BG: Rgb = [239, 243, 249];

/** As fontes padrão do PDF usam WinAnsi: troca caracteres fora dessa tabela */
export function pdfSafe(value: string): string {
  return value
    .replace(/[–—]/g, '-')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/…/g, '...')
    .replace(/→/g, '->')
    .replace(/[^\x00-\xFF]/g, '');
}

function setMetadata(doc: jsPDF, r: ResumeDoc, variant: string): void {
  doc.setProperties({
    title: `${r.name} — ${r.title}${r.focus ? ` (${r.focus.title})` : ''}`,
    subject: `${r.labels.summary} — ${variant}`,
    author: r.name,
    keywords: r.skills.flatMap((s) => s.items).slice(0, 40).join(', '),
    creator: 'joshuamr.com.br',
  });
  doc.setLanguage(r.lang === 'en' ? 'en-US' : 'pt-BR');
}

/** Coluna de texto com quebra de página própria (usada nas duas versões) */
class Column {
  y: number;
  page = 1;

  constructor(
    private readonly doc: jsPDF,
    readonly x: number,
    readonly width: number,
    private readonly top: number,
    private readonly bottom: number,
    private readonly onNewPage: (page: number) => void,
    startY = top,
  ) {
    this.y = startY;
  }

  /** Garante espaço; se não houver, segue para a próxima página (criando-a se preciso) */
  ensure(height: number): void {
    this.doc.setPage(this.page);
    if (this.y + height <= this.bottom) return;
    this.page++;
    if (this.page > this.doc.getNumberOfPages()) {
      this.doc.addPage();
      this.onNewPage(this.page);
    }
    this.doc.setPage(this.page);
    this.y = this.top;
  }

  lines(text: string, size: number, width = this.width): string[] {
    this.doc.setFontSize(size);
    return this.doc.splitTextToSize(pdfSafe(text), width) as string[];
  }

  lineHeight(size: number): number {
    return size * 0.42;
  }

  text(value: string, opts: { size?: number; bold?: boolean; color?: Rgb; gap?: number; indent?: number } = {}): void {
    const { size = 9.5, bold = false, color = TEXT, gap = 0.8, indent = 0 } = opts;
    const doc = this.doc;
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    const lh = this.lineHeight(size);
    for (const line of this.lines(value, size, this.width - indent)) {
      this.ensure(lh);
      doc.setFont('helvetica', bold ? 'bold' : 'normal');
      doc.setFontSize(size);
      doc.setTextColor(...color);
      doc.text(line, this.x + indent, this.y + lh * 0.8);
      this.y += lh;
    }
    this.y += gap;
  }

  /** "Rótulo: texto" com o rótulo em negrito, quebrando as linhas na largura da coluna */
  labelled(label: string, value: string, size = 9.2, gap = 1.2, color: Rgb = SOFT): void {
    const doc = this.doc;
    const lh = this.lineHeight(size);
    const head = pdfSafe(`${label}: `);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(size);
    const labelWidth = doc.getTextWidth(head);
    doc.setFont('helvetica', 'normal');
    const first = (doc.splitTextToSize(pdfSafe(value), this.width - labelWidth) as string[])[0] ?? '';
    const rest = pdfSafe(value).slice(first.length).trim();
    const others = rest ? (doc.splitTextToSize(rest, this.width) as string[]) : [];
    this.ensure(lh);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...TEXT);
    doc.text(head, this.x, this.y + lh * 0.8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...color);
    doc.text(first, this.x + labelWidth, this.y + lh * 0.8);
    this.y += lh;
    for (const line of others) {
      this.ensure(lh);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(size);
      doc.setTextColor(...color);
      doc.text(line, this.x, this.y + lh * 0.8);
      this.y += lh;
    }
    this.y += gap;
  }

  bullet(value: string, size = 9.5, color: Rgb = TEXT): void {
    const lh = this.lineHeight(size);
    this.ensure(lh);
    this.doc.setFont('helvetica', 'normal');
    this.doc.setFontSize(size);
    this.doc.setTextColor(...ACCENT);
    this.doc.text('•', this.x + 0.6, this.y + lh * 0.8);
    this.text(value, { size, indent: 4, gap: 0.3, color });
  }

  link(display: string, url: string, size = 9, color: Rgb = ACCENT): void {
    const lh = this.lineHeight(size);
    this.ensure(lh);
    this.doc.setFont('helvetica', 'normal');
    this.doc.setFontSize(size);
    this.doc.setTextColor(...color);
    this.doc.textWithLink(pdfSafe(display), this.x, this.y + lh * 0.8, { url });
    this.y += lh + 0.6;
  }

  heading(title: string, size = 11, rule = true): void {
    // Título + uma linha de conteúdo (evita título órfão no fim da página)
    this.ensure(size * 0.42 + 8);
    this.y += 1.6;
    this.text(title.toUpperCase(), { size, bold: true, color: ACCENT, gap: 0.6 });
    if (rule) {
      this.doc.setDrawColor(...ACCENT);
      this.doc.setLineWidth(0.35);
      this.doc.line(this.x, this.y, this.x + this.width, this.y);
    }
    this.y += 1.9;
  }

  /** Altura estimada de um bloco, para não quebrar uma experiência entre páginas */
  measure(parts: { text: string; size: number; indent?: number; gap?: number }[]): number {
    return parts.reduce(
      (total, p) => total + this.lines(p.text, p.size, this.width - (p.indent ?? 0)).length * this.lineHeight(p.size) + (p.gap ?? 0.8),
      0,
    );
  }
}

function experienceParts(job: ResumeDoc['experience'][number], r: ResumeDoc) {
  return [
    { text: `${job.role ?? job.company} ${job.period}`, size: 10.5, gap: 1 },
    { text: [job.company, job.client].filter(Boolean).join(' · '), size: 9, gap: 1 },
    ...job.activities.map((a) => ({ text: a, size: 9.5, indent: 4, gap: 0.5 })),
    { text: `${r.labels.technologies}: ${job.technologies.join(', ')}`, size: 8.8, gap: 2.4 },
  ];
}

function writeExperience(col: Column, r: ResumeDoc, job: ResumeDoc['experience'][number], doc: jsPDF): void {
  const height = col.measure(experienceParts(job, r));
  // Mantém a experiência inteira na mesma página, quando ela cabe numa página
  if (height < 200) col.ensure(Math.min(height, 120));

  const lh = col.lineHeight(10.5);
  col.ensure(lh);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const period = pdfSafe(job.period);
  const periodWidth = doc.getTextWidth(period);
  doc.setTextColor(...SOFT);
  doc.text(period, col.x + col.width - periodWidth, col.y + lh * 0.8);
  const titleLines = col.lines(job.role ?? job.company, 10.5, col.width - periodWidth - 4);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...TEXT);
  titleLines.forEach((line, i) => doc.text(line, col.x, col.y + lh * 0.8 + i * lh));
  col.y += lh * titleLines.length + 0.4;

  const companyLine = [job.company, job.client].filter(Boolean).join(' · ');
  if (job.role) col.text(companyLine, { size: 9, bold: true, color: ACCENT, gap: 1 });
  else if (job.client) col.text(job.client, { size: 9, color: SOFT, gap: 1 });
  job.activities.forEach((activity) => col.bullet(activity));
  col.y += 0.6;
  col.labelled(r.labels.technologies, job.technologies.join(', '), 8.8, 2.2);
}

function writeProjects(col: Column, r: ResumeDoc): void {
  col.heading(r.labels.projects);
  for (const project of r.projects) {
    col.ensure(16);
    col.labelled(project.name, project.description, 9.3, 0.4, TEXT);
    // No PDF, as 8 tecnologias principais de cada projeto (a lista completa está no site)
    col.text(`${r.labels.technologies}: ${project.technologies.slice(0, 8).join(', ')}`, { size: 8.4, color: SOFT, gap: 0.3 });
    col.link(project.url.replace(/^https?:\/\//, ''), project.url, 8.4);
    col.y += 0.4;
  }
}

function writeEducation(col: Column, r: ResumeDoc, size = 9.3): void {
  col.heading(r.labels.education);
  for (const item of r.education) {
    const suffix = item.inProgress ? ` (${r.labels.inProgress})` : '';
    col.bullet(`${item.title}${item.detail ? ` — ${item.detail}` : ''}${suffix}`, size);
  }
}

function addPageNumbers(doc: jsPDF, r: ResumeDoc, color: Rgb = SOFT): void {
  const total = doc.getNumberOfPages();
  for (let page = 1; page <= total; page++) {
    doc.setPage(page);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...color);
    const label = pdfSafe(`${r.name} — ${r.lang === 'en' ? 'page' : 'página'} ${page}/${total}`);
    doc.text(label, A4_WIDTH - 16 - doc.getTextWidth(label), A4_HEIGHT - 8);
  }
}

/** Versão ATS: uma coluna, sem elementos decorativos */
export function writeAtsResume(doc: jsPDF, r: ResumeDoc): void {
  setMetadata(doc, r, 'ATS');
  const col = new Column(doc, 14, A4_WIDTH - 28, 13, A4_HEIGHT - 12, () => undefined);

  col.text(r.name, { size: 19, bold: true, gap: 0.4 });
  col.text(r.focus ? `${r.title} | ${r.labels.focus}: ${r.focus.title}` : r.title, { size: 11, bold: true, color: ACCENT, gap: 0.6 });
  col.text(r.subtitle, { size: 9.2, color: SOFT, gap: 0.6 });
  col.text(`${r.location} · ${r.availability} · ${r.years}`, { size: 9.2, color: SOFT, gap: 0.6 });
  writeContacts(doc, col, r, ACCENT);

  col.heading(r.labels.summary);
  r.summary.forEach((p) => col.text(p, { size: 9.5, gap: 0.6 }));
  if (r.focus?.areas.length) col.labelled(r.labels.focusAreas, r.focus.areas.join(', '), 9.3, 1, TEXT);

  col.heading(r.labels.skills);
  r.skills.forEach((group) => col.labelled(group.title, group.items.join(', '), 9, 0.5));

  col.heading(r.labels.experience);
  r.experience.forEach((job) => writeExperience(col, r, job, doc));

  writeProjects(col, r);

  col.heading(r.labels.certifications);
  r.certifications.forEach((c) => col.bullet(c, 9.3));
  if (r.certifiedCourses.length) col.labelled(r.labels.certifiedCourses, r.certifiedCourses.join(', '), 8.6, 1);

  writeEducation(col, r);
  if (r.courses.length) {
    col.y += 1;
    col.labelled(r.labels.courses, r.courses.join(', '), 9, 1);
  }

  col.heading(r.labels.languages);
  col.text(r.languages.join(' · '), { size: 9.3 });

  addPageNumbers(doc, r);
}

function writeContacts(doc: jsPDF, col: Column, r: ResumeDoc, color: Rgb): void {
  const size = 9;
  const lh = col.lineHeight(size);
  col.ensure(lh);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(size);
  let x = col.x;
  r.contacts.forEach((contact, i) => {
    const text = pdfSafe(`${contact.label}: ${contact.display}`);
    const width = doc.getTextWidth(text);
    if (x + width > col.x + col.width) {
      col.y += lh;
      x = col.x;
    }
    doc.setTextColor(...color);
    doc.textWithLink(text, x, col.y + lh * 0.8, { url: contact.url });
    x += width + (i < r.contacts.length - 1 ? 6 : 0);
  });
  col.y += lh + 1;
}

/** Versão visual: faixa de cabeçalho e duas colunas */
export function writeVisualResume(doc: jsPDF, r: ResumeDoc): void {
  setMetadata(doc, r, 'Visual');
  const sideX = 12;
  const sideW = 58;
  const mainX = sideX + sideW + 9;
  const mainW = A4_WIDTH - mainX - 13;
  const headerH = 44;

  const paintSidebar = (page: number) => {
    doc.setPage(page);
    doc.setFillColor(...SIDEBAR_BG);
    const top = page === 1 ? headerH : 0;
    doc.rect(sideX - 4, top, sideW + 8, A4_HEIGHT - top, 'F');
  };

  // Cabeçalho
  doc.setFillColor(...HEADER_BG);
  doc.rect(0, 0, A4_WIDTH, headerH, 'F');
  paintSidebar(1);
  const header = new Column(doc, 14, A4_WIDTH - 28, 10, headerH, () => undefined, 9);
  header.text(r.name, { size: 21, bold: true, color: HEADER_TEXT, gap: 0.4 });
  header.text(r.focus ? `${r.title} | ${r.labels.focus}: ${r.focus.title}` : r.title, { size: 10.5, bold: true, color: HEADER_SOFT, gap: 0.4 });
  header.text(r.subtitle, { size: 8.6, color: HEADER_SOFT, gap: 0.4 });
  header.text(`${r.location} · ${r.availability} · ${r.years}`, { size: 8.6, color: HEADER_SOFT, gap: 0.4 });
  writeContacts(doc, header, r, HEADER_TEXT);

  const side = new Column(doc, sideX, sideW, 12, A4_HEIGHT - 14, (p) => paintSidebar(p), headerH + 6);
  const main = new Column(doc, mainX, mainW, 12, A4_HEIGHT - 14, (p) => paintSidebar(p), headerH + 6);

  // Coluna lateral
  side.heading(r.labels.skills, 9.5);
  r.skills.forEach((group) => {
    side.text(group.title, { size: 8.6, bold: true, color: TEXT, gap: 0.2 });
    side.text(group.items.join(' · '), { size: 8, color: SOFT, gap: 1.6 });
  });
  side.heading(r.labels.certifications, 9.5);
  r.certifications.forEach((c) => side.bullet(c, 8.2));
  if (r.certifiedCourses.length) {
    side.y += 0.6;
    side.text(r.labels.certifiedCourses, { size: 8.4, bold: true, gap: 0.2 });
    side.text(r.certifiedCourses.join(' · '), { size: 8, color: SOFT, gap: 1 });
  }
  side.heading(r.labels.languages, 9.5);
  r.languages.forEach((l) => side.text(l, { size: 8.2, gap: 1 }));
  if (r.courses.length) {
    side.heading(r.labels.courses, 9.5);
    r.courses.forEach((c) => side.bullet(c, 8.2));
  }

  // Coluna principal
  main.heading(r.labels.summary);
  r.summary.forEach((p) => main.text(p, { size: 9.3, gap: 1.1 }));
  if (r.focus?.areas.length) main.labelled(r.labels.focusAreas, r.focus.areas.join(', '), 9, 1, TEXT);
  main.heading(r.labels.experience);
  r.experience.forEach((job) => writeExperience(main, r, job, doc));
  writeProjects(main, r);
  writeEducation(main, r, 9);

  addPageNumbers(doc, r);
}
