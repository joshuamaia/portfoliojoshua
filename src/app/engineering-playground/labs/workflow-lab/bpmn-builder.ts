import { L } from '../../../i18n/i18n';
import { BPMN_NS, DI_NS, NodeType, Priority, SIM_NS, Specialty, Variables } from './workflow.model';

export interface NodeSpec {
  id: string;
  type: NodeType;
  name: L;
  /** Posição na grade: coluna e linha (as linhas são distribuídas entre as raias) */
  at: [number, number];
  behavior?: string;
  assign?: string;
  decision?: string;
  specialty?: Specialty;
  priority?: Priority;
  minutes?: number;
  duration?: string;
}

export interface FlowSpec {
  from: string;
  to: string;
  name?: L;
  when?: string;
  otherwise?: boolean;
}

export interface Scenario {
  id: string;
  name: L;
  description: L;
  /** Nome e número de linhas de cada raia */
  lanes: { name: L; rows: number }[];
  nodes: NodeSpec[];
  flows: FlowSpec[];
  /** Variáveis iniciais (dados fictícios) */
  variables: Variables;
  /** Faixas para gerar instâncias variadas */
  vary: Record<string, [number, number]>;
}

const TAG: Record<NodeType, string> = { start: 'startEvent', end: 'endEvent', user: 'userTask', service: 'serviceTask', manual: 'manualTask', script: 'scriptTask', exclusive: 'exclusiveGateway', parallel: 'parallelGateway', timer: 'intermediateCatchEvent' };
const SIZE: Partial<Record<NodeType, [number, number]>> = { start: [36, 36], end: [36, 36], timer: [36, 36], exclusive: [50, 50], parallel: [50, 50] };
const COL = 150;
const ROW = 120;
const LEFT = 260;
const TOP = 80;

