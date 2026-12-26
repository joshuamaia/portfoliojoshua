import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { L } from '../../../i18n/i18n';
import { I18nService } from '../../../i18n/i18n.service';
import { isRecord } from '../../../engineering-playground/shared/lab-storage.service';
import { prefersReducedMotion } from '../../../engineering-playground/shared/step-player';
import { componentDef, componentDefs } from '../../core/pipeline/components';
import { RunStatus, PipelineRunner, StepRecord } from '../../core/pipeline/pipeline.engine';
import { PipelineImportError, defaultConfig, exportPipeline, importPipeline } from '../../core/pipeline/pipeline.io';
import { ComponentCategory, ComponentDef, ConfigField, ConfigValue, EDGE_CONDITIONS, EdgeCondition, PipelineGraph, PipelineServices, PipelineState } from '../../core/pipeline/pipeline.model';
import { PIPELINE_PRESETS } from '../../core/pipeline/pipeline.presets';
import { Issue, PIPELINE_LIMITS, hasErrors, validatePipeline } from '../../core/pipeline/pipeline.validate';
import { ModelManagerService } from '../../core/runtime/model-manager.service';
import { rng } from '../../core/sampling';
import { TokenizerService } from '../../core/tokenizer.service';
import { AiLabPageComponent } from '../../shared/ai-lab-page.component';
import { AiStorageService } from '../../shared/ai-storage.service';
import { labPairs } from '../../shared/ai-text';
import { ModelPanelComponent } from '../../shared/model-panel.component';
import { CATEGORY_NAMES, CODE, CONDITION_NAMES, EDUCATION, IMPORT_ERRORS, ISSUE_TEXT, KIND_NAMES, TEXT } from './pipeline.content';
import { SNIPPETS } from './pipeline-lab.snippets';
import { NumberValueDirective } from '../../../shared/editor/number-value.directive';

const NODE_W = 150;
const NODE_H = 54;
const STEP_DELAY = 450;
const CACHE_MAX = 20;

interface LoggedStep extends StepRecord {
  io: { field: string; preview: string }[];
}

