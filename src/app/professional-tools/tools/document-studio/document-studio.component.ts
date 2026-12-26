import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import {
  CancelToken,
  DEFAULT_STAMPS,
  EMPTY_INFO,
  FitMode,
  ImageInput,
  META_FIELDS,
  MetaField,
  MetadataOptions,
  Orientation,
  PAGE_SIZES,
  PDF_LIMITS,
  PageRef,
  PageSizeName,
  PdfCancelled,
  PdfInfo,
  PdfJsHandle,
  StampOptions,
  StampPosition,
  buildPdf,
  chunkPages,
  extractText,
  imagesToPdf,
  loadPdfLib,
  openPdf,
  openPdfJs,
  parseRanges,
  renderThumb,
  sniffImage,
} from '../../core/pdf';
import { FileDropComponent } from '../../shared/file-drop.component';
import { formatBytes, readBytes, safeFilename } from '../../shared/file-io';
import { SelectValueDirective } from '../../shared/select-value.directive';
import { ToolNotifier } from '../../shared/tool-notifier.service';
import { ToolPageComponent } from '../../shared/tool-page.component';
import { fill, toolPairs } from '../../shared/tool-text';
import { toolsText } from '../../tools-strings';
import { DOC, DocTab, T } from './document-studio.content';
import { NumberValueDirective } from '../../../shared/editor/number-value.directive';

interface Source {
  id: number;
  name: string;
  size: number;
  bytes: Uint8Array;
  pageCount: number;
  info: PdfInfo;
  signed: boolean;
  letter: string;
}

interface PageItem {
  key: number;
  sourceId: number;
  index: number;
  rotation: number;
  selected: boolean;
}

interface OutputFile {
  name: string;
  bytes: Uint8Array;
  pages: number;
  url: string;
}

interface ImageItem {
  key: number;
  name: string;
  size: number;
  url: string;
  input: ImageInput;
}

type Busy = { kind: 'load' | 'build' | 'split' | 'text' | 'images'; done: number; total: number } | null;

const THUMB_WIDTH = 160;
const PREVIEW_PAGES = 6;
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

