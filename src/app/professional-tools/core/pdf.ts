/**
 * Document Studio — operações locais em PDF com pdf-lib (montagem) e PDF.js (miniaturas e texto).
 * As duas bibliotecas são carregadas sob demanda; nada é enviado, nenhum JavaScript embutido é
 * executado e PDFs protegidos por senha são recusados (sem tentativa de contornar a proteção).
 */
import type { PDFDocument, PDFFont, PDFPage } from 'pdf-lib';

export type PdfLib = typeof import('pdf-lib');
type PdfJs = typeof import('pdfjs-dist');
export type PdfJsDoc = import('pdfjs-dist').PDFDocumentProxy;

let pdfLib: Promise<PdfLib> | null = null;
let pdfJs: Promise<PdfJs> | null = null;

export function loadPdfLib(): Promise<PdfLib> {
  return (pdfLib ??= import('pdf-lib').catch((e) => {
    pdfLib = null;
    throw e;
  }));
}

export function loadPdfJs(): Promise<PdfJs> {
  return (pdfJs ??= import('pdfjs-dist')
    .then((m) => {
      // mesmo worker já usado pelo visualizador do currículo (copiado para assets na build)
      m.GlobalWorkerOptions.workerSrc = new URL('assets/pdfjs/pdf.worker.min.mjs', document.baseURI).href;
      return m;
    })
    .catch((e) => {
      pdfJs = null;
      throw e;
    }));
}

export const PDF_LIMITS = {
  files: 20,
  fileBytes: 100 * 1024 * 1024,
  totalBytes: 250 * 1024 * 1024,
  pages: 1000,
  images: 100,
  imageBytes: 25 * 1024 * 1024,
};

export class PdfCancelled extends Error {
  constructor() {
    super('cancelled');
  }
}

/** Sinal simples de cancelamento verificado entre páginas */
export interface CancelToken {
  cancelled: boolean;
}

/** Cede a vez à interface (indicador de progresso e botão Cancelar continuam responsivos) */
export async function yieldTo(token?: CancelToken): Promise<void> {
  await new Promise((r) => setTimeout(r, 0));
  if (token?.cancelled) throw new PdfCancelled();
}

export const isPdfBytes = (b: Uint8Array) => b.length > 5 && String.fromCharCode(...b.subarray(0, 1024).slice(0, 1024)).includes('%PDF-');

/** Indício de assinatura digital (campo de assinatura com /ByteRange) */
export function looksSigned(bytes: Uint8Array): boolean {
  const needle = [47, 66, 121, 116, 101, 82, 97, 110, 103, 101]; // "/ByteRange"
  outer: for (let i = 0; i <= bytes.length - needle.length; i++) {
    for (let j = 0; j < needle.length; j++) if (bytes[i + j] !== needle[j]) continue outer;
    return true;
  }
  return false;
}

// ---------- intervalos de páginas ----------

export type RangeParse = { ok: true; groups: number[][] } | { ok: false; token: string };

/**
 * "1-3, 5, 8-" → páginas (base 1) dentro de [1, total]. Grupos separados por ";" viram arquivos
 * diferentes na divisão. Aceita "-3" (até a 3), "8-" (da 8 ao fim) e "último"/"last".
 */
export function parseRanges(input: string, total: number): RangeParse {
  const groups: number[][] = [];
  for (const groupText of input.split(';')) {
    if (!groupText.trim()) continue;
    const pages: number[] = [];
    for (const raw of groupText.split(',')) {
      const tok = raw.trim().toLowerCase().replace(/\s+/g, '');
      if (!tok) continue;
      const num = (s: string) => (s === 'último' || s === 'ultimo' || s === 'last' || s === 'n' ? total : /^\d+$/.test(s) ? Number(s) : NaN);
      const m = /^([^-]*)-([^-]*)$/.exec(tok);
      let a: number;
      let b: number;
      if (m) {
        a = m[1] ? num(m[1]) : 1;
        b = m[2] ? num(m[2]) : total;
      } else a = b = num(tok);
      if (!Number.isInteger(a) || !Number.isInteger(b) || a < 1 || b < 1 || a > total || b > total) return { ok: false, token: raw.trim() };
      const step = a <= b ? 1 : -1;
      for (let p = a; step > 0 ? p <= b : p >= b; p += step) pages.push(p);
    }
    if (pages.length) groups.push(pages);
  }
  return { ok: true, groups };
}

