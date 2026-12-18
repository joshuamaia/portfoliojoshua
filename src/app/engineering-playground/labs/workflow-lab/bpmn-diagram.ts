import type BaseViewer from 'bpmn-js/lib/BaseViewer';
import { L } from '../../../i18n/i18n';
import { l } from '../../lab.model';
import { NodeType, SIM_NS } from './workflow.model';

export type DiagramMode = 'edit' | 'view';

/** Só a parte usada das interfaces do diagram-js, que são dinâmicas por serviço */
interface BusinessObject {
  $type: string;
  name?: string;
  get(name: string): unknown;
}
interface Shape {
  id: string;
  type: string;
  parent?: Shape;
  businessObject: BusinessObject;
  width?: number;
  labelTarget?: Shape;
}
interface Canvas {
  zoom(v?: number | 'fit-viewport', center?: 'auto'): number;
  scroll(d: { dx: number; dy: number }): void;
  viewbox(box?: { x: number; y: number; width: number; height: number }): { x: number; y: number; width: number; height: number; inner: { x: number; y: number; width: number; height: number }; outer: { width: number; height: number } };
  addMarker(id: string, marker: string): void;
  removeMarker(id: string, marker: string): void;
  getRootElement(): Shape;
  scrollToElement(el: Shape): void;
}
interface Registry {
  get(id: string): Shape | undefined;
  filter(fn: (e: Shape) => boolean): Shape[];
}
interface Modeling {
  updateProperties(el: Shape, props: Record<string, unknown>): void;
  updateModdleProperties(el: Shape, target: unknown, props: Record<string, unknown>): void;
  updateLabel(el: Shape, text: string): void;
  removeElements(els: Shape[]): void;
  connect(a: Shape, b: Shape): unknown;
  createShape(s: Shape, at: { x: number; y: number }, parent: Shape): Shape;
}
interface EventBus {
  on(event: string | string[], cb: (e: { newSelection?: Shape[] }) => unknown): void;
  fire(event: string): void;
}
type Entry = Record<string, unknown>;
type Entries = Record<string, Entry>;
type Updater = (entries: Entries) => Entries;

const SHAPES: Record<NodeType, { type: string; eventDefinitionType?: string; icon: string; title: L }> = {
  start: { type: 'bpmn:StartEvent', icon: 'start-event-none', title: l('Criar evento de início', 'Create start event') },
  end: { type: 'bpmn:EndEvent', icon: 'end-event-none', title: l('Criar evento de fim', 'Create end event') },
  user: { type: 'bpmn:UserTask', icon: 'user-task', title: l('Criar User Task', 'Create User Task') },
  service: { type: 'bpmn:ServiceTask', icon: 'service-task', title: l('Criar Service Task', 'Create Service Task') },
  manual: { type: 'bpmn:ManualTask', icon: 'manual-task', title: l('Criar Manual Task', 'Create Manual Task') },
  script: { type: 'bpmn:ScriptTask', icon: 'script-task', title: l('Criar Script Task simulada', 'Create simulated Script Task') },
  exclusive: { type: 'bpmn:ExclusiveGateway', icon: 'gateway-xor', title: l('Criar Exclusive Gateway', 'Create Exclusive Gateway') },
  parallel: { type: 'bpmn:ParallelGateway', icon: 'gateway-parallel', title: l('Criar Parallel Gateway', 'Create Parallel Gateway') },
  timer: { type: 'bpmn:IntermediateCatchEvent', eventDefinitionType: 'bpmn:TimerEventDefinition', icon: 'intermediate-event-catch-timer', title: l('Criar temporizador', 'Create timer') },
};

