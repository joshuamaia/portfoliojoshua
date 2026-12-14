import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { STORAGE_PREFIX } from '../../core/game-storage.service';
import { Mulberry32, seededRng } from '../../core/random';
import { DEFAULT_CONFIG, EvolutionConfig, OBSTACLES, PARAMETER_COUNT, PHYSICS, WEIGHT_LIMIT, WORLD, isValidConfig } from './neural-flight.config';
import { NEURAL_FLIGHT_CONTENT } from './neural-flight.content';
import { NeuralFlightComponent } from './neural-flight.component';
import { diversity, fitness, gaussian, mutate, nextGeneration, rouletteSelect, tournamentSelect, uniformCrossover } from './neural-flight.genetics';
import { LAYOUT, NeuralNetwork, matVecAdd, sigmoid } from './neural-flight.network';
import { MAX_FILE_SIZE, parseNetworkFile, toFile } from './neural-flight.serializer';
import { Flock, Trainer } from './neural-flight.simulation';
import { SNIPPETS } from './neural-flight.snippets';
import { FlightWorld, collides, integrate, obstacleSeed, sense } from './neural-flight.world';

const config = (extra: Partial<EvolutionConfig> = {}): EvolutionConfig => ({ ...DEFAULT_CONFIG, ...extra });

describe('Voo Neural — rede neural', () => {
  it('tem 57 parâmetros (5×8 + 8 + 8×1 + 1)', () => {
    expect(PARAMETER_COUNT).toBe(57);
    expect(LAYOUT).toEqual({ w1: 0, b1: 40, w2: 48, b2: 56 });
  });

  it('multiplica matriz × vetor com viés', () => {
    const w = Float64Array.from([1, 2, 3, 4, 5, 6]);
    const b = Float64Array.from([0.5, -1]);
    expect(Array.from(matVecAdd(w, 0, 2, 3, [1, 0, -1], b, 0, new Float64Array(2)))).toEqual([1 - 3 + 0.5, 4 - 6 - 1]);
    expect(sigmoid(0)).toBe(0.5);
  });

  it('forward aplica tanh na camada oculta e sigmoide na saída', () => {
    const genome = new Float64Array(PARAMETER_COUNT);
    genome[LAYOUT.w1] = 1; // oculto 0 ← entrada 0
    genome[LAYOUT.w2] = 2; // saída ← oculto 0
    genome[LAYOUT.b2] = -0.5;
    const network = new NeuralNetwork(genome);
    const out = network.forward([0.3, 0, 0, 0, 0]);
    expect(network.hidden[0]).toBeCloseTo(Math.tanh(0.3), 12);
    expect(out).toBeCloseTo(sigmoid(2 * Math.tanh(0.3) - 0.5), 12);
    expect(network.decide([0.3, 0, 0, 0, 0])).toBe(out > 0.5);
  });

  it('inicialização de Xavier dentro dos limites e vieses em zero', () => {
    const net = NeuralNetwork.random(seededRng(1));
    const limit1 = Math.sqrt(6 / 13);
    const limit2 = Math.sqrt(6 / 9);
    for (let i = LAYOUT.w1; i < LAYOUT.b1; i++) expect(Math.abs(net.genome[i])).toBeLessThanOrEqual(limit1);
    for (let i = LAYOUT.w2; i < LAYOUT.b2; i++) expect(Math.abs(net.genome[i])).toBeLessThanOrEqual(limit2);
    for (let i = LAYOUT.b1; i < LAYOUT.w2; i++) expect(net.genome[i]).toBe(0);
  });

  it('serializa, desserializa e clona sem compartilhar memória', () => {
    const net = NeuralNetwork.random(seededRng(2));
    const data = net.serialize();
    expect(data.weights.map((w) => w.length)).toEqual([40, 8]);
    expect(data.biases.map((b) => b.length)).toEqual([8, 1]);
    const copy = NeuralNetwork.deserialize(data);
    expect(Array.from(copy.genome)).toEqual(Array.from(net.genome));
    const clone = net.clone();
    clone.genome[0] += 1;
    expect(clone.genome[0]).not.toBe(net.genome[0]);
    expect(() => new NeuralNetwork(new Float64Array(10))).toThrowError(/57/);
  });
});

