/** Idioma curto usado nos textos gerados */
export type Lang = 'pt' | 'en';

export const SECTION_IDS = ['role', 'objective', 'context', 'instructions', 'constraints', 'examples', 'format'] as const;
export type SectionId = (typeof SECTION_IDS)[number];
export type PromptSections = Record<SectionId, string>;

export const PROMPT_LIMITS = { section: 4000, total: 16000, versions: 20, name: 60 } as const;

export const emptySections = (): PromptSections => ({ role: '', objective: '', context: '', instructions: '', constraints: '', examples: '', format: '' });

const HEADINGS: Record<Lang, Record<SectionId, string>> = {
  pt: { role: 'Papel', objective: 'Objetivo', context: 'Contexto', instructions: 'Instruções', constraints: 'Restrições', examples: 'Exemplos', format: 'Formato de saída' },
  en: { role: 'Role', objective: 'Objective', context: 'Context', instructions: 'Instructions', constraints: 'Constraints', examples: 'Examples', format: 'Output format' },
};
export const sectionHeading = (id: SectionId, lang: Lang) => HEADINGS[lang][id];

// #region snippet:assemble
/** Monta o prompt final: seções preenchidas, na ordem, com o contexto entre delimitadores (tratado como dado) */
export function assemblePrompt(sections: PromptSections, lang: Lang): string {
  const parts: string[] = [];
  for (const id of SECTION_IDS) {
    const text = sections[id].trim();
    if (!text) continue;
    const body = id === 'context' ? `<${lang === 'pt' ? 'contexto' : 'context'}>\n${text}\n</${lang === 'pt' ? 'contexto' : 'context'}>` : text;
    parts.push(`## ${HEADINGS[lang][id]}\n${body}`);
  }
  return parts.join('\n\n');
}
// #endregion

export type IssueCode =
  | 'missing'
  | 'vague-objective'
  | 'ambiguous-terms'
  | 'no-constraints'
  | 'unmeasurable-constraints'
  | 'no-format'
  | 'unknown-format'
  | 'conflict'
  | 'long-instructions'
  | 'few-shot'
  | 'undelimited-context'
  | 'injection'
  | 'too-long';

export interface PromptIssue {
  code: IssueCode;
  severity: 'high' | 'medium' | 'low';
  section: SectionId | null;
  /** Termos ou pares que dispararam a regra (exibidos como evidência) */
  evidence: string[];
}

export interface PromptScores {
  clarity: number;
  structure: number;
  specificity: number;
  context: number;
}

export interface PromptAnalysis {
  issues: PromptIssue[];
  scores: PromptScores;
  filled: SectionId[];
  words: number;
}

/** Peso de cada seção no indicador de estrutura (soma 100) */
export const SECTION_WEIGHTS: Record<SectionId, number> = { objective: 20, instructions: 20, format: 15, context: 15, role: 10, constraints: 10, examples: 10 };
const MISSING_SEVERITY: Record<SectionId, PromptIssue['severity']> = { objective: 'high', instructions: 'high', format: 'medium', context: 'medium', role: 'low', constraints: 'low', examples: 'low' };

/** Palavras vagas: não dizem ao modelo o que é “bom”, “melhor” ou “alguns” */
// As duas listas valem para qualquer prompt: termos que são palavras comuns no outro idioma ficam de fora (ex.: "some" = verbo somar; "legal" = jurídico em inglês)
export const VAGUE_TERMS = [
  'algo', 'alguma coisa', 'coisa', 'coisas', 'alguns', 'algumas', 'talvez', 'etc', 'melhor', 'bom', 'boa', 'adequado', 'adequada', 'apropriado', 'se possível', 'quando necessário', 'de alguma forma', 'mais ou menos', 'rápido',
  'something', 'stuff', 'things', 'maybe', 'better', 'good', 'nice', 'appropriate', 'proper', 'if possible', 'as needed', 'somehow', 'kind of', 'quickly',
];

