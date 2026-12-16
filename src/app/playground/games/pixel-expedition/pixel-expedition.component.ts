import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { I18nService } from '../../../i18n/i18n.service';
import { Rng, mathRng } from '../../core/random';
import { RecordsService } from '../../core/records.service';
import { formatTime } from '../../core/stopwatch';
import { GamePageComponent } from '../../shared/game-page.component';
import { GameStatsComponent, StatItem } from '../../shared/game-stats.component';
import { LoopGame } from '../../shared/loop-game';
import { OptionPickerComponent, PickerOption } from '../../shared/option-picker.component';
import { localized, playgroundText } from '../../shared/playground-text';
import { bossStage } from './pixel-expedition.bosses';
import { CHUNK_COLS, SPEEDS, Speed, TICKS_PER_SECOND, TILE, VIEW_H, VIEW_W } from './pixel-expedition.config';
import { PIXEL_CONTENT, PIXEL_TEXT } from './pixel-expedition.content';
import { EnemyKind, EnemyState } from './pixel-expedition.enemies';
import { SegmentLog } from './pixel-expedition.generator';
import { WORLD_THEMES, WorldTheme, parseLevel } from './pixel-expedition.level-format';
import { LEVELS } from './pixel-expedition.levels';
import { NO_INPUT, PlayerInput, predictTrajectory } from './pixel-expedition.player';
import { CampaignProgress, EMPTY_PROGRESS, completeLevel, isProgress, recordInfinite } from './pixel-expedition.progress';
import { DevOverlays, OVERLAY_KEYS, RenderOptions, drawWorld } from './pixel-expedition.renderer';
import { SNIPPETS } from './pixel-expedition.snippets';
import { PowerUpKind, Tile } from './pixel-expedition.tiles';
import { LevelReport, analyzeLevel } from './pixel-expedition.validator';
import { GameWorld, WorldPhase } from './pixel-expedition.world';

const GAME = 'pixel-expedition';
export type Mode = 'campaign' | 'infinite';
const MODES: readonly Mode[] = ['campaign', 'infinite'];
const PANEL_INTERVAL = 250;
const PERF_WINDOW = 1000;
const MAX_SEED = 4294967295;

const DEFAULT_OVERLAYS: DevOverlays = {
  hitboxes: true,
  vectors: true,
  contacts: false,
  trajectory: true,
  grid: false,
  chunks: true,
  ai: true,
  graph: false,
};

interface Settings {
  dev: boolean;
  overlays: DevOverlays;
  culling: boolean;
}

const isSettings = (v: unknown): v is Settings => {
  const s = v as Settings;
  return (
    typeof s === 'object' &&
    s !== null &&
    typeof s.dev === 'boolean' &&
    typeof s.culling === 'boolean' &&
    typeof s.overlays === 'object' &&
    s.overlays !== null &&
    OVERLAY_KEYS.every((k) => typeof s.overlays[k] === 'boolean')
  );
};

interface Hud {
  score: number;
  lives: number;
  coins: number;
  seconds: number;
  distance: number;
  phase: WorldPhase;
}

export type Result =
  | { kind: 'level'; score: number; seconds: number; bonus: number; newScore: boolean; newTime: boolean; assisted: boolean; last: boolean }
  | { kind: 'campaign'; score: number; seconds: number; coins: number; deaths: number; assisted: boolean }
  | { kind: 'lost'; assisted: boolean }
  | { kind: 'infinite'; distance: number; score: number; newRecord: boolean; assisted: boolean };

export interface PerfSnapshot {
  fps: number;
  updateMs: string;
  renderMs: string;
  physicsMs: string;
  aiMs: string;
  entities: number;
  active: number;
  inactive: number;
  tilesDrawn: number;
  tilesCulled: number;
  chunks: number;
  checks: number;
  memory: string | null;
  mapBytes: number;
}