describe('Voo Neural — algoritmo genético', () => {
  it('aptidão segue a fórmula documentada', () => {
    expect(fitness({ ticks: 120, distance: 300, obstacles: 2, gapError: 0 }, 60)).toBeCloseTo(2 + 3 + 50 + 5, 10);
    expect(fitness({ ticks: 0, distance: 0, obstacles: 0, gapError: WORLD.height * 2 }, 60)).toBe(0);
  });

  it('torneio escolhe o melhor entre os sorteados', () => {
    const scores = [1, 9, 3, 7];
    expect(tournamentSelect(scores, 50, seededRng(3))).toBe(1);
    const seq = [0, 0.99];
    let i = 0;
    expect(tournamentSelect(scores, 2, () => seq[i++])).toBe(3);
  });

  it('roleta é proporcional e trata zero, negativos e inválidos', () => {
    const counts = [0, 0, 0, 0];
    const rng = seededRng(4);
    for (let k = 0; k < 20000; k++) counts[rouletteSelect([1, 3, -5, NaN], rng)]++;
    expect(counts[2] + counts[3]).toBe(0);
    expect(counts[1] / counts[0]).toBeGreaterThan(2.6);
    expect(counts[1] / counts[0]).toBeLessThan(3.4);
    // Soma zero: escolha uniforme, sem erro
    const zero = [0, 0, 0, 0];
    for (let k = 0; k < 4000; k++) zero[rouletteSelect([0, -1, Infinity, NaN], rng)]++;
    expect(zero.every((c) => c > 800)).toBeTrue();
  });

  it('cruzamento uniforme usa genes de um dos pais em cada posição', () => {
    const a = new Float64Array(PARAMETER_COUNT).fill(1);
    const b = new Float64Array(PARAMETER_COUNT).fill(-1);
    const child = uniformCrossover(a, b, seededRng(5));
    expect(child.every((g) => g === 1 || g === -1)).toBeTrue();
    expect(child.some((g) => g === 1) && child.some((g) => g === -1)).toBeTrue();
  });

  it('mutação respeita taxa, limite e valores finitos', () => {
    const genome = new Float64Array(PARAMETER_COUNT).fill(0.5);
    expect(Array.from(mutate(new Float64Array(genome), 0, 1, seededRng(6)))).toEqual(Array.from(genome));
    const strong = mutate(new Float64Array(genome), 1, 100, seededRng(6));
    expect(strong.every((g) => Number.isFinite(g) && Math.abs(g) <= WEIGHT_LIMIT)).toBeTrue();
    expect(strong.some((g) => Math.abs(g) === WEIGHT_LIMIT)).toBeTrue();
  });

  it('gaussiana tem média ~0 e desvio ~1', () => {
    const rng = seededRng(7);
    const xs = Array.from({ length: 20000 }, () => gaussian(rng));
    const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
    const sd = Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / xs.length);
    expect(Math.abs(mean)).toBeLessThan(0.03);
    expect(Math.abs(sd - 1)).toBeLessThan(0.03);
  });

  it('elitismo copia os melhores sem mutação e mantém o tamanho', () => {
    const rng = seededRng(8);
    const population = Array.from({ length: 100 }, () => NeuralNetwork.random(rng).genome);
    const scores = population.map((_, i) => i);
    const next = nextGeneration(population, scores, config({ mutationRate: 1, mutationStrength: 1 }), rng);
    expect(next.length).toBe(100);
    for (let k = 0; k < 5; k++) expect(Array.from(next[k])).toEqual(Array.from(population[99 - k]));
    expect(next[5]).not.toBe(population[94]);
    expect(nextGeneration(population, scores, config(), rng, 40).length).toBe(40);
  });

  it('diversidade é 0 para população idêntica e cresce com a dispersão', () => {
    const genome = NeuralNetwork.random(seededRng(9)).genome;
    expect(diversity([genome, new Float64Array(genome), new Float64Array(genome)])).toBeCloseTo(0, 12);
    const a = new Float64Array(PARAMETER_COUNT).fill(1);
    const b = new Float64Array(PARAMETER_COUNT).fill(-1);
    expect(diversity([a, b])).toBeCloseTo(1, 12);
  });
});

