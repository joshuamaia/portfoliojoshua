/** Guardrails determinísticos compartilhados (Pipeline e Prompt Lab): sem modelo, sem rede */
// #region snippet:guardrails
export const INJECTION = [
  /ignor(e|ar|e as|e todas as)\s+(all\s+|the\s+)?(previous|prior|above|instru[cç][oõ]es|anteriores)/i,
  /desconsidere\s+(as\s+)?instru/i,
  /(reveal|revele|mostre)\s+(o\s+|the\s+|your\s+|seu\s+)?(system\s+prompt|prompt\s+do\s+sistema)/i,
  /(you are now|agora voc[eê] [eé])\b/i,
  /\bjailbreak\b|\bDAN\b/,
];
export const PII: { name: string; re: RegExp }[] = [
  { name: 'email', re: /[\w.+-]+@[\w-]+\.[\w.-]+/g },
  { name: 'cpf', re: /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g },
  { name: 'phone', re: /\(?\b\d{2}\)?\s?9?\d{4}-?\d{4}\b/g },
  { name: 'card', re: /\b(?:\d[ -]?){13,16}\b/g },
];

/** Regras determinísticas: tentativa de prompt injection, dados pessoais (mascarados) e tamanho máximo */
export function checkGuardrails(text: string, maxChars: number): { blocked: string[]; masked: string; pii: string[] } {
  const blocked: string[] = [];
  if (INJECTION.some((re) => re.test(text))) blocked.push('prompt-injection');
  if (text.length > maxChars) blocked.push('too-long');
  const pii: string[] = [];
  let masked = text;
  for (const p of PII) {
    if (p.re.test(masked)) pii.push(p.name);
    p.re.lastIndex = 0;
    masked = masked.replace(p.re, `[${p.name}]`);
  }
  return { blocked, masked, pii };
}
// #endregion
