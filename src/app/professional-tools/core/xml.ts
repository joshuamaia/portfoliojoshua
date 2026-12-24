import { JsonValue } from './json';

/**
 * XML ↔ JSON com o DOMParser do navegador. Documentos com DOCTYPE ou declarações de entidade são
 * recusados antes do parse (evita XXE e "billion laughs"; navegadores não baixam DTDs externas, mas a
 * recusa explícita deixa a regra clara). Atributos viram chaves com prefixo, texto misto vira "#text"
 * e elementos repetidos viram arrays.
 */

export interface XmlToJsonOptions {
  attributePrefix: string;
  textKey: string;
  /** Mantém prefixos de namespace nos nomes (ns:tag); senão usa só o nome local */
  keepNamespaces: boolean;
  /** Sempre usa array para elementos filhos (mesmo com uma ocorrência) */
  alwaysArray: boolean;
  /** Converte textos numéricos e booleanos */
  inferTypes: boolean;
  /** Descarta atributos (só elementos e texto) */
  ignoreAttributes: boolean;
}

export const DEFAULT_XML_READ: XmlToJsonOptions = { attributePrefix: '@', textKey: '#text', keepNamespaces: true, alwaysArray: false, inferTypes: false, ignoreAttributes: false };

export type XmlParse = { ok: true; value: JsonValue; rootName: string } | { ok: false; code: 'doctype' | 'syntax' | 'empty'; message: string };

export const XML_MAX_DEPTH = 256;

export function parseXml(text: string, opts: Partial<XmlToJsonOptions> = {}): XmlParse {
  const o = { ...DEFAULT_XML_READ, ...opts };
  if (!text.trim()) return { ok: false, code: 'empty', message: '' };
  if (/<!DOCTYPE|<!ENTITY/i.test(text)) return { ok: false, code: 'doctype', message: 'DOCTYPE/ENTITY' };
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  const err = doc.getElementsByTagName('parsererror')[0];
  if (err) return { ok: false, code: 'syntax', message: parserMessage(err.textContent ?? '') };
  const root = doc.documentElement;
  const name = (el: Element) => (o.keepNamespaces ? el.nodeName : el.localName);
  const cast = (s: string): JsonValue => {
    if (!o.inferTypes) return s;
    if (s === 'true' || s === 'false') return s === 'true';
    if (/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(s)) return Number(s);
    return s;
  };
  const convert = (el: Element, depth: number): JsonValue => {
    if (depth > XML_MAX_DEPTH) throw new Error('depth');
    const obj: Record<string, JsonValue> = {};
    for (const a of o.ignoreAttributes ? [] : Array.from(el.attributes)) {
      if (!o.keepNamespaces && (a.name === 'xmlns' || a.name.startsWith('xmlns:'))) continue;
      obj[o.attributePrefix + (o.keepNamespaces ? a.name : a.localName)] = cast(a.value);
    }
    const children = Array.from(el.children);
    let text = '';
    for (const n of Array.from(el.childNodes)) if (n.nodeType === Node.TEXT_NODE || n.nodeType === Node.CDATA_SECTION_NODE) text += n.nodeValue ?? '';
    text = text.trim();
    if (!children.length && !Object.keys(obj).length) return text === '' ? null : cast(text);
    for (const c of children) {
      const key = name(c);
      const v = convert(c, depth + 1);
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        const cur = obj[key];
        obj[key] = isMulti(obj, key) ? [...(cur as JsonValue[]), v] : [cur, v];
        markMulti(obj, key);
      } else {
        Object.defineProperty(obj, key, { value: o.alwaysArray ? [v] : v, enumerable: true, writable: true, configurable: true });
        if (o.alwaysArray) markMulti(obj, key);
      }
    }
    if (text) obj[o.textKey] = cast(text);
    return obj;
  };
  try {
    const value = convert(root, 0);
    return { ok: true, value: { [name(root)]: value }, rootName: name(root) };
  } catch {
    return { ok: false, code: 'syntax', message: 'depth' };
  }
}

