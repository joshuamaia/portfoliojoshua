import { Lang } from '../../i18n/i18n';
import { ToolCategory, ToolInfo } from '../tool.model';
import { TOOL_CATEGORY_NAMES } from '../tools-strings';

/** Minúsculas e sem acentos: "conversão" encontra "conversao" e vice-versa */
export function normalize(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/** Texto pesquisável de uma ferramenta nos dois idiomas (o visitante pode digitar em qualquer um) */
function haystack(tool: ToolInfo): string {
  const parts = [tool.id, tool.name.pt, tool.name.en, tool.description.pt, tool.description.en, ...tool.keywords];
  for (const f of tool.features) parts.push(f.pt, f.en);
  for (const c of tool.categories) parts.push(TOOL_CATEGORY_NAMES[c].pt, TOOL_CATEGORY_NAMES[c].en);
  return normalize(parts.join(' '));
}

/** Todas as palavras da pesquisa precisam aparecer (E lógico); a categoria filtra antes */
export function filterTools(tools: readonly ToolInfo[], query: string, category: ToolCategory | null, _lang?: Lang): ToolInfo[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  return tools.filter((t) => {
    if (category && !t.categories.includes(category)) return false;
    if (!words.length) return true;
    const h = haystack(t);
    return words.every((w) => h.includes(w));
  });
}