/** Textos da interface do bpmn-js usados pelo subconjunto deste laboratório */
const PT: Record<string, string> = {
  'Activate hand tool': 'Ativar ferramenta de mover a tela',
  'Activate lasso tool': 'Ativar seleção em área',
  'Activate create/remove space tool': 'Criar ou remover espaço',
  'Activate global connect tool': 'Conectar elementos',
  'Create pool/participant': 'Criar pool',
  'Add lane above': 'Adicionar raia acima',
  'Add lane below': 'Adicionar raia abaixo',
  'Divide into two lanes': 'Dividir em duas raias',
  'Divide into three lanes': 'Dividir em três raias',
  'Add text annotation': 'Adicionar anotação',
  'Append end event': 'Adicionar evento de fim',
  'Append gateway': 'Adicionar gateway',
  'Change element': 'Mudar o tipo',
  'Connect to other element': 'Conectar a outro elemento',
  'Delete': 'Remover',
  'Open {element}': 'Abrir {element}',
  'Search in diagram': 'Buscar no diagrama',
  'User task': 'User Task',
  'Service task': 'Service Task',
  'Manual task': 'Manual Task',
  'Script task': 'Script Task',
  'Exclusive gateway': 'Exclusive Gateway',
  'Parallel gateway': 'Parallel Gateway',
  'Default flow': 'Fluxo padrão',
  'Sequence flow': 'Fluxo comum',
  'Align elements': 'Alinhar elementos',
  'Distribute elements horizontally': 'Distribuir na horizontal',
  'Distribute elements vertically': 'Distribuir na vertical',
};

const PALETTE = ['hand-tool', 'lasso-tool', 'space-tool', 'global-connect-tool', 'tool-separator', 'create.participant-expanded'];
const PAD = ['delete', 'connect', 'replace', 'append.end-event', 'append.gateway', 'append.text-annotation', 'lane-insert-above', 'lane-insert-below', 'lane-divide-two', 'lane-divide-three', 'align-elements', 'distribute-elements'];
const REPLACE = ['user-task', 'service-task', 'manual-task', 'script-task', 'exclusive-gateway', 'parallel-gateway', 'default-flow', 'sequence-flow'].map((x) => `replace-with-${x}`);

/** Atributos sim:* guardados no XML, conhecidos pelo leitor e pelo gravador do bpmn-js */
const SIM_MODDLE = {
  name: 'Simulation',
  prefix: 'sim',
  uri: SIM_NS,
  xml: { tagAlias: 'lowerCase' },
  types: [{ name: 'SimulatedNode', extends: ['bpmn:FlowNode'], properties: ['behavior', 'assign', 'decision', 'specialty', 'priority', 'minutes'].map((name) => ({ name, isAttr: true, type: 'String' })) }],
};

export interface ElementInfo {
  id: string;
  kind: NodeType | 'flow' | 'lane' | 'pool' | 'other';
  name: string;
}

export interface Highlight {
  /** Quantidade de tokens por elemento */
  tokens: Map<string, number>;
  visited: ReadonlySet<string>;
  flows: ReadonlySet<string>;
  incidents: ReadonlySet<string>;
}

/** Menor escala legível ao enquadrar em telas estreitas; nas largas, o processo inteiro aparece */
const MIN_SCALE = 0.55;

let styles: Promise<void> | undefined;
/** Folha de estilos do bpmn-js: arquivo próprio do site, pedido uma única vez */
function loadStyles(): Promise<void> {
  return (styles ??= new Promise((resolve) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = new URL('bpmn.css', document.baseURI).href;
    // Sem a folha de estilos o diagrama ainda funciona (perde os ícones da paleta)
    link.onload = link.onerror = () => resolve();
    document.head.appendChild(link);
  }));
}

/**
 * Adaptador do bpmn-js. A biblioteca só é baixada quando um diagrama é aberto (o editor e o
 * visualizador são pacotes separados) e o restante do laboratório conhece apenas esta classe.
 */
export class BpmnDiagram {
  private marked: [string, string][] = [];
  /** O diagrama não cabe inteiro: a simulação acompanha o token */
  private cropped = false;

  private constructor(
    private readonly viewer: BaseViewer,
    private readonly container: HTMLElement,
    private readonly lang: () => 'pt' | 'en',
  ) {}