const EMPTY_PERF: PerfSnapshot = {
  fps: 0,
  updateMs: '0.000',
  renderMs: '0.000',
  physicsMs: '0.000',
  aiMs: '0.000',
  entities: 0,
  active: 0,
  inactive: 0,
  tilesDrawn: 0,
  tilesCulled: 0,
  chunks: 0,
  checks: 0,
  memory: null,
  mapBytes: 0,
};

export interface PhysicsSnapshot {
  position: string;
  velocity: string;
  acceleration: string;
  ground: boolean;
  surface: 'normal' | 'ice' | 'air' | 'platform';
  coyote: number;
  buffer: number;
  jumping: boolean;
  forces: string;
  powers: { kind: PowerUpKind; seconds: string }[];
}

export interface EnemyRow {
  id: number;
  kind: EnemyKind;
  state: EnemyState;
  region: string;
  detect: number;
  target: string;
  history: string;
}

export interface ProcSnapshot {
  seed: number;
  chunk: number;
  difficulty: string;
  accepted: number;
  rejected: number;
  attempts: number;
  fallbacks: number;
  generationMs: string;
  validationMs: string;
  reachable: number;
  nodes: number;
  path: number;
  generated: number;
  unloaded: number;
  simulations: number;
  segments: SegmentLog[];
}

type Selection = { type: 'player' } | { type: 'enemy'; id: number } | { type: 'boss' } | { type: 'platform'; id: number };