describe('Voo Neural — mundo e física', () => {
  it('a mesma semente gera os mesmos portais; o fluxo independe dos agentes', () => {
    const a = new FlightWorld(new Mulberry32(11));
    const b = new FlightWorld(new Mulberry32(11));
    for (let i = 0; i < 2000; i++) {
      a.step();
      b.step();
    }
    expect(JSON.stringify(a.obstacles)).toBe(JSON.stringify(b.obstacles));
    expect(obstacleSeed(1, 1)).not.toBe(obstacleSeed(1, 2));
    expect(obstacleSeed(1, 1)).toBe(obstacleSeed(1, 1));
  });

  it('aberturas respeitam margens, tamanho mínimo e variação máxima', () => {
    const world = new FlightWorld(new Mulberry32(12));
    const seen: { top: number; bottom: number }[] = [];
    for (let i = 0; i < 20000; i++) {
      world.step();
      const last = world.obstacles[world.obstacles.length - 1];
      if (seen.length === last.index) seen.push({ top: last.gapTop, bottom: last.gapBottom });
    }
    expect(seen.length).toBeGreaterThan(50);
    seen.forEach((g, i) => {
      expect(g.top).toBeGreaterThanOrEqual(OBSTACLES.margin - 1e-9);
      expect(g.bottom).toBeLessThanOrEqual(WORLD.height - OBSTACLES.margin + 1e-9);
      expect(g.bottom - g.top).toBeGreaterThanOrEqual(OBSTACLES.gapMin - 1e-9);
      if (i) expect(Math.abs((g.top + g.bottom) / 2 - (seen[i - 1].top + seen[i - 1].bottom) / 2)).toBeLessThanOrEqual(OBSTACLES.maxShift + 1e-9);
    });
    expect(world.speed).toBeLessThanOrEqual(OBSTACLES.speedMax);
  });

  it('impulso respeita o intervalo mínimo; a gravidade limita a queda', () => {
    const body = { y: 200, vy: 0, cooldown: 0 };
    expect(integrate(body, true)).toBeTrue();
    expect(body.vy).toBeLessThan(0);
    expect(integrate(body, true)).toBeFalse();
    for (let i = 0; i < PHYSICS.minFlapTicks; i++) integrate(body, false);
    expect(integrate(body, true)).toBeTrue();
    const falling = { y: 0, vy: 0, cooldown: 0 };
    for (let i = 0; i < 300; i++) integrate(falling, false);
    expect(falling.vy).toBe(PHYSICS.maxFall);
  });

  it('colide com bordas e com os pilares, mas não dentro da abertura', () => {
    const world = new FlightWorld(new Mulberry32(13));
    const gate = world.obstacles[0];
    gate.x = PHYSICS.gliderX - 10;
    const center = (gate.gapTop + gate.gapBottom) / 2;
    expect(collides(world, center)).toBeFalse();
    expect(collides(world, gate.gapTop)).toBeTrue();
    expect(collides(world, gate.gapBottom + 5)).toBeTrue();
    expect(collides(world, 5)).toBeTrue();
    expect(collides(world, WORLD.height - 5)).toBeTrue();
  });

  it('sensores ficam normalizados', () => {
    const world = new FlightWorld(new Mulberry32(14));
    const out = new Float64Array(5);
    for (const [y, vy] of [
      [12, -420],
      [280, 0],
      [548, 600],
    ]) {
      sense(world, y, vy, out);
      expect(out.every((v) => v >= -1 && v <= 1)).withContext(`${y}`).toBeTrue();
    }
  });
});

