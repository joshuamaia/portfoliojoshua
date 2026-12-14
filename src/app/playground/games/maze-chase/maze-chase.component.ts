import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { Direction, keyToDirection } from '../../core/direction';
import { Rng, mathRng } from '../../core/random';
import { RecordsService } from '../../core/records.service';
import { LEVELS, Level } from '../../playground-strings';
import { DirectionPadComponent } from '../../shared/direction-pad.component';
import { GamePageComponent } from '../../shared/game-page.component';
import { GameStatsComponent, StatItem } from '../../shared/game-stats.component';
import { LoopGame } from '../../shared/loop-game';
import { OptionPickerComponent, PickerOption } from '../../shared/option-picker.component';
import { localized, playgroundText } from '../../shared/playground-text';
import { ResultDialogComponent } from '../../shared/result-dialog.component';
import { SwipeDirective } from '../../shared/swipe.directive';
import { TICKS_PER_SECOND } from './maze-chase.config';
import { MAZE_CHASE_CONTENT, MAZE_CHASE_TEXT } from './maze-chase.content';
import { EnginePhase, MazeChaseEngine } from './maze-chase.engine';
import { Algorithm } from './maze-chase.pathfinding';
import { CELL, DevOverlay, GHOST_COLORS, drawMazeChase } from './maze-chase.renderer';
import { SoundEffects } from './maze-chase.sound';
import { SNIPPETS } from './maze-chase.snippets';
import { GhostMode } from './maze-chase.state-machine';
import { GhostId, TargetDecision } from './maze-chase.strategies';

const GAME = 'maze-chase';
const ALGORITHMS: readonly Algorithm[] = ['astar', 'bfs'];
export const SPEEDS = ['0.25', '0.5', '1', '2'] as const;
export type Speed = (typeof SPEEDS)[number];
const OVERLAY_KEYS: readonly (keyof DevOverlay)[] = ['grid', 'coordinates', 'hitboxes', 'paths', 'visited', 'scatter'];
const DEFAULT_OVERLAY: DevOverlay = { grid: false, coordinates: false, hitboxes: false, paths: true, visited: true, scatter: false };
/** Intervalo de atualização dos painéis (ms): evita mudar signals a cada quadro */
const PANEL_INTERVAL = 250;
/** Janela das médias de desempenho (ms) */
const PERF_WINDOW = 1000;

interface Settings {
  dev: boolean;
  overlay: DevOverlay;
  sound: boolean;
  volume: number;
}

const isSettings = (v: unknown): v is Settings => {
  const s = v as Settings;
  return (
    typeof s === 'object' &&
    s !== null &&
    typeof s.dev === 'boolean' &&
    typeof s.sound === 'boolean' &&
    typeof s.volume === 'number' &&
    s.volume >= 0 &&
    s.volume <= 1 &&
    typeof s.overlay === 'object' &&
    s.overlay !== null &&
    OVERLAY_KEYS.every((k) => typeof s.overlay[k] === 'boolean')
  );
};

/** Resumo do placar (muda poucas vezes por segundo) */
interface Hud {
  score: number;
  lives: number;
  level: number;
  left: number;
  seconds: number;
  enginePhase: EnginePhase;
}

export interface GhostRow {
  id: GhostId;
  color: string;
  mode: GhostMode;
  target: string;
  intent: TargetDecision['intent'] | null;
  path: number;
  visited: number;
  cost: number;
  ms: string;
}

export interface PerfSnapshot {
  fps: number;
  updateMs: string;
  renderMs: string;
  aiMs: string;
  searchesPerSecond: number;
  searches: number;
  visited: number;
  avgVisited: number;
}

const EMPTY_PERF: PerfSnapshot = { fps: 0, updateMs: '0.000', renderMs: '0.000', aiMs: '0.000', searchesPerSecond: 0, searches: 0, visited: 0, avgVisited: 0 };