  // #region snippet:lazy-bpmn
  static async create(container: HTMLElement, mode: DiagramMode, lang: () => 'pt' | 'en', on: { changed?: () => void; selected?: (id: string | null) => void } = {}): Promise<BpmnDiagram> {
    const [{ default: Viewer }] = await Promise.all([mode === 'edit' ? import('bpmn-js/lib/Modeler') : import('bpmn-js/lib/NavigatedViewer'), loadStyles()]);
    const translate = (text: string, values: Record<string, string> = {}) => ((lang() === 'pt' && PT[text]) || text).replace(/\{(\w+)\}/g, (m, k: string) => values[k] ?? m);
    const viewer = new Viewer({ container, moddleExtensions: { sim: SIM_MODDLE }, additionalModules: [{ translate: ['value', translate] }] });
    const diagram = new BpmnDiagram(viewer, container, lang);
    if (mode === 'edit') diagram.restrict();
    const bus = diagram.get<EventBus>('eventBus');
    if (on.changed) bus.on('commandStack.changed', () => on.changed!());
    if (on.selected) bus.on('selection.changed', (e) => on.selected!(e.newSelection?.length === 1 ? (e.newSelection[0].labelTarget ?? e.newSelection[0]).id : null));
    diagram.enableTouchPan();
    return diagram;
  }
  // #endregion

  async load(xml: string): Promise<void> {
    this.marked = [];
    await this.viewer.importXML(xml);
    this.fit();
  }

  async xml(): Promise<string> {
    return (await this.viewer.saveXML({ format: true })).xml ?? '';
  }

  destroy(): void {
    this.viewer.destroy();
  }

  // ---------- Navegação ----------

  /** Enquadra o processo ao lado da paleta. Em telas estreitas, mantém um tamanho legível e mostra o começo. */
  fit(): void {
    // Com a aba escondida não há área para calcular o enquadramento
    if (!this.container.clientWidth || !this.container.clientHeight) return;
    const canvas = this.get<Canvas>('canvas');
    const { inner, outer } = canvas.viewbox();
    const left = 12 + (this.container.querySelector<HTMLElement>('.djs-palette')?.offsetWidth ?? 0) * 1.2;
    const full = Math.min(1, (outer.width - left - 12) / inner.width, (outer.height - 60) / inner.height);
    const scale = outer.width < 600 ? Math.max(MIN_SCALE, full) : full;
    this.cropped = scale > full;
    const [width, height] = [outer.width / scale, outer.height / scale];
    canvas.viewbox({ x: inner.x - left / scale, y: inner.y - Math.max(10, (height - inner.height) / 2), width, height });
  }

  zoomBy(factor: number): void {
    const canvas = this.get<Canvas>('canvas');
    canvas.zoom(Math.min(3, Math.max(0.2, canvas.zoom() * factor)), 'auto');
  }

  /** Um dedo na horizontal move o diagrama; na vertical, a página continua rolando */
  private enableTouchPan(): void {
    let last: number | null = null;
    this.container.style.touchAction = 'pan-y';
    this.container.addEventListener('pointerdown', (e) => (last = e.pointerType === 'touch' ? e.clientX : null));
    this.container.addEventListener('pointermove', (e) => {
      if (last === null || e.pointerType !== 'touch') return;
      this.get<Canvas>('canvas').scroll({ dx: e.clientX - last, dy: 0 });
      last = e.clientX;
    });
    for (const type of ['pointerup', 'pointercancel'] as const) this.container.addEventListener(type, () => (last = null));
  }

  // ---------- Destaques da simulação ----------

