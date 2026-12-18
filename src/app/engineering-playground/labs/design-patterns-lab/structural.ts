import { PatternDemo, edges, fact, money, node, note, step } from './pattern.model';

// #region snippet:adapter-naive
/** Biblioteca legada: recebe CENTAVOS e responde com um código em texto */
export class LegacyPayments {
  readonly charged: number[] = [];

  executar(centavos: number): string {
    this.charged.push(centavos);
    return centavos > 0 ? 'COD:00' : 'COD:99';
  }
}

export function payNaive(legacy: LegacyPayments, reais: number): boolean {
  // Unidade errada e comparação com "OK", que a biblioteca nunca devolve
  return legacy.executar(reais) === 'OK';
}
// #endregion

// #region snippet:adapter
export interface PaymentGateway {
  pay(reais: number): { approved: boolean };
}

export class LegacyPaymentsAdapter implements PaymentGateway {
  constructor(private readonly legacy: LegacyPayments) {}

  pay(reais: number): { approved: boolean } {
    const code = this.legacy.executar(Math.round(reais * 100));
    return { approved: code === 'COD:00' };
  }
}
// #endregion

export function adapterDemo(): PatternDemo {
  const naiveLegacy = new LegacyPayments();
  const legacy = new LegacyPayments();
  const gateway: PaymentGateway = new LegacyPaymentsAdapter(legacy);
  const total = (l: LegacyPayments) => money(l.charged.reduce((a, b) => a + b, 0) / 100);
  return {
    controls: [{ id: 'amount', kind: 'number', label: { pt: 'Valor (R$)', en: 'Amount (R$)' }, value: '150', min: 1, max: 10000 }],
    actions: [{ id: 'pay', label: { pt: 'Pagar', en: 'Pay' } }],
    act(_, v) {
      const amount = Number(v['amount']);
      const naiveOk = payNaive(naiveLegacy, amount);
      const ok = gateway.pay(amount).approved;
      const charged = money(amount / 100);
      const cents = Math.round(amount * 100);
      return {
        without: [
          note(`legacy.executar(${amount}) — o número foi lido como centavos`, `legacy.executar(${amount}) — the number was read as cents`, 'bad'),
          note(`Cobrado ${charged.pt}; resposta interpretada como ${naiveOk ? 'aprovada' : 'recusada'}`, `Charged ${charged.en}; answer read as ${naiveOk ? 'approved' : 'declined'}`, 'bad'),
        ],
        with: [
          step('client', `gateway.pay(${amount})`, `gateway.pay(${amount})`),
          step('adapter', `Converte para ${cents} centavos`, `Converts to ${cents} cents`),
          step('legacy', 'executar() responde COD:00', 'executar() answers COD:00'),
          step('adapter', `Traduz o código: approved = ${ok}`, `Translates the code: approved = ${ok}`, 'ok'),
        ],
      };
    },
    facts: () => [fact('Total cobrado', 'Total charged', total(naiveLegacy), total(legacy)), fact('Cobranças', 'Charges', naiveLegacy.charged.length, legacy.charged.length)],
    diagram: () => ({
      nodes: [node('client', { pt: 'Cliente', en: 'Client' }, 'client', 0, 0), node('target', 'PaymentGateway', 'abstract', 1.3, 0), node('adapter', 'LegacyPaymentsAdapter', 'class', 1.3, 1), node('legacy', 'LegacyPayments', 'class', 2.6, 1)],
      edges: edges('client>target', 'adapter..>target', 'adapter>legacy'),
    }),
  };
}

// #region snippet:bridge-naive
/** Uma classe por combinação: tipos × canais */
export const BRIDGE_NAIVE: Record<string, (text: string) => string> = {
  AlertByEmail: (t) => `E-mail: [!] ${t}`,
  AlertBySlack: (t) => `Slack: [!] ${t}`,
  ReportByEmail: (t) => `E-mail: ${t} (PDF)`,
  ReportBySlack: (t) => `Slack: ${t} (PDF)`,
  // AlertBySms e ReportBySms ainda não existem
};
// #endregion