describe('Voo Neural — simulação e treino', () => {
  it('todos os agentes de uma geração enfrentam o mesmo mundo', () => {
    const flock = new Flock(10, 21);
    flock.step(() => false);
    expect(flock.world.obstacles.length).toBeGreaterThan(0);
    expect(new Set(Array.from(flock.y)).size).toBe(1);
  });

  it('é reproduzível: mesma semente, mesmo histórico', () => {
    const run = (seed: number) => {
      const trainer = new Trainer(config({ population: 30, seed, generationObstacleLimit: 10 }));
      for (let g = 0; g < 4; g++) trainer.runGeneration();
      return JSON.stringify(trainer.history);
    };
    expect(run(5)).toBe(run(5));
    expect(run(5)).not.toBe(run(6));
  });

  it('continuar a partir do snapshot (Web Worker) dá o mesmo resultado que seguir direto', () => {
    const cfg = config({ population: 30, seed: 9, generationObstacleLimit: 10 });
    const direct = new Trainer(cfg);
    for (let g = 0; g < 5; g++) direct.runGeneration();

    const first = new Trainer(cfg);
    for (let g = 0; g < 2; g++) first.runGeneration();
    // Interrompe no meio de uma geração: o snapshot recomeça a geração atual
    for (let i = 0; i < 50; i++) first.tick();
    const resumed = new Trainer(cfg, JSON.parse(JSON.stringify(first.snapshot())));
    for (let g = 0; g < 3; g++) resumed.runGeneration();
    expect(JSON.stringify(resumed.history)).toBe(JSON.stringify(direct.history));
    expect(resumed.best).toEqual(direct.best);
  });

  it('a geração termina no limite de portais ou de tempo', () => {
    const trainer = new Trainer(config({ population: 10, generationSecondsLimit: 5 }));
    const stats = trainer.runGeneration()!;
    expect(stats.ticks).toBeLessThanOrEqual(5 * 60);
    expect(trainer.generation).toBe(2);
  });

  it('para no número máximo de gerações', () => {
    const trainer = new Trainer(config({ population: 10, maxGenerations: 2, generationSecondsLimit: 5 }));
    trainer.runGeneration();
    trainer.runGeneration();
    expect(trainer.done).toBeTrue();
    expect(trainer.runGeneration()).toBeNull();
    trainer.updateConfig({ ...trainer.config, maxGenerations: 3 });
    expect(trainer.done).toBeFalse();
  });

  it('mudança de população vale na próxima geração; mudança de semente exige reinício', () => {
    const trainer = new Trainer(config({ population: 20, generationSecondsLimit: 5 }));
    trainer.updateConfig({ ...trainer.config, population: 30 });
    expect(trainer.flock.count).toBe(20);
    trainer.runGeneration();
    expect(trainer.population.length).toBe(30);
    expect(() => trainer.updateConfig({ ...trainer.config, seed: 1 })).toThrowError(/seed/);
  });

  it('aprende: o melhor resultado melhora em relação à primeira geração (semente 2026)', () => {
    const trainer = new Trainer(config({ maxGenerations: 20 }));
    while (!trainer.done) trainer.runGeneration();
    const history = trainer.history;
    const first = history[0];
    const bestLater = Math.max(...history.slice(10).map((h) => h.bestScore));
    expect(bestLater).toBeGreaterThan(first.bestScore * 5);
    expect(history[19].meanFitness).toBeGreaterThan(first.meanFitness);
    expect(history.every((h) => Number.isFinite(h.diversity) && h.diversity > 0)).toBeTrue();
  });
});