  highlight(h: Highlight): void {
    const canvas = this.get<Canvas>('canvas');
    const registry = this.get<Registry>('elementRegistry');
    const overlays = this.get<{ add(id: string, type: string, o: object): void; remove(f: { type: string }): void }>('overlays');
    for (const [id, marker] of this.marked) if (registry.get(id)) canvas.removeMarker(id, marker);
    this.marked = [];
    overlays.remove({ type: 'wf-tokens' });
    const mark = (id: string, marker: string) => {
      if (!registry.get(id)) return;
      canvas.addMarker(id, marker);
      this.marked.push([id, marker]);
    };
    for (const id of h.visited) mark(id, 'wf-visited');
    for (const id of h.flows) mark(id, 'wf-taken');
    for (const id of h.incidents) mark(id, 'wf-incident');
    for (const [id, count] of h.tokens) {
      mark(id, 'wf-active');
      if (!registry.get(id)) continue;
      const badge = document.createElement('span');
      badge.className = 'wf-token';
      badge.textContent = String(count);
      overlays.add(id, 'wf-tokens', { position: { top: -13, left: -13 }, html: badge });
    }
    const first = [...h.tokens.keys()].map((id) => registry.get(id)).find((e) => e);
    if (this.cropped && first && this.container.clientWidth) canvas.scrollToElement(first);
  }

  // ---------- Edição (todas passam pela pilha de comandos: desfazer e refazer funcionam) ----------

  undo(): void {
    this.stack().undo();
  }
  redo(): void {
    this.stack().redo();
  }
  canUndo(): boolean {
    return this.stack().canUndo();
  }
  canRedo(): boolean {
    return this.stack().canRedo();
  }

  elements(): ElementInfo[] {
    return this.get<Registry>('elementRegistry')
      .filter((e) => !e.labelTarget && e.type !== 'label' && !!e.parent)
      .map((e) => this.describe(e));
  }

  select(id: string): void {
    const el = this.element(id);
    if (!el) return;
    this.get<{ select(e: Shape): void }>('selection').select(el);
    this.get<Canvas>('canvas').scrollToElement(el);
  }

  rename(id: string, name: string): void {
    const el = this.element(id);
    if (el) this.get<Modeling>('modeling').updateLabel(el, name);
  }

  /** Grava (ou apaga, com undefined) os atributos de simulação */
  setSim(id: string, props: Record<string, string | undefined>): void {
    const el = this.element(id);
    if (el) this.get<Modeling>('modeling').updateProperties(el, Object.fromEntries(Object.entries(props).map(([k, v]) => [`sim:${k}`, v || undefined])));
  }

  setCondition(id: string, condition: string): void {
    const el = this.element(id);
    if (el) this.get<Modeling>('modeling').updateProperties(el, { conditionExpression: condition ? this.formal(condition) : undefined });
  }

  setDefault(gateway: string, flow: string | null): void {
    const el = this.element(gateway);
    if (el) this.get<Modeling>('modeling').updateProperties(el, { default: flow ? this.element(flow)?.businessObject : undefined });
  }

  setDuration(id: string, duration: string): void {
    const el = this.element(id);
    const definition = (el?.businessObject.get('eventDefinitions') as unknown[] | undefined)?.[0];
    if (el && definition) this.get<Modeling>('modeling').updateModdleProperties(el, definition, { timeDuration: this.formal(duration), timeDate: undefined, timeCycle: undefined });
  }

  remove(id: string): void {
    const el = this.element(id);
    if (el) this.get<Modeling>('modeling').removeElements([el]);
  }

  /** Alternativa ao arrastar: adiciona depois do elemento selecionado ou no centro da tela */
  append(type: NodeType, after: string | null): string | null {
    const shape = this.newShape(type);
    const source = after ? this.element(after) : undefined;
    const kind = source && this.describe(source).kind;
    let created: Shape;
    if (source && kind && !['end', 'flow', 'lane', 'pool', 'other'].includes(kind) && type !== 'start') {
      created = this.get<{ append(a: Shape, b: Shape): Shape }>('autoPlace').append(source, shape);
    } else {
      const box = this.get<Canvas>('canvas').viewbox();
      const pool = this.get<Registry>('elementRegistry').filter((e) => e.type === 'bpmn:Participant')[0];
      created = this.get<Modeling>('modeling').createShape(shape, { x: box.x + box.width / 2, y: box.y + box.height / 2 }, pool ?? this.get<Canvas>('canvas').getRootElement());
    }
    if (type === 'timer') this.setDuration(created.id, 'PT1H');
    this.select(created.id);
    return created.id;
  }