/** Divide 1..total em blocos de n páginas */
export function chunkPages(total: number, n: number): number[][] {
  const out: number[][] = [];
  const size = Math.max(1, Math.floor(n));
  for (let i = 1; i <= total; i += size) out.push(Array.from({ length: Math.min(size, total - i + 1) }, (_, k) => i + k));
  return out;
}

// ---------- abertura ----------

export type OpenResult =
  | { ok: true; pageCount: number; info: PdfInfo; signed: boolean; warnings: string[] }
  | { ok: false; reason: 'not-pdf' | 'encrypted' | 'invalid' | 'empty'; detail?: string };

export interface PdfInfo {
  title: string;
  author: string;
  subject: string;
  keywords: string;
  creator: string;
  producer: string;
  creationDate: string;
  modDate: string;
}

const EMPTY_INFO: PdfInfo = { title: '', author: '', subject: '', keywords: '', creator: '', producer: '', creationDate: '', modDate: '' };

function readInfo(doc: PDFDocument): PdfInfo {
  const safe = <T>(f: () => T | undefined): T | undefined => {
    try {
      return f();
    } catch {
      return undefined;
    }
  };
  return {
    title: safe(() => doc.getTitle()) ?? '',
    author: safe(() => doc.getAuthor()) ?? '',
    subject: safe(() => doc.getSubject()) ?? '',
    keywords: safe(() => doc.getKeywords()) ?? '',
    creator: safe(() => doc.getCreator()) ?? '',
    producer: safe(() => doc.getProducer()) ?? '',
    creationDate: safe(() => doc.getCreationDate()?.toISOString()) ?? '',
    modDate: safe(() => doc.getModificationDate()?.toISOString()) ?? '',
  };
}

/** Valida com pdf-lib (sem ignorar criptografia) e lê páginas e metadados */
export async function openPdf(bytes: Uint8Array): Promise<OpenResult> {
  if (!bytes.length) return { ok: false, reason: 'empty' };
  if (!isPdfBytes(bytes)) return { ok: false, reason: 'not-pdf' };
  const lib = await loadPdfLib();
  try {
    const doc = await lib.PDFDocument.load(bytes, { updateMetadata: false, throwOnInvalidObject: false });
    const pageCount = doc.getPageCount();
    if (!pageCount) return { ok: false, reason: 'invalid', detail: '0 pages' };
    return { ok: true, pageCount, info: readInfo(doc), signed: looksSigned(bytes), warnings: [] };
  } catch (e) {
    if (e instanceof lib.EncryptedPDFError || /encrypt/i.test(String(e))) return { ok: false, reason: 'encrypted' };
    return { ok: false, reason: 'invalid', detail: e instanceof Error ? e.message.slice(0, 160) : String(e) };
  }
}

// ---------- montagem ----------

export interface PageRef {
  /** índice do arquivo de origem */
  source: number;
  /** página na origem (base 0) */
  index: number;
  /** rotação adicional aplicada pelo usuário (múltiplo de 90) */
  rotation: number;
}

export type StampPosition = 'left' | 'center' | 'right';

export interface StampOptions {
  pageNumbers: { enabled: boolean; template: string; position: StampPosition; startAt: number };
  header: { enabled: boolean; text: string; position: StampPosition };
  footer: { enabled: boolean; text: string; position: StampPosition };
  watermark: { enabled: boolean; text: string; opacity: number; size: number };
  fontSize: number;
}

