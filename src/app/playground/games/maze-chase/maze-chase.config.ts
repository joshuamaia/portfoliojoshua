import { Level } from '../../playground-strings';
import { ScheduleMode } from './maze-chase.state-machine';

/** Passo fixo da simulação: 60 ticks por segundo, independente da taxa do monitor */
export const TICKS_PER_SECOND = 60;
export const START_LIVES = 3;

export const SCORE = {
  pellet: 10,
  power: 50,
  /** 1ª, 2ª, 3ª e 4ª sentinela capturadas com o mesmo núcleo */
  ghosts: [200, 400, 800, 1600],
  /** Bônus por fase (a partir da última, repete o maior valor) */
  bonus: [100, 300, 500, 700, 1000, 2000, 3000, 5000],
} as const;

export interface DifficultyConfig {
  /** Velocidades em casas por segundo */
  playerSpeed: number;
  ghostSpeed: number;
  /** Aumento da velocidade das sentinelas a cada fase e o teto */
  ghostSpeedPerLevel: number;
  ghostSpeedMax: number;
  frightenedFactor: number;
  eatenSpeed: number;
  /** Duração do núcleo de energia (segundos), redução por fase e mínimo */
  powerSeconds: number;
  powerReductionPerLevel: number;
  powerMinSeconds: number;
  /** Fases de dispersão/perseguição em segundos (a última é infinita) */
  schedule: readonly { mode: ScheduleMode; seconds: number }[];
  /** Segundos até liberar cada sentinela da base no início da fase */
  releaseSeconds: readonly [number, number, number, number];
  /** Segundos para uma sentinela capturada sair da base de novo */
  respawnSeconds: number;
  /** Casas à frente do jogador usadas pelo emboscador e pelo estrategista */
  lookahead: number;
  /** Distância (casas) abaixo da qual a imprevisível costuma recuar */
  wandererRadius: number;
  /** Probabilidade de a imprevisível perseguir mesmo estando perto */
  wandererChaseChance: number;
}

// #region snippet:difficulty
export const DIFFICULTY: Record<Level, DifficultyConfig> = {
  easy: {
    playerSpeed: 6,
    ghostSpeed: 4.4,
    ghostSpeedPerLevel: 0.15,
    ghostSpeedMax: 5.4,
    frightenedFactor: 0.5,
    eatenSpeed: 11,
    powerSeconds: 9,
    powerReductionPerLevel: 0.5,
    powerMinSeconds: 4,
    schedule: [
      { mode: 'scatter', seconds: 9 },
      { mode: 'chase', seconds: 15 },
      { mode: 'scatter', seconds: 9 },
      { mode: 'chase', seconds: 15 },
      { mode: 'scatter', seconds: 7 },
      { mode: 'chase', seconds: 0 },
    ],
    releaseSeconds: [0, 3, 8, 13],
    respawnSeconds: 3,
    lookahead: 2,
    wandererRadius: 8,
    wandererChaseChance: 0.15,
  },
  medium: {
    playerSpeed: 6,
    ghostSpeed: 5,
    ghostSpeedPerLevel: 0.15,
    ghostSpeedMax: 5.8,
    frightenedFactor: 0.5,
    eatenSpeed: 12,
    powerSeconds: 6,
    powerReductionPerLevel: 0.5,
    powerMinSeconds: 2.5,
    schedule: [
      { mode: 'scatter', seconds: 7 },
      { mode: 'chase', seconds: 20 },
      { mode: 'scatter', seconds: 6 },
      { mode: 'chase', seconds: 20 },
      { mode: 'scatter', seconds: 5 },
      { mode: 'chase', seconds: 0 },
    ],
    releaseSeconds: [0, 2, 6, 10],
    respawnSeconds: 2,
    lookahead: 4,
    wandererRadius: 7,
    wandererChaseChance: 0.3,
  },
  hard: {
    playerSpeed: 6.2,
    ghostSpeed: 5.6,
    ghostSpeedPerLevel: 0.12,
    ghostSpeedMax: 6.1,
    frightenedFactor: 0.55,
    eatenSpeed: 13,
    powerSeconds: 4,
    powerReductionPerLevel: 0.4,
    powerMinSeconds: 1.5,
    schedule: [
      { mode: 'scatter', seconds: 5 },
      { mode: 'chase', seconds: 25 },
      { mode: 'scatter', seconds: 4 },
      { mode: 'chase', seconds: 0 },
    ],
    releaseSeconds: [0, 1, 4, 7],
    respawnSeconds: 1.5,
    lookahead: 4,
    wandererRadius: 6,
    wandererChaseChance: 0.5,
  },
};
// #endregion

/** Tempos fixos de apresentação, em ticks */
export const TIMING = {
  readyTicks: 90,
  dyingTicks: 75,
  levelClearTicks: 90,
  bonusTicks: 9 * TICKS_PER_SECOND,
  /** Por quantos ticks uma direção pedida continua guardada (input buffering) */
  inputBufferTicks: 18,
  /** Pastilhas consumidas que fazem o bônus aparecer */
  bonusAt: [50, 120],
};

export const ticks = (seconds: number) => Math.round(seconds * TICKS_PER_SECOND);
