import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { Metric } from '../../core/linalg';
import { ModelManagerService } from '../../core/runtime/model-manager.service';
import { Hit } from '../../core/search';
import { terms } from '../../core/text';
import { pca2dDense } from '../../core/vector';
import { asyncValue } from '../../shared/async-value';
import { AiLabPageComponent } from '../../shared/ai-lab-page.component';
import { AiStorageService } from '../../shared/ai-storage.service';
import { labPairs } from '../../shared/ai-text';
import { ModelPanelComponent } from '../../shared/model-panel.component';
import { CODE, EDUCATION, SAMPLE_DOCS, SAMPLE_QUERY, TEXT } from './vector.content';
import { BenchRow, Filters, ImportError, SearchSettings, VDoc, VECTOR_LIMITS, allMetrics, benchmark, compareSearches, isDocList, lexicalSpace, parseDocuments, sanitizeDoc } from './vector.engine';
import { SNIPPETS } from './vector-lab.snippets';
import { NumberValueDirective } from '../../../shared/editor/number-value.directive';

type Method = 'text' | 'exact' | 'hybrid' | 'ann';
const MAP_POINTS = 150;
const GROWTH_SIZES = [1000, 5000, 10000, 20000];

@Component({
  selector: 'app-vector-lab',
  imports: [NumberValueDirective, AiLabPageComponent, ModelPanelComponent, DecimalPipe],
  templateUrl: './vector-lab.component.html',
  styleUrl: './vector-lab.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VectorLabComponent {
  readonly i18n = inject(I18nService);
  readonly manager = inject(ModelManagerService);
  private readonly storage = inject(AiStorageService);
  readonly t = labPairs(TEXT);
  readonly education = EDUCATION;
  readonly code = CODE;
  readonly snippets = SNIPPETS;
  readonly limits = VECTOR_LIMITS;
  readonly metrics: Metric[] = ['cosine', 'dot', 'euclidean', 'manhattan'];
  readonly methods: Method[] = ['text', 'exact', 'hybrid', 'ann'];

  private nextId = 1000;
  readonly docs = signal<VDoc[]>(this.storage.read('vector', 'docs', isDocList, this.samples()));
  readonly query = signal(this.i18n.lang() === 'en' ? SAMPLE_QUERY.en : SAMPLE_QUERY.pt);
  readonly space = signal<'lexical' | 'semantic'>('lexical');
  readonly metric = signal<Metric>('cosine');
  readonly k = signal(5);
  readonly category = signal('');
  readonly yearFrom = signal(1900);
  readonly yearTo = signal(2100);
  readonly fusion = signal<'rrf' | 'weighted'>('rrf');
  readonly alpha = signal(0.5);
  readonly tables = signal(4);
  readonly bits = signal(3);
  readonly probe = signal(true);
  readonly editing = signal<string | null>(null);
  readonly form = signal({ title: '', text: '', category: '', year: new Date().getFullYear() });
  readonly status = signal('');
  readonly growth = signal<BenchRow[]>([]);
  readonly growthRunning = signal(0);
  private cancelled = false;

  readonly categories = computed(() => [...new Set(this.docs().map((d) => d.category))].sort());
  readonly years = computed(() => {
    const ys = this.docs().map((d) => d.year);
    return ys.length ? [Math.min(...ys), Math.max(...ys)] : [2000, 2025];
  });

  // Espaço lexical (sempre disponível)
  readonly lexical = computed(() => {
    const t0 = performance.now();
    const space = lexicalSpace(this.docs());
    return { space, ms: performance.now() - t0 };
  });

  // Espaço semântico (opcional): só com o modelo de embeddings carregado pelo visitante
  readonly embedder = this.manager.activeEmbedder;
  readonly semanticDocs = asyncValue({
    params: () => {
      const m = this.embedder();
      return m && this.space() === 'semantic' ? { id: m.id, texts: this.docs().map((d) => `${d.title}. ${d.text}`) } : undefined;
    },
    loader: async (p: { id: string; texts: string[] }) => {
      const t0 = performance.now();
      const vectors = p.texts.length ? await this.manager.embed(p.id, p.texts) : [];
      return { vectors, ms: performance.now() - t0 };
    },
  });
  readonly semanticQuery = asyncValue({
    params: () => {
      const m = this.embedder();
      return m && this.space() === 'semantic' && this.query().trim() ? { id: m.id, text: this.query().trim().slice(0, 500) } : undefined;
    },
    loader: async (p: { id: string; text: string }) => (await this.manager.embed(p.id, [p.text]))[0],
  });

  /** Vetores ativos: nunca mistura espaços (documentos e consulta vêm sempre do mesmo modelo) */
  readonly active = computed(() => {
    if (this.space() === 'lexical') {
      const { space, ms } = this.lexical();
      return { vectors: space.vectors, query: space.embed(this.query()), ms };
    }
    const docs = this.semanticDocs.value();
    const q = this.semanticQuery.value();
    if (!docs || !q || docs.vectors.length !== this.docs().length) return null;
    return { vectors: docs.vectors, query: q, ms: docs.ms };
  });

  readonly filters = computed<Filters>(() => ({ category: this.category(), yearFrom: this.yearFrom(), yearTo: this.yearTo() }));
  readonly settings = computed<SearchSettings>(() => ({ metric: this.metric(), k: this.k(), fusion: this.fusion(), alpha: this.alpha(), lshTables: this.tables(), lshBits: this.bits(), probe: this.probe() }));

  readonly results = computed(() => {
    const a = this.active();
    if (!a || !this.docs().length || !this.query().trim()) return null;
    return compareSearches(this.docs(), a.vectors, this.lexical().space.termLists, a.query, terms(this.query()), this.filters(), this.settings());
  });

  readonly distances = computed(() => {
    const a = this.active();
    const r = this.results();
    if (!a || !r) return [];
    return r.exact.hits.map((h) => ({ doc: this.docs()[h.index], m: allMetrics(a.query, a.vectors[h.index]) }));
  });

  // #region snippet:vector-map
  /** PCA dos documentos (até 150, sempre incluindo os resultados) + a consulta, no mesmo espaço */
  readonly map = computed(() => {
    const a = this.active();
    const r = this.results();
    if (!a || a.vectors.length < 2) return null;
    const hits = new Set(r?.exact.hits.map((h) => h.index) ?? []);
    const chosen = [...hits, ...a.vectors.map((_, i) => i).filter((i) => !hits.has(i))].slice(0, MAP_POINTS);
    const proj = pca2dDense([...chosen.map((i) => a.vectors[i]), a.query]);
    const xs = proj.points.map((p) => p.x);
    const ys = proj.points.map((p) => p.y);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const sx = (x: number) => 30 + ((x - x0) / (x1 - x0 || 1)) * 540;
    const sy = (y: number) => 290 - ((y - y0) / (y1 - y0 || 1)) * 260;
    const nearest = r?.exact.hits[0]?.index;
    const points = chosen.map((docIndex, i) => ({ docIndex, x: sx(proj.points[i].x), y: sy(proj.points[i].y), hit: hits.has(docIndex), nearest: docIndex === nearest }));
    const q = proj.points[proj.points.length - 1];
    return { points, query: { x: sx(q.x), y: sy(q.y) }, explained: Math.round((proj.explained[0] + proj.explained[1]) * 100) };
  });
  // #endregion

  constructor() {
    effect(() => {
      this.storage.write('vector', 'docs', this.docs());
    });
    inject(DestroyRef).onDestroy(() => (this.cancelled = true));
  }

  fmt(template: string, values: Record<string, string | number>): string {
    return Object.entries(values).reduce((s, [k, v]) => s.replace(`{${k}}`, String(v)), template);
  }

  methodName(m: Method): string {
    const t = this.t();
    return m === 'text' ? t.methodText : m === 'exact' ? t.methodExact : m === 'hybrid' ? t.methodHybrid : t.methodAnn;
  }

  metricName(m: Metric): string {
    const t = this.t();
    return m === 'cosine' ? t.metricCosine : m === 'dot' ? t.metricDot : m === 'euclidean' ? t.metricEuclidean : t.metricManhattan;
  }

  hitsOf(m: Method): Hit[] {
    const r = this.results();
    if (!r) return [];
    return m === 'text' ? r.text.hits : m === 'exact' ? r.exact.hits : m === 'hybrid' ? r.hybrid.hits : r.ann.hits;
  }

  runOf(m: Method): { ms: number; comparisons: number; candidates?: number; recall?: number } | null {
    const r = this.results();
    if (!r) return null;
    return m === 'text' ? r.text : m === 'exact' ? r.exact : m === 'hybrid' ? r.hybrid : r.ann;
  }

  docTitle = (i: number) => this.docs()[i]?.title ?? '';

  // CRUD
  startNew(): void {
    if (this.docs().length >= VECTOR_LIMITS.docs) {
      this.status.set(this.fmt(this.t().limitReached, { n: VECTOR_LIMITS.docs }));
      return;
    }
    this.form.set({ title: '', text: '', category: this.categories()[0] ?? '', year: new Date().getFullYear() });
    this.editing.set('new');
  }

  startEdit(d: VDoc): void {
    this.form.set({ title: d.title, text: d.text, category: d.category, year: d.year });
    this.editing.set(d.id);
  }

  patchForm(key: 'title' | 'text' | 'category' | 'year', value: string | number): void {
    this.form.update((f) => ({ ...f, [key]: value }));
  }

  saveForm(): void {
    const id = this.editing();
    if (!id) return;
    const doc = sanitizeDoc(this.form(), id === 'new' ? `d${this.nextId++}-${Date.now().toString(36)}` : id);
    if (!doc) {
      this.status.set(this.t().textRequired);
      return;
    }
    this.docs.update((list) => (id === 'new' ? [...list, doc] : list.map((d) => (d.id === id ? doc : d))));
    this.editing.set(null);
    this.status.set('');
  }

  remove(d: VDoc): void {
    this.docs.update((list) => list.filter((x) => x.id !== d.id));
    if (this.editing() === d.id) this.editing.set(null);
  }

  restoreSamples(): void {
    this.docs.set(this.samples());
    this.editing.set(null);
  }

  clearDocs(): void {
    this.docs.set([]);
    this.editing.set(null);
  }

  async importFile(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (file.size > VECTOR_LIMITS.fileBytes) {
      this.status.set(this.importError('too-large'));
      return;
    }
    const result = parseDocuments(file.name, await file.text(), this.nextId);
    if ('error' in result) {
      this.status.set(this.importError(result.error));
      return;
    }
    this.nextId += result.docs.length;
    const room = VECTOR_LIMITS.docs - this.docs().length;
    const accepted = result.docs.slice(0, Math.max(0, room)).map((d) => ({ ...d, id: `${d.id}-${Date.now().toString(36)}` }));
    this.docs.update((list) => [...list, ...accepted]);
    this.status.set(this.fmt(this.t().imported, { n: accepted.length, s: result.skipped + result.docs.length - accepted.length }));
  }

  private importError(e: ImportError): string {
    const t = this.t();
    return { 'too-large': t.importErrors_tooLarge, empty: t.importErrors_empty, 'invalid-json': t.importErrors_invalidJson, 'invalid-format': t.importErrors_invalidFormat, unsupported: t.importErrors_unsupported }[e];
  }

  /** Bits crescem com a base (≈ log2(n/40)) para manter baldes de tamanho parecido. Executa um tamanho por vez, devolvendo o controle ao navegador entre eles */
  async runGrowth(): Promise<void> {
    if (this.growthRunning()) return;
    this.cancelled = false;
    this.growth.set([]);
    for (const n of GROWTH_SIZES) {
      if (this.cancelled) break;
      this.growthRunning.set(n);
      await new Promise((r) => setTimeout(r, 30));
      const row = benchmark(n, 64, 10, 20, this.tables(), Math.max(this.bits(), Math.round(Math.log2(n / 40))), 7, 'cosine');
      this.growth.update((rows) => [...rows, row]);
    }
    this.growthRunning.set(0);
  }

  private samples(): VDoc[] {
    const set = this.i18n.lang() === 'en' ? SAMPLE_DOCS.en : SAMPLE_DOCS.pt;
    return set.map(([title, text, category, year], i) => ({ id: `s${i}`, title, text, category, year }));
  }
}
