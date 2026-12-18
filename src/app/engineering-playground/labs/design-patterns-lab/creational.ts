import { PatternDemo, edges, fact, node, note, step } from './pattern.model';

// #region snippet:singleton-naive
export class AppConfig {
  static created = 0;
  timeout = 10;

  constructor() {
    AppConfig.created++; // cada módulo lê e mantém a sua cópia
  }
}
// #endregion

// #region snippet:singleton
export class ConfigRegistry {
  private static instance: ConfigRegistry | null = null;
  static created = 0;
  timeout = 10;

  private constructor() {
    ConfigRegistry.created++;
  }

  static get(): ConfigRegistry {
    return (this.instance ??= new ConfigRegistry());
  }

  /** Estado global atrapalha testes: é preciso um jeito explícito de zerá-lo */
  static reset(): void {
    this.instance = null;
    this.created = 0;
  }
}
// #endregion

export function singletonDemo(): PatternDemo {
  ConfigRegistry.reset();
  AppConfig.created = 0;
  const own = new Map<string, AppConfig>();
  const naive = (m: string) => {
    if (!own.has(m)) own.set(m, new AppConfig());
    return own.get(m)!;
  };
  const name: Record<string, string> = { a: 'OrderModule', b: 'PaymentModule' };
  return {
    controls: [{ id: 'module', kind: 'select', label: { pt: 'Módulo', en: 'Module' }, value: 'a', options: [{ value: 'a', label: 'OrderModule' }, { value: 'b', label: 'PaymentModule' }] }],
    actions: [
      { id: 'read', label: { pt: 'Ler configuração', en: 'Read configuration' } },
      { id: 'raise', label: { pt: 'Aumentar o timeout em 5 s', en: 'Raise the timeout by 5 s' } },
    ],
    act(action, v) {
      const m = v['module'];
      const beforeNaive = AppConfig.created;
      const before = ConfigRegistry.created;
      const a = naive(m);
      const b = ConfigRegistry.get();
      if (action === 'raise') {
        a.timeout += 5;
        b.timeout += 5;
      }
      const newNaive = AppConfig.created > beforeNaive;
      const isNew = ConfigRegistry.created > before;
      return {
        without: [
          note(newNaive ? `${name[m]} criou a própria AppConfig` : `${name[m]} usa a cópia que já tinha`, newNaive ? `${name[m]} created its own AppConfig` : `${name[m]} uses the copy it already had`, newNaive ? 'bad' : 'info'),
          note(`timeout lido por ${name[m]}: ${a.timeout} s`, `timeout read by ${name[m]}: ${a.timeout} s`),
        ],
        with: [
          step(m, `${name[m]} chama ConfigRegistry.get()`, `${name[m]} calls ConfigRegistry.get()`),
          step('registry', isNew ? 'Primeiro acesso: a instância é criada' : 'A instância existente é devolvida', isNew ? 'First access: the instance is created' : 'The existing instance is returned', 'ok'),
          step(m, `timeout lido: ${b.timeout} s`, `timeout read: ${b.timeout} s`),
        ],
      };
    },
    facts() {
      const seen = (m: string) => (own.has(m) ? `${own.get(m)!.timeout} s` : '—');
      const shared = ConfigRegistry.created ? `${ConfigRegistry.get().timeout} s` : '—';
      return [
        fact('Instâncias criadas', 'Instances created', AppConfig.created, ConfigRegistry.created),
        fact('timeout visto por OrderModule', 'timeout seen by OrderModule', seen('a'), shared),
        fact('timeout visto por PaymentModule', 'timeout seen by PaymentModule', seen('b'), shared),
      ];
    },
    diagram: () => ({
      nodes: [node('a', 'OrderModule', 'client', 0, 0), node('b', 'PaymentModule', 'client', 0, 1), node('registry', 'ConfigRegistry', 'class', 1.4, 0.5)],
      edges: edges('a>registry', 'b>registry'),
    }),
  };
}

// #region snippet:factory-method-naive
export function sendNaive(kind: string, text: string): string {
  switch (kind) {
    case 'email': return `E-mail: ${text}`;
    case 'sms': return `SMS: ${text.slice(0, 20)}`;
    case 'push': return `Push: ${text.slice(0, 40)}`;
    default: throw new Error(kind);
  }
}