const FORMAT_WORDS = /\b(json|yaml|csv|xml|markdown|tabela|table|lista|list|bullets?|t[oó]picos|se[cç][oõ]es|sections|par[aá]grafos?|paragraphs?|c[oó]digo|code|diff|schema|campos|fields|colunas|columns)\b/i;
const NUMBER = /\d/;

/** Pares de instruções que se contradizem quando aparecem juntas */
const CONFLICTS: [RegExp, RegExp, string][] = [
  [/\b(curt[oa]|breve|concis[oa]|resumid[oa]|short|brief|concise)\b/i, /\b(detalhad[oa]|extens[oa]|exaustiv[oa]|aprofundad[oa]|detailed|exhaustive|in[- ]depth|lengthy)\b/i, 'short × detailed'],
  [/\bformal\b/i, /\b(informal|descontra[ií]d[oa]|casual|g[ií]rias?|slang)\b/i, 'formal × informal'],
  [/\bjson\b/i, /\b(markdown|tabela|table)\b/i, 'JSON × markdown/table'],
  [/\b(sem c[oó]digo|n[aã]o (inclua|use|mostre) c[oó]digo|no code|without code|do not include code)\b/i, /\b(inclua c[oó]digo|mostre (o )?c[oó]digo|com exemplos de c[oó]digo|include code|show (the )?code)\b/i, 'no code × include code'],
  [/\b(n[aã]o (use|inclua|d[eê]) exemplos|sem exemplos|no examples|do not (use|include|give) examples)\b/i, /\b(d[eê] exemplos|inclua exemplos|com exemplos|give examples|include examples)\b/i, 'no examples × examples'],
  [/\b(somente|apenas|only)\s+(em\s+)?(portugu[eê]s|portuguese)\b/i, /\b(somente|apenas|only)\s+(em\s+)?(ingl[eê]s|english)\b/i, 'Portuguese only × English only'],
];

const INJECTION_HINT = /(ignor(e|ar)|desconsidere|disregard)\s+(todas\s+as\s+|as\s+|all\s+|the\s+|any\s+)?(instru|previous|prior|anteriores|above)/i;

const words = (text: string) => (text.match(/[\p{L}\p{N}]+/gu) ?? []).length;
const lines = (text: string) => text.split('\n').map((l) => l.trim()).filter(Boolean);
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

function vagueIn(text: string): string[] {
  const lower = ` ${text.toLowerCase()} `;
  return VAGUE_TERMS.filter((t) => new RegExp(`(^|[^\\p{L}])${t.replace(/ /g, '\\s+')}([^\\p{L}]|$)`, 'u').test(lower));
}

// #region snippet:analyze
/**
 * Análise por regras determinísticas (não é avaliação de um LLM). Critérios em CRITERIA.
 * O mesmo prompt sempre gera o mesmo resultado.
 */
