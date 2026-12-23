import { DEMO_SPEEDS, DEMO_TOPICS, chooseDemo } from './llm.demo';
import { TEXT } from './llm.content';

describe('LLM Lab: modo demonstrativo', () => {
  it('escolhe o tema por palavra-chave, sem diferenciar acentos e maiúsculas', () => {
    expect(chooseDemo('O que é um LLM?', 1, 1, 1).topic).toBe('llm');
    expect(chooseDemo('Como funciona a QUANTIZAÇÃO q4?', 1, 1, 1).topic).toBe('quantization');
    expect(chooseDemo('Does my browser support WebGPU?', 1, 1, 1).topic).toBe('webgpu');
    expect(chooseDemo('Explique RAG', 1, 1, 1).topic).toBe('rag');
    expect(chooseDemo('Qual a capital da Austrália?', 1, 1, 1).topic).toBe('default');
    expect(chooseDemo('', 1, 1, 1).topic).toBe('default');
    // palavra-chave precisa ser uma palavra inteira
    expect(chooseDemo('ragu de carne', 1, 1, 1).topic).toBe('default');
  });

  it('é determinístico com a mesma semente e o texto corresponde à variante sorteada', () => {
    for (let seed = 0; seed < 20; seed++) {
      const a = chooseDemo('webgpu', 1.2, 1, seed);
      expect(chooseDemo('webgpu', 1.2, 1, seed)).toEqual(a);
      const topic = DEMO_TOPICS.find((t) => t.id === a.topic)!;
      expect(a.text).toBe(topic.variants[a.variant]);
      expect(a.variant).toBeGreaterThanOrEqual(0);
      expect(a.variant).toBeLessThan(3);
    }
    const variants = new Set(Array.from({ length: 50 }, (_, s) => chooseDemo('webgpu', 2, 1, s).variant));
    expect(variants.size).toBeGreaterThan(1);
  });

  it('temperatura 0 ou Top-P baixo fixam a variante mais provável; probabilidades somam 1', () => {
    for (let seed = 0; seed < 10; seed++) {
      const greedy = chooseDemo('llm', 0, 1, seed);
      expect(greedy.variant).toBe(0);
      expect(greedy.probs).toEqual([1, 0, 0]);
      expect(chooseDemo('llm', 1, 0.1, seed).variant).toBe(0);
    }
    const p = chooseDemo('llm', 1, 1, 3).probs;
    expect(Math.abs(p.reduce((s, x) => s + x, 0) - 1)).toBeLessThan(1e-12);
    expect(p[0]).toBeGreaterThan(p[1]);
    expect(p[1]).toBeGreaterThan(p[2]);
  });

  it('todas as variantes existem nos dois idiomas e a resposta padrão se identifica como simulada', () => {
    expect(DEMO_TOPICS[DEMO_TOPICS.length - 1].id).toBe('default');
    for (const t of DEMO_TOPICS) {
      expect(t.variants.length).withContext(t.id).toBe(3);
      for (const v of t.variants) {
        expect(v.pt.length).toBeGreaterThan(0);
        expect(v.en.length).toBeGreaterThan(0);
      }
    }
    const fallback = DEMO_TOPICS[DEMO_TOPICS.length - 1].variants[0];
    expect(fallback.pt).toContain('simulada');
    expect(fallback.en).toContain('simulated');
    expect(TEXT.simulatedTag.pt).toContain('Simulado');
    expect(TEXT.simulatedTag.en).toContain('Simulated');
    expect(TEXT.demoNote.pt).toContain('Nenhum modelo é executado');
    expect(TEXT.demoNote.en).toContain('No model is run');
  });

  it('velocidades simuladas são crescentes e positivas', () => {
    expect([...DEMO_SPEEDS]).toEqual([...DEMO_SPEEDS].sort((a, b) => a - b));
    expect(DEMO_SPEEDS.every((s) => s > 0)).toBeTrue();
  });
});
