import { BEHAVIORS } from './behaviors';
import { BPMN_NS, DI_NS, FlowNode, Issue, NodeType, PRIORITIES, ProcessDef, SIM_NS, SPECIALTIES } from './workflow.model';

export const LIMITS = { bytes: 300_000, elements: 4000, nodes: 80, flows: 160, name: 120, coordinate: 20_000 };

export type ImportErrorCode = 'too-large' | 'forbidden' | 'malformed' | 'not-bpmn' | 'too-complex' | 'no-diagram';

export class BpmnImportError extends Error {
  constructor(readonly code: ImportErrorCode) {
    super(code);
  }
}

const TYPES: Record<string, NodeType> = {
  startEvent: 'start',
  endEvent: 'end',
  userTask: 'user',
  serviceTask: 'service',
  manualTask: 'manual',
  scriptTask: 'script',
  exclusiveGateway: 'exclusive',
  parallelGateway: 'parallel',
  intermediateCatchEvent: 'timer',
};
/** Filhos de processo sem efeito na execução: aceitos em silêncio */
const ARTIFACTS = new Set(['documentation', 'extensionElements', 'laneSet', 'textAnnotation', 'association', 'group']);
const DATA = new Set(['dataObject', 'dataObjectReference', 'dataStoreReference', 'ioSpecification', 'property']);
const CHILDREN_OK = new Set(['incoming', 'outgoing', 'documentation', 'extensionElements', 'timerEventDefinition', 'script']);

const children = (el: Element): Element[] => [...el.children].filter((c) => c.namespaceURI === BPMN_NS);
const child = (el: Element, name: string): Element | undefined => children(el).find((c) => c.localName === name);
const clean = (text: string | null | undefined): string => (text ?? '').replace(/\s+/g, ' ').trim().slice(0, LIMITS.name);
const pick = <T extends string>(options: readonly T[], v: string | null): T | undefined => options.find((o) => o === v);

// #region snippet:import
/**
 * Barreiras antes de entregar o arquivo ao editor: tamanho, DTD e entidades (XXE e "billion
 * laughs"), instruções de processamento, quantidade de elementos, coordenadas e cores (um
 * url(...) em atributo de cor faria o navegador buscar um endereço externo).
 */
