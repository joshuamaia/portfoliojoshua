import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { CodeRef, LabCodeComponent } from '../../shared/lab-code.component';
import { LabPageComponent } from '../../shared/lab-page.component';
import { LabStorageService, isOneOf } from '../../shared/lab-storage.service';
import { labText } from '../../shared/lab-text';
import { StepControlsComponent } from '../../shared/step-controls.component';
import { StepPlayer, prefersReducedMotion } from '../../shared/step-player';
import { SNIPPETS } from './data-structures.snippets';
import { DS_GUIDE, DS_TEXT, STRUCTURE_INFO } from './ds.content';
import { Frame, OPS, Op, OpArgs, STRUCTURES, StructureId, TraversalKind } from './ds.model';
import { Field, REGISTRY } from './ds.registry';
import { LETTERS } from './graph-ds';
import { CellsViewComponent } from './views/cells-view.component';
import { GraphViewComponent } from './views/graph-view.component';
import { HashViewComponent } from './views/hash-view.component';
import { ListViewComponent } from './views/list-view.component';
import { TreeViewComponent } from './views/tree-view.component';
import { NumberValueDirective } from '../../../shared/editor/number-value.directive';

const LAB = 'data-structures';
type RunnableOp = Exclude<Op, 'clear' | 'random'>;

@Component({
  selector: 'app-data-structures',
  imports: [NumberValueDirective, LabPageComponent, StepControlsComponent, LabCodeComponent, CellsViewComponent, ListViewComponent, TreeViewComponent, HashViewComponent, GraphViewComponent],
  templateUrl: './data-structures.component.html',
  styleUrl: './data-structures.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataStructuresComponent {
  readonly i18n = inject(I18nService);
  private readonly storage = inject(LabStorageService);

  readonly t = labText(DS_TEXT);
  readonly guide = DS_GUIDE;
  readonly snippets = SNIPPETS;
  readonly structures = STRUCTURES;
  readonly infoMap = STRUCTURE_INFO;
  readonly letters = LETTERS;
  readonly code: CodeRef[] = [
    { id: 'array', title: { pt: 'Vetor', en: 'Array' } },
    { id: 'circular-queue', title: { pt: 'Fila circular', en: 'Circular queue' } },
    { id: 'linked-list', title: { pt: 'Listas ligadas', en: 'Linked lists' } },
    { id: 'bst-remove', title: { pt: 'Remoção na BST', en: 'BST removal' } },
    { id: 'bst-traversals', title: { pt: 'Percursos da árvore', en: 'Tree traversals' } },
    { id: 'heap', title: { pt: 'Heap', en: 'Heap' } },
    { id: 'hash-table', title: { pt: 'Tabela hash', en: 'Hash table' } },
    { id: 'graph-ds', title: { pt: 'Grafo (reusa BFS/DFS)', en: 'Graph (reuses BFS/DFS)' } },
    { id: 'ds-run', title: { pt: 'Execução das operações', en: 'Running operations' } },
    { id: 'step-player', title: { pt: 'Reprodutor de passos', en: 'Step player' } },
  ];

  readonly structure = signal<StructureId>(this.storage.read(LAB, 'structure', isOneOf(STRUCTURES), 'bst'));
  readonly spec = computed(() => REGISTRY[this.structure()]);
  readonly info = computed(() => STRUCTURE_INFO[this.structure()]);
  readonly state = signal<unknown>(REGISTRY[this.structure()].model.scenario());
  readonly runnable = computed(() => OPS.filter((o): o is RunnableOp => o !== 'clear' && o !== 'random' && !!this.spec().ops[o]));
  readonly op = signal<RunnableOp>('insert');
  readonly fields = computed(() => this.spec().ops[this.op()]?.fields ?? []);
  readonly traversals = computed(() => this.spec().traversals ?? []);
  readonly vertices = computed(() => {
    const v = this.spec().model.view(this.state());
    return v.kind === 'graph' ? v.vertices.map((x) => x.id) : [];
  });
  readonly size = computed(() => this.spec().model.size(this.state()));
  readonly snippetRef = computed<CodeRef[]>(() => [{ id: this.info().snippet, title: this.info().name }]);

  // Campos do formulário
  readonly value = signal<number | null>(42);
  readonly position = signal<number | null>(0);
  readonly newValue = signal<number | null>(99);
  readonly traversal = signal<TraversalKind>('in');
  readonly vertex = signal(0);
  readonly vertex2 = signal(1);
  readonly linkTo = signal(-1);

  readonly frames = signal<Frame[]>([]);
  readonly error = signal(false);
  readonly output = signal<string[] | null>(null);
  readonly player = new StepPlayer(() => {}, inject(DestroyRef));
  readonly frame = computed<Frame>(() => {
    const frames = this.frames();
    const i = this.player.index();
    if (frames.length && i > 0) return frames[Math.min(i, frames.length) - 1];
    return { view: this.spec().model.view(this.state()), marks: {}, message: { pt: '', en: '' } };
  });

  selectStructure(id: StructureId): void {
    this.structure.set(id);
    this.storage.write(LAB, 'structure', id);
    if (!this.spec().ops[this.op()]) this.op.set('insert');
    const tr = this.traversals();
    if (tr.length && !tr.includes(this.traversal())) this.traversal.set(tr[0]);
    this.setState(this.spec().model.scenario());
  }

  scenario(): void {
    this.setState(this.spec().model.scenario());
  }

  clear(): void {
    this.setState(this.spec().model.empty());
  }

  random(): void {
    this.setState(this.spec().model.random(Math.random));
  }

  private setState(state: unknown): void {
    this.state.set(state);
    this.frames.set([]);
    this.error.set(false);
    this.output.set(null);
    this.player.load(0);
  }

  // #region snippet:ds-run
  /** Executa a operação real; o novo estado vale imediatamente e os quadros são reproduzidos */
  execute(): void {
    const fn = this.spec().ops[this.op()] ? this.spec().model.ops[this.op()] : undefined;
    if (!fn) return;
    const result = fn(this.state(), this.args());
    this.state.set(result.state);
    this.error.set(!!result.error);
    this.output.set(result.output ?? null);
    this.frames.set(result.frames);
    this.player.load(result.frames.length);
    if (prefersReducedMotion()) this.player.finish();
    else this.player.play();
  }
  // #endregion

  private args(): OpArgs {
    const f = new Set<Field>(this.fields());
    const num = (v: number | null) => (v === null || !Number.isFinite(v) ? undefined : Math.trunc(v));
    const args: OpArgs = {};
    if (f.has('value')) args.value = num(this.value());
    if (f.has('position')) args.position = num(this.position());
    if (f.has('newValue')) args.newValue = num(this.newValue());
    if (f.has('traversal')) args.traversal = this.traversal();
    if (f.has('vertex')) args.value = this.vertex();
    if (f.has('vertex2')) args.newValue = this.vertex2();
    if (f.has('linkTo') && this.linkTo() >= 0) args.value = this.linkTo();
    return args;
  }

  readNumber(event: Event): number | null {
    const raw = (event.target as HTMLInputElement).value;
    return raw === '' ? null : Number(raw);
  }

  opLabel(o: Op): string {
    const spec = this.spec().ops[o];
    return spec ? this.i18n.t(spec.label) : o;
  }
}