// #region snippet:bridge
export interface Transport {
  deliver(text: string): string;
}

export const TRANSPORTS: Record<string, Transport> = {
  Email: { deliver: (t) => `E-mail: ${t}` },
  Slack: { deliver: (t) => `Slack: ${t}` },
  Sms: { deliver: (t) => `SMS: ${t}` },
};

export abstract class Message {
  constructor(protected readonly transport: Transport) {}
  abstract send(text: string): string;
}

export class Alert extends Message {
  send(text: string): string {
    return this.transport.deliver(`[!] ${text}`);
  }
}

export class Report extends Message {
  send(text: string): string {
    return this.transport.deliver(`${text} (PDF)`);
  }
}
// #endregion

export function bridgeDemo(): PatternDemo {
  let type = 'Alert';
  let channel = 'Email';
  let missing = 0;
  return {
    controls: [
      { id: 'type', kind: 'select', label: { pt: 'Abstração', en: 'Abstraction' }, value: 'Alert', options: [{ value: 'Alert', label: 'Alert' }, { value: 'Report', label: 'Report' }] },
      { id: 'channel', kind: 'select', label: { pt: 'Implementação', en: 'Implementation' }, value: 'Email', options: Object.keys(TRANSPORTS).map((c) => ({ value: c, label: c })) },
    ],
    actions: [{ id: 'send', label: { pt: 'Enviar', en: 'Send' } }],
    act(_, v) {
      type = v['type'];
      channel = v['channel'];
      const cls = `${type}By${channel}`;
      const naive = BRIDGE_NAIVE[cls];
      if (!naive) missing++;
      const out = new (type === 'Alert' ? Alert : Report)(TRANSPORTS[channel]).send('CPU 97%');
      return {
        without: [naive ? note(`${cls}: "${naive('CPU 97%')}"`, `${cls}: "${naive('CPU 97%')}"`, 'ok') : note(`A classe ${cls} não existe: é preciso escrevê-la`, `The class ${cls} does not exist: it must be written`, 'bad')],
        with: [step('client', `new ${type}(${channel})`, `new ${type}(${channel})`), step('type', `${type} formata o conteúdo`, `${type} formats the content`), step('transport', `${channel} entrega: "${out}"`, `${channel} delivers: "${out}"`, 'ok')],
      };
    },
    facts: () => [
      fact('Classes para 2 tipos e 3 canais', 'Classes for 2 types and 3 channels', '2 × 3 = 6', '2 + 3 = 5'),
      fact('Classes para 5 tipos e 5 canais', 'Classes for 5 types and 5 channels', '5 × 5 = 25', '5 + 5 = 10'),
      fact('Combinações inexistentes encontradas', 'Missing combinations hit', missing, 0),
    ],
    diagram: () => ({
      nodes: [node('client', { pt: 'Cliente', en: 'Client' }, 'client', 0, 0), node('type', type, 'class', 1.3, 0), node('transport', channel, 'class', 2.6, 0)],
      edges: edges('client>type', 'type>transport'),
    }),
  };
}

// #region snippet:composite-naive
export interface NaiveItem {
  price: number;
  content?: NaiveItem[];
}

/** Soma só o primeiro nível: caixas dentro de caixas são ignoradas */
export function totalNaive(items: NaiveItem[]): number {
  let total = 0;
  for (const item of items) {
    total += item.price;
    for (const inner of item.content ?? []) total += inner.price;
  }
  return total;
}
// #endregion

// #region snippet:composite
export interface OrderPart {
  total(): number;
}

export class Product implements OrderPart {
  constructor(private readonly price: number) {}
  total(): number {
    return this.price;
  }
}

export class Box implements OrderPart {
  private readonly parts: OrderPart[] = [];
  add(...parts: OrderPart[]): this {
    this.parts.push(...parts);
    return this;
  }
  /** Folha ou caixa, a chamada é a mesma: a recursão percorre qualquer profundidade */
  total(): number {
    return this.parts.reduce((sum, p) => sum + p.total(), 0);
  }
}
// #endregion

