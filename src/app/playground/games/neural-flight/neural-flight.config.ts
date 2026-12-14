/*
 * Configuração centralizada do Voo Neural: física, obstáculos, rede, algoritmo genético e aptidão.
 * Unidades: pixels do mundo lógico (360 × 560) e segundos.
 */

export const TICKS_PER_SECOND = 60;
export const DT = 1 / TICKS_PER_SECOND;

// #region snippet:physics-config
export const WORLD = {
  width: 360,
  height: 560,
} as const;

export const PHYSICS = {
  /** Aceleração da gravidade (px/s²) */
  gravity: 1500,
  /** Velocidade vertical aplicada pelo impulso (px/s, negativo = para cima) */
  flapVelocity: -420,
  /** Velocidade máxima de queda (px/s) */
  maxFall: 600,
  /** Posição horizontal fixa dos planadores */
  gliderX: 90,
  /** Raio da hitbox circular */
  radius: 12,
  /** Intervalo mínimo entre dois impulsos (ticks): vale para humano e IA */
  minFlapTicks: 9,
} as const;

export const OBSTACLES = {
  width: 60,
  /** Distância horizontal entre portais consecutivos */
  spacing: 220,
  gapStart: 170,
  gapMin: 120,
  /** Redução da abertura a cada portal gerado (dificuldade progressiva) */
  gapShrink: 1.5,
  speedStart: 150,
  speedMax: 230,
  /** Aumento de velocidade a cada portal ultrapassado */
  speedStep: 2,
  /** Margem mínima entre a abertura e as bordas */
  margin: 60,
  /** Maior variação vertical do centro da abertura entre portais seguidos */
  maxShift: 170,
} as const;
// #endregion

/** Arquitetura fixa da rede: 5 entradas → 8 neurônios ocultos (tanh) → 1 saída (sigmoide) */
export const ARCHITECTURE = [5, 8, 1] as const;
export const PARAMETER_COUNT = ARCHITECTURE[0] * ARCHITECTURE[1] + ARCHITECTURE[1] + ARCHITECTURE[1] * ARCHITECTURE[2] + ARCHITECTURE[2];
/** Saída acima deste valor = impulso */
export const FLAP_THRESHOLD = 0.5;
/** Limite absoluto dos pesos após mutação (mantém valores finitos e a tanh fora de saturação extrema) */
export const WEIGHT_LIMIT = 4;

// #region snippet:fitness-weights
/**
 * Aptidão de cada agente (calculada quando morre ou quando a geração termina):
 *
 *   F = 1 · tempo (s) + 0,01 · distância (px) + 25 · portais + 5 · alinhamento
 *
 * alinhamento = 1 − min(1, |y − centro da abertura| / altura do mundo), medido no fim:
 * dá um gradiente às primeiras gerações, quando ninguém passa por portal algum.
 */
export const FITNESS_WEIGHTS = {
  survivalPerSecond: 1,
  distancePerPixel: 0.01,
  perObstacle: 25,
  alignment: 5,
} as const;
// #endregion

export type SelectionMethod = 'tournament' | 'roulette';

export interface EvolutionConfig {
  population: number;
  /** Probabilidade de cada gene sofrer mutação */
  mutationRate: number;
  /** Desvio-padrão do ruído gaussiano somado ao gene */
  mutationStrength: number;
  /** Fração dos melhores copiados sem alteração para a próxima geração */
  elitism: number;
  selection: SelectionMethod;
  tournamentSize: number;
  /** Número de gerações do treino (0 = sem limite) */
  maxGenerations: number;
  /** Fim da geração ao atingir este número de portais */
  generationObstacleLimit: number;
  /** Fim da geração após este tempo simulado (s) */
  generationSecondsLimit: number;
  seed: number;
}

export const DEFAULT_CONFIG: EvolutionConfig = {
  population: 100,
  mutationRate: 0.1,
  mutationStrength: 0.5,
  elitism: 0.05,
  selection: 'tournament',
  tournamentSize: 3,
  maxGenerations: 100,
  generationObstacleLimit: 60,
  generationSecondsLimit: 120,
  seed: 2026,
};

/** Faixas aceitas (formulário, importação e validação) */
export const CONFIG_LIMITS: Record<Exclude<keyof EvolutionConfig, 'selection'>, { min: number; max: number; integer: boolean }> = {
  population: { min: 10, max: 300, integer: true },
  mutationRate: { min: 0, max: 1, integer: false },
  mutationStrength: { min: 0, max: 2, integer: false },
  elitism: { min: 0, max: 0.5, integer: false },
  tournamentSize: { min: 2, max: 10, integer: true },
  maxGenerations: { min: 0, max: 1000, integer: true },
  generationObstacleLimit: { min: 1, max: 500, integer: true },
  generationSecondsLimit: { min: 5, max: 600, integer: true },
  seed: { min: 0, max: 4294967295, integer: true },
};

/**
 * Campos que exigem reiniciar o treino (com confirmação). Os demais, inclusive o tamanho
 * da população, passam a valer na próxima geração.
 */
export const RESTART_FIELDS: readonly (keyof EvolutionConfig)[] = ['seed'];

export function isValidConfig(value: unknown): value is EvolutionConfig {
  if (typeof value !== 'object' || value === null) return false;
  const config = value as Record<string, unknown>;
  if (config['selection'] !== 'tournament' && config['selection'] !== 'roulette') return false;
  return (Object.keys(CONFIG_LIMITS) as (keyof typeof CONFIG_LIMITS)[]).every((key) => {
    const v = config[key];
    const limit = CONFIG_LIMITS[key];
    return typeof v === 'number' && Number.isFinite(v) && v >= limit.min && v <= limit.max && (!limit.integer || Number.isInteger(v));
  });
}

export const SPEEDS = [1, 2, 5, 10, 20] as const;
export type Speed = (typeof SPEEDS)[number];