@Component({
  selector: 'app-maze-chase',
  imports: [GamePageComponent, OptionPickerComponent, GameStatsComponent, ResultDialogComponent, DirectionPadComponent, SwipeDirective],
  templateUrl: './maze-chase.component.html',
  styleUrl: './maze-chase.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MazeChaseComponent extends LoopGame implements AfterViewInit {
  private readonly records = inject(RecordsService);
  /** Substituível em testes */
  rng: Rng = mathRng;

  readonly content = MAZE_CHASE_CONTENT;
  readonly snippets = SNIPPETS;
  readonly t = localized(MAZE_CHASE_TEXT);
  readonly pg = playgroundText();
  readonly overlayKeys = OVERLAY_KEYS;
  readonly colors = GHOST_COLORS;

  private readonly settings = this.records.load<Settings>(GAME, 'settings', isSettings, {
    dev: false,
    overlay: { ...DEFAULT_OVERLAY },
    sound: false,
    volume: 0.4,
  });

  readonly level = signal<Level>(this.records.preference(GAME, 'level', LEVELS, 'medium'));
  readonly algorithm = signal<Algorithm>(this.records.preference(GAME, 'algorithm', ALGORITHMS, 'astar'));
  readonly speed = signal<Speed>('1');
  readonly devMode = signal(this.settings.dev);
  readonly overlay = signal<DevOverlay>({ ...this.settings.overlay });
  readonly soundOn = signal(this.settings.sound);
  readonly volume = signal(this.settings.volume);
  /** Partida com velocidade alterada ou passo a passo: não entra nos recordes */
  readonly assisted = signal(false);

  engine = this.createEngine();
  readonly hud = signal<Hud>(this.readHud());
  readonly ghostRows = signal<GhostRow[]>([]);
  readonly perf = signal<PerfSnapshot>(EMPTY_PERF);
  readonly best = signal(this.records.best(GAME, this.level())?.value ?? 0);
  readonly newRecord = signal(false);
  readonly showResult = signal(false);

  readonly width = computed(() => this.hudMazeSize().cols * CELL);
  readonly height = computed(() => this.hudMazeSize().rows * CELL);
  private readonly hudMazeSize = signal({ cols: this.engine.maze.cols, rows: this.engine.maze.rows });

  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  protected readonly board = viewChild.required<ElementRef<HTMLElement>>('board');
  private readonly sound = new SoundEffects(this.settings.sound, this.settings.volume);

  private frame = 0;
  private lastPanel = 0;
  private window = this.emptyWindow();

  readonly levelOptions = computed<PickerOption<Level>[]>(() => LEVELS.map((value) => ({ value, label: this.pg().levels[value] })));
  readonly algorithmOptions = computed<PickerOption<Algorithm>[]>(() =>
    ALGORITHMS.map((value) => ({ value, label: this.t().algorithms[value] })),
  );
  readonly speedOptions: PickerOption<Speed>[] = SPEEDS.map((value) => ({ value, label: `${value}×` }));

  readonly stats = computed<StatItem[]>(() => {
    const pg = this.pg();
    const t = this.t();
    const hud = this.hud();
    const minutes = Math.floor(hud.seconds / 60);
    const seconds = String(hud.seconds % 60).padStart(2, '0');
    return [
      { label: pg.stats.score, value: hud.score },
      { label: pg.stats.best, value: this.best() },
      { label: pg.stats.level, value: hud.level },
      { label: t.lives, value: hud.lives },
      { label: t.left, value: hud.left },
      { label: t.time, value: `${minutes}:${seconds}` },
    ];
  });

  readonly status = computed(() => {
    switch (this.phase()) {
      case 'ready':
        return this.t().ready;
      case 'paused':
        return this.pg().pausedHint;
      default:
        return this.t().enginePhase[this.hud().enginePhase];
    }
  });

  ngAfterViewInit(): void {
    this.render();
  }

  override ngOnDestroy(): void {
    super.ngOnDestroy();
    this.sound.destroy();
  }

  setLevel(level: Level): void {
    this.level.set(level);
    this.records.savePreference(GAME, 'level', level);
    this.reset();
  }

  setAlgorithm(algorithm: Algorithm): void {
    this.algorithm.set(algorithm);
    this.records.savePreference(GAME, 'algorithm', algorithm);
    // Aplicada pelo motor no início do próximo tick (ponto seguro)
    this.engine.setAlgorithm(algorithm);
  }

  setSpeed(speed: Speed): void {
    this.speed.set(speed);
    if (speed !== '1') this.assisted.set(true);
  }

  toggleDev(): void {
    this.devMode.update((v) => !v);
    this.saveSettings();
    this.lastPanel = 0;
    this.refreshPanels(performance.now());
    this.render();
  }

  toggleOverlay(key: keyof DevOverlay): void {
    this.overlay.update((o) => ({ ...o, [key]: !o[key] }));
    this.saveSettings();
    this.render();
  }

  toggleSound(): void {
    this.soundOn.update((v) => !v);
    this.applySound();
  }

  setVolume(value: number): void {
    this.volume.set(Math.max(0, Math.min(1, value / 100)));
    this.applySound();
  }

  /** Avança exatamente um tick com o jogo pausado (Modo Desenvolvedor) */
  stepOnce(): void {
    if (this.phase() === 'running' || this.phase() === 'over') return;
    this.assisted.set(true);
    this.update();
    this.lastPanel = 0;
    this.refreshPanels(performance.now());
    this.render();
  }

  move(direction: Direction): void {
    if (this.phase() === 'over') return;
    this.engine.request(direction);
    if (this.phase() !== 'running') this.start();
  }

  onKeydown(event: KeyboardEvent): void {
    const direction = keyToDirection(event.key);
    if (direction) {
      event.preventDefault();
      this.move(direction);
    } else if (event.key === ' ' || event.key === 'p' || event.key === 'P') {
      event.preventDefault();
      this.togglePause();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (this.phase() === 'over') this.restart();
      else if (this.phase() !== 'running') this.start();
    }
  }

  override pause(): void {
    super.pause();
    this.lastPanel = 0;
    this.refreshPanels(performance.now());
  }

  protected interval(): number {
    // 0,25× e 0,5× aumentam o intervalo; 2× executa dois ticks por intervalo (ver update)
    const factor = Math.min(1, Number(this.speed()));
    return 1000 / TICKS_PER_SECOND / factor;
  }

  protected resetState(): void {
    this.showResult.set(false);
    this.newRecord.set(false);
    this.assisted.set(this.speed() !== '1');
    this.best.set(this.records.best(GAME, this.level())?.value ?? 0);
    this.engine = this.createEngine();
    this.hudMazeSize.set({ cols: this.engine.maze.cols, rows: this.engine.maze.rows });
    this.window = this.emptyWindow();
    this.hud.set(this.readHud());
    this.lastPanel = 0;
    this.refreshPanels(performance.now());
  }

  protected update(): void {
    const steps = this.speed() === '2' ? 2 : 1;
    const engine = this.engine;
    const aiBefore = engine.metrics.searchTimeMs;
    const searchesBefore = engine.metrics.searches;
    const started = performance.now();
    for (let i = 0; i < steps && engine.phase !== 'over'; i++) {
      engine.step();
      this.afterStep();
    }
    const w = this.window;
    w.updateMs += performance.now() - started;
    w.updates += steps;
    w.aiMs += engine.metrics.searchTimeMs - aiBefore;
    w.searches += engine.metrics.searches - searchesBefore;
    if (engine.phase === 'over' && this.phase() !== 'over') this.finish();
  }

  protected render(): void {
    const canvas = this.canvas()?.nativeElement;
    if (!canvas) return;
    const started = performance.now();
    drawMazeChase(canvas, this.engine, this.devMode() ? this.overlay() : null, this.frame++, this.a11y.reduceMotion());
    const now = performance.now();
    this.window.renderMs += now - started;
    this.window.frames++;
    if (this.phase() === 'running') this.refreshPanels(now);
  }

  private afterStep(): void {
    const engine = this.engine;
    if (engine.events.length) this.sound.play(engine.events);
    const hud = this.hud();
    const seconds = Math.floor(engine.playTicks / TICKS_PER_SECOND);
    if (
      hud.score !== engine.score ||
      hud.lives !== engine.lives ||
      hud.level !== engine.level ||
      hud.left !== engine.pelletsLeft ||
      hud.seconds !== seconds ||
      hud.enginePhase !== engine.phase
    ) {
      this.hud.set(this.readHud());
      if (hud.level !== engine.level) this.hudMazeSize.set({ cols: engine.maze.cols, rows: engine.maze.rows });
    }
  }

  /** Painéis do Modo Desenvolvedor: no máximo ~4 atualizações por segundo */
  private refreshPanels(now: number): void {
    if (!this.devMode() || now - this.lastPanel < PANEL_INTERVAL) return;
    this.lastPanel = now;
    const t = this.t();
    const engine = this.engine;
    this.ghostRows.set(
      engine.ghosts.map((ghost) => {
        const search = ghost.lastSearch;
        return {
          id: ghost.id,
          color: GHOST_COLORS[ghost.id],
          mode: ghost.mode,
          target: ghost.target ? `(${ghost.target.x}, ${ghost.target.y})` : t.none,
          intent: ghost.decision?.intent ?? null,
          path: search?.path.length ?? 0,
          visited: search?.visited.length ?? 0,
          cost: search?.found ? search.cost : 0,
          ms: (search?.timeMs ?? 0).toFixed(3),
        };
      }),
    );
    const w = this.window;
    const elapsed = now - w.start;
    const metrics = engine.metrics;
    if (elapsed >= PERF_WINDOW || this.perf() === EMPTY_PERF || this.phase() !== 'running') {
      const seconds = Math.max(elapsed, 1) / 1000;
      this.perf.set({
        fps: Math.round(w.frames / seconds),
        updateMs: (w.updates ? w.updateMs / w.updates : 0).toFixed(3),
        renderMs: (w.frames ? w.renderMs / w.frames : 0).toFixed(3),
        aiMs: (w.updates ? w.aiMs / w.updates : 0).toFixed(3),
        searchesPerSecond: Math.round(w.searches / seconds),
        searches: metrics.searches,
        visited: metrics.visitedNodes,
        avgVisited: metrics.searches ? Math.round(metrics.visitedNodes / metrics.searches) : 0,
      });
      if (elapsed >= PERF_WINDOW) this.window = this.emptyWindow(now);
    }
  }

  private finish(): void {
    this.end();
    const engine = this.engine;
    this.records.recordGame(GAME, false, this.level());
    if (!this.assisted() && engine.score > 0 && this.records.submit(GAME, this.level(), engine.score, 'max')) {
      this.newRecord.set(true);
      this.best.set(engine.score);
    }
    this.showResult.set(true);
  }

  private createEngine(): MazeChaseEngine {
    return new MazeChaseEngine({ difficulty: this.level(), rng: this.rng, algorithm: this.algorithm() });
  }

  private readHud(): Hud {
    const e = this.engine;
    return {
      score: e.score,
      lives: e.lives,
      level: e.level,
      left: e.pelletsLeft,
      seconds: Math.floor(e.playTicks / TICKS_PER_SECOND),
      enginePhase: e.phase,
    };
  }

  private emptyWindow(start = performance.now()) {
    return { start, frames: 0, renderMs: 0, updates: 0, updateMs: 0, aiMs: 0, searches: 0 };
  }

  private applySound(): void {
    this.sound.configure(this.soundOn(), this.volume());
    this.saveSettings();
  }

  private saveSettings(): void {
    this.records.save(GAME, 'settings', {
      dev: this.devMode(),
      overlay: this.overlay(),
      sound: this.soundOn(),
      volume: this.volume(),
    } satisfies Settings);
  }
}