@Component({
  selector: 'app-document-studio',
  imports: [NumberValueDirective, ToolPageComponent, FileDropComponent, SelectValueDirective],
  templateUrl: './document-studio.component.html',
  styleUrl: './document-studio.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocumentStudioComponent {
  readonly i18n = inject(I18nService);
  private readonly notifier = inject(ToolNotifier);
  readonly t = toolPairs(T);
  readonly c = toolsText();
  readonly doc = DOC;
  readonly limits = PDF_LIMITS;
  readonly tabs: DocTab[] = ['organize', 'stamps', 'metadata', 'text', 'images'];
  readonly positions: StampPosition[] = ['left', 'center', 'right'];
  readonly metaFields = META_FIELDS;
  readonly pageSizes: PageSizeName[] = [...(Object.keys(PAGE_SIZES) as PageSizeName[]), 'image'];
  readonly orientations: Orientation[] = ['auto', 'portrait', 'landscape'];
  readonly fits: FitMode[] = ['contain', 'cover', 'original'];

  readonly tab = signal<DocTab>('organize');
  readonly sources = signal<Source[]>([]);
  readonly pages = signal<PageItem[]>([]);
  readonly thumbs = signal<Record<string, string>>({});
  readonly busy = signal<Busy>(null);
  readonly libLoading = signal(false);
  readonly messages = signal<string[]>([]);

  // exportação e divisão
  readonly scope = signal<'all' | 'selected'>('all');
  readonly fileName = signal('documento');
  readonly output = signal<OutputFile | null>(null);
  readonly preview = signal<string[]>([]);
  readonly splitMode = signal<'every' | 'ranges'>('every');
  readonly splitN = signal(1);
  readonly splitRanges = signal('');
  readonly splitFiles = signal<OutputFile[]>([]);
  readonly rangeInput = signal('');
  readonly rangeError = signal<string | null>(null);

  // carimbos e metadados
  readonly stamps = signal<StampOptions>(structuredClone(DEFAULT_STAMPS));
  readonly meta = signal<Record<MetaField, string>>({ title: '', author: '', subject: '', keywords: '', creator: '', producer: '' });
  readonly metaRemove = signal<Partial<Record<MetaField | 'dates', boolean>>>({});
  readonly removeXmp = signal(false);

  // texto
  readonly textSource = signal<number | null>(null);
  readonly textPages = signal<string[] | null>(null);

  // imagens
  readonly images = signal<ImageItem[]>([]);
  readonly imgSize = signal<PageSizeName>('A4');
  readonly imgOrientation = signal<Orientation>('auto');
  readonly imgMargin = signal(10);
  readonly imgFit = signal<FitMode>('contain');
  readonly imgOutput = signal<OutputFile | null>(null);

  private nextId = 1;
  private nextKey = 1;
  private token: CancelToken | null = null;
  /** Documentos PDF.js abertos para miniaturas (liberados ao remover a origem) */
  private readonly jsDocs = new Map<number, PdfJsHandle>();
  private thumbQueue: { sourceId: number; index: number }[] = [];
  private thumbRunning = false;
  private destroyed = false;
  private dragKey: number | null = null;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.releaseAll();
    });
  }

  selectTab(t: DocTab): void {
    this.tab.set(t);
  }

  onTabKey(e: KeyboardEvent): void {
    const i = this.tabs.indexOf(this.tab());
    const next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? this.tabs.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const t = this.tabs[(next + this.tabs.length) % this.tabs.length];
    this.tab.set(t);
    document.getElementById('ds-tab-' + t)?.focus();
  }

  // ================= arquivos =================
  readonly totalPages = computed(() => this.sources().reduce((n, s) => n + s.pageCount, 0));
  readonly anySigned = computed(() => this.sources().some((s) => s.signed));
  readonly sourceById = computed(() => new Map(this.sources().map((s) => [s.id, s])));

  readonly Math = Math;

  fsize(n: number): string {
    return this.size(n);
  }

  private size(n: number): string {
    return formatBytes(n, this.i18n.lang());
  }

  async addPdfs(files: File[]): Promise<void> {
    const t = this.t();
    const msgs: string[] = [];
    this.libLoading.set(true);
    try {
      await loadPdfLib();
    } catch {
      this.libLoading.set(false);
      this.messages.set([t.libFailed]);
      return;
    }
    this.libLoading.set(false);
    this.busy.set({ kind: 'load', done: 0, total: files.length });
    let done = 0;
    for (const f of files) {
      if (this.destroyed) return;
      const cur = this.sources();
      if (cur.length >= PDF_LIMITS.files) {
        msgs.push(fill(t.rejected['too-many-files'], { n: PDF_LIMITS.files }));
        break;
      }
      if (f.size > PDF_LIMITS.fileBytes) {
        msgs.push(fill(t.rejected['too-large'], { name: f.name, max: this.size(PDF_LIMITS.fileBytes) }));
        continue;
      }
      if (cur.reduce((n, s) => n + s.size, 0) + f.size > PDF_LIMITS.totalBytes) {
        msgs.push(fill(t.rejected['total-size'], { name: f.name, max: this.size(PDF_LIMITS.totalBytes) }));
        continue;
      }
      try {
        await this.addSource(f.name, await readBytes(f), msgs);
      } catch {
        msgs.push(this.c().fileError(f.name));
      }
      this.busy.set({ kind: 'load', done: ++done, total: files.length });
    }
    this.busy.set(null);
    this.messages.set(msgs);
  }

  private async addSource(name: string, bytes: Uint8Array, msgs: string[]): Promise<void> {
    const t = this.t();
    const r = await openPdf(bytes);
    if (!r.ok) {
      msgs.push(fill(t.rejected[r.reason], { name, detail: r.detail ?? '' }));
      return;
    }
    if (this.totalPages() + r.pageCount > PDF_LIMITS.pages) {
      msgs.push(fill(t.rejected['too-many-pages'], { name, n: PDF_LIMITS.pages }));
      return;
    }
    const id = this.nextId++;
    const used = new Set(this.sources().map((s) => s.letter));
    const letter = [...LETTERS].find((x) => !used.has(x)) ?? String(id);
    const first = this.sources().length === 0;
    this.sources.update((s) => [...s, { id, name, size: bytes.length, bytes, pageCount: r.pageCount, info: r.info, signed: r.signed, letter }]);
    this.pages.update((p) => [...p, ...Array.from({ length: r.pageCount }, (_, index) => ({ key: this.nextKey++, sourceId: id, index, rotation: 0, selected: false }))]);
    if (first) {
      this.meta.set({ title: r.info.title, author: r.info.author, subject: r.info.subject, keywords: r.info.keywords, creator: r.info.creator, producer: r.info.producer });
      this.fileName.set(safeFilename(name.replace(/\.pdf$/i, '')) || 'documento');
      this.textSource.set(id);
    }
    this.clearOutputs();
    for (let index = 0; index < r.pageCount; index++) this.thumbQueue.push({ sourceId: id, index });
    void this.runThumbs();
  }

  /** Dois PDFs fictícios gerados aqui mesmo, para experimentar sem arquivos próprios */
  async addSamples(): Promise<void> {
    this.libLoading.set(true);
    try {
      const lib = await loadPdfLib();
      this.libLoading.set(false);
      const make = async (title: string, n: number, color: [number, number, number]) => {
        const d = await lib.PDFDocument.create();
        const font = await d.embedFont(lib.StandardFonts.HelveticaBold);
        for (let i = 1; i <= n; i++) {
          const p = d.addPage([595.28, 841.89]);
          p.drawRectangle({ x: 40, y: 700, width: 515, height: 100, color: lib.rgb(...color) });
          p.drawText(`${title}`, { x: 60, y: 740, size: 28, font, color: lib.rgb(1, 1, 1) });
          p.drawText(`${i}`, { x: 250, y: 380, size: 160, font, color: lib.rgb(...color) });
          p.drawText(`Documento fictício · página ${i} de ${n}`, { x: 60, y: 80, size: 12, font });
        }
        d.setTitle(title);
        d.setAuthor('Autor Fictício');
        return d.save();
      };
      const msgs: string[] = [];
      await this.addSource('relatorio-ficticio.pdf', await make('Relatório', 3, [0.18, 0.35, 0.7]), msgs);
      await this.addSource('anexo-ficticio.pdf', await make('Anexo', 2, [0.1, 0.55, 0.35]), msgs);
      this.messages.set(msgs);
    } catch {
      this.libLoading.set(false);
      this.messages.set([this.t().libFailed]);
    }
  }

  removeSource(id: number): void {
    const h = this.jsDocs.get(id);
    this.jsDocs.delete(id);
    void h?.destroy();
    this.thumbQueue = this.thumbQueue.filter((q) => q.sourceId !== id);
    this.thumbs.update((m) => {
      const n = { ...m };
      for (const k of Object.keys(n)) {
        if (k.startsWith(`${id}:`)) {
          URL.revokeObjectURL(n[k]);
          delete n[k];
        }
      }
      return n;
    });
    this.sources.update((s) => s.filter((x) => x.id !== id));
    this.pages.update((p) => p.filter((x) => x.sourceId !== id));
    if (this.textSource() === id) {
      this.textSource.set(this.sources()[0]?.id ?? null);
      this.textPages.set(null);
    }
    this.clearOutputs();
  }

  private async runThumbs(): Promise<void> {
    if (this.thumbRunning) return;
    this.thumbRunning = true;
    try {
      while (this.thumbQueue.length && !this.destroyed) {
        const job = this.thumbQueue.shift()!;
        const src = this.sourceById().get(job.sourceId);
        if (!src) continue;
        let h = this.jsDocs.get(job.sourceId);
        if (!h) {
          try {
            const opened = await openPdfJs(src.bytes);
            if (opened === 'encrypted' || !this.sourceById().has(job.sourceId)) {
              if (opened !== 'encrypted') void opened.destroy();
              continue;
            }
            h = opened;
            this.jsDocs.set(job.sourceId, h);
          } catch {
            this.thumbQueue = this.thumbQueue.filter((q) => q.sourceId !== job.sourceId);
            continue;
          }
        }
        try {
          const blob = await renderThumb(h.doc, job.index + 1, THUMB_WIDTH);
          if (!this.sourceById().has(job.sourceId) || this.destroyed) continue;
          const url = URL.createObjectURL(blob);
          this.thumbs.update((m) => ({ ...m, [`${job.sourceId}:${job.index}`]: url }));
        } catch {
          // página que o PDF.js não consegue desenhar: fica sem miniatura
        }
      }
    } finally {
      this.thumbRunning = false;
    }
  }

  thumbOf(p: PageItem): string | null {
    return this.thumbs()[`${p.sourceId}:${p.index}`] ?? null;
  }

  pageLabel(p: PageItem): string {
    const s = this.sourceById().get(p.sourceId);
    return fill(this.t().pageLabel, { file: s ? `${s.letter} (${s.name})` : '?', n: p.index + 1 });
  }

  shortLabel(p: PageItem): string {
    return `${this.sourceById().get(p.sourceId)?.letter ?? '?'}${p.index + 1}`;
  }

  // ================= páginas =================
  readonly selectedCount = computed(() => this.pages().filter((p) => p.selected).length);

  private setPages(f: (p: PageItem[]) => PageItem[]): void {
    this.pages.update(f);
    this.clearOutputs();
  }

  toggle(key: number, on: boolean): void {
    this.pages.update((ps) => ps.map((p) => (p.key === key ? { ...p, selected: on } : p)));
  }

  selectAll(on: boolean): void {
    this.pages.update((ps) => ps.map((p) => ({ ...p, selected: on })));
  }

  invertSelection(): void {
    this.pages.update((ps) => ps.map((p) => ({ ...p, selected: !p.selected })));
  }

  applyRange(): void {
    const total = this.pages().length;
    const r = parseRanges(this.rangeInput(), total);
    if (!r.ok) {
      this.rangeError.set(fill(this.t().rangeInvalid, { token: r.token, total }));
      return;
    }
    this.rangeError.set(null);
    const chosen = new Set(r.groups.flat());
    this.pages.update((ps) => ps.map((p, i) => ({ ...p, selected: chosen.has(i + 1) })));
  }

  move(key: number, delta: number): void {
    this.setPages((ps) => {
      const i = ps.findIndex((p) => p.key === key);
      const j = i + delta;
      if (i < 0 || j < 0 || j >= ps.length) return ps;
      const n = [...ps];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });
  }

  rotate(key: number, deg: number): void {
    this.setPages((ps) => ps.map((p) => (p.key === key ? { ...p, rotation: (p.rotation + deg + 360) % 360 } : p)));
  }

  duplicate(key: number): void {
    this.setPages((ps) => ps.flatMap((p) => (p.key === key ? [p, { ...p, key: this.nextKey++, selected: false }] : [p])));
  }

  removePage(key: number): void {
    this.setPages((ps) => ps.filter((p) => p.key !== key));
  }

  rotateSelected(deg: number): void {
    this.setPages((ps) => ps.map((p) => (p.selected ? { ...p, rotation: (p.rotation + deg + 360) % 360 } : p)));
  }

  duplicateSelected(): void {
    this.setPages((ps) => ps.flatMap((p) => (p.selected ? [p, { ...p, key: this.nextKey++, selected: false }] : [p])));
  }

  removeSelected(): void {
    this.setPages((ps) => ps.filter((p) => !p.selected));
  }

  resetPages(): void {
    this.setPages(() => this.sources().flatMap((s) => Array.from({ length: s.pageCount }, (_, index) => ({ key: this.nextKey++, sourceId: s.id, index, rotation: 0, selected: false }))));
  }

  // arrastar e soltar (o teclado usa os botões de mover)
  onDragStart(e: DragEvent, key: number): void {
    this.dragKey = key;
    e.dataTransfer?.setData('text/plain', String(key));
    if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
  }

  onDragOver(e: DragEvent): void {
    if (this.dragKey !== null) e.preventDefault();
  }

  onDrop(e: DragEvent, targetKey: number): void {
    e.preventDefault();
    const from = this.dragKey;
    this.dragKey = null;
    if (from === null || from === targetKey) return;
    this.setPages((ps) => {
      const item = ps.find((p) => p.key === from);
      if (!item) return ps;
      const rest = ps.filter((p) => p.key !== from);
      const to = rest.findIndex((p) => p.key === targetKey);
      const fromIdx = ps.findIndex((p) => p.key === from);
      const targetIdx = ps.findIndex((p) => p.key === targetKey);
      rest.splice(fromIdx < targetIdx ? to + 1 : to, 0, item);
      return rest;
    });
  }

  onDragEnd(): void {
    this.dragKey = null;
  }

  // ================= exportação =================
  private metadataOptions(): MetadataOptions {
    return { values: this.meta(), remove: this.metaRemove(), removeXmp: this.removeXmp() };
  }

  private refs(items: PageItem[]): { sources: Uint8Array[]; refs: PageRef[] } {
    const ids = [...new Set(items.map((p) => p.sourceId))];
    const byId = this.sourceById();
    return { sources: ids.map((id) => byId.get(id)!.bytes), refs: items.map((p) => ({ source: ids.indexOf(p.sourceId), index: p.index, rotation: p.rotation })) };
  }

  private exportItems(): PageItem[] {
    return this.scope() === 'selected' ? this.pages().filter((p) => p.selected) : this.pages();
  }

  private fail(e: unknown): void {
    this.messages.set([e instanceof PdfCancelled ? this.t().cancelled : fill(this.t().failed, { msg: e instanceof Error ? e.message.slice(0, 160) : String(e) })]);
  }

  async build(): Promise<void> {
    const items = this.exportItems();
    if (!items.length) {
      this.messages.set([this.t().nothingToExport]);
      return;
    }
    const token: CancelToken = (this.token = { cancelled: false });
    this.busy.set({ kind: 'build', done: 0, total: items.length });
    this.messages.set([]);
    this.clearOutputs();
    try {
      const { sources, refs } = this.refs(items);
      const bytes = await buildPdf(sources, refs, { stamps: this.stamps(), metadata: this.metadataOptions(), token, onProgress: (done, total) => this.busy.set({ kind: 'build', done, total }) });
      if (token.cancelled) throw new PdfCancelled();
      const out = this.makeOutput(`${safeFilename(this.fileName()) || 'documento'}.pdf`, bytes, items.length);
      this.output.set(out);
      await this.renderPreview(bytes, token);
    } catch (e) {
      this.fail(e);
    } finally {
      if (this.token === token) this.busy.set(null);
    }
  }

  private makeOutput(name: string, bytes: Uint8Array, pages: number): OutputFile {
    return { name, bytes, pages, url: URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/pdf' })) };
  }

  private async renderPreview(bytes: Uint8Array, token: CancelToken): Promise<void> {
    const h = await openPdfJs(bytes);
    if (h === 'encrypted') return;
    try {
      const urls: string[] = [];
      for (let p = 1; p <= Math.min(PREVIEW_PAGES, h.doc.numPages); p++) {
        if (token.cancelled || this.destroyed) break;
        urls.push(URL.createObjectURL(await renderThumb(h.doc, p, 220)));
        this.preview.set([...urls]);
      }
    } finally {
      await h.destroy();
    }
  }

  async split(): Promise<void> {
    const items = this.pages();
    if (!items.length) {
      this.messages.set([this.t().nothingToExport]);
      return;
    }
    let groups: number[][];
    if (this.splitMode() === 'every') groups = chunkPages(items.length, this.splitN());
    else {
      const r = parseRanges(this.splitRanges(), items.length);
      if (!r.ok || !r.groups.length) {
        this.messages.set([fill(this.t().rangeInvalid, { token: r.ok ? '' : r.token, total: items.length })]);
        return;
      }
      groups = r.groups;
    }
    const token: CancelToken = (this.token = { cancelled: false });
    this.messages.set([]);
    this.clearOutputs();
    this.busy.set({ kind: 'split', done: 0, total: groups.length });
    const base = safeFilename(this.fileName()) || 'documento';
    const files: OutputFile[] = [];
    try {
      for (let g = 0; g < groups.length; g++) {
        const part = groups[g].map((n) => items[n - 1]);
        const { sources, refs } = this.refs(part);
        const bytes = await buildPdf(sources, refs, { stamps: this.stamps(), metadata: this.metadataOptions(), token });
        if (token.cancelled) throw new PdfCancelled();
        const label = groups[g].length === 1 ? `${groups[g][0]}` : `${groups[g][0]}-${groups[g].at(-1)}`;
        files.push(this.makeOutput(`${base}-parte-${String(g + 1).padStart(2, '0')}-pag-${label}.pdf`, bytes, part.length));
        this.splitFiles.set([...files]);
        this.busy.set({ kind: 'split', done: g + 1, total: groups.length });
      }
    } catch (e) {
      this.fail(e);
    } finally {
      if (this.token === token) this.busy.set(null);
    }
  }

  cancel(): void {
    if (this.token) this.token.cancelled = true;
    this.busy.set(null);
    this.messages.set([this.t().cancelled]);
  }

  /** Libera resultados anteriores (Object URLs revogadas) */
  private clearOutputs(): void {
    const o = this.output();
    if (o) URL.revokeObjectURL(o.url);
    for (const f of this.splitFiles()) URL.revokeObjectURL(f.url);
    for (const u of this.preview()) URL.revokeObjectURL(u);
    this.output.set(null);
    this.splitFiles.set([]);
    this.preview.set([]);
  }

  fileInfo(f: OutputFile): string {
    return fill(this.t().resultInfo, { pages: f.pages, size: this.size(f.bytes.length) });
  }

  // ================= carimbos e metadados =================
  patchStamp<K extends 'pageNumbers' | 'header' | 'footer' | 'watermark'>(k: K, patch: Partial<StampOptions[K]>): void {
    this.stamps.update((s) => ({ ...s, [k]: { ...s[k], ...patch } }));
    this.clearOutputs();
  }

  setFontSize(v: number): void {
    this.stamps.update((s) => ({ ...s, fontSize: Math.max(6, Math.min(36, v || 10)) }));
    this.clearOutputs();
  }

  setMeta(f: MetaField, v: string): void {
    this.meta.update((m) => ({ ...m, [f]: v.slice(0, 500) }));
    this.clearOutputs();
  }

  setMetaRemove(f: MetaField | 'dates', on: boolean): void {
    this.metaRemove.update((m) => ({ ...m, [f]: on }));
    this.clearOutputs();
  }

  readonly firstInfo = computed(() => this.sources()[0]?.info ?? EMPTY_INFO);

  // ================= texto =================
  async extract(): Promise<void> {
    const src = this.sourceById().get(this.textSource() ?? -1);
    if (!src) return;
    const token: CancelToken = (this.token = { cancelled: false });
    this.textPages.set(null);
    this.messages.set([]);
    this.busy.set({ kind: 'text', done: 0, total: src.pageCount });
    try {
      const h = await openPdfJs(src.bytes);
      if (h === 'encrypted') {
        this.messages.set([fill(this.t().rejected.encrypted, { name: src.name })]);
        return;
      }
      try {
        this.textPages.set(await extractText(h.doc, token, (done, total) => this.busy.set({ kind: 'text', done, total })));
      } finally {
        await h.destroy();
      }
    } catch (e) {
      this.fail(e);
    } finally {
      if (this.token === token) this.busy.set(null);
    }
  }

  readonly fullText = computed(() => {
    const p = this.textPages();
    if (!p) return '';
    const sep = this.t().pageSep;
    return p.map((x, i) => `${fill(sep, { n: i + 1 })}\n${x}`).join('\n\n');
  });
  readonly hasText = computed(() => (this.textPages() ?? []).some((x) => x.trim()));

  setTextSource(v: string): void {
    this.textSource.set(Number(v));
    this.textPages.set(null);
  }

  copyText(): void {
    void this.notifier.copy(this.fullText());
  }

  downloadText(): void {
    const src = this.sourceById().get(this.textSource() ?? -1);
    this.notifier.download(this.fullText(), `${safeFilename((src?.name ?? 'texto').replace(/\.pdf$/i, ''))}.txt`, 'text/plain');
  }

  // ================= imagens → PDF =================
  async addImages(files: File[]): Promise<void> {
    const t = this.t();
    const msgs: string[] = [];
    for (const f of files) {
      if (this.images().length >= PDF_LIMITS.images) break;
      if (f.size > PDF_LIMITS.imageBytes) {
        msgs.push(fill(t.rejected['too-large'], { name: f.name, max: this.size(PDF_LIMITS.imageBytes) }));
        continue;
      }
      try {
        const bytes = await readBytes(f);
        const kind = sniffImage(bytes);
        if (!kind) throw new Error('type');
        // decodifica para validar e medir; formatos além de JPEG/PNG viram PNG
        const bmp = await createImageBitmap(new Blob([bytes as BlobPart]));
        let input: ImageInput;
        if (kind === 'other') {
          const canvas = document.createElement('canvas');
          canvas.width = bmp.width;
          canvas.height = bmp.height;
          canvas.getContext('2d')!.drawImage(bmp, 0, 0);
          const png = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
          canvas.width = canvas.height = 0;
          if (!png) throw new Error('png');
          input = { bytes: new Uint8Array(await png.arrayBuffer()), kind: 'png', width: bmp.width, height: bmp.height };
        } else input = { bytes, kind, width: bmp.width, height: bmp.height };
        bmp.close();
        const url = URL.createObjectURL(new Blob([input.bytes as BlobPart], { type: input.kind === 'jpg' ? 'image/jpeg' : 'image/png' }));
        this.images.update((l) => [...l, { key: this.nextKey++, name: f.name, size: f.size, url, input }]);
      } catch {
        msgs.push(fill(t.imageRejected, { name: f.name }));
      }
    }
    this.clearImgOutput();
    this.messages.set(msgs);
  }

  moveImage(key: number, delta: number): void {
    this.images.update((l) => {
      const i = l.findIndex((x) => x.key === key);
      const j = i + delta;
      if (i < 0 || j < 0 || j >= l.length) return l;
      const n = [...l];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });
    this.clearImgOutput();
  }

  removeImage(key: number): void {
    const it = this.images().find((x) => x.key === key);
    if (it) URL.revokeObjectURL(it.url);
    this.images.update((l) => l.filter((x) => x.key !== key));
    this.clearImgOutput();
  }

  async buildImages(): Promise<void> {
    const list = this.images();
    if (!list.length) return;
    const token: CancelToken = (this.token = { cancelled: false });
    this.clearImgOutput();
    this.messages.set([]);
    this.busy.set({ kind: 'images', done: 0, total: list.length });
    try {
      const bytes = await imagesToPdf(
        list.map((x) => x.input),
        { size: this.imgSize(), orientation: this.imgOrientation(), marginMm: Math.max(0, Math.min(50, this.imgMargin())), fit: this.imgFit(), token, onProgress: (done, total) => this.busy.set({ kind: 'images', done, total }) },
      );
      if (token.cancelled) throw new PdfCancelled();
      this.imgOutput.set(this.makeOutput('imagens.pdf', bytes, list.length));
    } catch (e) {
      this.fail(e);
    } finally {
      if (this.token === token) this.busy.set(null);
    }
  }

  private clearImgOutput(): void {
    const o = this.imgOutput();
    if (o) URL.revokeObjectURL(o.url);
    this.imgOutput.set(null);
  }

  setImgOption(k: 'size' | 'orientation' | 'fit', v: string): void {
    if (k === 'size' && (this.pageSizes as string[]).includes(v)) this.imgSize.set(v as PageSizeName);
    if (k === 'orientation' && (this.orientations as string[]).includes(v)) this.imgOrientation.set(v as Orientation);
    if (k === 'fit' && (this.fits as string[]).includes(v)) this.imgFit.set(v as FitMode);
    this.clearImgOutput();
  }

  // ================= sessão =================
  private releaseAll(): void {
    if (this.token) this.token.cancelled = true;
    this.thumbQueue = [];
    for (const h of this.jsDocs.values()) void h.destroy();
    this.jsDocs.clear();
    for (const u of Object.values(this.thumbs())) URL.revokeObjectURL(u);
    for (const i of this.images()) URL.revokeObjectURL(i.url);
    this.clearOutputs();
    this.clearImgOutput();
  }

  clearAll(): void {
    this.releaseAll();
    this.thumbs.set({});
    this.sources.set([]);
    this.pages.set([]);
    this.images.set([]);
    this.textPages.set(null);
    this.textSource.set(null);
    this.busy.set(null);
    this.messages.set([]);
    this.notifier.info(this.t().cleared);
  }

  // utilitários de template
  busyText(): string {
    const b = this.busy();
    if (!b) return '';
    const t = this.t();
    if (b.kind === 'text') return fill(t.extracting, { done: b.done, total: b.total });
    return fill(t.building, { done: b.done, total: b.total });
  }

  hint(tpl: string, p: Record<string, string | number>): string {
    return fill(tpl, p);
  }

  val(e: Event): string {
    return (e.target as HTMLInputElement).value;
  }

  num(e: Event): number {
    return Number((e.target as HTMLInputElement).value);
  }

  checked(e: Event): boolean {
    return (e.target as HTMLInputElement).checked;
  }
}