export function compositeDemo(): PatternDemo {
  const root = new Box();
  const naiveRoot: NaiveItem[] = [];
  let innermost = root;
  let naiveInner = naiveRoot;
  let depth = 0;
  let count = 0;
  let computed: [number, number] | null = null;
  return {
    controls: [{ id: 'price', kind: 'number', label: { pt: 'Preço do produto', en: 'Product price' }, value: '50', min: 1, max: 1000 }],
    actions: [
      { id: 'product', label: { pt: 'Adicionar produto', en: 'Add product' } },
      { id: 'box', label: { pt: 'Adicionar caixa dentro da última', en: 'Add a box inside the last one' } },
      { id: 'total', label: { pt: 'Calcular total', en: 'Compute total' } },
    ],
    act(action, v) {
      const price = Number(v['price']);
      if (action === 'total') {
        const bad = totalNaive(naiveRoot);
        const good = root.total();
        computed = [bad, good];
        return {
          without: [note(`Dois laços aninhados: ${money(bad).pt}${bad !== good ? ' — itens mais profundos ignorados' : ''}`, `Two nested loops: ${money(bad).en}${bad !== good ? ' — deeper items ignored' : ''}`, bad === good ? 'ok' : 'bad')],
          with: [step('client', 'pedido.total()', 'order.total()'), ...Array.from({ length: depth }, (_, i) => step(`box${i + 1}`, `Caixa ${i + 1} repassa total() aos seus itens`, `Box ${i + 1} forwards total() to its items`)), step('root', `Total: ${money(good).pt}`, `Total: ${money(good).en}`, 'ok')],
        };
      }
      computed = null;
      if (action === 'box') {
        if (depth >= 4) return { without: [note('Limite de 4 caixas na demonstração', 'Limit of 4 boxes in the demo')], with: [note('Limite de 4 caixas na demonstração', 'Limit of 4 boxes in the demo')] };
        const box = new Box();
        const naive: NaiveItem = { price: 0, content: [] };
        innermost.add(box);
        naiveInner.push(naive);
        innermost = box;
        naiveInner = naive.content!;
        depth++;
      }
      innermost.add(new Product(price));
      naiveInner.push({ price });
      count++;
      const where = depth ? `box${depth}` : 'root';
      const added = money(price);
      return {
        without: [note(`Produto de ${added.pt} no nível ${depth}`, `${added.en} product at level ${depth}`)],
        with: [step('client', 'add() vale para produto ou caixa', 'add() works for a product or a box'), step(where, `Produto de ${added.pt} no nível ${depth}`, `${added.en} product at level ${depth}`, 'ok')],
      };
    },
    facts: () => [fact('Produtos', 'Products', count, count), fact('Profundidade das caixas', 'Box depth', depth, depth), fact('Último total', 'Last total', computed ? money(computed[0]) : '—', computed ? money(computed[1]) : '—')],
    diagram: () => ({
      nodes: [node('client', { pt: 'Cliente', en: 'Client' }, 'client', 0, 0), node('root', { pt: 'Pedido (Box)', en: 'Order (Box)' }, 'class', 1.2, 0), ...Array.from({ length: depth }, (_, i) => node(`box${i + 1}`, { pt: `Caixa ${i + 1}`, en: `Box ${i + 1}` }, 'class', 1.2 + ((i + 1) % 2) * 1.2, Math.ceil((i + 1) / 2)))],
      edges: edges('client>root', ...Array.from({ length: depth }, (_, i) => `${i ? `box${i}` : 'root'}>box${i + 1}`)),
    }),
  };
}