export const DEFAULT_STAMPS: StampOptions = {
  pageNumbers: { enabled: false, template: '{n} / {total}', position: 'center', startAt: 1 },
  header: { enabled: false, text: '', position: 'center' },
  footer: { enabled: false, text: '', position: 'left' },
  watermark: { enabled: false, text: 'CONFIDENCIAL', opacity: 0.15, size: 60 },
  fontSize: 10,
};

export type MetaField = keyof Omit<PdfInfo, 'creationDate' | 'modDate'>;
export const META_FIELDS: MetaField[] = ['title', 'author', 'subject', 'keywords', 'creator', 'producer'];

export interface MetadataOptions {
  values: Record<MetaField, string>;
  /** Campos removidos do dicionário Info */
  remove: Partial<Record<MetaField | 'dates', boolean>>;
  /** Remove o fluxo XMP do catálogo (outra cópia dos metadados) */
  removeXmp: boolean;
}

export interface BuildOptions {
  stamps: StampOptions;
  metadata: MetadataOptions;
  token?: CancelToken;
  onProgress?: (done: number, total: number) => void;
}

/** Texto aceito pela fonte padrão (WinAnsi): caracteres fora dela viram "?" */
export function encodable(font: Pick<PDFFont, 'encodeText'>, text: string): string {
  let out = '';
  for (const ch of text) {
    try {
      font.encodeText(ch);
      out += ch;
    } catch {
      out += '?';
    }
  }
  return out;
}

/**
 * Converte uma posição visual (como a página aparece, já girada) para o espaço do usuário da
 * página e o ângulo do texto — /Rotate gira a exibição no sentido horário.
 */
export function visualToUser(rotation: number, box: { x: number; y: number; width: number; height: number }, vx: number, vy: number): { x: number; y: number; angle: number } {
  const r = ((rotation % 360) + 360) % 360;
  const { x: x0, y: y0, width: w, height: h } = box;
  switch (r) {
    case 90:
      return { x: x0 + w - vy, y: y0 + vx, angle: 90 };
    case 180:
      return { x: x0 + w - vx, y: y0 + h - vy, angle: 180 };
    case 270:
      return { x: x0 + vy, y: y0 + h - vx, angle: 270 };
    default:
      return { x: x0 + vx, y: y0 + vy, angle: 0 };
  }
}

function drawVisualText(lib: PdfLib, page: PDFPage, font: PDFFont, text: string, opts: { vx: number; vy: number; size: number; opacity?: number; extraAngle?: number; color?: [number, number, number] }): void {
  const rot = page.getRotation().angle;
  const box = page.getCropBox();
  const p = visualToUser(rot, box, opts.vx, opts.vy);
  const c = opts.color ?? [0.2, 0.2, 0.2];
  page.drawText(text, { x: p.x, y: p.y, size: opts.size, font, rotate: lib.degrees(p.angle + (opts.extraAngle ?? 0)), opacity: opts.opacity ?? 1, color: lib.rgb(c[0], c[1], c[2]) });
}

function visualSize(page: PDFPage): { w: number; h: number } {
  const box = page.getCropBox();
  const r = ((page.getRotation().angle % 360) + 360) % 360;
  return r === 90 || r === 270 ? { w: box.height, h: box.width } : { w: box.width, h: box.height };
}