@Component({
  selector: 'app-pixel-expedition',
  imports: [GamePageComponent, OptionPickerComponent, GameStatsComponent],
  templateUrl: './pixel-expedition.component.html',
  styleUrl: './pixel-expedition.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PixelExpeditionComponent extends LoopGame implements AfterViewInit {
  private readonly records = inject(RecordsService);
  readonly i18n = inject(I18nService);
  /** Substituível em testes (semente aleatória do modo infinito) */
  rng: Rng = mathRng;

  readonly content = PIXEL_CONTENT;
  readonly snippets = SNIPPETS;
  readonly t = localized(PIXEL_TEXT);
  readonly pg = playgroundText();
  readonly levels = LEVELS;
  readonly themes = WORLD_THEMES;
  readonly overlayKeys = OVERLAY_KEYS;
  readonly viewW = VIEW_W;
  readonly viewH = VIEW_H;

  private readonly settings = this.records.load<Settings>(GAME, 'settings', isSettings, { dev: false, overlays: { ...DEFAULT_OVERLAYS }, culling: true });

  readonly progress = signal<CampaignProgress>(this.records.load(GAME, 'progress', isProgress, EMPTY_PROGRESS));
  readonly mode = signal<Mode>(this.records.preference(GAME, 'mode', MODES, 'campaign'));
  readonly levelIndex = signal(Math.min(this.progress().unlocked, LEVELS.length) - 1);
  readonly seed = signal(this.randomSeed());
  readonly customSeed = signal(false);
  readonly seedInput = signal(String(this.seed()));
  readonly seedError = signal(false);
  readonly devMode = signal(this.settings.dev);
  readonly overlays = signal<DevOverlays>({ ...this.settings.overlays });
  readonly culling = signal(this.settings.culling);
  readonly zoomOut = signal(false);
  readonly speed = signal<Speed>('1');
  readonly assisted = signal(false);
  readonly result = signal<Result | null>(null);
  readonly confirmReset = signal(false);
  readonly selection = signal<Selection | null>(null);

  world = this.createWorld();
  readonly hud = signal<Hud>(this.readHud());
  readonly perf = signal<PerfSnapshot>(EMPTY_PERF);
  readonly physics = signal<PhysicsSnapshot | null>(null);
  readonly enemyRows = signal<EnemyRow[]>([]);
  readonly bossInfo = signal<string | null>(null);
  readonly bossName = signal<string | null>(null);
  readonly proc = signal<ProcSnapshot | null>(null);
  readonly levelReport = signal<LevelReport | null>(null);
  readonly inspected = signal<{ label: string; rows: [string, string][] } | null>(null);

  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  protected readonly board = viewChild.required<ElementRef<HTMLElement>>('board');

  private readonly held = { left: false, right: false, jump: false };
  private readonly touchHeld = { left: false, right: false, jump: false };
  private jumpQueued = false;
  private frame = 0;
  private lastPanel = 0;
  private window = this.emptyWindow();
  private lastRender = { tilesDrawn: 0, tilesCulled: 0, entitiesDrawn: 0, entitiesCulled: 0 };
  private reportCache = new Map<number, LevelReport>();

  readonly modeOptions = computed<PickerOption<Mode>[]>(() => MODES.map((value) => ({ value, label: this.t().modes[value] })));
  readonly speedOptions: PickerOption<Speed>[] = SPEEDS.map((value) => ({ value, label: `${value}×` }));
  readonly currentLevel = computed(() => LEVELS[this.levelIndex()]);
  readonly levelLabel = computed(() => (this.mode() === 'infinite' ? this.t().modes.infinite : `${this.currentLevel().id} · ${this.i18n.t(this.currentLevel().name)}`));

  readonly worlds = computed(() =>
    WORLD_THEMES.map((theme, w) => ({
      theme,
      number: w + 1,
      levels: LEVELS.map((level, index) => ({ level, index })).filter((entry) => entry.level.theme === theme),
    })),
  );

  readonly stats = computed<StatItem[]>(() => {
    const t = this.t();
    const hud = this.hud();
    if (this.mode() === 'infinite') {
      return [
        { label: t.stats.score, value: hud.score },
        { label: t.stats.best, value: this.progress().infiniteBest?.score ?? 0 },
        { label: t.stats.distance, value: hud.distance },
        { label: t.stats.lives, value: hud.lives },
        { label: t.stats.coins, value: hud.coins },
        { label: t.stats.time, value: formatTime(hud.seconds * 1000) },
      ];
    }
    const id = this.currentLevel().id;
    return [
      { label: t.stats.level, value: id },
      { label: t.stats.score, value: hud.score },
      { label: t.stats.best, value: this.progress().bestScore[id] ?? 0 },
      { label: t.stats.lives, value: hud.lives },
      { label: t.stats.coins, value: hud.coins },
      { label: t.stats.time, value: formatTime(hud.seconds * 1000) },
    ];
  });

  readonly status = computed(() => {
    const t = this.t();
    switch (this.phase()) {
      case 'ready':
        return t.ready;
      case 'paused':
        return this.pg().pausedHint;
      case 'over':
        return this.result()?.kind === 'level' || this.result()?.kind === 'campaign' ? t.completeStatus : t.overStatus;
      default: {
        const phase = this.hud().phase;
        return phase === 'dying' ? t.dying : phase === 'complete' ? t.completeStatus : t.playing;
      }
    }
  });

  ngAfterViewInit(): void {
    this.render();
  }

  // ───────────── Seleção de modo, fase e semente ─────────────

  setMode(mode: Mode): void {
    this.mode.set(mode);
    this.records.savePreference(GAME, 'mode', mode);
    this.reset();
  }

  /** Começa uma fase desbloqueada */
  playLevel(index: number): void {
    if (index >= this.progress().unlocked) return;
    this.levelIndex.set(index);
    if (this.mode() !== 'campaign') {
      this.mode.set('campaign');
      this.records.savePreference(GAME, 'mode', 'campaign');
    }
    this.restart();
  }

  nextLevel(): void {
    this.playLevel(Math.min(LEVELS.length - 1, this.levelIndex() + 1));
  }

  applySeed(): void {
    const text = this.seedInput().trim();
    const value = Number(text);
    if (!/^\d+$/.test(text) || value > MAX_SEED) {
      this.seedError.set(true);
      return;
    }
    this.seedError.set(false);
    this.seed.set(value);
    this.customSeed.set(true);
    this.restart();
  }

  newScenario(): void {
    this.seed.set(this.randomSeed());
    this.seedInput.set(String(this.seed()));
    this.customSeed.set(false);
    this.seedError.set(false);
    this.restart();
  }

  // ───────────── Modo Desenvolvedor ─────────────

  toggleDev(): void {
    this.devMode.update((v) => !v);
    this.saveSettings();
    this.lastPanel = 0;
    this.refreshPanels(performance.now(), true);
    this.render();
  }

  toggleOverlay(key: keyof DevOverlays): void {
    this.overlays.update((o) => ({ ...o, [key]: !o[key] }));
    this.saveSettings();
    if (key === 'graph') this.refreshPanels(performance.now(), true);
    this.render();
  }

  toggleCulling(): void {
    this.culling.update((v) => !v);
    this.saveSettings();
    this.window = this.emptyWindow();
    this.render();
  }

  toggleZoom(): void {
    this.zoomOut.update((v) => !v);
    if (this.zoomOut()) this.assisted.set(true);
    this.render();
  }

  setSpeed(speed: Speed): void {
    this.speed.set(speed);
    if (speed !== '1') this.assisted.set(true);
  }

  stepOnce(): void {
    if (this.phase() === 'running' || this.phase() === 'over') return;
    this.assisted.set(true);
    this.update();
    this.refreshPanels(performance.now(), true);
    this.render();
  }

  /** Clique no canvas (pausado, Modo Desenvolvedor): seleciona a entidade sob o ponteiro */
  inspectAt(event: MouseEvent): void {
    if (!this.devMode() || this.phase() === 'running') return;
    const canvas = this.canvas()?.nativeElement;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scale = this.zoomOut() ? 0.5 : 1;
    const cam = this.world.camera;
    const sx = ((event.clientX - rect.left) / rect.width) * VIEW_W;
    const sy = ((event.clientY - rect.top) / rect.height) * VIEW_H;
    const x = cam.x + cam.w / 2 + (sx - VIEW_W / 2) / scale;
    const y = cam.y + cam.h / 2 + (sy - VIEW_H / 2) / scale;
    const hit = this.world.entityAt(x, y);
    this.selection.set(
      hit === null
        ? null
        : hit.type === 'enemy'
          ? { type: 'enemy', id: hit.enemy.id }
          : hit.type === 'platform'
            ? { type: 'platform', id: hit.platform.id }
            : { type: hit.type },
    );
    this.refreshPanels(performance.now(), true);
    this.render();
  }

  // ───────────── Progresso ─────────────

  resetProgress(): void {
    this.records.remove(GAME, 'progress');
    this.records.removeBest(GAME, 'infinite');
    this.progress.set(EMPTY_PROGRESS);
    this.confirmReset.set(false);
    this.levelIndex.set(0);
    this.reset();
  }

  // ───────────── Entrada ─────────────

  onKeydown(event: KeyboardEvent): void {
    const key = event.key;
    const lower = key.toLowerCase();
    if (key === 'ArrowLeft' || lower === 'a') this.held.left = true;
    else if (key === 'ArrowRight' || lower === 'd') this.held.right = true;
    else if (key === 'ArrowUp' || key === ' ' || lower === 'w') {
      if (!event.repeat) this.jumpQueued = true;
      this.held.jump = true;
      if (this.phase() === 'ready' || this.phase() === 'paused') this.start();
    } else if (key === 'Escape' || lower === 'p') this.togglePause();
    else if (key === 'Enter') {
      if (this.phase() === 'over') return;
      if (this.phase() !== 'running') this.start();
    } else return;
    event.preventDefault();
  }

  onKeyup(event: KeyboardEvent): void {
    const key = event.key;
    const lower = key.toLowerCase();
    if (key === 'ArrowLeft' || lower === 'a') this.held.left = false;
    else if (key === 'ArrowRight' || lower === 'd') this.held.right = false;
    else if (key === 'ArrowUp' || key === ' ' || lower === 'w') this.held.jump = false;
  }

  /** Sem foco no jogo, nenhuma tecla fica "presa" */
  releaseAll(): void {
    this.held.left = this.held.right = this.held.jump = false;
    this.touchHeld.left = this.touchHeld.right = this.touchHeld.jump = false;
  }

  /** Botões de toque: cada botão captura o próprio ponteiro (vários dedos ao mesmo tempo) */
  press(button: 'left' | 'right' | 'jump', event: PointerEvent): void {
    event.preventDefault();
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    this.touchHeld[button] = true;
    if (button === 'jump') this.jumpQueued = true;
    if (this.phase() === 'ready' || this.phase() === 'paused') this.start();
  }

  release(button: 'left' | 'right' | 'jump'): void {
    this.touchHeld[button] = false;
  }

  override pause(): void {
    super.pause();
    this.releaseAll();
    this.refreshPanels(performance.now(), true);
  }

  // ───────────── Ciclo de vida do jogo ─────────────

  protected interval(): number {
    return 1000 / TICKS_PER_SECOND / Math.min(1, Number(this.speed()));
  }

  protected resetState(): void {
    this.result.set(null);
    this.selection.set(null);
    this.assisted.set(this.speed() !== '1' || this.zoomOut() || (this.mode() === 'infinite' && this.customSeed()));
    this.releaseAll();
    this.jumpQueued = false;
    this.world = this.createWorld();
    this.hud.set(this.readHud());
    this.window = this.emptyWindow();
    this.refreshPanels(performance.now(), true);
  }

  protected update(): void {
    const steps = this.speed() === '2' ? 2 : 1;
    const started = performance.now();
    let physics = 0;
    let ai = 0;
    let checks = 0;
    for (let i = 0; i < steps && this.world.phase !== 'over'; i++) {
      this.world.step(this.input());
      this.jumpQueued = false;
      physics += this.world.metrics.physicsMs;
      ai += this.world.metrics.aiMs;
      checks = this.world.metrics.collisionChecks;
    }
    const w = this.window;
    w.updateMs += performance.now() - started;
    w.updates += steps;
    w.physicsMs += physics;
    w.aiMs += ai;
    w.checks = checks;
    this.syncHud();
    if (this.world.phase === 'over' && this.phase() !== 'over') this.finish();
  }

  protected render(): void {
    const canvas = this.canvas()?.nativeElement;
    if (!canvas) return;
    const started = performance.now();
    const dev = this.devMode();
    const overlays = this.overlays();
    const options: RenderOptions = {
      overlays: dev ? overlays : null,
      culling: this.culling(),
      zoomOut: this.zoomOut(),
      reduceMotion: this.a11y.reduceMotion(),
      frame: this.frame++,
      trajectory: dev && overlays.trajectory ? this.predictJump() : null,
      graph: dev && overlays.graph ? this.graphData() : null,
      selected: dev ? this.selectedRect() : null,
    };
    this.lastRender = drawWorld(canvas, this.world, options);
    const now = performance.now();
    this.window.renderMs += now - started;
    this.window.frames++;
    if (this.phase() === 'running') this.refreshPanels(now);
  }

  private input(): PlayerInput {
    if (this.phase() !== 'running' && !this.stepping()) return NO_INPUT;
    return {
      left: this.held.left || this.touchHeld.left,
      right: this.held.right || this.touchHeld.right,
      jump: this.held.jump || this.touchHeld.jump,
      jumpPressed: this.jumpQueued,
    };
  }

  /** Passo a passo usa a entrada atual (permite testar pulos tick a tick) */
  private stepping(): boolean {
    return this.devMode() && this.phase() === 'paused';
  }

  private finish(): void {
    this.end();
    const world = this.world;
    const assisted = this.assisted();
    if (this.mode() === 'infinite') {
      const run = { distance: world.distance, score: world.score, seed: world.seed };
      const outcome = recordInfinite(this.progress(), run, assisted, world.stats.coins);
      this.saveProgress(outcome.progress);
      const newRecord = !assisted && this.records.submit(GAME, 'infinite', world.score, 'max') && outcome.newRecord;
      this.result.set({ kind: 'infinite', distance: world.distance, score: world.score, newRecord, assisted });
      return;
    }
    if (world.outcome !== 'won') {
      this.result.set({ kind: 'lost', assisted });
      return;
    }
    const index = this.levelIndex();
    const outcome = completeLevel(
      this.progress(),
      index,
      { score: world.score, seconds: world.seconds, coins: world.stats.coins, deaths: world.stats.deaths },
      assisted,
    );
    this.saveProgress(outcome.progress);
    if (outcome.campaignFinished && outcome.progress.finalStats) {
      const f = outcome.progress.finalStats;
      this.result.set({ kind: 'campaign', score: f.score, seconds: f.seconds, coins: f.coins, deaths: f.deaths, assisted });
      return;
    }
    this.result.set({
      kind: 'level',
      score: world.score,
      seconds: world.seconds,
      bonus: world.timeBonus,
      newScore: outcome.newScore,
      newTime: outcome.newTime,
      assisted,
      last: index === LEVELS.length - 1,
    });
  }

  private createWorld(): GameWorld {
    return this.mode() === 'infinite' ? new GameWorld({ mode: 'infinite', seed: this.seed() }) : new GameWorld({ mode: 'campaign', level: LEVELS[this.levelIndex()] });
  }

  private syncHud(): void {
    const hud = this.hud();
    const w = this.world;
    if (
      hud.score !== w.score ||
      hud.lives !== w.lives ||
      hud.coins !== w.stats.coins ||
      hud.seconds !== w.seconds ||
      hud.distance !== w.distance ||
      hud.phase !== w.phase
    ) {
      this.hud.set(this.readHud());
    }
  }

  private readHud(): Hud {
    const w = this.world;
    return { score: w.score, lives: w.lives, coins: w.stats.coins, seconds: w.seconds, distance: w.distance, phase: w.phase };
  }

  // ───────────── Modo Desenvolvedor: dados dos painéis ─────────────

  private predictJump(): { x: number; y: number }[] {
    const p = this.world.player;
    const input = this.input();
    const grounded = p.body.onGround;
    return predictTrajectory(
      p,
      this.world.collision,
      (tick) => ({ left: input.left, right: input.right, jump: grounded ? true : input.jump, jumpPressed: grounded && tick === 0 }),
      90,
    );
  }

  private graphData(): RenderOptions['graph'] {
    const w = this.world;
    if (w.streamer) {
      const chunk = w.streamer.chunks.get(Math.floor(w.player.body.x / TILE / CHUNK_COLS));
      return chunk ? { graph: chunk.graph, path: chunk.path, reachable: chunk.reachable, offsetCol: chunk.index * CHUNK_COLS } : null;
    }
    const report = this.report();
    return { graph: report.graph, path: report.path, reachable: report.reachable, offsetCol: 0 };
  }

  /** Validação da fase atual (calculada uma vez por fase, sob demanda) */
  private report(): LevelReport {
    const index = this.levelIndex();
    let report = this.reportCache.get(index);
    if (!report) {
      report = analyzeLevel(parseLevel(LEVELS[index]));
      this.reportCache.set(index, report);
    }
    return report;
  }

  private selectedEntity() {
    const s = this.selection();
    const w = this.world;
    if (!s) return null;
    if (s.type === 'player') return { label: 'player' as const, body: w.player.body };
    if (s.type === 'boss') return w.boss ? { label: 'boss' as const, body: w.boss.body } : null;
    if (s.type === 'enemy') {
      const e = w.enemies.find((x) => x.id === s.id);
      return e ? { label: 'enemy' as const, body: e.body, enemy: e } : null;
    }
    const p = w.platforms.find((x) => x.id === s.id);
    return p ? { label: 'platform' as const, body: p } : null;
  }

  private selectedRect(): RenderOptions['selected'] {
    const entity = this.selectedEntity();
    return entity ? { x: entity.body.x, y: entity.body.y, w: entity.body.w, h: entity.body.h } : null;
  }

  /** Painéis: no máximo ~4 atualizações por segundo (exceto quando forçado) */
  private refreshPanels(now: number, force = false): void {
    if (!this.devMode() || (!force && now - this.lastPanel < PANEL_INTERVAL)) return;
    this.lastPanel = now;
    const t = this.t();
    const w = this.world;
    const p = w.player;
    const b = p.body;
    const f = (n: number) => n.toFixed(1);
    this.physics.set({
      position: `${f(b.x)}, ${f(b.y)}`,
      velocity: `${f(b.vx)}, ${f(b.vy)}`,
      acceleration: `${f(p.ax)}, ${f(p.ay)}`,
      ground: b.onGround,
      surface: !b.onGround ? 'air' : b.platform ? 'platform' : b.ground === Tile.Ice ? 'ice' : 'normal',
      coyote: p.coyote,
      buffer: p.buffer,
      jumping: p.jumping,
      forces: `${p.forces.gravity} / ${f(p.forces.input)} / ${f(p.forces.friction)} / ${f(p.forces.wind)}`,
      powers: [
        ...(p.power.shield ? [{ kind: 'shield' as const, seconds: '∞' }] : []),
        ...(['superJump', 'speed', 'invincibility'] as const)
          .filter((k) => p.power[k] > 0)
          .map((k) => ({ kind: k, seconds: (p.power[k] / TICKS_PER_SECOND).toFixed(1) })),
      ],
    });
    const px = b.x;
    this.enemyRows.set(
      w.enemies
        .filter((e) => Math.abs(e.body.x - px) <= VIEW_W)
        .slice(0, 12)
        .map((e) => ({
          id: e.id,
          kind: e.kind,
          state: e.state,
          region: `${Math.round(e.region.min)}–${Math.round(e.region.max)}`,
          detect: Math.round(e.detect),
          target: e.target ? `${Math.round(e.target.x)}, ${Math.round(e.target.y)}` : t.none,
          history: e.history
            .slice(0, 3)
            .map((h) => `${t.enemyState[h.to]}@${h.tick}`)
            .join(' · '),
        })),
    );
    const boss = w.boss;
    this.bossName.set(boss ? t.boss[boss.def.id] : null);
    this.bossInfo.set(
      boss
        ? `${t.bossState[boss.state]} · ${t.bossRow(boss.stage + 1, boss.def.stages.length, boss.hp, bossStage(boss).attacks[boss.attackIndex])}`
        : null,
    );
    if (w.streamer) {
      const k = Math.floor(b.x / TILE / CHUNK_COLS);
      const chunk = w.streamer.chunks.get(k);
      this.proc.set(
        chunk
          ? {
              seed: w.seed,
              chunk: k,
              difficulty: chunk.difficulty.toFixed(2),
              accepted: chunk.accepted,
              rejected: chunk.rejected,
              attempts: chunk.attempts,
              fallbacks: chunk.fallbacks,
              generationMs: chunk.generationMs.toFixed(2),
              validationMs: chunk.validationMs.toFixed(2),
              reachable: chunk.reachable.size,
              nodes: chunk.graph.nodes.length,
              path: chunk.path.length,
              generated: w.streamer.generated,
              unloaded: w.streamer.unloadedTotal,
              simulations: chunk.segments.reduce((sum, s) => sum + s.simulations, 0) + chunk.graph.simulations,
              segments: chunk.segments,
            }
          : null,
      );
      this.levelReport.set(null);
    } else {
      this.proc.set(null);
      this.levelReport.set(this.overlays().graph || force ? this.report() : this.levelReport());
    }
    this.inspected.set(this.describeSelection());
    const win = this.window;
    const elapsed = now - win.start;
    if (elapsed >= PERF_WINDOW || this.perf() === EMPTY_PERF || this.phase() !== 'running') {
      const seconds = Math.max(elapsed, 1) / 1000;
      const memory = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
      this.perf.set({
        fps: Math.round(win.frames / seconds),
        updateMs: (win.updates ? win.updateMs / win.updates : 0).toFixed(3),
        renderMs: (win.frames ? win.renderMs / win.frames : 0).toFixed(3),
        physicsMs: (win.updates ? win.physicsMs / win.updates : 0).toFixed(3),
        aiMs: (win.updates ? win.aiMs / win.updates : 0).toFixed(3),
        entities: w.enemies.length + w.projectiles.length + w.platforms.length + (w.boss ? 1 : 0) + 1,
        active: w.metrics.activeEnemies,
        inactive: w.metrics.inactiveEnemies,
        tilesDrawn: this.lastRender.tilesDrawn,
        tilesCulled: this.lastRender.tilesCulled,
        chunks: w.streamer ? w.streamer.chunks.size : 0,
        checks: win.checks || w.metrics.collisionChecks,
        memory: memory ? (memory.usedJSHeapSize / 1048576).toFixed(1) : null,
        mapBytes: w.streamer ? w.streamer.map.bytes() : w.map.rows * w.map.cols,
      });
      if (elapsed >= PERF_WINDOW) this.window = this.emptyWindow(now);
    }
  }

  private describeSelection(): { label: string; rows: [string, string][] } | null {
    const entity = this.selectedEntity();
    if (!entity) return null;
    const t = this.t();
    const b = entity.body;
    const rows: [string, string][] = [
      [t.phys.position, `${b.x.toFixed(1)}, ${b.y.toFixed(1)}`],
      ['w × h', `${b.w} × ${b.h}`],
    ];
    if ('vx' in b) rows.push([t.phys.velocity, `${b.vx.toFixed(1)}, ${b.vy.toFixed(1)}`]);
    if ('onGround' in b) rows.push([t.phys.ground, b.onGround ? t.yes : t.no]);
    if (entity.label === 'enemy' && 'enemy' in entity) {
      const e = entity.enemy;
      rows.push([t.col.strategy, t.enemy[e.kind]], [t.col.state, t.enemyState[e.state]], [t.col.detect, String(Math.round(e.detect))], [t.col.region, `${Math.round(e.region.min)}–${Math.round(e.region.max)}`]);
    }
    if (entity.label === 'boss' && this.world.boss) {
      const boss = this.world.boss;
      rows.push([t.col.state, t.bossState[boss.state]], ['hp', String(boss.hp)]);
    }
    return { label: t.entity[entity.label], rows };
  }

  private emptyWindow(start = performance.now()) {
    return { start, frames: 0, renderMs: 0, updates: 0, updateMs: 0, physicsMs: 0, aiMs: 0, checks: 0 };
  }

  private randomSeed(): number {
    return Math.floor(this.rng() * MAX_SEED);
  }

  private saveProgress(progress: CampaignProgress): void {
    this.progress.set(progress);
    this.records.save(GAME, 'progress', progress);
  }

  private saveSettings(): void {
    this.records.save(GAME, 'settings', { dev: this.devMode(), overlays: this.overlays(), culling: this.culling() } satisfies Settings);
  }

  // ───────────── Auxiliares de template ─────────────

  timeText(seconds: number | undefined): string {
    return seconds === undefined ? this.t().none : formatTime(seconds * 1000);
  }

  worldName(theme: WorldTheme): string {
    return this.t().worlds[theme];
  }

  speedKey(): Speed {
    return this.speed();
  }
}
