/**
 * Extração e reconstrução de valores folha em documentos estruturados (JSON, YAML, CSV, XML)
 * para o Data Privacy Studio. Roda na thread principal (XML depende de DOMParser); a detecção
 * e o tratamento dos valores extraídos ficam no worker.
 */
import { csvCell, DEFAULT_CSV_WRITE, parseCsv } from './csv';
import { childPath, JsonValue, parseJson } from './json';
import { StructuredItem } from './privacy';
import { parseXml, parserMessage } from './xml';
import { parseYaml, toYaml } from './yaml';

export type PrivacyFormat = 'text' | 'json' | 'yaml' | 'csv' | 'xml';
export const PRIVACY_FORMATS: PrivacyFormat[] = ['text', 'json', 'yaml', 'csv', 'xml'];

/** Avisos sobre o que muda na saída além dos valores tratados */
export type StructureWarning = 'json-reformatted' | 'yaml-reformatted' | 'number-to-string' | 'csv-errors' | 'xml-reserialized';

export type Extracted =
  | { ok: true; items: StructuredItem[]; rebuild: (outputs: string[]) => Promise<{ text: string; warnings: StructureWarning[] }> }
  | { ok: false; message: string; line?: number };

export function formatFromName(name: string): PrivacyFormat {
  const ext = name.toLowerCase().split('.').pop() ?? '';
  if (ext === 'json') return 'json';
  if (ext === 'yaml' || ext === 'yml') return 'yaml';
  if (ext === 'csv' || ext === 'tsv') return 'csv';
  if (ext === 'xml') return 'xml';
  return 'text';
}

/** Percorre o valor e devolve as folhas texto/número na ordem; `replace` reconstrói na mesma ordem */
function jsonLeaves(value: JsonValue): { items: StructuredItem[]; numbers: boolean[]; replace: (outputs: string[]) => { value: JsonValue; changedNumbers: boolean } } {
  const items: StructuredItem[] = [];
  const numbers: boolean[] = [];
  const walk = (v: JsonValue, key: string | null, path: string) => {
    if (typeof v === 'string' || typeof v === 'number') {
      items.push({ key, path, text: String(v) });
      numbers.push(typeof v === 'number');
    } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, key, childPath(path, i)));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, k, childPath(path, k));
  };
  walk(value, null, '$');
  const replace = (outputs: string[]) => {
    let i = 0;
    let changedNumbers = false;
    const build = (v: JsonValue): JsonValue => {
      if (typeof v === 'string' || typeof v === 'number') {
        const out = outputs[i++];
        if (typeof v === 'number') {
          if (out === String(v)) return v;
          changedNumbers = true;
        }
        return out;
      }
      if (Array.isArray(v)) return v.map(build);
      if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, build(x)]));
      return v;
    };
    return { value: build(value), changedNumbers };
  };
  return { items, numbers, replace };
}

export async function extract(text: string, format: PrivacyFormat): Promise<Extracted> {
  switch (format) {
    case 'text':
      return { ok: true, items: [{ key: null, path: '', text }], rebuild: async (o) => ({ text: o[0], warnings: [] }) };
    case 'json': {
      const r = parseJson(text);
      if (!r.ok) return { ok: false, message: `${r.error.code} "${r.error.found}"`, line: r.error.line };
      const l = jsonLeaves(r.value);
      return {
        ok: true,
        items: l.items,
        rebuild: async (o) => {
          const b = l.replace(o);
          return { text: JSON.stringify(b.value, null, 2), warnings: ['json-reformatted', ...(b.changedNumbers ? (['number-to-string'] as const) : [])] };
        },
      };
    }
    case 'yaml': {
      const r = await parseYaml(text);
      if (!r.ok) return { ok: false, message: r.message, line: r.line };
      const l = jsonLeaves(r.value);
      return {
        ok: true,
        items: l.items,
        rebuild: async (o) => {
          const b = l.replace(o);
          return { text: await toYaml(b.value), warnings: ['yaml-reformatted', ...(b.changedNumbers ? (['number-to-string'] as const) : [])] };
        },
      };
    }
    case 'csv': {
      const t = parseCsv(text, { header: true, trim: false, emptyAsNull: false, inferTypes: false });
      if (!t.headers.length) return { ok: false, message: 'empty' };
      const items: StructuredItem[] = [];
      t.rows.forEach((row, r) => row.forEach((cell, c) => items.push({ key: t.headers[c] ?? null, path: `${r + 2}:${t.headers[c] ?? c + 1}`, text: cell })));
      const newline = text.includes('\r\n') ? '\r\n' : '\n';
      const w = { ...DEFAULT_CSV_WRITE, delimiter: t.delimiter, formulaGuard: false };
      return {
        ok: true,
        items,
        rebuild: async (o) => {
          let i = 0;
          const lines = [t.headers.map((h) => csvCell(h, w)).join(t.delimiter), ...t.rows.map((row) => row.map(() => csvCell(o[i++], w)).join(t.delimiter))];
          return { text: lines.join(newline) + (/\r?\n$/.test(text) ? newline : ''), warnings: t.errors.length ? ['csv-errors'] : [] };
        },
      };
    }
    case 'xml': {
      // reaproveita as proteções do conversor (DOCTYPE/ENTITY recusados, erro legível)
      const check = parseXml(text);
      if (!check.ok) return { ok: false, message: check.code === 'doctype' ? 'DOCTYPE/ENTITY' : check.message || check.code };
      const doc = new DOMParser().parseFromString(text, 'application/xml');
      const err = doc.getElementsByTagName('parsererror')[0];
      if (err) return { ok: false, message: parserMessage(err.textContent ?? '') };
      const targets: { set: (v: string) => void }[] = [];
      const items: StructuredItem[] = [];
      const walk = (el: Element, path: string) => {
        for (const a of Array.from(el.attributes)) {
          if (a.name === 'xmlns' || a.name.startsWith('xmlns:')) continue;
          items.push({ key: a.localName, path: `${path}/@${a.name}`, text: a.value });
          targets.push({ set: (v) => (a.value = v) });
        }
        for (const n of Array.from(el.childNodes)) {
          if ((n.nodeType === Node.TEXT_NODE || n.nodeType === Node.CDATA_SECTION_NODE) && n.nodeValue?.trim()) {
            items.push({ key: el.localName, path: `${path}/text()`, text: n.nodeValue });
            targets.push({ set: (v) => (n.nodeValue = v) });
          } else if (n.nodeType === Node.ELEMENT_NODE) walk(n as Element, `${path}/${(n as Element).nodeName}`);
        }
      };
      walk(doc.documentElement, `/${doc.documentElement.nodeName}`);
      // declaração e espaços iniciais do original (o serializador pode omitir ou reescrever)
      const prefix = /^\s*<\?xml[^>]*\?>\s*/.exec(text)?.[0] ?? '';
      return {
        ok: true,
        items,
        rebuild: async (o) => {
          o.forEach((v, i) => targets[i].set(v));
          const out = new XMLSerializer().serializeToString(doc).replace(/^<\?xml[^>]*\?>\s*/, '');
          return { text: prefix + out, warnings: ['xml-reserialized'] };
        },
      };
    }
  }
}