function applyStamps(lib: PdfLib, doc: PDFDocument, font: PDFFont, s: StampOptions, i: number, total: number): void {
  const page = doc.getPage(i);
  const { w, h } = visualSize(page);
  const size = s.fontSize;
  const margin = 24;
  const place = (text: string, pos: StampPosition, top: boolean) => {
    const t = encodable(font, text);
    if (!t.trim()) return;
    const tw = font.widthOfTextAtSize(t, size);
    const vx = pos === 'left' ? margin : pos === 'right' ? w - margin - tw : (w - tw) / 2;
    drawVisualText(lib, page, font, t, { vx: Math.max(4, vx), vy: top ? h - margin - size : margin, size });
  };
  const fillTpl = (tpl: string) => tpl.replace(/\{n\}/g, String(i + s.pageNumbers.startAt)).replace(/\{total\}/g, String(total + s.pageNumbers.startAt - 1));
  if (s.header.enabled) place(fillTpl(s.header.text), s.header.position, true);
  if (s.footer.enabled) place(fillTpl(s.footer.text), s.footer.position, false);
  if (s.pageNumbers.enabled) {
    // não sobrepõe o rodapé quando os dois estão na mesma posição
    const clash = s.footer.enabled && s.footer.position === s.pageNumbers.position;
    const t = encodable(font, fillTpl(s.pageNumbers.template));
    const tw = font.widthOfTextAtSize(t, size);
    const pos = s.pageNumbers.position;
    const vx = pos === 'left' ? margin : pos === 'right' ? w - margin - tw : (w - tw) / 2;
    drawVisualText(lib, page, font, t, { vx: Math.max(4, vx), vy: clash ? margin + size + 4 : margin, size });
  }
  if (s.watermark.enabled) {
    const t = encodable(font, s.watermark.text);
    if (t.trim()) {
      const ws = Math.max(8, Math.min(200, s.watermark.size));
      const tw = font.widthOfTextAtSize(t, ws);
      // diagonal de 45° centralizada na página visível
      const ang = 45;
      const rad = (ang * Math.PI) / 180;
      const vx = w / 2 - (Math.cos(rad) * tw) / 2 + (Math.sin(rad) * ws) / 3;
      const vy = h / 2 - (Math.sin(rad) * tw) / 2 - (Math.cos(rad) * ws) / 3;
      drawVisualText(lib, page, font, t, { vx, vy, size: ws, opacity: Math.max(0.03, Math.min(1, s.watermark.opacity)), extraAngle: ang, color: [0.5, 0.5, 0.5] });
    }
  }
}

function applyMetadata(lib: PdfLib, doc: PDFDocument, m: MetadataOptions): void {
  const v = m.values;
  if (v.title) doc.setTitle(v.title);
  if (v.author) doc.setAuthor(v.author);
  if (v.subject) doc.setSubject(v.subject);
  if (v.keywords)
    doc.setKeywords(
      v.keywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
    );
  doc.setCreator(v.creator || 'Document Studio');
  doc.setProducer(v.producer || 'pdf-lib');
  const now = new Date();
  doc.setCreationDate(now);
  doc.setModificationDate(now);
  // dicionário Info do trailer (os setters acima garantem que ele existe)
  const info = doc.context.lookup(doc.context.trailerInfo.Info, lib.PDFDict);
  const key: Record<MetaField, string> = { title: 'Title', author: 'Author', subject: 'Subject', keywords: 'Keywords', creator: 'Creator', producer: 'Producer' };
  for (const f of META_FIELDS) if (m.remove[f] || !v[f].trim()) if (f !== 'creator' && f !== 'producer') info.delete(lib.PDFName.of(key[f]));
  for (const f of ['creator', 'producer'] as const) if (m.remove[f]) info.delete(lib.PDFName.of(key[f]));
  if (m.remove.dates) {
    info.delete(lib.PDFName.of('CreationDate'));
    info.delete(lib.PDFName.of('ModDate'));
  }
  if (m.removeXmp) doc.catalog.delete(lib.PDFName.of('Metadata'));
}

/**
 * Monta um PDF novo com as páginas na ordem pedida (repetições = duplicação), rotações,
 * carimbos e metadados. As origens são carregadas de novo a cada montagem e descartadas.
 */
