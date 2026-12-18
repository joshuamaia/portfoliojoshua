import * as architectural from './architectural';
import * as behavioral from './behavioral';
import * as creational from './creational';
import * as structural from './structural';
import { PatternDemo, PatternInfo } from './pattern.model';
import { DISTRIBUTED_PATTERNS } from './patterns.distributed';
import { GOF_PATTERNS } from './patterns.gof';

export const PATTERNS: readonly PatternInfo[] = [...GOF_PATTERNS, ...DISTRIBUTED_PATTERNS];
export const PATTERN_IDS: readonly string[] = PATTERNS.map((p) => p.id);

const DEMOS: Record<string, () => PatternDemo> = {
  singleton: creational.singletonDemo,
  'factory-method': creational.factoryMethodDemo,
  'abstract-factory': creational.abstractFactoryDemo,
  builder: creational.builderDemo,
  prototype: creational.prototypeDemo,
  adapter: structural.adapterDemo,
  bridge: structural.bridgeDemo,
  composite: structural.compositeDemo,
  decorator: structural.decoratorDemo,
  facade: structural.facadeDemo,
  flyweight: structural.flyweightDemo,
  proxy: structural.proxyDemo,
  'chain-of-responsibility': behavioral.chainDemo,
  command: behavioral.commandDemo,
  iterator: behavioral.iteratorDemo,
  mediator: behavioral.mediatorDemo,
  memento: behavioral.mementoDemo,
  observer: behavioral.observerDemo,
  state: behavioral.stateDemo,
  strategy: behavioral.strategyDemo,
  'template-method': behavioral.templateMethodDemo,
  visitor: behavioral.visitorDemo,
  saga: architectural.sagaDemo,
  cqrs: architectural.cqrsDemo,
  'event-sourcing': architectural.eventSourcingDemo,
  'transactional-outbox': architectural.outboxDemo,
  'circuit-breaker': architectural.breakerDemo,
  retry: architectural.retryDemo,
  bulkhead: architectural.bulkheadDemo,
  'cache-aside': architectural.cacheAsideDemo,
};

export function createDemo(id: string): PatternDemo {
  const factory = DEMOS[id];
  if (!factory) throw new Error(`Padrão sem demonstração: ${id}`);
  return factory();
}

const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Busca sem acentos, por nome, resumo, problema e casos de uso, nos dois idiomas */
export function searchPatterns(query: string, category: string): PatternInfo[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  return PATTERNS.filter((p) => {
    if (category !== 'all' && p.category !== category) return false;
    const text = fold([p.name, p.summary.pt, p.summary.en, p.problem.pt, p.problem.en, ...p.uses.flatMap((u) => [u.pt, u.en])].join(' '));
    return words.every((w) => text.includes(w));
  });
}
