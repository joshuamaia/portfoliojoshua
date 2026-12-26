import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { RecordsService } from '../../core/records.service';
import { GamePageComponent } from '../../shared/game-page.component';
import { GameStatsComponent, StatItem } from '../../shared/game-stats.component';
import { LoopGame } from '../../shared/loop-game';
import { OptionPickerComponent, PickerOption } from '../../shared/option-picker.component';
import { localized, playgroundText } from '../../shared/playground-text';
import { ResultDialogComponent } from '../../shared/result-dialog.component';
import { ChartSeries, EvolutionChartComponent } from './evolution-chart.component';
import { NetworkSnapshot, NetworkViewComponent } from './network-view.component';
import { Accelerator } from './neural-flight.accelerator';
import { CONFIG_LIMITS, DEFAULT_CONFIG, EvolutionConfig, RESTART_FIELDS, SPEEDS, Speed, TICKS_PER_SECOND, WORLD, isValidConfig } from './neural-flight.config';
import { FlightMode, NEURAL_FLIGHT_CONTENT, NEURAL_FLIGHT_TEXT } from './neural-flight.content';
import { AcceleratorResponse } from './neural-flight.messages';
import { NeuralNetwork } from './neural-flight.network';
import { FlightView, drawFlight } from './neural-flight.renderer';
import { NetworkFile, parseNetworkFile, toFile } from './neural-flight.serializer';
import { Flock, GenerationStats, Trainer, TrainerSnapshot } from './neural-flight.simulation';
import { SNIPPETS } from './neural-flight.snippets';
import { NumberValueDirective } from '../../../shared/editor/number-value.directive';

const GAME = 'neural-flight';
const MODES: readonly FlightMode[] = ['classic', 'training', 'demo'];
/** A demonstração termina ao atingir este número de portais */
export const DEMO_LIMIT = 300;
/** Intervalo de atualização dos painéis (ms) */
const PANEL_INTERVAL = 100;

type NetworkSource = 'trained' | 'saved' | 'imported';

interface Display {
  dev: boolean;
  showAll: boolean;
  sensors: boolean;
  hitboxes: boolean;
}

const isDisplay = (v: unknown): v is Display => {
  const d = v as Display;
  return typeof d === 'object' && d !== null && ['dev', 'showAll', 'sensors', 'hitboxes'].every((k) => typeof d[k as keyof Display] === 'boolean');
};

const isNetworkFile = (v: unknown): v is NetworkFile => parseNetworkFile(JSON.stringify(v ?? null)).ok;

interface Hud {
  score: number;
  generation: number;
  alive: number;
  population: number;
}

/** Semente do percurso do modo clássico e da demonstração (não precisa ser reproduzível) */
const freshSeed = () => Math.floor(Math.random() * 2 ** 32);

