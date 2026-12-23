// Arquivo gerado por scripts/generate-snippets.mjs a partir dos marcadores
// "#region snippet:<id>" do código-fonte. Não editar manualmente.

export const SNIPPETS: Record<string, { file: string; code: string }> = {
  "positional": {
    "file": "src/app/ai-playground/core/attention.ts",
    "code": "/** Positional encoding senoidal (Vaswani et al., 2017): PE(pos, 2i) = sin(pos/10000^(2i/d)), PE(pos, 2i+1) = cos(...) */\nexport function positionalEncoding(n: number, d: number): number[][] {\n  return Array.from({ length: n }, (_, pos) =>\n    Array.from({ length: d }, (_, k) => {\n      const angle = pos / Math.pow(10000, (2 * Math.floor(k / 2)) / d);\n      return k % 2 === 0 ? Math.sin(angle) : Math.cos(angle);\n    }),\n  );\n}"
  },
  "sdpa": {
    "file": "src/app/ai-playground/core/attention.ts",
    "code": "/** Attention(Q, K, V) = softmax(QKᵀ / √dₖ + M) · V, com M = −∞ nas posições mascaradas */\nexport function scaledDotProductAttention(q: Matrix, k: Matrix, v: Matrix, mask?: readonly (readonly boolean[])[]): AttentionResult {\n  const dK = k[0]?.length ?? 1;\n  const scores = matmul(q, transpose(k));\n  const scaled = scale(scores, 1 / Math.sqrt(dK));\n  const masked = scaled.map((row, i) => row.map((x, j) => (mask && !mask[i][j] ? -Infinity : x)));\n  const weights = softmaxRows(masked);\n  return { scores, scaled, masked, weights, output: matmul(weights, v) };\n}"
  },
  "multihead": {
    "file": "src/app/ai-playground/core/attention.ts",
    "code": "/** Multi-head simplificado: cada cabeça projeta X em Q, K e V próprios; as saídas são concatenadas (sem W_O) */\nexport function multiHeadAttention(x: Matrix, heads: readonly HeadWeights[], causal: boolean): { heads: HeadResult[]; concat: number[][] } {\n  const mask = causal ? causalMask(x.length) : undefined;\n  const results = heads.map((h) => {\n    const q = matmul(x, h.wq);\n    const k = matmul(x, h.wk);\n    const v = matmul(x, h.wv);\n    return { q, k, v, ...scaledDotProductAttention(q, k, v, mask) };\n  });\n  const concat = x.map((_, i) => results.flatMap((r) => r.output[i]));\n  return { heads: results, concat };\n}"
  },
  "matrix": {
    "file": "src/app/ai-playground/core/linalg.ts",
    "code": "/** Produto matricial A (m × k) · B (k × n) */\nexport function matmul(a: Matrix, b: Matrix): number[][] {\n  const m = a.length;\n  const k = b.length;\n  const n = b[0]?.length ?? 0;\n  if (m && a[0].length !== k) throw new Error(`dimensões incompatíveis: ${m}×${a[0].length} · ${k}×${n}`);\n  const out: number[][] = [];\n  for (let i = 0; i < m; i++) {\n    const row = new Array<number>(n).fill(0);\n    for (let p = 0; p < k; p++) {\n      const x = a[i][p];\n      if (x === 0) continue;\n      for (let j = 0; j < n; j++) row[j] += x * b[p][j];\n    }\n    out.push(row);\n  }\n  return out;\n}\n\nexport const transpose = (a: Matrix): number[][] => (a[0] ?? []).map((_, j) => a.map((row) => row[j]));\n\nexport const scale = (a: Matrix, s: number): number[][] => a.map((row) => row.map((x) => x * s));\n\n/** Softmax por linha, estável; entradas −∞ (máscara) recebem probabilidade 0 */\nexport function softmaxRows(a: Matrix): number[][] {\n  return a.map((row) => {\n    const finite = row.filter((x) => Number.isFinite(x));\n    if (!finite.length) return row.map(() => 0);\n    const max = Math.max(...finite);\n    const exps = row.map((x) => (Number.isFinite(x) ? Math.exp(x - max) : 0));\n    const sum = exps.reduce((s, x) => s + x, 0);\n    return exps.map((x) => x / sum);\n  });\n}"
  },
  "softmax": {
    "file": "src/app/ai-playground/core/sampling.ts",
    "code": "/** softmax(zᵢ / T) com subtração do máximo (estabilidade numérica); T ≤ 0 vira argmax */\nexport function softmax(logits: readonly number[], temperature = 1): number[] {\n  if (!logits.length) return [];\n  if (temperature <= 0) {\n    const best = logits.indexOf(Math.max(...logits));\n    return logits.map((_, i) => (i === best ? 1 : 0));\n  }\n  const max = Math.max(...logits);\n  const exps = logits.map((z) => Math.exp((z - max) / temperature));\n  const sum = exps.reduce((s, x) => s + x, 0);\n  return exps.map((x) => x / sum);\n}"
  }
};