export function guardXml(xml: string): Document {
  if (new Blob([xml]).size > LIMITS.bytes) throw new BpmnImportError('too-large');
  if (/<!DOCTYPE|<!ENTITY/i.test(xml) || /<\?(?!xml\s)/i.test(xml)) throw new BpmnImportError('forbidden');
  const doc = new DOMParser().parseFromString(xml.replace(/^\uFEFF/, '').trim(), 'application/xml');
  if (doc.getElementsByTagName('parsererror').length) throw new BpmnImportError('malformed');
  if (doc.documentElement.localName !== 'definitions' || doc.documentElement.namespaceURI !== BPMN_NS) throw new BpmnImportError('not-bpmn');
  const all = doc.getElementsByTagName('*');
  if (all.length > LIMITS.elements) throw new BpmnImportError('too-complex');
  for (const el of all) {
    if (/w3\.org\/(1999\/xhtml|2000\/svg)/.test(el.namespaceURI ?? '')) throw new BpmnImportError('forbidden');
    for (const { localName, value } of el.attributes) {
      if (/^(stroke|fill|(background-|border-)?color)$/.test(localName) && !/^(#[\da-f]{3,8}|[a-z]+|rgb\([\d, ]+\))$/i.test(value)) throw new BpmnImportError('forbidden');
      if (/^(x|y|width|height)$/.test(localName) && !(Math.abs(Number(value)) <= LIMITS.coordinate)) throw new BpmnImportError('malformed');
    }
  }
  if (!doc.getElementsByTagNameNS(DI_NS, 'BPMNShape').length) throw new BpmnImportError('no-diagram');
  return doc;
}
// #endregion

/** Converte o XML no modelo do simulador; o que está fora do subconjunto vira um aviso ou erro com o elemento */
export function parseBpmn(xml: string): { def: ProcessDef; issues: Issue[] } {
  const doc = guardXml(xml);
  const issues: Issue[] = [];
  const processes = [...doc.getElementsByTagNameNS(BPMN_NS, 'process')];
  const size = (p: Element) => children(p).filter((c) => c.localName in TYPES).length;
  const process = [...processes].sort((a, b) => size(b) - size(a))[0];
  if (!process) throw new BpmnImportError('not-bpmn');
  for (const other of processes) if (other !== process && size(other)) issues.push({ level: 'warning', code: 'other-process', id: other.getAttribute('id') ?? undefined, detail: clean(other.getAttribute('name') ?? other.id) });
  for (const flow of doc.getElementsByTagNameNS(BPMN_NS, 'messageFlow')) issues.push({ level: 'warning', code: 'ignored', id: flow.id, detail: 'messageFlow' });

  const pool = [...doc.getElementsByTagNameNS(BPMN_NS, 'participant')].find((p) => p.getAttribute('processRef') === process.getAttribute('id'));
  const def: ProcessDef = { id: process.getAttribute('id') ?? '', name: clean(pool?.getAttribute('name') ?? process.getAttribute('name')), nodes: new Map(), flows: new Map(), lanes: [] };

  for (const el of children(process)) {
    const id = el.getAttribute('id') ?? '';
    const name = clean(el.getAttribute('name'));
    const tag = el.localName;
    if (ARTIFACTS.has(tag)) continue;
    if (DATA.has(tag)) {
      if (tag !== 'dataObject') issues.push({ level: 'warning', code: 'ignored', id, detail: tag });
    } else if (tag === 'sequenceFlow') {
      def.flows.set(id, { id, name, source: el.getAttribute('sourceRef') ?? '', target: el.getAttribute('targetRef') ?? '', condition: child(el, 'conditionExpression')?.textContent?.trim() || undefined });
    } else if (id && Object.hasOwn(TYPES, tag)) {
      const unknown = children(el).find((c) => !CHILDREN_OK.has(c.localName));
      const timer = child(el, 'timerEventDefinition');
      if (unknown || (tag === 'intermediateCatchEvent') !== !!timer) issues.push({ level: 'error', code: 'unsupported', id, detail: `${name || id} (${unknown?.localName ?? tag})` });
      else def.nodes.set(id, readNode(el, TYPES[tag], id, name, timer, issues));
    } else issues.push({ level: 'error', code: 'unsupported', id, detail: `${name || id} (${tag})` });
  }
  if (def.nodes.size > LIMITS.nodes || def.flows.size > LIMITS.flows) throw new BpmnImportError('too-complex');

  for (const f of [...def.flows.values()]) {
    const [s, t] = [def.nodes.get(f.source), def.nodes.get(f.target)];
    if (s && t) {
      s.outgoing.push(f.id);
      t.incoming.push(f.id);
    } else {
      def.flows.delete(f.id);
      issues.push({ level: 'error', code: 'broken-flow', id: f.id, detail: f.name || f.id });
    }
  }
  for (const lane of process.getElementsByTagNameNS(BPMN_NS, 'lane')) {
    const name = clean(lane.getAttribute('name'));
    def.lanes.push(name);
    for (const ref of children(lane)) {
      const node = ref.localName === 'flowNodeRef' ? def.nodes.get(ref.textContent?.trim() ?? '') : undefined;
      if (node) node.lane = name;
    }
  }
  return { def, issues };
}

function readNode(el: Element, type: NodeType, id: string, name: string, timer: Element | undefined, issues: Issue[]): FlowNode {
  const sim = (key: string): string | null => el.getAttributeNS(SIM_NS, key);
  const minutes = Number(sim('minutes') ?? NaN);
  const behavior = sim('behavior');
  // O conteúdo de <script> nunca é lido como código: só se avisa que ele foi ignorado
  if (child(el, 'script')) issues.push({ level: 'warning', code: 'script-ignored', id, detail: name || id });
  return {
    id,
    type,
    name: name || id,
    incoming: [],
    outgoing: [],
    defaultFlow: el.getAttribute('default') ?? undefined,
    behavior: behavior && Object.hasOwn(BEHAVIORS, behavior) ? behavior : undefined,
    assign: sim('assign')?.slice(0, 1000) || undefined,
    decision: sim('decision') || undefined,
    specialty: pick(SPECIALTIES, sim('specialty')),
    priority: pick(PRIORITIES, sim('priority')),
    minutes: minutes >= 1 && minutes <= 10_000 ? minutes : type === 'service' || type === 'script' ? 1 : 15,
    duration: timer ? (child(timer, 'timeDuration')?.textContent?.trim() ?? '') : undefined,
  };
}