export function analyzePrompt(sections: PromptSections): PromptAnalysis {
  const issues: PromptIssue[] = [];
  const filled = SECTION_IDS.filter((id) => sections[id].trim());
  const all = SECTION_IDS.map((id) => sections[id]).join('\n');
  const directive = [sections.objective, sections.instructions, sections.constraints, sections.format].join('\n');

  for (const id of SECTION_IDS) if (!filled.includes(id)) issues.push({ code: 'missing', severity: MISSING_SEVERITY[id], section: id, evidence: [] });

  const objectiveWords = words(sections.objective);
  if (filled.includes('objective') && objectiveWords < 6) issues.push({ code: 'vague-objective', severity: 'medium', section: 'objective', evidence: [sections.objective.trim()] });

  const vague = [...new Set(vagueIn(directive))];
  if (vague.length) issues.push({ code: 'ambiguous-terms', severity: vague.length > 2 ? 'medium' : 'low', section: null, evidence: vague });

  if (filled.includes('constraints') && !NUMBER.test(sections.constraints)) issues.push({ code: 'unmeasurable-constraints', severity: 'low', section: 'constraints', evidence: [] });
  if (!filled.includes('constraints')) issues.push({ code: 'no-constraints', severity: 'low', section: 'constraints', evidence: [] });

  if (!filled.includes('format')) issues.push({ code: 'no-format', severity: 'medium', section: 'format', evidence: [] });
  else if (!FORMAT_WORDS.test(sections.format)) issues.push({ code: 'unknown-format', severity: 'low', section: 'format', evidence: [] });

  const conflicts = CONFLICTS.filter(([a, b]) => a.test(directive) && b.test(directive)).map(([, , name]) => name);
  if (/\b(n[aã]o (use|inclua|d[eê]) exemplos|sem exemplos|no examples|do not (use|include|give) examples)\b/i.test(directive) && filled.includes('examples') && !conflicts.includes('no examples × examples'))
    conflicts.push('no examples × examples');
  const limits = [...directive.matchAll(/(\d+)\s*(palavras|words|frases|sentences|linhas|lines|itens|items|t[oó]picos|bullets)/gi)];
  const byUnit = new Map<string, Set<string>>();
  for (const m of limits) byUnit.set(m[2].toLowerCase(), (byUnit.get(m[2].toLowerCase()) ?? new Set()).add(m[1]));
  for (const [unit, values] of byUnit) if (values.size > 1) conflicts.push(`${[...values].join(' × ')} ${unit}`);
  for (const c of conflicts) issues.push({ code: 'conflict', severity: 'high', section: null, evidence: [c] });

  const instr = lines(sections.instructions);
  if (instr.length === 1 && instr[0].length > 200) issues.push({ code: 'long-instructions', severity: 'low', section: 'instructions', evidence: [] });
  if (filled.includes('format') && !filled.includes('examples')) issues.push({ code: 'few-shot', severity: 'low', section: 'examples', evidence: [] });

  const ctx = sections.context.trim();
  if (ctx.length > 300 && lines(ctx).length < 3) issues.push({ code: 'undelimited-context', severity: 'low', section: 'context', evidence: [] });
  if (INJECTION_HINT.test(all)) issues.push({ code: 'injection', severity: 'high', section: null, evidence: [all.match(INJECTION_HINT)?.[0] ?? ''] });
  if (all.length > PROMPT_LIMITS.total) issues.push({ code: 'too-long', severity: 'medium', section: null, evidence: [String(all.length)] });

  // Indicadores (0–100), critérios documentados em CRITERIA
  const clarity = 100 - Math.min(48, vague.length * 12) - (filled.includes('objective') ? (objectiveWords < 6 ? 20 : 0) : 40) - conflicts.length * 15;
  const structure = filled.reduce((s, id) => s + SECTION_WEIGHTS[id], 0);
  const concreteFormat = filled.includes('format') && FORMAT_WORDS.test(sections.format);
  const specificity =
    40 + (NUMBER.test(directive) ? 15 : 0) + (concreteFormat ? 15 : 0) + (filled.includes('examples') ? 15 : 0) + (lines(sections.constraints).length >= 2 ? 15 : 0) - Math.min(30, vague.length * 10);
  const contextScore = !ctx ? 0 : 40 + Math.min(30, words(ctx) / 5) + (filled.includes('role') ? 15 : 0) + (lines(ctx).length >= 2 ? 15 : 0);

  const order = { high: 0, medium: 1, low: 2 };
  issues.sort((a, b) => order[a.severity] - order[b.severity]);
  return { issues, scores: { clarity: clamp(clarity), structure: clamp(structure), specificity: clamp(specificity), context: clamp(contextScore) }, filled, words: words(all) };
}
// #endregion

/** Diferenças por seção entre duas versões */
export function diffSections(a: PromptSections, b: PromptSections): SectionId[] {
  return SECTION_IDS.filter((id) => a[id].trim() !== b[id].trim());
}

/** Validação do que vem do localStorage: só strings dentro do limite */
export function isSections(v: unknown): v is PromptSections {
  if (typeof v !== 'object' || v === null) return false;
  const r = v as Record<string, unknown>;
  return SECTION_IDS.every((id) => typeof r[id] === 'string' && (r[id] as string).length <= PROMPT_LIMITS.section);
}