// Marca (fora do JSON) quais chaves já são listas de elementos repetidos
const MULTI = new WeakMap<object, Set<string>>();
function markMulti(obj: object, key: string): void {
  const s = MULTI.get(obj) ?? new Set<string>();
  s.add(key);
  MULTI.set(obj, s);
}
function isMulti(obj: object, key: string): boolean {
  return MULTI.get(obj)?.has(key) ?? false;
}

export interface JsonToXmlOptions {
  rootName: string;
  /** Nome dos elementos de arrays sem chave (ex.: raiz que é um array) */
  itemName: string;
  attributePrefix: string;
  textKey: string;
  indent: number;
  declaration: boolean;
}

export const DEFAULT_XML_WRITE: JsonToXmlOptions = { rootName: 'root', itemName: 'item', attributePrefix: '@', textKey: '#text', indent: 2, declaration: true };

/** Nome de elemento XML válido (caracteres inválidos viram _, não pode começar com dígito ou "xml") */
export function xmlName(raw: string): string {
  let n = raw.replace(/[^\w.:-]/g, '_');
  if (!/^[A-Za-z_]/.test(n)) n = `_${n}`;
  if (/^xml/i.test(n)) n = `_${n}`;
  return n;
}

export function escapeXml(s: string, attr = false): string {
  const out = s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // remove caracteres de controle proibidos em XML 1.0
  const clean = out.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
  return attr ? clean.replace(/"/g, '&quot;') : clean;
}

export function jsonToXml(value: JsonValue, opts: Partial<JsonToXmlOptions> = {}): string {
  const o = { ...DEFAULT_XML_WRITE, ...opts };
  const pad = (d: number) => (o.indent ? '\n' + ' '.repeat(o.indent * d) : '');
  const prim = (v: JsonValue) => (v === null ? '' : escapeXml(String(v)));
  const element = (name: string, v: JsonValue, depth: number): string => {
    const tag = xmlName(name);
    if (Array.isArray(v)) return v.map((x) => element(name, x, depth)).join('');
    if (v === null) return `${pad(depth)}<${tag}/>`;
    if (typeof v !== 'object') return `${pad(depth)}<${tag}>${prim(v)}</${tag}>`;
    let attrs = '';
    let body = '';
    let text = '';
    for (const k of Object.keys(v)) {
      const x = v[k];
      if (k.startsWith(o.attributePrefix) && o.attributePrefix && (x === null || typeof x !== 'object')) attrs += ` ${xmlName(k.slice(o.attributePrefix.length))}="${escapeXml(x === null ? '' : String(x), true)}"`;
      else if (k === o.textKey) text = prim(x as JsonValue);
      else body += element(k, x, depth + 1);
    }
    if (!body) return `${pad(depth)}<${tag}${attrs}${text ? `>${text}</${tag}>` : '/>'}`;
    return `${pad(depth)}<${tag}${attrs}>${text}${body}${pad(depth)}</${tag}>`;
  };
  let xml: string;
  const isObj = value !== null && typeof value === 'object' && !Array.isArray(value);
  const keys = isObj ? Object.keys(value as object) : [];
  if (isObj && keys.length === 1 && !Array.isArray((value as Record<string, JsonValue>)[keys[0]])) xml = element(keys[0], (value as Record<string, JsonValue>)[keys[0]], 0);
  else if (Array.isArray(value)) xml = `<${xmlName(o.rootName)}>${value.map((x) => element(o.itemName, x, 1)).join('')}${pad(0)}</${xmlName(o.rootName)}>`;
  else xml = element(o.rootName, value, 0);
  xml = xml.replace(/^\n/, '');
  return (o.declaration ? '<?xml version="1.0" encoding="UTF-8"?>\n' : '') + xml + '\n';
}

/** Texto do parsererror sem o enquadramento que o Chrome/WebKit acrescenta */
export function parserMessage(raw: string): string {
  return raw
    .replace(/This page contains the following errors:/i, '')
    .replace(/Below is a rendering of the page up to the first error\.?/i, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 300);
}