export function previewNaive(kind: string, text: string): string {
  switch (kind) { // o mesmo switch, repetido: "push" foi esquecido aqui
    case 'email': return `E-mail: ${text}`;
    case 'sms': return `SMS: ${text.slice(0, 20)}`;
    default: throw new Error(kind);
  }
}
// #endregion

// #region snippet:factory-method
export interface Channel {
  readonly name: string;
  render(text: string): string;
}

export abstract class Notifier {
  /** Factory Method: a subclasse decide qual canal criar */
  protected abstract createChannel(): Channel;

  preview(text: string): string {
    return this.createChannel().render(text);
  }
}

export class EmailNotifier extends Notifier {
  protected createChannel(): Channel {
    return { name: 'EmailChannel', render: (t) => `E-mail: ${t}` };
  }
}

export class SmsNotifier extends Notifier {
  protected createChannel(): Channel {
    return { name: 'SmsChannel', render: (t) => `SMS: ${t.slice(0, 20)}` };
  }
}

export class PushNotifier extends Notifier {
  protected createChannel(): Channel {
    return { name: 'PushChannel', render: (t) => `Push: ${t.slice(0, 40)}` };
  }
}
// #endregion

const NOTIFIERS: Record<string, { label: string; make: () => Notifier }> = {
  email: { label: 'Email', make: () => new EmailNotifier() },
  sms: { label: 'Sms', make: () => new SmsNotifier() },
  push: { label: 'Push', make: () => new PushNotifier() },
};

export function factoryMethodDemo(): PatternDemo {
  let failures = 0;
  let kind = 'email';
  const text = 'Pedido 1042 confirmado / Order 1042 confirmed';
  return {
    controls: [{ id: 'kind', kind: 'select', label: { pt: 'Tipo de notificação', en: 'Notification type' }, value: 'email', options: [{ value: 'email', label: 'E-mail' }, { value: 'sms', label: 'SMS' }, { value: 'push', label: 'Push' }] }],
    actions: [
      { id: 'send', label: { pt: 'Enviar', en: 'Send' } },
      { id: 'preview', label: { pt: 'Pré-visualizar', en: 'Preview' } },
    ],
    act(action, v) {
      kind = v['kind'];
      const { label, make } = NOTIFIERS[kind];
      const out = make().preview(text);
      const run = action === 'send' ? sendNaive : previewNaive;
      let naive;
      try {
        naive = note(`switch → "${run(kind, text)}"`, `switch → "${run(kind, text)}"`, 'ok');
      } catch {
        failures++;
        naive = note(`Erro: este switch não conhece "${kind}" (foi esquecido ao criar o tipo)`, `Error: this switch does not know "${kind}" (it was forgotten when the type was added)`, 'bad');
      }
      return {
        without: [note('O cliente escolhe a classe num switch', 'The client picks the class in a switch'), naive],
        with: [
          step('client', 'O cliente só conhece Notifier', 'The client only knows Notifier'),
          step('creator', `${label}Notifier executa o fluxo comum`, `${label}Notifier runs the shared flow`),
          step('product', `createChannel() devolve ${label}Channel`, `createChannel() returns ${label}Channel`, 'ok'),
          step('client', `Resultado: "${out}"`, `Result: "${out}"`, 'ok'),
        ],
      };
    },
    facts: () => [
      fact('Lugares a alterar para um tipo novo', 'Places to change for a new type', '2 switch', { pt: '1 subclasse', en: '1 subclass' }),
      fact('Falhas por caso esquecido', 'Failures due to a forgotten case', failures, 0),
    ],
    diagram: () => ({
      nodes: [node('client', { pt: 'Cliente', en: 'Client' }, 'client', 0, 0), node('abstract', 'Notifier', 'abstract', 1.3, 0), node('creator', `${NOTIFIERS[kind].label}Notifier`, 'class', 1.3, 1), node('product', `${NOTIFIERS[kind].label}Channel`, 'class', 2.6, 1)],
      edges: edges('client>abstract', 'creator..>abstract', 'creator>product'),
    }),
  };
}