export async function buildPdf(sources: Uint8Array[], pages: PageRef[], o: BuildOptions): Promise<Uint8Array> {
  const lib = await loadPdfLib();
  const out = await lib.PDFDocument.create({ updateMetadata: false });
  const loaded = new Map<number, PDFDocument>();
  let done = 0;
  for (const ref of pages) {
    let src = loaded.get(ref.source);
    if (!src) {
      src = await lib.PDFDocument.load(sources[ref.source], { updateMetadata: false, throwOnInvalidObject: false });
      loaded.set(ref.source, src);
    }
    const [copy] = await out.copyPages(src, [ref.index]);
    const base = copy.getRotation().angle;
    copy.setRotation(lib.degrees((((base + ref.rotation) % 360) + 360) % 360));
    out.addPage(copy);
    o.onProgress?.(++done, pages.length);
    if (done % 10 === 0) await yieldTo(o.token);
  }
  const s = o.stamps;
  if (s.pageNumbers.enabled || s.header.enabled || s.footer.enabled || s.watermark.enabled) {
    const font = await out.embedFont(lib.StandardFonts.Helvetica);
    for (let i = 0; i < out.getPageCount(); i++) {
      applyStamps(lib, out, font, s, i, out.getPageCount());
      if (i % 20 === 19) await yieldTo(o.token);
    }
  }
  applyMetadata(lib, out, o.metadata);
  await yieldTo(o.token);
  return out.save({ useObjectStreams: true });
}

// ---------- imagens → PDF ----------

export type PageSizeName = 'A4' | 'A3' | 'A5' | 'Letter' | 'Legal' | 'image';
export const PAGE_SIZES: Record<Exclude<PageSizeName, 'image'>, [number, number]> = {
  A4: [595.28, 841.89],
  A3: [841.89, 1190.55],
  A5: [419.53, 595.28],
  Letter: [612, 792],
  Legal: [612, 1008],
};
export type Orientation = 'auto' | 'portrait' | 'landscape';
export type FitMode = 'contain' | 'cover' | 'original';

export interface ImagePageOptions {
  size: PageSizeName;
  orientation: Orientation;
  /** margem em milímetros */
  marginMm: number;
  fit: FitMode;
}

export const MM = 72 / 25.4;

/** Retângulo da imagem dentro da página (pontos PDF) */
export function layoutImage(imgW: number, imgH: number, o: ImagePageOptions): { pageW: number; pageH: number; x: number; y: number; w: number; h: number } {
  const m = Math.max(0, o.marginMm) * MM;
  let pageW: number;
  let pageH: number;
  if (o.size === 'image') {
    // 1 px = 0,75 pt (96 dpi)
    pageW = imgW * 0.75 + 2 * m;
    pageH = imgH * 0.75 + 2 * m;
  } else {
    [pageW, pageH] = PAGE_SIZES[o.size];
    const landscape = o.orientation === 'landscape' || (o.orientation === 'auto' && imgW > imgH);
    if (landscape) [pageW, pageH] = [pageH, pageW];
  }
  const boxW = Math.max(1, pageW - 2 * m);
  const boxH = Math.max(1, pageH - 2 * m);
  let w: number;
  let h: number;
  if (o.size === 'image') {
    w = imgW * 0.75;
    h = imgH * 0.75;
  } else if (o.fit === 'original') {
    const k = Math.min(1, boxW / (imgW * 0.75), boxH / (imgH * 0.75));
    w = imgW * 0.75 * k;
    h = imgH * 0.75 * k;
  } else {
    const k = o.fit === 'cover' ? Math.max(boxW / imgW, boxH / imgH) : Math.min(boxW / imgW, boxH / imgH);
    w = imgW * k;
    h = imgH * k;
  }
  return { pageW, pageH, x: (pageW - w) / 2, y: (pageH - h) / 2, w, h };
}

export interface ImageInput {
  bytes: Uint8Array;
  /** jpg e png são embutidos como estão; outros formatos chegam convertidos para png */
  kind: 'jpg' | 'png';
  width: number;
  height: number;
}