// #region snippet:decorator-naive
/** Um comportamento novo = mais um parâmetro e mais um if em todos os caminhos */
export function fetchNaive(get: () => string, cache: Map<string, string>, useCache: boolean, retry: boolean): string {
  if (useCache && cache.has('/rates')) return cache.get('/rates')!;
  let body: string;
  if (retry) {
    try { body = get(); } catch { body = get(); }
  } else {
    body = get();
  }
  if (useCache) cache.set('/rates', body);
  return body;
}
// #endregion

// #region snippet:decorator
export interface HttpClient {
  get(url: string): string;
}

export class RetryClient implements HttpClient {
  constructor(private readonly inner: HttpClient) {}
  get(url: string): string {
    try { return this.inner.get(url); } catch { return this.inner.get(url); }
  }
}

export class CacheClient implements HttpClient {
  private readonly entries = new Map<string, string>();
  constructor(private readonly inner: HttpClient) {}
  get(url: string): string {
    const cached = this.entries.get(url);
    if (cached !== undefined) return cached;
    const body = this.inner.get(url);
    this.entries.set(url, body);
    return body;
  }
}

export class MetricsClient implements HttpClient {
  calls = 0;
  constructor(private readonly inner: HttpClient) {}
  get(url: string): string {
    this.calls++;
    return this.inner.get(url);
  }
}
// #endregion

/** Cliente de base da demonstração: falha, de forma determinística, uma chamada sim e outra não */
export class FlakyClient implements HttpClient {
  network = 0;
  get(url: string): string {
    this.network++;
    if (this.network % 2 === 1) throw new Error(`503 ${url}`);
    return '200 OK';
  }
}

export function decoratorDemo(): PatternDemo {
  let signature = '';
  let chain: string[] = ['HttpClient'];
  let base = new FlakyClient();
  let client: HttpClient = base;
  let metrics: MetricsClient | null = null;
  let naiveBase = new FlakyClient();
  let naiveCache = new Map<string, string>();
  let errors = 0;
  let naiveErrors = 0;
  const compose = (v: Record<string, string>) => {
    const next = ['retry', 'cache', 'metrics'].filter((k) => v[k] === 'true').join(',');
    if (next === signature && base.network) return;
    signature = next;
    base = new FlakyClient();
    naiveBase = new FlakyClient();
    naiveCache = new Map();
    client = base;
    metrics = null;
    chain = ['HttpClient'];
    if (v['retry'] === 'true') { client = new RetryClient(client); chain.unshift('RetryClient'); }
    if (v['cache'] === 'true') { client = new CacheClient(client); chain.unshift('CacheClient'); }
    if (v['metrics'] === 'true') { client = metrics = new MetricsClient(client); chain.unshift('MetricsClient'); }
  };
  return {
    controls: [
      { id: 'retry', kind: 'check', label: { pt: 'Retry (nova tentativa)', en: 'Retry' }, value: 'true' },
      { id: 'cache', kind: 'check', label: { pt: 'Cache', en: 'Cache' }, value: 'false' },
      { id: 'metrics', kind: 'check', label: { pt: 'Métricas', en: 'Metrics' }, value: 'false' },
    ],
    actions: [{ id: 'get', label: { pt: 'Chamar get("/rates")', en: 'Call get("/rates")' } }],
    act(_, v) {
      compose(v);
      const before = base.network;
      let ok = true;
      try { client.get('/rates'); } catch { ok = false; errors++; }
      const hops = base.network - before;
      let naiveOk = true;
      try { fetchNaive(() => naiveBase.get('/rates'), naiveCache, v['cache'] === 'true', v['retry'] === 'true'); } catch { naiveOk = false; naiveErrors++; }
      const layers = hops ? chain : chain.slice(0, chain.indexOf('CacheClient') + 1);
      return {
        without: [
          note('Uma função com um parâmetro e um if por comportamento', 'One function with a parameter and an if per behavior'),
          note(naiveOk ? 'Resposta recebida' : 'Erro 503 (sem nova tentativa)', naiveOk ? 'Response received' : 'Error 503 (no retry)', naiveOk ? 'ok' : 'bad'),
          ...(v['metrics'] === 'true' ? [note('Métricas ignoradas: exigem mudar a assinatura da função', 'Metrics ignored: they require changing the function signature', 'bad')] : []),
        ],
        with: [
          step('client', `Composição: ${chain.join(' → ')}`, `Composition: ${chain.join(' → ')}`),
          ...layers.map((c) =>
            c === 'HttpClient'
              ? step(c, `${hops} ${hops === 1 ? 'acesso' : 'acessos'} à rede`, `${hops} network ${hops === 1 ? 'call' : 'calls'}`, ok ? 'ok' : 'bad')
              : c === 'CacheClient' && !hops
                ? step(c, 'Encontrado no cache: a rede não foi usada', 'Found in the cache: the network was not used', 'ok')
                : step(c, `${c} repassa a chamada`, `${c} forwards the call`),
          ),
          step('client', ok ? 'Resposta 200 OK' : 'Erro 503: adicione o Retry', ok ? 'Response 200 OK' : 'Error 503: add Retry', ok ? 'ok' : 'bad'),
        ],
      };
    },
    facts: () => [
      fact('Chamadas com erro', 'Failed calls', naiveErrors, errors),
      fact('Acessos à rede (composição atual)', 'Network calls (current composition)', naiveBase.network, base.network),
      fact('Chamadas medidas', 'Measured calls', '—', metrics ? metrics.calls : '—'),
    ],
    diagram: () => ({ nodes: [node('client', { pt: 'Cliente', en: 'Client' }, 'client', 0, 0), ...chain.map((c, i) => node(c, c, 'class', 1.1 * ((i + 1) % 3), Math.floor((i + 1) / 3)))], edges: edges(`client>${chain[0]}`, ...chain.slice(1).map((c, i) => `${chain[i]}>${c}`)) }),
  };
}