@Component({
  selector: 'app-neural-flight',
  imports: [NumberValueDirective, GamePageComponent, OptionPickerComponent, GameStatsComponent, ResultDialogComponent, NetworkViewComponent, EvolutionChartComponent],
  templateUrl: './neural-flight.component.html',
  styleUrl: './neural-flight.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NeuralFlightComponent extends LoopGame implements AfterViewInit {
  private readonly records = inject(RecordsService);

  readonly content = NEURAL_FLIGHT_CONTENT;
  readonly snippets = SNIPPETS;
  readonly t = localized(NEURAL_FLIGHT_TEXT);
  readonly pg = playgroundText();
  readonly width = WORLD.width;
  readonly height = WORLD.height;
  readonly limits = CONFIG_LIMITS;
  readonly configKeys = Object.keys(CONFIG_LIMITS) as (keyof typeof CONFIG_LIMITS)[];

  private readonly display = this.records.load<Display>(GAME, 'display', isDisplay, { dev: true, showAll: true, sensors: true, hitboxes: false });

  readonly mode = signal<FlightMode>(this.records.preference(GAME, 'mode', MODES, 'classic'));
  readonly devMode = signal(this.display.dev);
  readonly showAll = signal(this.display.showAll);
  readonly showSensors = signal(this.display.sensors);
  readonly showHitboxes = signal(this.display.hitboxes);
  readonly speed = signal<Speed>(1);
  readonly accelerated = signal(false);
  readonly config = signal<EvolutionConfig>(this.records.load(GAME, 'config', isValidConfig, DEFAULT_CONFIG));
  readonly draft = signal<EvolutionConfig>({ ...this.config() });
  readonly configMessage = signal<'applied' | 'invalid' | 'restart' | null>(null);
  readonly fileMessage = signal<string | null>(null);
  readonly fileError = signal(false);

  /** null = seguir o melhor vivo */
  readonly selected = signal<number | null>(null);
  readonly hud = signal<Hud>({ score: 0, generation: 1, alive: 0, population: 0 });
  readonly history = signal<GenerationStats[]>([]);
  readonly network = signal<NetworkSnapshot | null>(null);
  readonly sensorValues = signal<number[]>([]);
  readonly bestInfo = signal<{ fitness: number; score: number; generation: number } | null>(null);
  readonly demoSource = signal<NetworkSource | null>(null);
  readonly endMessage = signal('');
  readonly showResult = signal(false);
  readonly newRecord = signal(false);
  readonly humanBest = signal(this.records.best(GAME, 'classic')?.value ?? 0);
  readonly aiBest = signal(this.records.best(GAME, 'ai-demo')?.value ?? 0);

  private trainer: Trainer | null = null;
  private classic = new Flock(1, freshSeed());
  private demo: Flock | null = null;
  private demoNetwork: NeuralNetwork | null = null;
  private importedFile: NetworkFile | null = null;
  private flapQueued = false;
  private accelerator: Accelerator | null = null;
  private lastPanel = 0;

  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  protected readonly board = viewChild.required<ElementRef<HTMLElement>>('board');

  readonly modeOptions = computed<PickerOption<FlightMode>[]>(() => MODES.map((value) => ({ value, label: this.t().modes[value] })));
  readonly speedOptions: PickerOption<`${Speed}`>[] = SPEEDS.map((value) => ({ value: `${value}`, label: `${value}×` }));
  readonly selectionOptions = computed<PickerOption<EvolutionConfig['selection']>[]>(() => [
    { value: 'tournament', label: this.t().selection.tournament },
    { value: 'roulette', label: this.t().selection.roulette },
  ]);
  readonly usesWorker = signal(typeof Worker !== 'undefined');

  readonly stats = computed<StatItem[]>(() => {
    const t = this.t();
    const hud = this.hud();
    const best = this.bestInfo();
    switch (this.mode()) {
      case 'classic':
        return [
          { label: t.stats.score, value: hud.score },
          { label: t.stats.best, value: this.humanBest() },
        ];
      case 'training':
        return [
          { label: t.stats.generation, value: hud.generation },
          { label: t.stats.alive, value: `${hud.alive}/${hud.population}` },
          { label: t.stats.score, value: hud.score },
          { label: t.stats.bestScore, value: best?.score ?? 0 },
          { label: t.stats.bestFitness, value: best ? best.fitness.toFixed(1) : '0' },
        ];
      case 'demo':
        return [
          { label: t.stats.score, value: hud.score },
          { label: t.stats.aiBest, value: this.aiBest() },
          { label: t.stats.humanBest, value: this.humanBest() },
        ];
    }
  });

  readonly status = computed(() => {
    const t = this.t();
    const mode = this.mode();
    switch (this.phase()) {
      case 'ready':
        return mode === 'demo' && !this.demoAvailable() ? t.noNetwork : t.ready[mode];
      case 'paused':
        return this.pg().pausedHint.replace(' P ', ' P/Esc ');
      case 'over':
        return this.endMessage();
      default:
        return t.running[mode];
    }
  });

  /** Há uma rede para a demonstração (treinada, salva ou importada) */
  readonly demoAvailable = signal(false);

  readonly fitnessSeries = computed<ChartSeries[]>(() => {
    const h = this.history();
    const t = this.t();
    return [
      { label: t.bestSeries, slot: 1, values: h.map((s) => s.bestFitness) },
      { label: t.meanSeries, slot: 2, dashed: true, values: h.map((s) => s.meanFitness) },
    ];
  });
  readonly scoreSeries = computed<ChartSeries[]>(() => {
    const h = this.history();
    const t = this.t();
    return [
      { label: t.bestSeries, slot: 1, values: h.map((s) => s.bestScore) },
      { label: t.meanSeries, slot: 2, dashed: true, values: h.map((s) => s.meanObstacles) },
    ];
  });
  readonly diversitySeries = computed<ChartSeries[]>(() => [{ label: this.t().diversitySeries, slot: 1, values: this.history().map((s) => s.diversity) }]);
  readonly generations = computed(() => this.history().map((s) => s.generation));

  constructor() {
    super();
    this.refreshDemoAvailability();
  }

  ngAfterViewInit(): void {
    this.render();
  }

  override ngOnDestroy(): void {
    super.ngOnDestroy();
    this.accelerator?.destroy();
    this.accelerator = null;
  }

  // ---------------------------------------------------------------- modo e exibição

  setMode(mode: FlightMode): void {
    this.stopAccelerated();
    this.mode.set(mode);
    this.records.savePreference(GAME, 'mode', mode);
    this.reset();
  }

  toggleDev(): void {
    this.devMode.update((v) => !v);
    this.saveDisplay();
    this.refreshPanels(true);
  }

  toggleDisplay(option: 'showAll' | 'sensors' | 'hitboxes'): void {
    const target = option === 'showAll' ? this.showAll : option === 'sensors' ? this.showSensors : this.showHitboxes;
    target.update((v) => !v);
    this.saveDisplay();
    this.render();
  }

  speedKey(): `${Speed}` {
    return `${this.speed()}`;
  }

  setSpeed(value: `${Speed}`): void {
    this.speed.set(Number(value) as Speed);
  }

  follow(): void {
    this.selected.set(null);
    this.refreshPanels(true);
  }

  selectAgent(index: number): void {
    const count = this.currentFlock().count;
    if (!Number.isFinite(index)) return;
    this.selected.set(((Math.round(index) % count) + count) % count);
    this.refreshPanels(true);
  }

  /** Agente em destaque (seguido ou escolhido) */
  highlight(): number {
    const selected = this.selected();
    if (this.mode() !== 'training') return 0;
    return selected ?? this.trainer?.leader ?? 0;
  }

  // ---------------------------------------------------------------- entradas

  flap(): void {
    if (this.mode() !== 'classic' || this.phase() === 'over') return;
    this.flapQueued = true;
    if (this.phase() !== 'running') this.start();
  }

  onKeydown(event: KeyboardEvent): void {
    const key = event.key;
    if (key === ' ' || key === 'ArrowUp' || key === 'w' || key === 'W') {
      event.preventDefault();
      if (this.mode() === 'classic') this.flap();
      else if (key === ' ') this.togglePause();
    } else if (key === 'p' || key === 'P' || key === 'Escape') {
      event.preventDefault();
      this.togglePause();
    } else if (key === 'Enter') {
      event.preventDefault();
      if (this.phase() === 'over') this.restart();
      else if (this.phase() !== 'running') this.start();
    }
  }

  onPointerDown(event: PointerEvent): void {
    if (this.mode() !== 'classic' || (event.target as HTMLElement).closest('button')) return;
    event.preventDefault();
    this.flap();
  }

  override start(): void {
    if (this.mode() === 'demo' && !this.prepareDemo()) {
      this.render();
      return;
    }
    if (this.mode() === 'training' && this.accelerated()) return;
    super.start();
  }

  override pause(): void {
    super.pause();
    this.refreshPanels(true);
  }

  // ---------------------------------------------------------------- treino

  /** Avança um tick com a simulação pausada */
  stepOnce(): void {
    if (this.phase() === 'running' || this.accelerated()) return;
    if (this.phase() === 'ready' && this.mode() === 'demo' && !this.prepareDemo()) return;
    this.update();
    this.render();
    this.refreshPanels(true);
  }

  /** Completa a geração atual sem desenhar */
  finishGeneration(): void {
    if (this.mode() !== 'training' || this.accelerated()) return;
    const trainer = this.ensureTrainer();
    const stats = trainer.runGeneration();
    if (stats) this.onGeneration(stats);
    if (trainer.done) this.completeTraining();
    this.render();
    this.refreshPanels(true);
  }

  restartTraining(config = this.config()): void {
    this.stopAccelerated();
    this.loop.stop();
    this.config.set({ ...config });
    this.records.save(GAME, 'config', config);
    this.trainer = new Trainer(config);
    this.history.set([]);
    this.bestInfo.set(null);
    this.selected.set(null);
    this.phase.set('ready');
    this.refreshPanels(true);
    this.render();
  }

  toggleAccelerated(): void {
    if (this.accelerated()) {
      this.stopAccelerated();
      return;
    }
    const trainer = this.ensureTrainer();
    if (trainer.done) return;
    this.loop.stop();
    if (this.phase() === 'running') this.phase.set('paused');
    this.accelerator ??= new Accelerator((message) => this.onAccelerator(message));
    this.usesWorker.set(this.accelerator.usesWorker);
    this.accelerated.set(true);
    this.accelerator.start(trainer.snapshot());
    this.render();
  }

  // ---------------------------------------------------------------- configuração

  updateDraft(key: keyof EvolutionConfig, value: string | number): void {
    this.draft.update((d) => ({ ...d, [key]: key === 'selection' ? value : Number(value) }));
    this.configMessage.set(null);
  }

  restoreDefaults(): void {
    this.draft.set({ ...DEFAULT_CONFIG });
    this.configMessage.set(null);
  }

  applyConfig(): void {
    const draft = this.draft();
    if (!isValidConfig(draft)) {
      this.configMessage.set('invalid');
      return;
    }
    if (this.trainer && RESTART_FIELDS.some((key) => draft[key] !== this.trainer!.config[key])) {
      this.configMessage.set('restart');
      return;
    }
    this.config.set({ ...draft });
    this.records.save(GAME, 'config', draft);
    this.trainer?.updateConfig(draft);
    this.configMessage.set('applied');
  }

  confirmRestart(): void {
    this.configMessage.set(null);
    this.restartTraining(this.draft());
  }

  cancelRestart(): void {
    this.configMessage.set(null);
  }

  // ---------------------------------------------------------------- arquivos da rede

  saveBest(): void {
    const file = this.bestFile();
    if (!file) return;
    this.records.save(GAME, 'best-network', file);
    this.notify(this.t().saved, false);
    this.refreshDemoAvailability();
  }

  loadSaved(): void {
    const file = this.records.load<NetworkFile | null>(GAME, 'best-network', isNetworkFile, null);
    if (!file) {
      this.notify(this.t().nothingSaved, true);
      return;
    }
    this.importedFile = file;
    this.demoSource.set('saved');
    this.demoAvailable.set(true);
    this.notify(this.t().loaded, false);
  }

  exportBest(): void {
    const file = this.bestFile();
    if (!file) return;
    const blob = new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `neural-flight-g${file.generation}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url));
  }

  async importFile(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const selected = input.files?.[0];
    input.value = '';
    if (!selected) return;
    const t = this.t();
    // Verifica o tamanho antes de ler o conteúdo
    const result = selected.size > 100 * 1024 ? ({ ok: false, error: 'size' } as const) : parseNetworkFile(await selected.text());
    if (!result.ok) {
      this.notify(t.importError[result.error], true);
      return;
    }
    this.importedFile = result.file;
    this.demoSource.set('imported');
    this.demoAvailable.set(true);
    this.notify(t.imported, false);
  }

  /** Melhor rede disponível para salvar/exportar: a importada/carregada ou a melhor do treino */
  readonly hasBest = computed(() => this.bestInfo() !== null || this.demoSource() === 'imported' || this.demoSource() === 'saved');

  // ---------------------------------------------------------------- LoopGame

  protected interval(): number {
    return 1000 / TICKS_PER_SECOND;
  }

  protected resetState(): void {
    this.showResult.set(false);
    this.newRecord.set(false);
    this.flapQueued = false;
    this.classic = new Flock(1, freshSeed());
    this.demo = null;
    this.endMessage.set('');
    this.lastPanel = 0;
    this.refreshPanels(true);
  }

  protected update(): void {
    switch (this.mode()) {
      case 'classic': {
        this.classic.step(() => {
          const flap = this.flapQueued;
          this.flapQueued = false;
          return flap;
        });
        if (!this.classic.aliveCount) this.finishClassic();
        break;
      }
      case 'training': {
        const trainer = this.ensureTrainer();
        for (let i = 0; i < this.speed() && !trainer.done; i++) {
          const stats = trainer.tick();
          if (stats) this.onGeneration(stats);
        }
        if (trainer.done) this.completeTraining();
        break;
      }
      case 'demo': {
        const flock = this.demo;
        const network = this.demoNetwork;
        if (!flock || !network) return;
        for (let i = 0; i < this.speed() && flock.aliveCount && flock.world.passed < DEMO_LIMIT; i++) flock.step((_, inputs) => network.decide(inputs));
        if (!flock.aliveCount || flock.world.passed >= DEMO_LIMIT) this.finishDemo();
        break;
      }
    }
  }

  protected render(): void {
    const canvas = this.canvas()?.nativeElement;
    if (!canvas) return;
    const flock = this.currentFlock();
    const mode = this.mode();
    const view: FlightView = {
      highlight: this.highlight(),
      showAll: mode === 'training' && this.showAll(),
      sensors: this.devMode() && this.showSensors(),
      hitboxes: this.devMode() && this.showHitboxes(),
      message: this.accelerated() ? this.t().acceleratedMessage(this.trainer?.generation ?? 1) : undefined,
    };
    drawFlight(canvas, flock, view, this.a11y.reduceMotion());
    this.refreshPanels(false);
  }

  // ---------------------------------------------------------------- internos

  private currentFlock(): Flock {
    switch (this.mode()) {
      case 'training':
        return this.ensureTrainer().flock;
      case 'demo':
        return this.demo ?? this.classic;
      default:
        return this.classic;
    }
  }

  private ensureTrainer(): Trainer {
    if (!this.trainer) this.trainer = new Trainer(this.config());
    return this.trainer;
  }

  private onGeneration(stats: GenerationStats): void {
    this.history.update((h) => [...h, stats]);
    this.syncBest();
  }

  private syncBest(): void {
    const best = this.trainer?.best;
    if (!best) return;
    const current = this.bestInfo();
    if (current && current.fitness === best.fitness && current.generation === best.generation) return;
    this.bestInfo.set({ fitness: best.fitness, score: best.score, generation: best.generation });
    this.demoAvailable.set(true);
  }

  private completeTraining(): void {
    this.endMessage.set(this.t().trainingDone);
    this.end();
  }

  private onAccelerator(message: AcceleratorResponse): void {
    if (message.type === 'progress') {
      this.trainer = new Trainer(message.snapshot.config, message.snapshot);
      this.onGeneration(message.stats);
      this.hud.set(this.readHud());
      this.render();
      return;
    }
    this.restoreTrainer(message.snapshot);
    this.accelerated.set(false);
    if (message.type === 'finished' && this.trainer?.done) this.completeTraining();
    this.render();
    this.refreshPanels(true);
  }

  private restoreTrainer(snapshot: TrainerSnapshot): void {
    this.trainer = new Trainer(snapshot.config, snapshot);
    this.syncBest();
  }

  private stopAccelerated(): void {
    if (!this.accelerated()) return;
    this.accelerator?.stop();
  }

  private finishClassic(): void {
    const score = this.classic.world.passed;
    this.endMessage.set(this.t().classicOver);
    this.end();
    this.records.recordGame(GAME, false, 'classic');
    if (score > 0 && this.records.submit(GAME, 'classic', score, 'max')) {
      this.newRecord.set(true);
      this.humanBest.set(score);
    }
    this.showResult.set(true);
  }

  private finishDemo(): void {
    const score = this.demo?.world.passed ?? 0;
    this.endMessage.set(score >= DEMO_LIMIT ? this.t().demoLimit(score) : this.t().demoOver(score));
    this.end();
    // Resultado da IA fica separado dos recordes humanos
    if (score > 0 && this.records.submit(GAME, 'ai-demo', score, 'max')) this.aiBest.set(score);
  }

  /** Prepara a demonstração com a melhor rede disponível; devolve false se não houver nenhuma */
  private prepareDemo(): boolean {
    if (this.demo && this.demoNetwork) return true;
    const network = this.resolveDemoNetwork();
    if (!network) return false;
    // Cópia: a demonstração nunca altera a rede de origem
    this.demoNetwork = network.clone();
    this.demo = new Flock(1, freshSeed());
    return true;
  }

  private resolveDemoNetwork(): NeuralNetwork | null {
    const source = this.demoSource();
    if ((source === 'imported' || source === 'saved') && this.importedFile) {
      return NeuralNetwork.deserialize(this.importedFile);
    }
    const best = this.trainer?.best;
    if (best) {
      this.demoSource.set('trained');
      return new NeuralNetwork(Float64Array.from(best.genome));
    }
    const saved = this.records.load<NetworkFile | null>(GAME, 'best-network', isNetworkFile, null);
    if (saved) {
      this.importedFile = saved;
      this.demoSource.set('saved');
      return NeuralNetwork.deserialize(saved);
    }
    return null;
  }

  private refreshDemoAvailability(): void {
    this.demoAvailable.set(!!this.trainer?.best || !!this.importedFile || this.records.load<NetworkFile | null>(GAME, 'best-network', isNetworkFile, null) !== null);
  }

  private bestFile(): NetworkFile | null {
    const source = this.demoSource();
    if ((source === 'imported' || source === 'saved') && this.importedFile) return this.importedFile;
    const best = this.trainer?.best;
    if (!best) return null;
    return toFile(new NeuralNetwork(Float64Array.from(best.genome)), {
      config: this.trainer!.config,
      fitness: best.fitness,
      score: best.score,
      generation: best.generation,
      date: new Date(),
    });
  }

  /** Informações da rede exibida no painel de arquivos */
  readonly fileInfo = computed(() => {
    const source = this.demoSource();
    const best = this.bestInfo();
    if ((source === 'imported' || source === 'saved') && this.importedFile) {
      return { source, fitness: this.importedFile.fitness, score: this.importedFile.score, generation: this.importedFile.generation };
    }
    return best ? { source: 'trained' as const, ...best } : null;
  });

  private notify(message: string, error: boolean): void {
    this.fileMessage.set(message);
    this.fileError.set(error);
  }

  private readHud(): Hud {
    const flock = this.currentFlock();
    return {
      score: flock.world.passed,
      generation: this.trainer?.generation ?? 1,
      alive: flock.aliveCount,
      population: flock.count,
    };
  }

  /** Placar e painéis: no máximo ~10 atualizações por segundo durante a execução */
  private refreshPanels(force: boolean): void {
    const now = performance.now();
    if (!force && now - this.lastPanel < PANEL_INTERVAL) return;
    this.lastPanel = now;
    const hud = this.readHud();
    const current = this.hud();
    if (hud.score !== current.score || hud.generation !== current.generation || hud.alive !== current.alive || hud.population !== current.population) this.hud.set(hud);
    if (!this.devMode()) return;
    const flock = this.currentFlock();
    const h = this.highlight();
    const inputs = flock.sensors(h);
    this.sensorValues.set(Array.from(inputs));
    const network = this.mode() === 'training' ? this.trainer?.networks[h] : this.mode() === 'demo' ? this.demoNetwork : null;
    if (!network) {
      this.network.set(null);
      return;
    }
    // Avalia a rede nos sensores atuais só para exibir as ativações (não altera a simulação)
    const output = network.forward(inputs);
    this.network.set({ genome: network.genome, inputs: Float64Array.from(inputs), hidden: Float64Array.from(network.hidden), output });
  }

  private saveDisplay(): void {
    this.records.save(GAME, 'display', { dev: this.devMode(), showAll: this.showAll(), sensors: this.showSensors(), hitboxes: this.showHitboxes() } satisfies Display);
  }

  /** Estado vivo do agente em destaque (para o rótulo do seletor) */
  highlightAlive(): boolean {
    const flock = this.currentFlock();
    return !!flock.alive[this.highlight()];
  }
}
