import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { l } from '../../lab.model';
import { CodeRef, LabCodeComponent } from '../../shared/lab-code.component';
import { LabPageComponent } from '../../shared/lab-page.component';
import { LabStorageService, isOneOf } from '../../shared/lab-storage.service';
import { labText } from '../../shared/lab-text';
import { QuickDemo } from '../../shared/quick-demo';
import { QuickDemoComponent } from '../../shared/quick-demo.component';
import { StepControlsComponent } from '../../shared/step-controls.component';
import { StepPlayer } from '../../shared/step-player';
import { SNIPPETS } from './design-patterns-lab.snippets';
import { PatternDiagramComponent } from './pattern-diagram.component';
import { CATEGORIES, Control, PatternInfo, Run, Values } from './pattern.model';
import { PATTERNS_GUIDE, PATTERNS_TEXT } from './patterns.content';
import { PATTERNS, PATTERN_IDS, createDemo, searchPatterns } from './patterns.registry';
import { NumberValueDirective } from '../../../shared/editor/number-value.directive';

const LAB = 'design-patterns';

const initialValues = (controls: Control[]): Values => Object.fromEntries(controls.map((c) => [c.id, c.value]));

@Component({
  selector: 'app-design-patterns-lab',
  imports: [NumberValueDirective, LabPageComponent, LabCodeComponent, QuickDemoComponent, StepControlsComponent, PatternDiagramComponent],
  templateUrl: './design-patterns-lab.component.html',
  styleUrl: './design-patterns-lab.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DesignPatternsLabComponent {
  readonly i18n = inject(I18nService);
  private readonly storage = inject(LabStorageService);
  private readonly destroyRef = inject(DestroyRef);

  readonly t = labText(PATTERNS_TEXT);
  readonly guide = PATTERNS_GUIDE;
  readonly categories = CATEGORIES;

  readonly query = signal('');
  readonly category = signal('all');
  readonly found = computed(() => searchPatterns(this.query(), this.category()));
  readonly sides = ['without', 'with'] as const;

  readonly id = signal(this.storage.read(LAB, 'pattern', isOneOf(PATTERN_IDS), 'strategy'));
  readonly info = computed(() => PATTERNS.find((p) => p.id === this.id())!);

  private readonly demo = signal(createDemo(this.id()));
  readonly values = signal<Values>(initialValues(this.demo().controls));
  readonly run = signal<Run | null>(null);
  readonly lastAction = signal<string | null>(null);
  /** A demonstração muda o próprio estado: `turn` avisa a tela */
  private readonly turn = signal(0);

  readonly player = new StepPlayer(() => {}, this.destroyRef);
  readonly controls = computed(() => this.demo().controls);
  readonly actions = computed(() => this.demo().actions);
  readonly facts = computed(() => (this.turn(), this.demo().facts()));
  readonly diagram = computed(() => (this.turn(), this.demo().diagram()));

  readonly shown = computed(() => {
    const run = this.run();
    const n = this.player.index();
    return { without: run?.without.slice(0, n) ?? [], with: run?.with.slice(0, n) ?? [] };
  });
  readonly active = computed(() => this.shown().with.at(-1)?.at ?? null);
  readonly previous = computed(() => this.shown().with.at(-2)?.at ?? null);
  readonly activeName = computed(() => {
    const n = this.diagram().nodes.find((d) => d.id === this.active());
    return n ? this.i18n.t(n.label) : '';
  });

  readonly codeRefs = computed<CodeRef[]>(() => [
    { id: this.id(), title: l(PATTERNS_TEXT['pt-BR'].tsWith, PATTERNS_TEXT.en.tsWith) },
    { id: `${this.id()}-naive`, title: l(PATTERNS_TEXT['pt-BR'].tsWithout, PATTERNS_TEXT.en.tsWithout) },
    { id: 'java', title: l(PATTERNS_TEXT['pt-BR'].java, PATTERNS_TEXT.en.java), java: true },
  ]);
  readonly snippets = computed(() => ({ ...SNIPPETS, java: { file: this.t().javaFile, code: this.info().java } }));

  readonly quick = new QuickDemo(
    {
      title: l('Observer: quem muda o preço não precisa conhecer os interessados', 'Observer: whoever changes the price does not need to know who cares'),
      intro: l('Um serviço novo quer saber quando o preço muda. Veja o que acontece com e sem o padrão.', 'A new service wants to know when the price changes. See what happens with and without the pattern.'),
      steps: [
        { text: l('O padrão Observer foi carregado com dois inscritos: Email e Search.', 'The Observer pattern is loaded with two subscribers: Email and Search.'), run: () => this.select('observer', false), hot: 'diagram', ms: 6000 },
        { text: l('O serviço Analytics se inscreve em tempo de execução: o diagrama ganhou um nó.', 'The Analytics service subscribes at run time: the diagram gained a node.'), run: () => this.act('subscribe'), hot: 'diagram', ms: 7000 },
        { text: l('Um novo preço é publicado. Nas duas versões, a entrada é a mesma.', 'A new price is published. Both versions receive the same input.'), run: () => this.act('publish'), hot: 'logs', ms: 9000 },
        { text: l('Sem o padrão, Analytics não foi avisado: as chamadas estão fixas no código. Com o padrão, os três receberam.', 'Without the pattern, Analytics was not notified: the calls are hard-coded. With it, all three received the price.'), hot: 'facts', ms: 9000 },
      ],
      conclusion: l('Baixo acoplamento: o emissor só conhece uma lista de inscritos. É a mesma ideia de RxJS, dos Signals do Angular e dos eventos do Spring.', 'Low coupling: the sender only knows a list of subscribers. It is the same idea behind RxJS, Angular Signals and Spring events.'),
    },
    this.destroyRef,
    () => this.player.pause(),
  );

  constructor() {
    this.player.speed.set(2);
  }

  inCategory(category: string): PatternInfo[] {
    return this.found().filter((p) => p.category === category);
  }

  select(id: string, save = true): void {
    this.id.set(id);
    this.reset();
    if (save) this.storage.write(LAB, 'pattern', id);
  }

  move(delta: number): void {
    const i = PATTERN_IDS.indexOf(this.id());
    this.select(PATTERN_IDS[(i + delta + PATTERN_IDS.length) % PATTERN_IDS.length]);
  }

  reset(): void {
    this.demo.set(createDemo(this.id()));
    this.values.set(initialValues(this.demo().controls));
    this.run.set(null);
    this.lastAction.set(null);
    this.player.load(0);
  }

  setValue(control: Control, raw: string): void {
    let value = raw;
    if (control.kind === 'number') {
      const n = Math.round(Number(raw));
      value = String(Number.isFinite(n) ? Math.min(control.max ?? n, Math.max(control.min ?? n, n)) : control.value);
    }
    this.values.update((v) => ({ ...v, [control.id]: value }));
  }

  act(action: string): void {
    const run = this.demo().act(action, this.values());
    this.turn.update((n) => n + 1);
    this.run.set(run);
    this.lastAction.set(action);
    this.player.load(Math.max(run.with.length, run.without.length));
    this.player.play();
  }

  replay(): void {
    this.player.load(this.player.total());
  }
}