// #region snippet:facade-naive
export class Shop {
  stock = 5;
  charged = 0;
  shipments = 0;

  reserve(): void { this.stock--; }
  release(): void { this.stock++; }
  charge(ok: boolean): void { if (!ok) throw new Error('declined'); this.charged++; }
  ship(): void { this.shipments++; }
}

/** Cada tela repete a sequência; esta esqueceu de devolver o estoque quando o pagamento falha */
export function buyNaive(shop: Shop, cardOk: boolean): void {
  shop.reserve();
  shop.charge(cardOk);
  shop.ship();
}
// #endregion

// #region snippet:facade
export class CheckoutFacade {
  constructor(private readonly shop: Shop) {}

  /** Uma operação simples esconde a ordem e o tratamento de falhas dos subsistemas */
  buy(cardOk: boolean): boolean {
    this.shop.reserve();
    try {
      this.shop.charge(cardOk);
    } catch {
      this.shop.release();
      return false;
    }
    this.shop.ship();
    return true;
  }
}
// #endregion

export function facadeDemo(): PatternDemo {
  const naive = new Shop();
  const shop = new Shop();
  const facade = new CheckoutFacade(shop);
  const initial = shop.stock;
  return {
    controls: [{ id: 'declined', kind: 'check', label: { pt: 'Cartão recusado', en: 'Card declined' }, value: 'true' }],
    actions: [{ id: 'buy', label: { pt: 'Comprar', en: 'Buy' } }],
    act(_, v) {
      const ok = v['declined'] !== 'true';
      if (naive.stock === 0 || shop.stock === 0) return { without: [note('Sem estoque: reinicie a demonstração', 'Out of stock: reset the demo', 'bad')], with: [note(`Estoque: ${shop.stock}. Reinicie para repetir`, `Stock: ${shop.stock}. Reset to repeat`)] };
      try { buyNaive(naive, ok); } catch { /* a tela só mostra o erro */ }
      const bought = facade.buy(ok);
      return {
        without: [note('A tela chama reserve(), charge() e ship()', 'The screen calls reserve(), charge() and ship()'), ok ? note('Compra concluída', 'Purchase completed', 'ok') : note('Pagamento recusado e o item continuou reservado', 'Payment declined and the item stayed reserved', 'bad')],
        with: [
          step('client', 'facade.buy()', 'facade.buy()'),
          step('stock', 'Estoque reservado', 'Stock reserved'),
          step('payment', bought ? 'Pagamento aprovado' : 'Pagamento recusado', bought ? 'Payment approved' : 'Payment declined', bought ? 'ok' : 'bad'),
          bought ? step('shipping', 'Envio agendado', 'Shipment scheduled', 'ok') : step('stock', 'A fachada devolveu o item ao estoque', 'The facade returned the item to stock', 'ok'),
        ],
      };
    },
    facts: () => [
      fact('Estoque', 'Stock', naive.stock, shop.stock),
      fact('Vendas pagas', 'Paid sales', naive.charged, shop.charged),
      fact('Itens presos em reserva', 'Items stuck in reservation', initial - naive.stock - naive.charged, initial - shop.stock - shop.charged),
    ],
    diagram: () => ({
      nodes: [node('client', { pt: 'Tela', en: 'Screen' }, 'client', 0, 1), node('facade', 'CheckoutFacade', 'class', 1.3, 1), node('stock', { pt: 'Estoque', en: 'Stock' }, 'class', 2.6, 0), node('payment', { pt: 'Pagamento', en: 'Payment' }, 'class', 2.6, 1), node('shipping', { pt: 'Envio', en: 'Shipping' }, 'class', 2.6, 2)],
      edges: edges('client>facade', 'facade>stock', 'facade>payment', 'facade>shipping'),
    }),
  };
}