// #region snippet:abstract-factory-naive
export class NaiveCheckout {
  private tax = (v: number) => v * 0.17;
  private format = (v: number) => `BRL ${v.toFixed(2).replace('.', ',')}`;

  setRegion(region: string): void {
    this.tax = region === 'eu' ? (v) => v * 0.21 : (v) => v * 0.17;
    // faltou trocar this.format: nada obriga a mudar a família inteira
  }

  invoice(total: number): string {
    return this.format(total + this.tax(total));
  }
}
// #endregion

// #region snippet:abstract-factory
export interface RegionFactory {
  createTax(): (value: number) => number;
  createFormatter(): (value: number) => string;
}

export class BrazilFactory implements RegionFactory {
  createTax = () => (v: number) => v * 0.17;
  createFormatter = () => (v: number) => `BRL ${v.toFixed(2).replace('.', ',')}`;
}

export class EuropeFactory implements RegionFactory {
  createTax = () => (v: number) => v * 0.21;
  createFormatter = () => (v: number) => `EUR ${v.toFixed(2)}`;
}

export class Checkout {
  constructor(private readonly factory: RegionFactory) {}

  invoice(total: number): string {
    const tax = this.factory.createTax();
    const format = this.factory.createFormatter();
    return format(total + tax(total));
  }
}
// #endregion

export function abstractFactoryDemo(): PatternDemo {
  const naive = new NaiveCheckout();
  let region = 'br';
  let mixed = 0;
  return {
    controls: [
      { id: 'region', kind: 'select', label: { pt: 'Região', en: 'Region' }, value: 'eu', options: [{ value: 'br', label: { pt: 'Brasil', en: 'Brazil' } }, { value: 'eu', label: { pt: 'Europa', en: 'Europe' } }] },
      { id: 'total', kind: 'number', label: { pt: 'Total', en: 'Total' }, value: '100', min: 1, max: 100000 },
    ],
    actions: [{ id: 'invoice', label: { pt: 'Emitir fatura', en: 'Issue invoice' } }],
    act(_, v) {
      region = v['region'];
      const total = Number(v['total']);
      naive.setRegion(region);
      const bad = naive.invoice(total);
      const good = new Checkout(region === 'eu' ? new EuropeFactory() : new BrazilFactory()).invoice(total);
      const wrong = bad !== good;
      if (wrong) mixed++;
      return {
        without: [
          note('Imposto e formato são trocados separadamente', 'Tax and format are switched separately'),
          note(`Fatura: ${bad}${wrong ? ' — imposto europeu com formato brasileiro' : ''}`, `Invoice: ${bad}${wrong ? ' — European tax with the Brazilian format' : ''}`, wrong ? 'bad' : 'ok'),
        ],
        with: [
          step('client', 'Checkout recebe uma fábrica', 'Checkout receives a factory'),
          step('factory', `${region === 'eu' ? 'EuropeFactory' : 'BrazilFactory'} selecionada`, `${region === 'eu' ? 'EuropeFactory' : 'BrazilFactory'} selected`),
          step('tax', 'createTax(): regra da mesma família', 'createTax(): rule from the same family'),
          step('format', 'createFormatter(): formato da mesma família', 'createFormatter(): format from the same family'),
          step('client', `Fatura: ${good}`, `Invoice: ${good}`, 'ok'),
        ],
      };
    },
    facts: () => [fact('Faturas com famílias misturadas', 'Invoices mixing families', mixed, 0), fact('Garantia de consistência', 'Consistency guarantee', { pt: 'disciplina do programador', en: "programmer's discipline" }, { pt: 'a própria fábrica', en: 'the factory itself' })],
    diagram: () => ({
      nodes: [node('client', 'Checkout', 'client', 0, 0.5), node('factory', region === 'eu' ? 'EuropeFactory' : 'BrazilFactory', 'class', 1.3, 0.5), node('tax', 'Tax', 'class', 2.6, 0), node('format', 'Formatter', 'class', 2.6, 1)],
      edges: edges('client>factory', 'factory>tax', 'factory>format'),
    }),
  };
}