/** Prévia curta e segura de um campo do estado (texto puro, sem HTML) */
export function preview(value: unknown, max = 360): string {
  const text =
    typeof value === 'string'
      ? value
      : JSON.stringify(value, (_, v: unknown) => (v instanceof Map ? `Map(${v.size})` : Array.isArray(v) && v.length > 6 ? [...v.slice(0, 6), `… +${v.length - 6}`] : v)) ?? String(value);
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

@Component({
  selector: 'app-pipeline-lab',
  imports: [NumberValueDirective, AiLabPageComponent, ModelPanelComponent, DecimalPipe],
  templateUrl: './pipeline-lab.component.html',
  styleUrl: './pipeline-lab.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PipelineLabComponent {
  readonly i18n = inject(I18nService);
  private readonly manager = inject(ModelManagerService);
  private readonly tokenizer = inject(TokenizerService);
  private readonly storage = inject(AiStorageService);
  readonly t = labPairs(TEXT);
  readonly education = EDUCATION;
  readonly code = CODE;
  readonly snippets = SNIPPETS;
  readonly presets = PIPELINE_PRESETS;
  readonly conditions = EDGE_CONDITIONS;
  readonly conditionNames = CONDITION_NAMES;
  readonly kindNames = KIND_NAMES;
  readonly limits = PIPELINE_LIMITS;
  readonly nodeW = NODE_W;
  readonly nodeH = NODE_H;

  readonly lang = computed(() => (this.i18n.lang() === 'en' ? 'en' : 'pt'));
  readonly graph = signal<PipelineGraph>(this.loadGraph());
  readonly selectedId = signal<string | null>(null);
  readonly connectingFrom = signal<string | null>(null);
  readonly connectTarget = signal('');
  readonly connectWhen = signal<EdgeCondition>('always');
  readonly status = signal('');
  readonly failureRate = signal(0);
  readonly retries = signal(1);
  readonly seed = signal(1);
  readonly forced = signal<ReadonlySet<string>>(new Set());
  readonly cache = signal<Record<string, string>>(this.storage.read('pipeline', 'cache', (v): v is Record<string, string> => isRecord(v) && Object.values(v).every((x) => typeof x === 'string' && x.length <= 8000) && Object.keys(v).length <= CACHE_MAX, {}));

  // Execução
  readonly log = signal<LoggedStep[]>([]);
  readonly runStatus = signal<RunStatus | null>(null);
  readonly currentNode = signal<string | null>(null);
  readonly activeEdges = signal<string[]>([]);
  readonly finalState = signal<PipelineState | null>(null);
  readonly busy = signal(false);
  private runner: PipelineRunner | null = null;
  private cancelled = false;
  private drag: { id: string; dx: number; dy: number; pointer: number } | null = null;

  readonly palette = computed(() => {
    const groups = new Map<ComponentCategory, ComponentDef[]>();
    for (const d of componentDefs()) groups.set(d.category, [...(groups.get(d.category) ?? []), d]);
    return [...groups].map(([category, defs]) => ({ category, name: CATEGORY_NAMES[category], defs }));
  });
  readonly issues = computed(() => validatePipeline(this.graph()));
  readonly invalid = computed(() => hasErrors(this.issues()));
  readonly selected = computed(() => this.graph().nodes.find((n) => n.id === this.selectedId()) ?? null);
  readonly selectedDef = computed(() => {
    const n = this.selected();
    return n ? (componentDef(n.type) ?? null) : null;
  });
  readonly outgoing = computed(() => this.graph().edges.filter((e) => e.from === this.selectedId()));
  readonly size = computed(() => {
    const nodes = this.graph().nodes;
    return { w: Math.max(720, ...nodes.map((n) => n.x + NODE_W + 30)), h: Math.max(320, ...nodes.map((n) => n.y + NODE_H + 30)) };
  });
  readonly statusByNode = computed(() => {
    const map = new Map<string, string>();
    for (const r of this.log()) map.set(r.nodeId, r.status);
    return map;
  });
  readonly edgePaths = computed(() => {
    const nodes = new Map(this.graph().nodes.map((n) => [n.id, n]));
    const active = new Set(this.activeEdges());
    return this.graph().edges.flatMap((e) => {
      const a = nodes.get(e.from);
      const b = nodes.get(e.to);
      if (!a || !b) return [];
      const x1 = a.x + NODE_W;
      const y1 = a.y + NODE_H / 2;
      const x2 = b.x;
      const y2 = b.y + NODE_H / 2;
      const dx = Math.max(40, Math.abs(x2 - x1) / 2);
      return [{ id: e.id, when: e.when, d: `M${x1} ${y1} C${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`, lx: (x1 + x2) / 2, ly: (y1 + y2) / 2 - 6, active: active.has(e.id) }];
    });
  });
  readonly cacheCount = computed(() => Object.keys(this.cache()).length);

  constructor() {
    effect(() => {
      this.storage.write('pipeline', 'graph', JSON.parse(exportPipeline(this.graph())));
    });
    effect(() => {
      this.storage.write('pipeline', 'cache', this.cache());
    });
    inject(DestroyRef).onDestroy(() => (this.cancelled = true));
  }

  fmt(template: string, values: Record<string, string | number>): string {
    return Object.entries(values).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, String(v)), template);
  }

  name = (type: string) => {
    const d = componentDef(type);
    return d ? this.i18n.t(d.name) : type;
  };
  nodeName = (id: string) => {
    const n = this.graph().nodes.find((x) => x.id === id);
    return n ? this.name(n.type) : id;
  };
  cond = (c: EdgeCondition) => this.i18n.t(CONDITION_NAMES[c]);
  tr = (text: L) => this.i18n.t(text);

  issueText(issue: Issue): string {
    return this.fmt(this.i18n.t(ISSUE_TEXT[issue.code]), { node: issue.nodeId ? this.nodeName(issue.nodeId) : '', types: (issue.types ?? []).join(', '), n: PIPELINE_LIMITS.nodes });
  }

  stepText(status: string): string {
    const t = this.t();
    return status === 'ok' ? t.step_ok : status === 'skipped' ? t.step_skipped : status === 'failed' ? t.step_failed : t.step_fallback;
  }

  shortStatus(status: string): string {
    const t = this.t();
    return status === 'ok' ? t.short_ok : status === 'skipped' ? t.short_skipped : status === 'failed' ? t.short_failed : t.short_fallback;
  }

  runStatusText(): string {
    const t = this.t();
    const s = this.runStatus();
    return s === 'done' ? t.status_done : s === 'failed' ? t.status_failed : s === 'timeout' ? t.status_timeout : t.status_running;
  }

  // Edição do grafo
  private update(fn: (g: PipelineGraph) => PipelineGraph): void {
    this.graph.update(fn);
    this.resetRun();
  }

  addNode(type: string): void {
    const g = this.graph();
    if (g.nodes.length >= PIPELINE_LIMITS.nodes) {
      this.status.set(this.fmt(this.t().limit, { n: PIPELINE_LIMITS.nodes }));
      return;
    }
    let i = 1;
    while (g.nodes.some((n) => n.id === `${type}-${i}`)) i++;
    const id = `${type}-${i}`;
    const slot = g.nodes.length;
    const node = { id, type, x: 20 + (slot % 4) * 180, y: 20 + Math.floor(slot / 4) * 80, config: defaultConfig(type) };
    this.update((gr) => ({ ...gr, nodes: [...gr.nodes, node] }));
    this.selectedId.set(id);
  }

  removeNode(id: string): void {
    this.update((g) => ({ ...g, nodes: g.nodes.filter((n) => n.id !== id), edges: g.edges.filter((e) => e.from !== id && e.to !== id) }));
    if (this.selectedId() === id) this.selectedId.set(null);
  }

  moveNode(id: string, x: number, y: number): void {
    this.graph.update((g) => ({ ...g, nodes: g.nodes.map((n) => (n.id === id ? { ...n, x: Math.max(0, Math.min(2000, Math.round(x))), y: Math.max(0, Math.min(1200, Math.round(y))) } : n)) }));
  }

  connect(from: string, to: string, when: EdgeCondition): void {
    if (!from || !to || from === to) return;
    const g = this.graph();
    if (g.edges.length >= PIPELINE_LIMITS.edges || g.edges.some((e) => e.from === from && e.to === to && e.when === when)) return;
    let i = 1;
    while (g.edges.some((e) => e.id === `e${i}`)) i++;
    this.update((gr) => ({ ...gr, edges: [...gr.edges, { id: `e${i}`, from, to, when }] }));
  }

  setEdgeWhen(id: string, when: EdgeCondition): void {
    this.update((g) => ({ ...g, edges: g.edges.map((e) => (e.id === id ? { ...e, when } : e)) }));
  }

  removeEdge(id: string): void {
    this.update((g) => ({ ...g, edges: g.edges.filter((e) => e.id !== id) }));
  }

  setConfig(field: ConfigField, raw: string | boolean): void {
    const id = this.selectedId();
    if (!id) return;
    let value: ConfigValue;
    if (field.type === 'boolean') value = raw === true;
    else if (field.type === 'number') {
      const n = Number(raw);
      if (!Number.isFinite(n)) return;
      value = Math.max(field.min ?? -Infinity, Math.min(field.max ?? Infinity, n));
    } else if (field.type === 'select') {
      if (!field.options?.some((o) => o.value === raw)) return;
      value = String(raw);
    } else value = String(raw).slice(0, field.maxLength ?? 2000);
    this.update((g) => ({ ...g, nodes: g.nodes.map((n) => (n.id === id ? { ...n, config: { ...n.config, [field.key]: value } } : n)) }));
  }

  configValue(field: ConfigField): ConfigValue {
    return this.selected()?.config[field.key] ?? field.default;
  }

  toggleForced(id: string, on: boolean): void {
    const next = new Set(this.forced());
    if (on) next.add(id);
    else next.delete(id);
    this.forced.set(next);
    this.resetRun();
  }

  rename(name: string): void {
    this.graph.update((g) => ({ ...g, name: name.slice(0, 80) }));
  }

  loadPreset(select: HTMLSelectElement): void {
    const preset = PIPELINE_PRESETS.find((p) => p.id === select.value);
    select.value = '';
    if (!preset) return;
    this.graph.set(preset.build(this.lang()));
    this.selectedId.set(null);
    this.forced.set(new Set());
    this.resetRun();
  }

  clearCanvas(): void {
    this.update((g) => ({ ...g, nodes: [], edges: [] }));
    this.selectedId.set(null);
  }

  exportFile(): void {
    const blob = new Blob([exportPipeline(this.graph())], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pipeline.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  async importFile(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (file.size > PIPELINE_LIMITS.importBytes) {
      this.status.set(this.i18n.t(IMPORT_ERRORS['too-large']));
      return;
    }
    try {
      this.graph.set(importPipeline(await file.text()));
      this.selectedId.set(null);
      this.resetRun();
      this.status.set(this.t().imported);
    } catch (e) {
      const code = e instanceof PipelineImportError ? e.code : 'not-json';
      this.status.set(this.fmt(this.i18n.t(IMPORT_ERRORS[code]), { d: e instanceof Error ? e.message.slice(0, 80) : '' }));
    }
  }

  // Ponteiro e teclado no canvas
  pointerDown(event: PointerEvent, id: string, svg: Element): void {
    if (this.connectingFrom()) {
      this.connect(this.connectingFrom()!, id, this.connectWhen());
      this.connectingFrom.set(null);
      return;
    }
    const p = this.toCanvas(event, svg);
    const node = this.graph().nodes.find((n) => n.id === id)!;
    this.drag = { id, dx: p.x - node.x, dy: p.y - node.y, pointer: event.pointerId };
    (event.target as Element).setPointerCapture?.(event.pointerId);
    this.selectedId.set(id);
  }

  pointerMove(event: PointerEvent, svg: Element): void {
    if (!this.drag || event.pointerId !== this.drag.pointer) return;
    const p = this.toCanvas(event, svg);
    this.moveNode(this.drag.id, p.x - this.drag.dx, p.y - this.drag.dy);
  }

  pointerUp(): void {
    this.drag = null;
  }

  nodeKey(event: KeyboardEvent, id: string): void {
    const node = this.graph().nodes.find((n) => n.id === id);
    if (!node) return;
    const step = event.shiftKey ? 40 : 10;
    const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (moves[event.key]) {
      event.preventDefault();
      this.moveNode(id, node.x + moves[event.key][0], node.y + moves[event.key][1]);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (this.connectingFrom()) {
        this.connect(this.connectingFrom()!, id, this.connectWhen());
        this.connectingFrom.set(null);
      } else this.selectedId.set(id);
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      this.removeNode(id);
    } else if (event.key === 'Escape') this.connectingFrom.set(null);
  }

  private toCanvas(event: PointerEvent, svg: Element): { x: number; y: number } {
    const rect = svg.getBoundingClientRect();
    const { w, h } = this.size();
    return { x: ((event.clientX - rect.left) / rect.width) * w, y: ((event.clientY - rect.top) / rect.height) * h };
  }

  // Execução
  // #region snippet:services
  /** Serviços reais entregues aos componentes: tokenizador, LLM/embeddings locais (se carregados) e cache local */
  private services(): PipelineServices {
    const llm = this.manager.activeLlm();
    const embedder = this.manager.activeEmbedder();
    return {
      lang: this.lang(),
      countTokens: (texts) => this.tokenizer.count(texts),
      llm: llm ? { modelId: llm.id, generate: (messages, options) => this.manager.generate(llm.id, messages, options) } : null,
      embedder: embedder ? { modelId: embedder.id, embed: (texts) => this.manager.embed(embedder.id, texts) } : null,
      cache: {
        get: (key) => this.cache()[key],
        set: (key, value) =>
          this.cache.update((c) => {
            const next = { ...c, [key]: value.slice(0, 8000) };
            const keys = Object.keys(next);
            return keys.length > CACHE_MAX ? Object.fromEntries(keys.slice(-CACHE_MAX).map((k) => [k, next[k]])) : next;
          }),
      },
    };
  }
  // #endregion

  private ensureRunner(): PipelineRunner | null {
    if (this.runner) return this.runner;
    if (this.invalid()) {
      this.status.set(this.t().invalidRun);
      return null;
    }
    this.runner = new PipelineRunner(this.graph(), this.services(), { failureRate: this.failureRate(), retries: this.retries(), forcedFailures: this.forced(), random: rng(this.seed()) });
    this.runStatus.set('running');
    this.currentNode.set(this.runner.nextNodeId);
    return this.runner;
  }

  async stepRun(): Promise<void> {
    if (this.busy()) return;
    const r = this.ensureRunner();
    if (!r || r.finished) return;
    this.busy.set(true);
    try {
      await this.advance(r);
    } finally {
      this.busy.set(false);
    }
  }

  async runAll(): Promise<void> {
    if (this.busy()) return;
    if (this.runner?.finished) this.resetRun();
    const r = this.ensureRunner();
    if (!r) return;
    this.busy.set(true);
    this.cancelled = false;
    const delay = prefersReducedMotion() ? 0 : STEP_DELAY;
    try {
      while (!r.finished && !this.cancelled) {
        this.currentNode.set(r.nextNodeId);
        if (delay) await new Promise((res) => setTimeout(res, delay));
        await this.advance(r);
      }
    } finally {
      this.busy.set(false);
    }
  }

  private async advance(r: PipelineRunner): Promise<void> {
    const rec = await r.step();
    if (rec) {
      const io = rec.wrote.map((field) => ({ field, preview: preview((r.state as unknown as Record<string, unknown>)[field]) }));
      this.log.update((l) => [...l, { ...rec, io }]);
    }
    this.activeEdges.set(r.activeEdges());
    this.currentNode.set(r.nextNodeId);
    if (r.finished) {
      this.runStatus.set(r.status);
      this.finalState.set(r.state);
      this.currentNode.set(null);
    }
  }

  resetRun(): void {
    this.cancelled = true;
    this.runner = null;
    this.log.set([]);
    this.runStatus.set(null);
    this.currentNode.set(null);
    this.activeEdges.set([]);
    this.finalState.set(null);
  }

  clearCache(): void {
    this.cache.set({});
  }

  private loadGraph(): PipelineGraph {
    const stored = this.storage.read('pipeline', 'graph', (v): v is unknown => isRecord(v), null);
    if (stored) {
      try {
        return importPipeline(JSON.stringify(stored));
      } catch {
        /* inválido: volta ao modelo pronto */
      }
    }
    return PIPELINE_PRESETS[0].build(this.i18n.lang() === 'en' ? 'en' : 'pt');
  }
}