  connect(from: string, to: string): boolean {
    const [source, target] = [this.element(from), this.element(to)];
    const allowed = source && target && this.get<{ allowed(a: string, c: object): { type?: string } | false | null }>('rules').allowed('connection.create', { source, target });
    if (!source || !target || !allowed || allowed.type !== 'bpmn:SequenceFlow') return false;
    this.get<Modeling>('modeling').connect(source, target);
    return true;
  }

  languageChanged(): void {
    this.get<EventBus>('eventBus').fire('i18n.changed');
  }

  // ---------- Apoio ----------

  private get<T>(name: string): T {
    return this.viewer.get<T>(name);
  }
  private stack() {
    return this.get<{ undo(): void; redo(): void; canUndo(): boolean; canRedo(): boolean }>('commandStack');
  }
  private element(id: string): Shape | undefined {
    return this.get<Registry>('elementRegistry').get(id);
  }
  private formal(body: string): unknown {
    return this.get<{ create(type: string, attrs: object): unknown }>('moddle').create('bpmn:FormalExpression', { body });
  }
  private newShape(type: NodeType): Shape {
    const { type: bpmnType, eventDefinitionType } = SHAPES[type];
    return this.get<{ createShape(a: object): Shape }>('elementFactory').createShape({ type: bpmnType, eventDefinitionType });
  }

  private describe(e: Shape): ElementInfo {
    const entry = Object.entries(SHAPES).find(([, s]) => s.type === e.type);
    const kind = entry ? (entry[0] as NodeType) : e.type === 'bpmn:SequenceFlow' ? 'flow' : e.type === 'bpmn:Lane' ? 'lane' : e.type === 'bpmn:Participant' ? 'pool' : 'other';
    return { id: e.id, kind, name: e.businessObject.name ?? '' };
  }

  /** Deixa na paleta, no menu de contexto e na troca de tipo somente o que o simulador entende */
  private restrict(): void {
    const create = this.get<{ start(e: unknown, s: Shape, c?: object): void }>('create');
    const only = (entries: Entries, keep: string[]): Entries => Object.fromEntries(Object.entries(entries).filter(([k]) => keep.includes(k)));
    const entry = (type: NodeType, group: string, click: (e: unknown, el: Shape) => void, drag = click): Entry => ({ group, className: `bpmn-icon-${SHAPES[type].icon}`, title: SHAPES[type].title[this.lang()], action: { click, dragstart: drag } });

    const palette = (entries: Entries): Entries => {
      const out = only(entries, PALETTE);
      for (const type of Object.keys(SHAPES) as NodeType[]) out[`create.${type}`] = entry(type, 'elements', (e) => create.start(e, this.newShape(type)));
      return out;
    };
    const pad = (element: Shape) => (entries: Entries): Entries => {
      const out = only(entries, PAD);
      if (entries['append.append-task']) {
        for (const type of ['user', 'service', 'timer'] as const) {
          out[`append.${type}`] = entry(type, 'model', () => void this.append(type, element.id), (e) => create.start(e, this.newShape(type), { source: element }));
        }
      }
      return out;
    };
    this.get<{ registerProvider(p: number, o: { getPaletteEntries: () => Updater }): void }>('palette').registerProvider(500, { getPaletteEntries: () => palette });
    this.get<{ registerProvider(p: number, o: { getContextPadEntries: (e: Shape) => Updater }): void }>('contextPad').registerProvider(500, { getContextPadEntries: pad });
    this.get<{ registerProvider(id: string, p: number, o: { getPopupMenuEntries: () => Updater; getPopupMenuHeaderEntries: () => Updater }): void }>('popupMenu').registerProvider('bpmn-replace', 500, {
      getPopupMenuEntries: () => (entries) => only(entries, REPLACE),
      getPopupMenuHeaderEntries: () => () => ({}),
    });
  }
}