export async function imagesToPdf(images: ImageInput[], o: ImagePageOptions & { title?: string; token?: CancelToken; onProgress?: (done: number, total: number) => void }): Promise<Uint8Array> {
  const lib = await loadPdfLib();
  const doc = await lib.PDFDocument.create({ updateMetadata: false });
  let done = 0;
  for (const img of images) {
    const emb = img.kind === 'jpg' ? await doc.embedJpg(img.bytes) : await doc.embedPng(img.bytes);
    const L = layoutImage(img.width, img.height, o);
    const page = doc.addPage([L.pageW, L.pageH]);
    if (o.fit === 'cover') {
      // corta o excesso à área útil
      page.pushOperators(lib.pushGraphicsState());
      const m = Math.max(0, o.marginMm) * MM;
      page.pushOperators(lib.rectangle(m, m, L.pageW - 2 * m, L.pageH - 2 * m), lib.clip(), lib.endPath());
      page.drawImage(emb, { x: L.x, y: L.y, width: L.w, height: L.h });
      page.pushOperators(lib.popGraphicsState());
    } else page.drawImage(emb, { x: L.x, y: L.y, width: L.w, height: L.h });
    o.onProgress?.(++done, images.length);
    await yieldTo(o.token);
  }
  if (o.title) doc.setTitle(o.title);
  doc.setCreator('Document Studio');
  doc.setProducer('pdf-lib');
  return doc.save({ useObjectStreams: true });
}

/** Tipo pela assinatura dos bytes (não pela extensão) */
export function sniffImage(b: Uint8Array): 'jpg' | 'png' | 'other' | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'png';
  const head = String.fromCharCode(...b.subarray(0, 16));
  if (head.startsWith('GIF8') || head.startsWith('BM') || (head.startsWith('RIFF') && head.slice(8, 12) === 'WEBP') || head.slice(4, 12).includes('ftypavi')) return 'other';
  return null;
}

// ---------- PDF.js: miniaturas e texto ----------

export interface PdfJsHandle {
  doc: PdfJsDoc;
  destroy: () => Promise<void>;
}

/** Abre no PDF.js sem eval, sem XFA e sem scripts; senha pedida = recusa */
export async function openPdfJs(bytes: Uint8Array): Promise<PdfJsHandle | 'encrypted'> {
  const lib = await loadPdfJs();
  // cópia: o PDF.js transfere o buffer para o worker
  const task = lib.getDocument({ data: bytes.slice(), isEvalSupported: false, enableXfa: false, disableFontFace: false, stopAtErrors: false });
  let askedPassword = false;
  task.onPassword = () => {
    askedPassword = true;
    void task.destroy();
  };
  try {
    const doc = await task.promise;
    return { doc, destroy: () => task.destroy() };
  } catch (e) {
    if (askedPassword || (e as { name?: string })?.name === 'PasswordException') return 'encrypted';
    throw e;
  }
}

/** Renderiza uma página em PNG (Blob) com largura máxima em px */
export async function renderThumb(doc: PdfJsDoc, pageNumber: number, maxWidth: number, extraRotation = 0): Promise<Blob> {
  const page = await doc.getPage(pageNumber);
  try {
    const base = page.getViewport({ scale: 1, rotation: (page.rotate + extraRotation + 360) % 360 });
    const scale = Math.min(2, maxWidth / base.width);
    const vp = page.getViewport({ scale, rotation: (page.rotate + extraRotation + 360) % 360 });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(vp.width));
    canvas.height = Math.max(1, Math.floor(vp.height));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: vp, annotationMode: 0 }).promise;
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
    canvas.width = canvas.height = 0;
    if (!blob) throw new Error('toBlob');
    return blob;
  } finally {
    page.cleanup();
  }
}

/** Texto de cada página (vazio em PDFs digitalizados: não há OCR) */
export async function extractText(doc: PdfJsDoc, token?: CancelToken, onProgress?: (done: number, total: number) => void): Promise<string[]> {
  const out: string[] = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const content = await page.getTextContent();
    let text = '';
    for (const item of content.items) {
      if ('str' in item) text += item.str + (item.hasEOL ? '\n' : '');
    }
    out.push(text.replace(/[ \t]+\n/g, '\n').trim());
    page.cleanup();
    onProgress?.(p, doc.numPages);
    await yieldTo(token);
  }
  return out;
}

export { EMPTY_INFO };
