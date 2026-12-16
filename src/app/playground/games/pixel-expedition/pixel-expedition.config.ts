/**
 * Constantes do Expedição Pixel. Unidades: pixels, segundos e ticks de 1/60 s.
 * Os valores foram ajustados para que um pulo normal alcance ~3,8 tiles de altura
 * e ~4,5 tiles de distância em corrida (ver PHYSICS e os testes de física).
 */

export const TILE = 16;
/** Viewport lógico (o canvas é escalado pelo devicePixelRatio) */
export const VIEW_W = 384;
export const VIEW_H = 224;
export const TICKS_PER_SECOND = 60;
/** Passo fixo da simulação (s): a física não depende da taxa de quadros */
export const DT = 1 / TICKS_PER_SECOND;
/** Deslocamento máximo por subpasso de colisão (px): menor que meio tile, evita atravessar paredes */
export const MAX_SUBSTEP = 7;

export const PHYSICS = {
  gravity: 1800,
  maxFall: 520,
  runSpeed: 140,
  speedBoostRun: 205,
  groundAccel: 1300,
  groundFriction: 1700,
  /** Gelo: aceleração e atrito baixos (o corpo desliza) */
  iceAccel: 360,
  iceFriction: 140,
  airAccel: 850,
  airFriction: 220,
  jumpVelocity: 470,
  superJumpVelocity: 585,
  /** Pulo de altura variável: ao soltar o botão subindo, vy *= jumpCut */
  jumpCut: 0.45,
  /** Ticks em que ainda é possível pular depois de sair da borda */
  coyoteTicks: 6,
  /** Ticks em que um pulo apertado antes de tocar o chão continua válido */
  jumpBufferTicks: 7,
  /** Aceleração do vento (px/s²) nas zonas de vento */
  windAccel: 520,
  /** Velocidade de impulso ao pisar em um inimigo */
  stompBounce: 330,
} as const;

export const PLAYER_SIZE = { w: 12, h: 14 } as const;

export const POWER_UP_TICKS = {
  superJump: 12 * TICKS_PER_SECOND,
  speed: 10 * TICKS_PER_SECOND,
  invincibility: 8 * TICKS_PER_SECOND,
} as const;

export const SCORE = {
  coin: 10,
  brick: 10,
  enemy: 100,
  powerUp: 50,
  boss: 1000,
  checkpoint: 0,
  /** Bônus por segundo restante do tempo de referência da fase */
  timeBonusPerSecond: 10,
  /** Modo infinito: pontos por tile percorrido */
  distance: 1,
} as const;

export const LIVES = 3;
/** Ticks de invulnerabilidade após perder o escudo ou reaparecer */
export const HURT_TICKS = 90;

/** Mecanismos temporizados */
export const MECHANISMS = {
  /** Blocos X/Y alternam a cada N ticks */
  toggleTicks: 150,
  /** Plataforma que desmorona: ticks até cair e até reaparecer */
  crumbleTicks: 30,
  crumbleRespawnTicks: 180,
  /** Jato de fogo: período e duração ativa */
  firePeriod: 150,
  fireActive: 60,
} as const;

/** Modo infinito: geração em chunks */
export const CHUNK_COLS = 32;
export const CHUNK_ROWS = 14;
/** Chunks mantidos atrás e à frente do jogador (memória limitada) */
export const CHUNKS_BEHIND = 1;
export const CHUNKS_AHEAD = 2;
export const MAX_LOADED_CHUNKS = CHUNKS_BEHIND + CHUNKS_AHEAD + 1;
/** Muda quando as regras do gerador mudam: a mesma semente pode produzir outro mundo em outra versão */
export const GENERATOR_VERSION = 1;
/** Tentativas por segmento antes do segmento seguro */
export const MAX_SEGMENT_ATTEMPTS = 6;

export const SPEEDS = ['0.25', '0.5', '1', '2'] as const;
export type Speed = (typeof SPEEDS)[number];