// #region snippet:flyweight-naive
export class HeavyMarker {
  readonly icon = new Uint8Array(1024); // uma textura por marcador
  constructor(readonly x: number, readonly y: number, readonly kind: string) {}
}
// #endregion

// #region snippet:flyweight
/** Estado intrínseco (compartilhado): o mesmo para todos os marcadores do tipo */
export class MarkerStyle {
  readonly icon = new Uint8Array(1024);
  constructor(readonly kind: string) {}
}

export class MarkerStyleFactory {
  private readonly styles = new Map<string, MarkerStyle>();
  get(kind: string): MarkerStyle {
    let style = this.styles.get(kind);
    if (!style) this.styles.set(kind, (style = new MarkerStyle(kind)));
    return style;
  }
  get size(): number {
    return this.styles.size;
  }
}

/** Estado extrínseco (posição) fica em cada marcador */
export interface Marker {
  x: number;
  y: number;
  style: MarkerStyle;
}
// #endregion

export function flyweightDemo(): PatternDemo {
  const kinds = ['store', 'depot', 'truck', 'alert'];
  let heavy: HeavyMarker[] = [];
  let light: Marker[] = [];
  let factory = new MarkerStyleFactory();
  const bytes = (n: number) => ({ pt: `${(n / 1024).toLocaleString('pt-BR')} KiB`, en: `${(n / 1024).toLocaleString('en-US')} KiB` });
  return {
    controls: [{ id: 'count', kind: 'number', label: { pt: 'Marcadores (até 5.000)', en: 'Markers (up to 5,000)' }, value: '1000', min: 1, max: 5000 }],
    actions: [{ id: 'create', label: { pt: 'Criar marcadores', en: 'Create markers' } }],
    act(_, v) {
      const n = Number(v['count']);
      factory = new MarkerStyleFactory();
      heavy = Array.from({ length: n }, (_, i) => new HeavyMarker(i, i, kinds[i % 4]));
      light = Array.from({ length: n }, (_, i) => ({ x: i, y: i, style: factory.get(kinds[i % 4]) }));
      return {
        without: [note(`${n} texturas alocadas, uma por marcador`, `${n} textures allocated, one per marker`, n > factory.size ? 'bad' : 'info')],
        with: [step('client', `Pede ${n} marcadores`, `Asks for ${n} markers`), step('factory', `Reutiliza estilos já criados`, 'Reuses styles already created'), step('style', `${factory.size} estilos compartilhados por ${n} marcadores`, `${factory.size} styles shared by ${n} markers`, 'ok')],
      };
    },
    facts: () => [
      fact('Objetos de estilo', 'Style objects', heavy.length, factory.size),
      fact('Bytes de textura alocados (soma dos arrays)', 'Texture bytes allocated (sum of the arrays)', bytes(heavy.reduce((s, m) => s + m.icon.length, 0)), bytes([...new Set(light.map((m) => m.style))].reduce((s, st) => s + st.icon.length, 0))),
    ],
    diagram: () => ({ nodes: [node('client', { pt: 'Mapa', en: 'Map' }, 'client', 0, 0), node('factory', 'MarkerStyleFactory', 'class', 1.3, 0), node('style', 'MarkerStyle', 'class', 2.6, 0)], edges: edges('client>factory', 'factory>style') }),
  };
}