const esc = (s: string): string => s.replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`);

type Point = [number, number];

/** Gera BPMN 2.0 XML com diagrama (DI) a partir de uma descrição em grade */
export function buildXml(s: Scenario, lang: 'pt' | 'en'): string {
  const size = (n: NodeSpec): [number, number] => SIZE[n.type] ?? [110, 80];
  const center = (n: NodeSpec): Point => [LEFT + n.at[0] * COL, TOP + ROW / 2 + n.at[1] * ROW];
  const byId = new Map(s.nodes.map((n) => [n.id, n]));
  const flows = s.flows.map((f, i) => ({ ...f, id: `Flow_${i + 1}` }));
  const rows = s.lanes.reduce((sum, lane) => sum + lane.rows, 0);
  const width = LEFT - 130 + Math.max(...s.nodes.map((n) => n.at[0])) * COL;
  let top = 0;
  const lanes = s.lanes.map((lane, i) => {
    const from = top;
    top += lane.rows;
    return { id: `Lane_${i + 1}`, name: lane.name[lang], y: TOP + from * ROW, h: lane.rows * ROW, nodes: s.nodes.filter((n) => n.at[1] >= from && n.at[1] < from + lane.rows) };
  });

  const node = (n: NodeSpec): string => {
    const sim = (['behavior', 'assign', 'decision', 'specialty', 'priority', 'minutes'] as const).map((k) => (n[k] === undefined ? '' : ` sim:${k}="${esc(String(n[k]))}"`)).join('');
    const out = flows.filter((f) => f.from === n.id);
    const fallback = out.find((f) => f.otherwise);
    const refs = flows.filter((f) => f.to === n.id).map((f) => `<bpmn:incoming>${f.id}</bpmn:incoming>`).join('') + out.map((f) => `<bpmn:outgoing>${f.id}</bpmn:outgoing>`).join('');
    const timer = n.duration ? `<bpmn:timerEventDefinition id="${n.id}_timer"><bpmn:timeDuration xsi:type="bpmn:tFormalExpression">${n.duration}</bpmn:timeDuration></bpmn:timerEventDefinition>` : '';
    return `    <bpmn:${TAG[n.type]} id="${n.id}" name="${esc(n.name[lang])}"${sim}${fallback ? ` default="${fallback.id}"` : ''}>${refs}${timer}</bpmn:${TAG[n.type]}>`;
  };
  const edge = (f: (typeof flows)[number]): string => {
    const points = route(byId.get(f.from)!, byId.get(f.to)!, center, size);
    return `      <bpmndi:BPMNEdge id="${f.id}_di" bpmnElement="${f.id}">${points.map(([x, y]) => `<di:waypoint x="${x}" y="${y}"/>`).join('')}${f.name ? flowLabel(points, f.name[lang]) : ''}</bpmndi:BPMNEdge>`;
  };
  const label = (x: number, y: number, w: number): string => `<bpmndi:BPMNLabel>${bounds(Math.round(x), Math.round(y), Math.round(w), 14)}</bpmndi:BPMNLabel>`;
  /** Nome do fluxo junto ao início do trecho horizontal, acima da linha */
  const flowLabel = (points: Point[], text: string): string => {
    const i = points.slice(1).findIndex(([x, y], n) => y === points[n][1] && x !== points[n][0]);
    const [[x, y], [to]] = i < 0 ? [points[0], points[0]] : [points[i], points[i + 1]];
    const w = text.length * 6 + 10;
    return label(to >= x ? x + 6 : x - w - 6, y - 18, w);
  };
  /** Nome do gateway do lado em que nenhum fluxo sai ou chega */
  const gatewayLabel = (n: NodeSpec): string => {
    const rows = flows.filter((f) => f.from === n.id || f.to === n.id).map((f) => byId.get(f.from === n.id ? f.to : f.from)!.at[1] - n.at[1]);
    const [cx, cy] = center(n);
    const [up, down] = [rows.some((r) => r < 0), rows.some((r) => r > 0)];
    const w = n.name[lang].length * 6 + 10;
    return label(up && down ? cx - w - 8 : cx - w / 2, up && !down ? cy + 30 : cy - 44, w);
  };
  const bounds = (x: number, y: number, w: number, h: number): string => `<dc:Bounds x="${x}" y="${y}" width="${w}" height="${h}"/>`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="${BPMN_NS}" xmlns:bpmndi="${DI_NS}" xmlns:dc="http://www.omg.org/spec/DD/20100524/DC" xmlns:di="http://www.omg.org/spec/DD/20100524/DI" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:sim="${SIM_NS}" id="Definitions_1" targetNamespace="${SIM_NS}">
  <bpmn:collaboration id="Collaboration_1"><bpmn:participant id="Pool_1" name="${esc(s.name[lang])}" processRef="Process_1"/></bpmn:collaboration>
  <bpmn:process id="Process_1" name="${esc(s.name[lang])}" isExecutable="false">
    <bpmn:laneSet id="LaneSet_1">${lanes.map((lane) => `<bpmn:lane id="${lane.id}" name="${esc(lane.name)}">${lane.nodes.map((n) => `<bpmn:flowNodeRef>${n.id}</bpmn:flowNodeRef>`).join('')}</bpmn:lane>`).join('')}</bpmn:laneSet>
${s.nodes.map(node).join('\n')}
${flows.map((f) => `    <bpmn:sequenceFlow id="${f.id}"${f.name ? ` name="${esc(f.name[lang])}"` : ''} sourceRef="${f.from}" targetRef="${f.to}">${f.when ? `<bpmn:conditionExpression xsi:type="bpmn:tFormalExpression">${esc(f.when)}</bpmn:conditionExpression>` : ''}</bpmn:sequenceFlow>`).join('\n')}
  </bpmn:process>
  <bpmndi:BPMNDiagram id="Diagram_1">
    <bpmndi:BPMNPlane id="Plane_1" bpmnElement="Collaboration_1">
      <bpmndi:BPMNShape id="Pool_1_di" bpmnElement="Pool_1" isHorizontal="true">${bounds(120, TOP, width + 90, rows * ROW)}</bpmndi:BPMNShape>
${lanes.map((lane) => `      <bpmndi:BPMNShape id="${lane.id}_di" bpmnElement="${lane.id}" isHorizontal="true">${bounds(150, lane.y, width + 60, lane.h)}</bpmndi:BPMNShape>`).join('\n')}
${s.nodes.map((n) => `      <bpmndi:BPMNShape id="${n.id}_di" bpmnElement="${n.id}"${n.type === 'exclusive' ? ' isMarkerVisible="true"' : ''}>${bounds(center(n)[0] - size(n)[0] / 2, center(n)[1] - size(n)[1] / 2, ...size(n))}${n.type === 'exclusive' || n.type === 'parallel' ? gatewayLabel(n) : ''}</bpmndi:BPMNShape>`).join('\n')}
${flows.map(edge).join('\n')}
    </bpmndi:BPMNPlane>
  </bpmndi:BPMNDiagram>
</bpmn:definitions>`;
}

/** Traçado ortogonal: gateways ramificam na vertical e retornos passam por baixo */
function route(a: NodeSpec, b: NodeSpec, center: (n: NodeSpec) => Point, size: (n: NodeSpec) => [number, number]): Point[] {
  const [ax, ay] = center(a);
  const [bx, by] = center(b);
  const [aw, ah] = size(a).map((v) => v / 2);
  const [bw, bh] = size(b).map((v) => v / 2);
  const gateway = (n: NodeSpec) => n.type === 'exclusive' || n.type === 'parallel';
  const down = Math.sign(by - ay);
  if (bx < ax) {
    const y = Math.max(ay, by) + ROW / 2 - 8;
    return [[ax, ay + ah], [ax, y], [bx, y], [bx, by + bh]];
  }
  if (bx === ax) return [[ax, ay + down * ah], [bx, by - down * bh]];
  if (ay === by) return [[ax + aw, ay], [bx - bw, by]];
  if (gateway(a)) return [[ax, ay + down * ah], [ax, by], [bx - bw, by]];
  if (gateway(b)) return [[ax + aw, ay], [bx, ay], [bx, by - down * bh]];
  const mid = bx - COL / 2;
  return [[ax + aw, ay], [mid, ay], [mid, by], [bx - bw, by]];
}