// #region snippet:builder-naive
export class NaiveRequest {
  // Seis parâmetros posicionais: trocar dois números de lugar compila sem erro
  constructor(
    readonly method: string,
    readonly url: string,
    readonly body: string | null,
    readonly timeoutMs: number,
    readonly retries: number,
    readonly gzip: boolean,
  ) {}
}
// #endregion

// #region snippet:builder
export interface HttpRequest {
  readonly method: string;
  readonly url: string;
  readonly body: string | null;
  readonly timeoutMs: number;
  readonly retries: number;
}

export class RequestBuilder {
  private body: string | null = null;
  private timeoutMs = 2000;
  private retries = 0;

  constructor(private readonly method: string, private readonly url: string) {}

  withBody(body: string): this { this.body = body; return this; }
  withTimeout(ms: number): this { this.timeoutMs = ms; return this; }
  withRetries(n: number): this { this.retries = n; return this; }

  build(): HttpRequest {
    if (this.method === 'GET' && this.body !== null) throw new Error('GET does not accept a body');
    const { method, url, body, timeoutMs, retries } = this;
    return Object.freeze({ method, url, body, timeoutMs, retries });
  }
}
// #endregion

export function builderDemo(): PatternDemo {
  let lastNaive = '—';
  let last = '—';
  return {
    controls: [
      { id: 'method', kind: 'select', label: { pt: 'Método', en: 'Method' }, value: 'POST', options: [{ value: 'GET', label: 'GET' }, { value: 'POST', label: 'POST' }] },
      { id: 'timeout', kind: 'number', label: { pt: 'Timeout (ms)', en: 'Timeout (ms)' }, value: '3000', min: 1, max: 60000 },
      { id: 'retries', kind: 'number', label: { pt: 'Tentativas extras', en: 'Retries' }, value: '2', min: 0, max: 10 },
      { id: 'body', kind: 'check', label: { pt: 'Enviar corpo', en: 'Send a body' }, value: 'true' },
    ],
    actions: [{ id: 'build', label: { pt: 'Montar requisição', en: 'Build request' } }],
    act(_, v) {
      const timeout = Number(v['timeout']);
      const retries = Number(v['retries']);
      const body = v['body'] === 'true' ? '{"id":1}' : null;
      // A chamada ingênua inverte timeout e tentativas, como acontece com parâmetros posicionais do mesmo tipo
      const naive = new NaiveRequest(v['method'], '/orders', body, retries, timeout, false);
      lastNaive = `timeout=${naive.timeoutMs} retries=${naive.retries}`;
      const builder = new RequestBuilder(v['method'], '/orders').withTimeout(timeout).withRetries(retries);
      if (body) builder.withBody(body);
      const steps = [
        step('client', `new RequestBuilder("${v['method']}", "/orders")`, `new RequestBuilder("${v['method']}", "/orders")`),
        step('builder', `withTimeout(${timeout}).withRetries(${retries})${body ? '.withBody(…)' : ''}`, `withTimeout(${timeout}).withRetries(${retries})${body ? '.withBody(…)' : ''}`),
      ];
      try {
        const r = builder.build();
        last = `timeout=${r.timeoutMs} retries=${r.retries}`;
        steps.push(step('product', `build(): objeto imutável e válido (${last})`, `build(): immutable, valid object (${last})`, 'ok'));
      } catch {
        last = 'Error';
        steps.push(step('builder', 'build() recusou: GET não aceita corpo', 'build() refused: GET does not accept a body', 'ok'));
      }
      const invalid = v['method'] === 'GET' && !!body;
      return {
        without: [
          note(`new NaiveRequest("${v['method']}", "/orders", …, ${retries}, ${timeout}, false)`, `new NaiveRequest("${v['method']}", "/orders", …, ${retries}, ${timeout}, false)`),
          timeout === retries
            ? note('Os dois números são iguais: a inversão não aparece', 'Both numbers are equal: the swap goes unnoticed')
            : note(`Timeout e tentativas foram invertidos na chamada: ${lastNaive}`, `Timeout and retries were swapped in the call: ${lastNaive}`, 'bad'),
          ...(invalid ? [note('GET com corpo foi aceito sem aviso', 'A GET with a body was accepted silently', 'bad')] : []),
        ],
        with: steps,
      };
    },
    facts: () => [fact('Última requisição', 'Last request', lastNaive, last), fact('Validação', 'Validation', { pt: 'nenhuma', en: 'none' }, 'build()')],
    diagram: () => ({ nodes: [node('client', { pt: 'Cliente', en: 'Client' }, 'client', 0, 0), node('builder', 'RequestBuilder', 'class', 1.3, 0), node('product', 'HttpRequest', 'class', 2.6, 0)], edges: edges('client>builder', 'builder>product') }),
  };
}

