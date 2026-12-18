import { L, Text } from '../../../i18n/i18n';

export type Category = 'creational' | 'structural' | 'behavioral' | 'architectural';
export const CATEGORIES: readonly Category[] = ['creational', 'structural', 'behavioral', 'architectural'];

export type Tone = 'ok' | 'bad' | 'info';

/** Um passo observável da execução; `at` é o nó do diagrama em que ele acontece */
export interface Step {
  at?: string;
  text: L;
  tone?: Tone;
}

/** A mesma ação executada pelas duas implementações */
export interface Run {
  without: Step[];
  with: Step[];
}

export interface Fact {
  label: L;
  without: Text;
  with: Text;
}

export interface DiagramNode {
  id: string;
  label: Text;
  kind: 'client' | 'abstract' | 'class' | 'store';
  col: number;
  row: number;
}

export interface DiagramEdge {
  from: string;
  to: string;
  /** Herança/implementação ou dependência indireta */
  dashed?: boolean;
}

export interface Diagram {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

export type Values = Record<string, string>;

export interface Control {
  id: string;
  label: L;
  kind: 'select' | 'number' | 'check';
  value: string;
  options?: { value: string; label: Text }[];
  min?: number;
  max?: number;
}

/** Demonstração com estado próprio: as ações executam lógica real nas duas versões */
export interface PatternDemo {
  controls: Control[];
  actions: { id: string; label: L }[];
  act(action: string, values: Values): Run;
  facts(): Fact[];
  diagram(): Diagram;
}

export interface PatternInfo {
  id: string;
  name: string;
  category: Category;
  summary: L;
  problem: L;
  without: L;
  with: L;
  pros: L[];
  cons: L[];
  uses: L[];
  avoid: L;
  java: string;
}

export const step = (at: string, pt: string, en: string, tone: Tone = 'info'): Step => ({ at, text: { pt, en }, tone });
export const note = (pt: string, en: string, tone: Tone = 'info'): Step => ({ text: { pt, en }, tone });
export const fact = (pt: string, en: string, without: Text | number, withIt: Text | number): Fact => ({
  label: { pt, en },
  without: typeof without === 'number' ? String(without) : without,
  with: typeof withIt === 'number' ? String(withIt) : withIt,
});
export const node = (id: string, label: Text, kind: DiagramNode['kind'], col: number, row: number): DiagramNode => ({ id, label, kind, col, row });

/** "a>b" liga dois nós; "a..>b" é tracejada */
export function edges(...specs: string[]): DiagramEdge[] {
  return specs.map((s) => {
    const dashed = s.includes('..>');
    const [from, to] = s.split(dashed ? '..>' : '>');
    return { from, to, dashed };
  });
}

/** Valor monetário nos dois idiomas (sempre em reais) */
export function money(v: number): L {
  const f = (locale: string) => new Intl.NumberFormat(locale, { style: 'currency', currency: 'BRL' }).format(v);
  return { pt: f('pt-BR'), en: f('en-US') };
}
