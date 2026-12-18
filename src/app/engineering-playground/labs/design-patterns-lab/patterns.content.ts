import { Lang } from '../../../i18n/i18n';
import { LabGuide, l } from '../../lab.model';
import { Category } from './pattern.model';

const pt = {
  catalog: 'Catálogo',
  search: 'Pesquisar padrão',
  searchHint: 'Nome, problema ou caso de uso',
  category: 'Categoria',
  all: 'Todas',
  categories: { creational: 'Criacionais (GoF)', structural: 'Estruturais (GoF)', behavioral: 'Comportamentais (GoF)', architectural: 'Arquiteturais e distribuídos' } as Record<Category, string>,
  results: (n: number): string => (n === 1 ? '1 padrão' : `${n} padrões`),
  none: 'Nenhum padrão encontrado. Tente outra palavra ou a categoria "Todas".',
  previous: 'Anterior',
  next: 'Próximo',
  demo: 'Demonstração interativa',
  noControls: 'Use os botões para executar ações.',
  reset: 'Reiniciar demonstração',
  hint: 'Execute uma ação: as duas implementações rodam com a mesma entrada.',
  without: 'Sem o padrão',
  with: 'Com o padrão',
  diagram: 'Diagrama',
  diagramAlt: (name: string, active: string): string => `Diagrama do padrão ${name}${active ? `. Ativo agora: ${active}` : ''}`,
  kinds: { client: 'cliente', abstract: 'abstração', class: 'implementação', store: 'dados' },
  state: 'Estado atual das duas versões',
  metric: 'Medida',
  problem: 'Problema',
  pros: 'Vantagens',
  cons: 'Desvantagens',
  uses: 'Casos de uso',
  avoid: 'Quando não usar',
  code: 'Código',
  tsWith: 'TypeScript com o padrão (executado na demonstração)',
  tsWithout: 'TypeScript sem o padrão (executado na demonstração)',
  java: 'Java (exemplo educacional, não executado)',
  javaFile: 'Java 21',
  tones: { ok: 'Certo', bad: 'Problema', info: 'Passo' },
};

export type PatternsText = typeof pt;

const en: PatternsText = {
  catalog: 'Catalog',
  search: 'Search pattern',
  searchHint: 'Name, problem or use case',
  category: 'Category',
  all: 'All',
  categories: { creational: 'Creational (GoF)', structural: 'Structural (GoF)', behavioral: 'Behavioral (GoF)', architectural: 'Architectural and distributed' },
  results: (n) => (n === 1 ? '1 pattern' : `${n} patterns`),
  none: 'No pattern found. Try another word or the "All" category.',
  previous: 'Previous',
  next: 'Next',
  demo: 'Interactive demo',
  noControls: 'Use the buttons to run actions.',
  reset: 'Reset demo',
  hint: 'Run an action: both implementations execute with the same input.',
  without: 'Without the pattern',
  with: 'With the pattern',
  diagram: 'Diagram',
  diagramAlt: (name, active) => `Diagram of the ${name} pattern${active ? `. Active now: ${active}` : ''}`,
  kinds: { client: 'client', abstract: 'abstraction', class: 'implementation', store: 'data' },
  state: 'Current state of both versions',
  metric: 'Measure',
  problem: 'Problem',
  pros: 'Advantages',
  cons: 'Disadvantages',
  uses: 'Use cases',
  avoid: 'When not to use it',
  code: 'Code',
  tsWith: 'TypeScript with the pattern (run by the demo)',
  tsWithout: 'TypeScript without the pattern (run by the demo)',
  java: 'Java (educational example, not executed)',
  javaFile: 'Java 21',
  tones: { ok: 'Right', bad: 'Problem', info: 'Step' },
};

export const PATTERNS_TEXT: Record<Lang, PatternsText> = { 'pt-BR': pt, en };

export const PATTERNS_GUIDE: LabGuide = {
  steps: [
    l('Escolha um padrão no catálogo. Pesquise por nome, problema ou caso de uso, ou filtre por categoria.', 'Pick a pattern in the catalog. Search by name, problem or use case, or filter by category.'),
    l('Ajuste os parâmetros e execute uma ação. A mesma entrada roda na versão sem o padrão e na versão com ele.', 'Adjust the parameters and run an action. The same input goes to the version without the pattern and to the one with it.'),
    l('Acompanhe no diagrama qual objeto está ativo e compare os dois registros de execução.', 'Follow the active object in the diagram and compare both execution logs.'),
    l('Veja o código: o TypeScript exibido é o mesmo que acabou de ser executado.', 'Read the code: the TypeScript shown is the very code that just ran.'),
  ],
  concepts: [
    { title: l('GoF', 'GoF'), text: l('22 dos 23 padrões do livro "Design Patterns" (Gamma, Helm, Johnson e Vlissides), divididos em criacionais, estruturais e comportamentais. O Interpreter ficou de fora.', '22 of the 23 patterns in the "Design Patterns" book (Gamma, Helm, Johnson and Vlissides), split into creational, structural and behavioral. Interpreter is not included.') },
    { title: l('Composição em vez de herança', 'Composition over inheritance'), text: l('Strategy, Decorator, Bridge e State trocam subclasses por objetos combináveis em tempo de execução.', 'Strategy, Decorator, Bridge and State replace subclasses with objects combined at run time.') },
    { title: l('Aberto/fechado', 'Open/closed'), text: l('Incluir um comportamento novo sem alterar o que já funciona é o ganho comum a boa parte dos padrões.', 'Adding behavior without changing what already works is the gain most patterns share.') },
    { title: l('Padrão tem custo', 'Patterns have a cost'), text: l('Cada um acrescenta indireção. Por isso todos trazem uma seção "Quando não usar".', 'Each one adds indirection. That is why they all include a "When not to use it" section.') },
  ],
  realVsSimulated: l(
    'Real: as duas implementações de cada padrão são classes TypeScript executadas no navegador, e os números das tabelas vêm delas. Simulado: os sistemas externos (broker, serviço de pagamento, banco) são objetos em memória, e os tempos de Circuit Breaker, Retry e Cache Aside usam um relógio simulado, sem espera real. O código Java é educacional e não é executado.',
    'Real: both implementations of each pattern are TypeScript classes running in the browser, and the numbers in the tables come from them. Simulated: external systems (broker, payment service, database) are in-memory objects, and the timings in Circuit Breaker, Retry and Cache Aside use a simulated clock, with no real waiting. The Java code is educational and is not executed.',
  ),
};