// #region snippet:prototype-naive
export interface ReportData {
  title: string;
  filters: string[];
}

/** "Copia" só a referência do objeto interno: as duas variáveis dividem os mesmos filtros */
export function copyNaive(source: ReportData): ReportData {
  return { ...source };
}
// #endregion

// #region snippet:prototype
export class ReportTemplate {
  constructor(public title: string, public filters: string[]) {}

  /** O próprio objeto sabe se copiar, inclusive as partes internas */
  clone(): ReportTemplate {
    return new ReportTemplate(this.title, [...this.filters]);
  }
}
// #endregion

export function prototypeDemo(): PatternDemo {
  const naive: ReportData[] = [{ title: 'Vendas', filters: ['2026'] }];
  const real: ReportTemplate[] = [new ReportTemplate('Vendas', ['2026'])];
  const show = (r?: ReportData) => (r ? `[${r.filters.join(', ')}]` : '—');
  return {
    controls: [{ id: 'filter', kind: 'select', label: { pt: 'Filtro a adicionar', en: 'Filter to add' }, value: 'DF', options: ['DF', 'SP', 'online', 'VIP'].map((f) => ({ value: f, label: f })) }],
    actions: [
      { id: 'clone', label: { pt: 'Clonar o modelo', en: 'Clone the template' } },
      { id: 'edit', label: { pt: 'Adicionar filtro à última cópia', en: 'Add filter to the last copy' } },
    ],
    act(action, v) {
      if (action === 'clone' || real.length === 1) {
        naive.push(copyNaive(naive[0]));
        real.push(real[0].clone());
      }
      if (action === 'clone') {
        return {
          without: [note('{ ...modelo } copiou a referência da lista de filtros', '{ ...template } copied the reference to the filter list')],
          with: [step('client', 'O cliente pede uma cópia', 'The client asks for a copy'), step('proto', 'clone() copia também a lista interna', 'clone() also copies the inner list', 'ok'), step('copy', `Cópia ${real.length - 1} criada`, `Copy ${real.length - 1} created`, 'ok')],
        };
      }
      const f = v['filter'];
      naive[naive.length - 1].filters.push(f);
      real[real.length - 1].filters.push(f);
      return {
        without: [note(`Filtro "${f}" adicionado à cópia…`, `Filter "${f}" added to the copy…`), note(`…e o modelo original também mudou: ${show(naive[0])}`, `…and the original template changed too: ${show(naive[0])}`, 'bad')],
        with: [step('copy', `Filtro "${f}" adicionado à cópia: ${show(real[real.length - 1])}`, `Filter "${f}" added to the copy: ${show(real[real.length - 1])}`), step('proto', `O original continua igual: ${show(real[0])}`, `The original is unchanged: ${show(real[0])}`, 'ok')],
      };
    },
    facts: () => [
      fact('Filtros do modelo original', "Original template's filters", show(naive[0]), show(real[0])),
      fact('Filtros da última cópia', "Last copy's filters", naive.length > 1 ? show(naive[naive.length - 1]) : '—', real.length > 1 ? show(real[real.length - 1]) : '—'),
      fact('Cópias', 'Copies', naive.length - 1, real.length - 1),
    ],
    diagram: () => ({ nodes: [node('client', { pt: 'Cliente', en: 'Client' }, 'client', 0, 0), node('proto', 'ReportTemplate', 'class', 1.3, 0), node('copy', { pt: 'Cópia', en: 'Copy' }, 'class', 2.6, 0)], edges: edges('client>proto', 'proto>copy') }),
  };
}
