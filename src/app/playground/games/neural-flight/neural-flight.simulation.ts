import { Mulberry32 } from '../../core/random';
import { EvolutionConfig, PARAMETER_COUNT, RESTART_FIELDS, TICKS_PER_SECOND, WORLD } from './neural-flight.config';
import { diversity, fitness, nextGeneration } from './neural-flight.genetics';
import { NeuralNetwork } from './neural-flight.network';
import { FlightWorld, collides, integrate, obstacleSeed, sense } from './neural-flight.world';

// #region snippet:flock
/**
 * Agentes de um mesmo mundo em estrutura de arrays (SoA): cada propriedade fica em um
 * array tipado, sem um objeto por agente. Usado no treino (100 agentes), na
 * demonstração (1 rede) e no modo clássico (1 humano).
 */
export class Flock {
  readonly world: FlightWorld;
  readonly y: Float64Array;
  readonly vy: Float64Array;
  readonly cooldown: Float64Array;
  readonly alive: Uint8Array;
  /** Último impulso (tick) de cada agente, para a animação */
  readonly flapTick: Int32Array;
  readonly deathTicks: Int32Array;
  readonly deathDistance: Float64Array;
  readonly deathObstacles: Int32Array;
  readonly gapError: Float64Array;
  aliveCount: number;
  private readonly inputs = new Float64Array(5);
  private readonly body = { y: 0, vy: 0, cooldown: 0 };

  constructor(readonly count: number, seed: number) {
    this.world = new FlightWorld(new Mulberry32(seed));
    this.y = new Float64Array(count).fill(WORLD.height / 2);
    this.vy = new Float64Array(count);
    this.cooldown = new Float64Array(count);
    this.alive = new Uint8Array(count).fill(1);
    this.flapTick = new Int32Array(count).fill(-100);
    this.deathTicks = new Int32Array(count);
    this.deathDistance = new Float64Array(count);
    this.deathObstacles = new Int32Array(count);
    this.gapError = new Float64Array(count);
    this.aliveCount = count;
  }

  /** Um tick: o mundo avança; cada agente vivo lê os sensores, decide, integra a física e testa colisão */
  step(decide: (agent: number, inputs: Float64Array) => boolean): void {
    const world = this.world;
    world.step();
    const body = this.body;
    for (let i = 0; i < this.count; i++) {
      if (!this.alive[i]) continue;
      const flap = decide(i, sense(world, this.y[i], this.vy[i], this.inputs));
      body.y = this.y[i];
      body.vy = this.vy[i];
      body.cooldown = this.cooldown[i];
      if (integrate(body, flap)) this.flapTick[i] = world.ticks;
      this.y[i] = body.y;
      this.vy[i] = body.vy;
      this.cooldown[i] = body.cooldown;
      if (collides(world, body.y)) this.kill(i);
    }
  }

  /** Registra o resultado do agente (na morte ou no fim da geração) */
  kill(i: number): void {
    if (!this.alive[i]) return;
    const world = this.world;
    const next = world.next;
    this.alive[i] = 0;
    this.aliveCount--;
    this.deathTicks[i] = world.ticks;
    this.deathDistance[i] = world.distance;
    this.deathObstacles[i] = world.passed;
    this.gapError[i] = Math.abs(this.y[i] - (next.gapTop + next.gapBottom) / 2);
  }

  /** Sensores do agente i no estado atual (visualização) */
  sensors(i: number, out = new Float64Array(5)): Float64Array {
    return sense(this.world, this.y[i], this.vy[i], out);
  }
}
// #endregion

export interface GenerationStats {
  generation: number;
  bestFitness: number;
  meanFitness: number;
  /** Mais portais ultrapassados por um agente */
  bestScore: number;
  meanObstacles: number;
  diversity: number;
  /** Duração simulada (ticks) */
  ticks: number;
}

export interface BestGenome {
  genome: number[];
  fitness: number;
  score: number;
  generation: number;
}

/** Estado completo do treino: permite continuar em um Web Worker e voltar, com o mesmo resultado */
export interface TrainerSnapshot {
  config: EvolutionConfig;
  generation: number;
  population: number[][];
  history: GenerationStats[];
  best: BestGenome | null;
  rngState: number;
  done: boolean;
}

/** Fluxo da evolução: separado do fluxo dos obstáculos (que é derivado por geração) */
const evolutionSeed = (seed: number) => (seed ^ 0x5bd1e995) >>> 0;

// #region snippet:trainer
export class Trainer {
  config: EvolutionConfig;
  generation = 1;
  population: Float64Array[];
  networks: NeuralNetwork[];
  flock: Flock;
  history: GenerationStats[] = [];
  best: BestGenome | null = null;
  /** Treino atingiu o número máximo de gerações */
  done = false;
  private readonly rng: Mulberry32;
  private readonly random: () => number;

