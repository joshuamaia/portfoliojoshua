// Arquivo gerado por scripts/generate-snippets.mjs a partir dos marcadores
// "#region snippet:<id>" do código-fonte. Não editar manualmente.

export const SNIPPETS: Record<string, { file: string; code: string }> = {
  "softmax": {
    "file": "src/app/ai-playground/core/sampling.ts",
    "code": "/** softmax(zᵢ / T) com subtração do máximo (estabilidade numérica); T ≤ 0 vira argmax */\nexport function softmax(logits: readonly number[], temperature = 1): number[] {\n  if (!logits.length) return [];\n  if (temperature <= 0) {\n    const best = logits.indexOf(Math.max(...logits));\n    return logits.map((_, i) => (i === best ? 1 : 0));\n  }\n  const max = Math.max(...logits);\n  const exps = logits.map((z) => Math.exp((z - max) / temperature));\n  const sum = exps.reduce((s, x) => s + x, 0);\n  return exps.map((x) => x / sum);\n}"
  },
  "filters": {
    "file": "src/app/ai-playground/core/sampling.ts",
    "code": "/** Aplica temperatura, depois Top-K (os k mais prováveis) e Top-P (o menor prefixo com massa ≥ p) */\nexport function distribution(logits: readonly number[], config: SamplingConfig): Distribution {\n  const base = softmax(logits, config.temperature);\n  const order = base.map((_, i) => i).sort((a, b) => base[b] - base[a] || a - b);\n  const removedBy: Removal[] = base.map(() => null);\n  const k = config.topK > 0 ? Math.min(config.topK, base.length) : base.length;\n  order.slice(k).forEach((i) => (removedBy[i] = 'top-k'));\n  let mass = 0;\n  for (const i of config.topP < 1 ? order.slice(0, k) : []) {\n    if (mass >= config.topP - 1e-12) removedBy[i] = 'top-p';\n    else mass += base[i];\n  }\n  const keptMass = base.reduce((s, p, i) => (removedBy[i] ? s : s + p), 0);\n  const probs = base.map((p, i) => (removedBy[i] || keptMass === 0 ? 0 : p / keptMass));\n  return { base, probs, removedBy, kept: removedBy.filter((r) => r === null).length, entropy: entropy(probs) };\n}"
  },
  "sample": {
    "file": "src/app/ai-playground/core/sampling.ts",
    "code": "/** Amostragem por transformada inversa: sorteia u ∈ [0, 1) e acumula até ultrapassar u */\nexport function sample(probs: readonly number[], random: () => number): number {\n  const u = random();\n  let acc = 0;\n  let last = -1;\n  for (let i = 0; i < probs.length; i++) {\n    if (probs[i] <= 0) continue;\n    acc += probs[i];\n    last = i;\n    if (u < acc) return i;\n  }\n  return last;\n}"
  }
};
