import { EvolutionConfig, FITNESS_WEIGHTS, PARAMETER_COUNT, WEIGHT_LIMIT, WORLD } from './neural-flight.config';
import { Random } from './neural-flight.network';

/** Resultado de um agente ao fim da geração */
export interface AgentOutcome {
  ticks: number;
  distance: number;
  obstacles: number;
  /** |y − centro da abertura do próximo portal| no fim */
  gapError: number;
}

// #region snippet:fitness
export function fitness(outcome: AgentOutcome, ticksPerSecond: number): number {
  const w = FITNESS_WEIGHTS;
  const alignment = 1 - Math.min(1, outcome.gapError / WORLD.height);
  return (
    w.survivalPerSecond * (outcome.ticks / ticksPerSecond) +
    w.distancePerPixel * outcome.distance +
    w.perObstacle * outcome.obstacles +
    w.alignment * alignment
  );
}
// #endregion

// #region snippet:selection
/** Torneio: sorteia k indivíduos (com reposição) e escolhe o mais apto */
export function tournamentSelect(scores: readonly number[], size: number, random: Random): number {
  let best = Math.floor(random() * scores.length);
  for (let i = 1; i < size; i++) {
    const candidate = Math.floor(random() * scores.length);
    if (scores[candidate] > scores[best]) best = candidate;
  }
  return best;
}

/**
 * Roleta: probabilidade proporcional à aptidão. Valores negativos, NaN ou infinitos
 * contam como zero; se a soma for zero, a escolha é uniforme.
 */
export function rouletteSelect(scores: readonly number[], random: Random): number {
  let total = 0;
  for (const s of scores) if (Number.isFinite(s) && s > 0) total += s;
  if (total <= 0) return Math.floor(random() * scores.length);
  let ticket = random() * total;
  for (let i = 0; i < scores.length; i++) {
    const s = scores[i];
    if (!Number.isFinite(s) || s <= 0) continue;
    ticket -= s;
    if (ticket < 0) return i;
  }
  // Arredondamento de ponto flutuante: último indivíduo com aptidão positiva
  for (let i = scores.length - 1; i >= 0; i--) if (Number.isFinite(scores[i]) && scores[i] > 0) return i;
  return scores.length - 1;
}
// #endregion

// #region snippet:crossover
/** Cruzamento uniforme: cada gene vem de um dos pais com probabilidade 1/2 */
export function uniformCrossover(a: Float64Array, b: Float64Array, random: Random): Float64Array {
  const child = new Float64Array(a.length);
  for (let i = 0; i < a.length; i++) child[i] = random() < 0.5 ? a[i] : b[i];
  return child;
}
// #endregion

/** Normal padrão por Box-Muller (usa o mesmo fluxo aleatório, logo é reproduzível) */
export function gaussian(random: Random): number {
  let u = 0;
  while (u === 0) u = random();
  const v = random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

// #region snippet:mutation
/** Mutação gaussiana: cada gene, com probabilidade `rate`, recebe N(0, strength²); resultado limitado e finito */
export function mutate(genome: Float64Array, rate: number, strength: number, random: Random): Float64Array {
  for (let i = 0; i < genome.length; i++) {
    if (random() >= rate) continue;
    const value = genome[i] + gaussian(random) * strength;
    genome[i] = Number.isFinite(value) ? Math.max(-WEIGHT_LIMIT, Math.min(WEIGHT_LIMIT, value)) : 0;
  }
  return genome;
}
// #endregion

// #region snippet:next-generation
/**
 * Nova população: elite (os melhores, sem mutação) + filhos de dois pais
 * selecionados, cruzados e mutados. O tamanho da população pode mudar aqui
 * (configuração aplicada na geração seguinte).
 */
export function nextGeneration(population: readonly Float64Array[], scores: readonly number[], config: EvolutionConfig, random: Random, size = population.length): Float64Array[] {
  const order = scores.map((_, i) => i).sort((a, b) => scores[b] - scores[a] || a - b);
  const eliteCount = Math.min(size, Math.max(config.elitism > 0 ? 1 : 0, Math.round(size * config.elitism)));
  const next: Float64Array[] = order.slice(0, eliteCount).map((i) => new Float64Array(population[i]));
  const select = () => (config.selection === 'tournament' ? tournamentSelect(scores, config.tournamentSize, random) : rouletteSelect(scores, random));
  while (next.length < size) {
    const child = uniformCrossover(population[select()], population[select()], random);
    next.push(mutate(child, config.mutationRate, config.mutationStrength, random));
  }
  return next;
}
// #endregion

// #region snippet:diversity
/**
 * Diversidade genética: média, sobre os 57 genes, do desvio-padrão populacional de cada gene.
 * 0 = população idêntica; cresce com a dispersão dos pesos.
 */
export function diversity(population: readonly Float64Array[]): number {
  const n = population.length;
  if (n < 2) return 0;
  let total = 0;
  for (let g = 0; g < PARAMETER_COUNT; g++) {
    let mean = 0;
    for (const genome of population) mean += genome[g];
    mean /= n;
    let variance = 0;
    for (const genome of population) variance += (genome[g] - mean) ** 2;
    total += Math.sqrt(variance / n);
  }
  return total / PARAMETER_COUNT;
}
// #endregion