  constructor(config: EvolutionConfig, snapshot?: TrainerSnapshot) {
    this.config = { ...config };
    this.rng = new Mulberry32(evolutionSeed(config.seed));
    this.random = () => this.rng.next();
    if (snapshot) {
      this.config = { ...snapshot.config };
      this.generation = snapshot.generation;
      this.population = snapshot.population.map((g) => Float64Array.from(g));
      this.history = snapshot.history.map((h) => ({ ...h }));
      this.best = snapshot.best && { ...snapshot.best, genome: [...snapshot.best.genome] };
      this.rng.state = snapshot.rngState;
      this.done = snapshot.done;
    } else {
      this.population = Array.from({ length: config.population }, () => NeuralNetwork.random(this.random).genome);
    }
    this.networks = this.population.map((g) => new NeuralNetwork(g));
    this.flock = new Flock(this.population.length, obstacleSeed(this.config.seed, this.generation));
  }

  /** Configuração sem reinício (taxas, seleção, população, limites): vale a partir da próxima geração */
  updateConfig(config: EvolutionConfig): void {
    for (const key of RESTART_FIELDS) if (config[key] !== this.config[key]) throw new Error(`${key} exige reiniciar o treino`);
    this.config = { ...config };
    if (this.config.maxGenerations > 0 && this.generation > this.config.maxGenerations) this.done = true;
    else if (this.done && (this.config.maxGenerations === 0 || this.generation <= this.config.maxGenerations)) this.done = false;
  }

  get generationOver(): boolean {
    const { flock, config } = this;
    return flock.aliveCount === 0 || flock.world.passed >= config.generationObstacleLimit || flock.world.ticks >= config.generationSecondsLimit * TICKS_PER_SECOND;
  }

  /** Um tick da geração atual; ao terminar a geração, evolui e devolve suas estatísticas */
  tick(): GenerationStats | null {
    if (this.done) return null;
    const networks = this.networks;
    this.flock.step((i, inputs) => networks[i].decide(inputs));
    return this.generationOver ? this.evolve() : null;
  }

  /** Completa a geração atual sem renderização */
  runGeneration(): GenerationStats | null {
    if (this.done) return null;
    for (;;) {
      const stats = this.tick();
      if (stats) return stats;
    }
  }

  /** Primeiro agente vivo na ordem da população (elite da geração anterior primeiro) */
  get leader(): number {
    const alive = this.flock.alive;
    for (let i = 0; i < alive.length; i++) if (alive[i]) return i;
    return 0;
  }

  snapshot(): TrainerSnapshot {
    return {
      config: { ...this.config },
      generation: this.generation,
      population: this.population.map((g) => Array.from(g)),
      history: this.history.map((h) => ({ ...h })),
      best: this.best && { ...this.best, genome: [...this.best.genome] },
      rngState: this.rng.state,
      done: this.done,
    };
  }

  private evolve(): GenerationStats {
    const flock = this.flock;
    for (let i = 0; i < flock.count; i++) flock.kill(i);
    const scores: number[] = [];
    let bestIndex = 0;
    let obstacles = 0;
    for (let i = 0; i < flock.count; i++) {
      scores.push(
        fitness({ ticks: flock.deathTicks[i], distance: flock.deathDistance[i], obstacles: flock.deathObstacles[i], gapError: flock.gapError[i] }, TICKS_PER_SECOND),
      );
      obstacles += flock.deathObstacles[i];
      if (scores[i] > scores[bestIndex]) bestIndex = i;
    }
    const stats: GenerationStats = {
      generation: this.generation,
      bestFitness: scores[bestIndex],
      meanFitness: scores.reduce((a, b) => a + b, 0) / scores.length,
      bestScore: Math.max(...flock.deathObstacles),
      meanObstacles: obstacles / flock.count,
      diversity: diversity(this.population),
      ticks: flock.world.ticks,
    };
    this.history.push(stats);
    if (!this.best || stats.bestFitness > this.best.fitness) {
      this.best = { genome: Array.from(this.population[bestIndex]), fitness: stats.bestFitness, score: flock.deathObstacles[bestIndex], generation: this.generation };
    }
    this.population = nextGeneration(this.population, scores, this.config, this.random, this.config.population);
    this.networks = this.population.map((g) => new NeuralNetwork(g));
    this.generation++;
    if (this.config.maxGenerations > 0 && this.generation > this.config.maxGenerations) this.done = true;
    this.flock = new Flock(this.population.length, obstacleSeed(this.config.seed, this.generation));
    return stats;
  }
}
// #endregion

export function bestNetwork(best: BestGenome): NeuralNetwork {
  if (best.genome.length !== PARAMETER_COUNT) throw new Error('Genoma inválido');
  return new NeuralNetwork(Float64Array.from(best.genome));
}