// #region snippet:proxy-naive
export class SalaryReport {
  static loads = 0;
  constructor() {
    SalaryReport.loads++; // consulta pesada, feita ao abrir a tela
  }
  read(): string {
    return 'R$ 1.234.567';
  }
}

export function openNaive(_role: string): string {
  return new SalaryReport().read(); // ninguém confere o perfil
}
// #endregion

// #region snippet:proxy
export class SalaryReportProxy {
  private real: { read(): string } | null = null;
  loads = 0;

  constructor(private readonly create: () => { read(): string }) {}

  read(role: string): string {
    if (role !== 'manager') throw new Error('forbidden'); // proxy de proteção
    if (!this.real) { // proxy virtual: só carrega quando é preciso
      this.real = this.create();
      this.loads++;
    }
    return this.real.read();
  }
}
// #endregion

export function proxyDemo(): PatternDemo {
  SalaryReport.loads = 0;
  let naiveLoads = 0;
  let leaks = 0;
  const proxy = new SalaryReportProxy(() => ({ read: () => 'R$ 1.234.567' }));
  return {
    controls: [{ id: 'role', kind: 'select', label: { pt: 'Perfil', en: 'Role' }, value: 'analyst', options: [{ value: 'analyst', label: { pt: 'Analista', en: 'Analyst' } }, { value: 'manager', label: { pt: 'Gerente', en: 'Manager' } }] }],
    actions: [{ id: 'open', label: { pt: 'Abrir relatório', en: 'Open report' } }],
    act(_, v) {
      const role = v['role'];
      openNaive(role);
      naiveLoads++;
      const leak = role !== 'manager';
      if (leak) leaks++;
      const before = proxy.loads;
      const steps = [step('client', `read("${role}")`, `read("${role}")`)];
      try {
        proxy.read(role);
        steps.push(step('proxy', 'Perfil autorizado', 'Role authorized', 'ok'), proxy.loads > before ? step('real', 'Primeiro acesso: relatório carregado', 'First access: report loaded') : step('proxy', 'Relatório já carregado: reutilizado', 'Report already loaded: reused', 'ok'));
      } catch {
        steps.push(step('proxy', 'Acesso negado; o relatório nem foi carregado', 'Access denied; the report was not even loaded', 'ok'));
      }
      return {
        without: [note('A consulta pesada roda a cada abertura', 'The heavy query runs on every opening', 'bad'), leak ? note('O analista viu dados restritos', 'The analyst saw restricted data', 'bad') : note('O gerente viu os dados', 'The manager saw the data', 'ok')],
        with: steps,
      };
    },
    facts: () => [fact('Cargas do relatório', 'Report loads', naiveLoads, proxy.loads), fact('Acessos indevidos', 'Improper accesses', leaks, 0)],
    diagram: () => ({ nodes: [node('client', { pt: 'Cliente', en: 'Client' }, 'client', 0, 0), node('proxy', 'SalaryReportProxy', 'class', 1.3, 0), node('real', 'SalaryReport', 'class', 2.6, 0)], edges: edges('client>proxy', 'proxy..>real') }),
  };
}