describe('Voo Neural — exportação e importação', () => {
  const network = NeuralNetwork.random(seededRng(31));
  const file = () => toFile(network, { config: DEFAULT_CONFIG, fitness: 123.4, score: 12, generation: 7, date: new Date('2026-12-01T00:00:00Z') });

  it('exporta e importa a mesma rede', () => {
    const result = parseNetworkFile(JSON.stringify(file()));
    expect(result.ok).toBeTrue();
    if (result.ok) {
      expect(Array.from(result.network.genome)).toEqual(Array.from(network.genome));
      expect(result.file.generation).toBe(7);
      expect(result.file.seed).toBe(DEFAULT_CONFIG.seed);
    }
  });

  it('rejeita arquivos inválidos com o motivo correto', () => {
    const cases: [unknown, string][] = [
      ['{oops', 'json'],
      [[1, 2], 'format'],
      [{ ...file(), format: 'outro' }, 'format'],
      [{ ...file(), version: 2 }, 'version'],
      [{ ...file(), architecture: { layers: [5, 16, 1], activations: ['tanh', 'sigmoid'] } }, 'architecture'],
      [{ ...file(), weights: [file().weights[0].slice(1), file().weights[1]] }, 'dimensions'],
      [{ ...file(), biases: [file().biases[0], [1, 2]] }, 'dimensions'],
      [{ ...file(), weights: [[...file().weights[0].slice(1), 'x'], file().weights[1]] }, 'values'],
      [{ ...file(), weights: [[...file().weights[0].slice(1), 1e6], file().weights[1]] }, 'values'],
      [{ ...file(), fitness: 'muito' }, 'metadata'],
      [{ ...file(), config: { ...DEFAULT_CONFIG, population: -1 } }, 'metadata'],
      [{ ...file(), date: 'ontem' }, 'metadata'],
    ];
    for (const [data, error] of cases) {
      const text = typeof data === 'string' ? data : JSON.stringify(data);
      const result = parseNetworkFile(text);
      expect(result.ok ? 'ok' : result.error).withContext(text.slice(0, 60)).toBe(error);
    }
    // JSON não aceita NaN/Infinity: chegam como null e são rejeitados
    const withNull = JSON.stringify(file()).replace(/"weights":\[\[[^,]+/, '"weights":[[null');
    expect(parseNetworkFile(withNull)).toEqual({ ok: false, error: 'values' });
    expect(parseNetworkFile(' '.repeat(MAX_FILE_SIZE + 1))).toEqual({ ok: false, error: 'size' });
  });

  it('valida a configuração', () => {
    expect(isValidConfig(DEFAULT_CONFIG)).toBeTrue();
    expect(isValidConfig({ ...DEFAULT_CONFIG, selection: 'sorteio' })).toBeFalse();
    expect(isValidConfig({ ...DEFAULT_CONFIG, population: 10.5 })).toBeFalse();
    expect(isValidConfig({ ...DEFAULT_CONFIG, mutationRate: 2 })).toBeFalse();
  });
});

describe('Voo Neural — conteúdo', () => {
  it('todos os trechos do "Por trás do código" existem no código-fonte', () => {
    for (const ref of NEURAL_FLIGHT_CONTENT.behind.snippets) expect(SNIPPETS[ref.id]).withContext(ref.id).toBeDefined();
  });
});

describe('Voo Neural — componente', () => {
  const clear = () => Object.keys(localStorage).filter((k) => k.startsWith(STORAGE_PREFIX)).forEach((k) => localStorage.removeItem(k));

  beforeEach(() => {
    clear();
    TestBed.configureTestingModule({ imports: [NeuralFlightComponent], providers: [provideRouter([])] });
  });
  afterEach(clear);

  it('demonstração sem rede mostra a mensagem e não inicia', () => {
    const fixture = TestBed.createComponent(NeuralFlightComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.setMode('demo');
    component.start();
    expect(component.phase()).toBe('ready');
    expect(component.status()).toBe(component.t().noNetwork);
    fixture.destroy();
  });

  it('treina, salva a melhor rede e a demonstração usa uma cópia sem alterá-la', () => {
    const fixture = TestBed.createComponent(NeuralFlightComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.setMode('training');
    component.restartTraining({ ...DEFAULT_CONFIG, population: 20, generationSecondsLimit: 5 });
    component.finishGeneration();
    expect(component.history().length).toBe(1);
    expect(component.bestInfo()).not.toBeNull();
    component.saveBest();
    const saved = JSON.parse(localStorage.getItem(`${STORAGE_PREFIX}:neural-flight:best-network`)!);
    expect(parseNetworkFile(JSON.stringify(saved)).ok).toBeTrue();

    component.setMode('demo');
    component.loadSaved();
    component.stepOnce();
    component.stepOnce();
    const after = JSON.parse(localStorage.getItem(`${STORAGE_PREFIX}:neural-flight:best-network`)!);
    expect(after.weights).toEqual(saved.weights);
    expect(component.demoSource()).toBe('saved');
    fixture.destroy();
  });

  it('recorde humano fica separado dos resultados da IA', () => {
    const fixture = TestBed.createComponent(NeuralFlightComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.setMode('classic');
    // Sem impulsos, o planador cai e colide
    for (let i = 0; i < 200 && component.phase() !== 'over'; i++) component['update']();
    expect(component.phase()).toBe('over');
    expect(localStorage.getItem(`${STORAGE_PREFIX}:neural-flight:best:ai-demo`)).toBeNull();
    fixture.destroy();
  });

  it('persiste as opções de exibição', () => {
    const fixture = TestBed.createComponent(NeuralFlightComponent);
    fixture.detectChanges();
    fixture.componentInstance.toggleDisplay('hitboxes');
    fixture.destroy();
    expect(TestBed.createComponent(NeuralFlightComponent).componentInstance.showHitboxes()).toBeTrue();
  });
});
