import{n as G,t as F,u as O}from"./chunk-C32wltt9.js";import{$n as qc,An as hD,Ar as yD,B as Go,Br as zp,Bt as VD,Cn as fD,H as HP,I as Gc,Ir as zc,Jt as Xp,Kn as mD,Mn as hu,N as Fw,Sn as ew,T as Ew,Tn as gD,Tt as Qp,V as Gp,Wn as lh,Xt as Yc,_r as uw,f as CD,g as Ci,hr as uh,i as AD,jr as yI,kn as gu,m as Ce$1,nn as Zv,nr as qp,on as _u,q as Iw,ut as Nh,vr as vD,xr as vh,y as D}from"./chunk-Bcj7XRho.js";import{x as C}from"./main-CLCTYVE5.js";import{n as v$1}from"./chunk-BAUmhYbs.js";import{t as T}from"./chunk-Bi9VJ6RD.js";import{t as c}from"./chunk-BsT-ESt5.js";import{a as h,r as d}from"./chunk-DScWastH.js";import{a as o,s as u,t as c$1}from"./chunk-Dk8FW0gT.js";import{t as a}from"./chunk-BjNj0fSj.js";import{t as v$2}from"./chunk-C-2EYl5M.js";import{t as j}from"./chunk-DVZfWhbJ.js";import{n as at$1,t as $}from"./chunk-DEGKC1DZ.js";import{t as de}from"./chunk-C1I4rFj2.js";var Jt={"saga-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/architectural.ts`,code:`export interface SagaStep {
  id: string;
  run(): void;
  compensate(): void;
}

/** Para no primeiro erro e deixa o que j\xE1 foi feito pelo caminho */
export function checkoutNaive(steps: SagaStep[], failAt: string): string[] {
  const done: string[] = [];
  for (const s of steps) {
    if (s.id === failAt) return done;
    s.run();
    done.push(s.id);
  }
  return done;
}`},saga:{file:`src/app/engineering-playground/labs/design-patterns-lab/architectural.ts`,code:`export interface SagaResult {
  completed: boolean;
  done: string[];
  compensated: string[];
}

/** Orquestrador: em caso de falha, compensa os passos conclu\xEDdos em ordem inversa */
export function runSaga(steps: SagaStep[], failAt: string): SagaResult {
  const done: SagaStep[] = [];
  for (const s of steps) {
    if (s.id === failAt) {
      const compensated = [...done].reverse();
      for (const c of compensated) c.compensate();
      return { completed: false, done: done.map((d) => d.id), compensated: compensated.map((d) => d.id) };
    }
    s.run();
    done.push(s);
  }
  return { completed: true, done: done.map((d) => d.id), compensated: [] };
}`},"cqrs-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/architectural.ts`,code:`export interface SaleRow {
  customer: string;
  amount: number;
}

/** O mesmo modelo atende escrita e relat\xF3rio: cada consulta percorre todas as vendas */
export function reportNaive(rows: SaleRow[], customer: string): { total: number; scanned: number } {
  let total = 0;
  for (const r of rows) if (r.customer === customer) total += r.amount;
  return { total, scanned: rows.length };
}`},cqrs:{file:`src/app/engineering-playground/labs/design-patterns-lab/architectural.ts`,code:`export class SalesWriteModel {
  readonly rows: SaleRow[] = [];
  readonly pending: SaleRow[] = [];

  /** Comando: valida a regra de neg\xF3cio e registra a mudan\xE7a para as proje\xE7\xF5es */
  registerSale(sale: SaleRow): void {
    if (sale.amount <= 0) throw new Error('invalid amount');
    this.rows.push(sale);
    this.pending.push(sale);
  }
}

export class SalesReadModel {
  private readonly totals = new Map<string, number>();

  /** Proje\xE7\xE3o: atualiza o modelo de leitura depois da escrita (consist\xEAncia eventual) */
  project(events: SaleRow[]): number {
    const batch = events.splice(0);
    for (const e of batch) this.totals.set(e.customer, (this.totals.get(e.customer) ?? 0) + e.amount);
    return batch.length;
  }

  totalOf(customer: string): number {
    return this.totals.get(customer) ?? 0;
  }
}`},"event-sourcing-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/architectural.ts`,code:`export class NaiveAccount {
  balance = 0; // s\xF3 o valor atual: como se chegou at\xE9 ele?
  deposit(v: number): void { this.balance += v; }
  withdraw(v: number): void { this.balance -= v; }
}`},"event-sourcing":{file:`src/app/engineering-playground/labs/design-patterns-lab/architectural.ts`,code:`export interface AccountEvent {
  version: number;
  type: 'deposited' | 'withdrawn';
  amount: number;
}

export class EventSourcedAccount {
  readonly events: AccountEvent[] = [];

  deposit(amount: number): void {
    this.append('deposited', amount);
  }

  withdraw(amount: number): boolean {
    if (amount > this.balanceAt()) return false; // a regra usa o estado reconstru\xEDdo
    this.append('withdrawn', amount);
    return true;
  }

  /** Estado = redu\xE7\xE3o dos eventos at\xE9 uma vers\xE3o; os eventos nunca mudam */
  balanceAt(version = Infinity): number {
    return this.events
      .filter((e) => e.version <= version)
      .reduce((b, e) => (e.type === 'deposited' ? b + e.amount : b - e.amount), 0);
  }

  private append(type: AccountEvent['type'], amount: number): void {
    this.events.push({ version: this.events.length + 1, type, amount });
  }
}`},"transactional-outbox-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/architectural.ts`,code:`export class Broker {
  up = true;
  readonly delivered: number[] = [];
  publish(id: number): void {
    if (!this.up) throw new Error('broker down');
    this.delivered.push(id);
  }
}

/** Duas escritas sem transa\xE7\xE3o comum: se a segunda falhar, o evento se perde */
export function placeOrderNaive(orders: number[], broker: Broker, id: number): void {
  orders.push(id);
  broker.publish(id);
}`},"transactional-outbox":{file:`src/app/engineering-playground/labs/design-patterns-lab/architectural.ts`,code:`export interface OutboxRow {
  id: number;
  attempts: number;
  sent: boolean;
}

export class OrderDatabase {
  orders: number[] = [];
  outbox: OutboxRow[] = [];

  /** Pedido e evento na mesma transa\xE7\xE3o: ou os dois s\xE3o gravados, ou nenhum */
  placeOrder(id: number): void {
    const orders = [...this.orders, id];
    const outbox = [...this.outbox, { id, attempts: 0, sent: false }];
    this.orders = orders;
    this.outbox = outbox;
  }
}

/** Publica o que est\xE1 pendente; se a confirma\xE7\xE3o se perder, a linha \xE9 enviada de novo */
export function relay(db: OrderDatabase, broker: Broker, ackLost: boolean): number {
  let published = 0;
  for (const row of db.outbox.filter((r) => !r.sent)) {
    row.attempts++;
    try {
      broker.publish(row.id);
      published++;
      if (!ackLost) row.sent = true;
    } catch {
      break; // mant\xE9m a ordem: tenta de novo na pr\xF3xima execu\xE7\xE3o
    }
  }
  return published;
}

/** Entrega "pelo menos uma vez" exige um consumidor idempotente */
export class IdempotentConsumer {
  private readonly seen = new Set<number>();
  processed = 0;
  duplicates = 0;

  consume(id: number): void {
    if (this.seen.has(id)) {
      this.duplicates++;
      return;
    }
    this.seen.add(id);
    this.processed++;
  }
}`},"circuit-breaker-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/architectural.ts`,code:`/** Toda chamada espera o timeout inteiro, mesmo com o servi\xE7o fora do ar h\xE1 minutos */
export function callNaive(up: boolean): { ok: boolean; ms: number } {
  return up ? { ok: true, ms: 50 } : { ok: false, ms: 2000 };
}`},"circuit-breaker":{file:`src/app/engineering-playground/labs/design-patterns-lab/architectural.ts`,code:`/** Usa o mesmo CircuitBreaker do Architecture Lab */
export function callProtected(breaker: CircuitBreaker, up: boolean, now: number): { ok: boolean; ms: number; blocked: boolean } {
  if (!breaker.allow(now)) return { ok: false, ms: 1, blocked: true }; // falha r\xE1pida: usa o fallback
  const ok = up;
  breaker.record(ok, now);
  return { ok, ms: ok ? 50 : 2000, blocked: false };
}`},"retry-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/architectural.ts`,code:`/** Repete na hora: cinco tentativas em poucos milissegundos n\xE3o d\xE3o tempo de recupera\xE7\xE3o */
export function retryNaive(call: (elapsed: number) => boolean, attempts: number): { ok: boolean; delays: number[] } {
  for (let i = 0; i < attempts; i++) if (call(0)) return { ok: true, delays: Array(i).fill(0) };
  return { ok: false, delays: Array(attempts - 1).fill(0) };
}`},retry:{file:`src/app/engineering-playground/labs/design-patterns-lab/architectural.ts`,code:`/** Espera exponencial com jitter: base \xD7 2^n, sorteada entre metade e o valor cheio */
export function retryWithBackoff(
  call: (elapsed: number) => boolean,
  attempts: number,
  random: () => number,
  baseMs = 200,
): { ok: boolean; delays: number[] } {
  const delays: number[] = [];
  let elapsed = 0;
  for (let i = 0; i < attempts; i++) {
    if (call(elapsed)) return { ok: true, delays };
    if (i === attempts - 1) break;
    const cap = baseMs * 2 ** i;
    const delay = Math.round(cap / 2 + (random() * cap) / 2);
    delays.push(delay);
    elapsed += delay;
  }
  return { ok: false, delays };
}`},"bulkhead-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/architectural.ts`,code:`/** Um \xFAnico pool: chamadas lentas a um servi\xE7o ocupam todas as threads */
export function admitShared(slow: number, fast: number, threads: number): { slow: number; fast: number } {
  const slowIn = Math.min(slow, threads);
  return { slow: slowIn, fast: Math.min(fast, threads - slowIn) };
}`},bulkhead:{file:`src/app/engineering-playground/labs/design-patterns-lab/architectural.ts`,code:`export class Compartment {
  private used = 0;
  rejected = 0;
  constructor(readonly name: string, readonly capacity: number) {}

  tryEnter(): boolean {
    if (this.used >= this.capacity) {
      this.rejected++;
      return false;
    }
    this.used++;
    return true;
  }
  get inUse(): number {
    return this.used;
  }
}`},"cache-aside-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/architectural.ts`,code:`export class PriceDatabase {
  reads = 0;
  private readonly prices = new Map<number, number>([[1, 100], [2, 200], [3, 300]]);
  read(id: number): number {
    this.reads++;
    return this.prices.get(id)!;
  }
  write(id: number, price: number): void {
    this.prices.set(id, price);
  }
}

/** Sem cache: toda leitura vai ao banco */
export function priceNaive(db: PriceDatabase, id: number): number {
  return db.read(id);
}`},"cache-aside":{file:`src/app/engineering-playground/labs/design-patterns-lab/architectural.ts`,code:`/** A aplica\xE7\xE3o controla o cache: l\xEA, preenche na falta e invalida ao escrever */
export class PriceService {
  private readonly values = new Map<number, number>();

  constructor(private readonly db: PriceDatabase, readonly cache: LruCache) {}

  get(id: number, now: number): { price: number; hit: boolean } {
    if (this.cache.get(id, now)) return { price: this.values.get(id)!, hit: true };
    const price = this.db.read(id);
    this.values.set(id, price);
    this.cache.set(id, now);
    return { price, hit: false };
  }

  update(id: number, price: number): void {
    this.db.write(id, price);
    this.values.delete(id);
    this.cache.delete(id);
  }
}`},"chain-of-responsibility-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts`,code:`export function approverNaive(amount: number): string {
  if (amount <= 1000) return 'Analyst';
  else if (amount <= 10000) return 'Manager'; // e se o gerente estiver de f\xE9rias?
  else return 'Director';
}`},"chain-of-responsibility":{file:`src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts`,code:`export class Approver {
  private next: Approver | null = null;

  constructor(readonly name: string, private readonly limit: number) {}

  setNext(next: Approver): Approver {
    this.next = next;
    return next;
  }

  /** Resolve ou passa adiante; \`visited\` registra o caminho percorrido */
  handle(amount: number, visited: string[]): string | null {
    visited.push(this.name);
    if (amount <= this.limit) return this.name;
    return this.next ? this.next.handle(amount, visited) : null;
  }
}`},"command-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts`,code:`export class NaiveEditor {
  text = '';
  private previous = '';

  append(s: string): void { this.previous = this.text; this.text += s; }
  upper(): void { this.previous = this.text; this.text = this.text.toUpperCase(); }
  /** S\xF3 guarda um estado anterior: o segundo "desfazer" n\xE3o funciona */
  undo(): void { this.text = this.previous; }
}`},command:{file:`src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts`,code:`export interface Command {
  execute(text: string): string;
  undo(text: string): string;
}

export class AppendCommand implements Command {
  constructor(private readonly suffix: string) {}
  execute(text: string): string { return text + this.suffix; }
  undo(text: string): string { return text.slice(0, text.length - this.suffix.length); }
}

export class UpperCommand implements Command {
  private before = '';
  execute(text: string): string { this.before = text; return text.toUpperCase(); }
  undo(): string { return this.before; }
}

export class Editor {
  text = '';
  readonly done: Command[] = [];
  readonly undone: Command[] = [];

  run(command: Command): void {
    this.text = command.execute(this.text);
    this.done.push(command);
    this.undone.length = 0; // uma a\xE7\xE3o nova invalida o "refazer"
  }

  undo(): boolean {
    const command = this.done.pop();
    if (!command) return false;
    this.text = command.undo(this.text);
    this.undone.push(command);
    return true;
  }

  redo(): boolean {
    const command = this.undone.pop();
    if (!command) return false;
    this.text = command.execute(this.text);
    this.done.push(command);
    return true;
  }
}`},"iterator-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts`,code:`export class PagedApi {
  requests = 0;
  constructor(readonly total: number, readonly pageSize: number) {}

  page(index: number): number[] {
    this.requests++;
    const start = index * this.pageSize;
    return Array.from({ length: Math.max(0, Math.min(this.pageSize, this.total - start)) }, (_, i) => start + i + 1);
  }
}

/** O cliente faz a conta das p\xE1ginas (e perde a \xFAltima, incompleta) */
export function readAllNaive(api: PagedApi): number[] {
  const out: number[] = [];
  const pages = Math.floor(api.total / api.pageSize);
  for (let i = 0; i < pages; i++) out.push(...api.page(i));
  return out;
}`},iterator:{file:`src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts`,code:`export class PagedCollection implements Iterable<number> {
  constructor(private readonly api: PagedApi) {}

  /** Busca a pr\xF3xima p\xE1gina s\xF3 quando o consumidor pede mais um item */
  *[Symbol.iterator](): Iterator<number> {
    for (let i = 0; ; i++) {
      const items = this.api.page(i);
      yield* items;
      if (items.length < this.api.pageSize) return;
    }
  }
}`},"mediator-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts`,code:`/** Cada avi\xE3o conhece todos os outros e pergunta a um por um */
export class NaivePlane {
  landing = false;
  messages = 0;
  readonly others: NaivePlane[] = [];

  requestLanding(): boolean {
    this.messages += this.others.length;
    if (this.others.some((p) => p.landing)) return false; // precisa tentar de novo sozinho
    return (this.landing = true);
  }
}`},mediator:{file:`src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts`,code:`export class Tower {
  current: string | null = null;
  readonly queue: string[] = [];
  messages = 0;

  /** Os avi\xF5es s\xF3 falam com a torre; ela decide e organiza a fila */
  request(plane: string): 'cleared' | 'queued' {
    this.messages++;
    if (!this.current || this.current === plane) {
      this.current = plane;
      return 'cleared';
    }
    if (!this.queue.includes(plane)) this.queue.push(plane);
    return 'queued';
  }

  release(): string | null {
    this.messages++;
    return (this.current = this.queue.shift() ?? null);
  }
}`},"memento-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts`,code:`export class NaiveForm {
  data = { name: 'Ana', limit: 1000 };
  private saved = this.data;

  save(): void { this.saved = this.data; } // guarda a refer\xEAncia, n\xE3o o conte\xFAdo
  restore(): void { this.data = this.saved; }
}`},memento:{file:`src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts`,code:`/** O memento \xE9 opaco para quem o guarda: s\xF3 o pr\xF3prio formul\xE1rio l\xEA o conte\xFAdo */
export class FormMemento {
  constructor(private readonly state: { name: string; limit: number }) {}
  open(): { name: string; limit: number } {
    return { ...this.state };
  }
}

export class Form {
  data = { name: 'Ana', limit: 1000 };
  save(): FormMemento { return new FormMemento({ ...this.data }); }
  restore(memento: FormMemento): void { this.data = memento.open(); }
}`},"observer-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts`,code:`/** Quem publica conhece e chama cada interessado: um novo exige mudar esta classe */
export class NaiveCatalog {
  setPrice(price: number, email: (p: number) => void, search: (p: number) => void): void {
    email(price);
    search(price);
  }
}`},observer:{file:`src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts`,code:`export type Listener<T> = (event: T) => void;

export class Subject<T> {
  private readonly listeners = new Map<string, Listener<T>>();

  subscribe(id: string, listener: Listener<T>): () => void {
    this.listeners.set(id, listener);
    return () => this.listeners.delete(id);
  }

  publish(event: T): void {
    for (const listener of this.listeners.values()) listener(event);
  }

  get ids(): string[] {
    return [...this.listeners.keys()];
  }
}`},"state-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts`,code:`/** Tr\xEAs booleanos permitem 8 combina\xE7\xF5es; s\xF3 algumas fazem sentido */
export class NaiveOrder {
  paid = false;
  shipped = false;
  cancelled = false;

  pay(): void { this.paid = true; }
  ship(): void { this.shipped = true; }
  deliver(): void { /* esqueceram de verificar o envio */ }
  cancel(): void { this.cancelled = true; }
}`},state:{file:`src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts`,code:`export type OrderEvent = 'pay' | 'ship' | 'deliver' | 'cancel';

export interface OrderState {
  readonly name: string;
  /** Pr\xF3ximo estado para cada evento aceito; ausente = transi\xE7\xE3o inv\xE1lida */
  readonly on: Partial<Record<OrderEvent, () => OrderState>>;
}

export const created: OrderState = { name: 'created', on: { pay: () => paid, cancel: () => cancelled } };
export const paid: OrderState = { name: 'paid', on: { ship: () => shipped, cancel: () => cancelled } };
export const shipped: OrderState = { name: 'shipped', on: { deliver: () => delivered } };
export const delivered: OrderState = { name: 'delivered', on: {} };
export const cancelled: OrderState = { name: 'cancelled', on: {} };

export class Order {
  state: OrderState = created;

  fire(event: OrderEvent): boolean {
    const next = this.state.on[event];
    if (!next) return false;
    this.state = next();
    return true;
  }
}`},"strategy-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts`,code:`export function freightNaive(kind: string, kg: number, km: number): number {
  if (kind === 'economy') return 8 + kg * 0.5 + km * 0.02;
  else if (kind === 'express') return 20 + kg * 1.2 + km * 0.05;
  else if (kind === 'pickup') return 0;
  return NaN;
}

/** A lista de op\xE7\xF5es vive separada dos c\xE1lculos; "pickup" ficou de fora */
export const NAIVE_KINDS = ['economy', 'express'];`},strategy:{file:`src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts`,code:`export interface FreightStrategy {
  readonly id: string;
  cost(kg: number, km: number): number;
}

export const STRATEGIES: readonly FreightStrategy[] = [
  { id: 'economy', cost: (kg, km) => 8 + kg * 0.5 + km * 0.02 },
  { id: 'express', cost: (kg, km) => 20 + kg * 1.2 + km * 0.05 },
  { id: 'pickup', cost: () => 0 },
];

export class FreightCalculator {
  constructor(private strategy: FreightStrategy) {}
  use(strategy: FreightStrategy): void {
    this.strategy = strategy;
  }
  quote(kg: number, km: number): number {
    return this.strategy.cost(kg, km);
  }
}`},"template-method-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts`,code:`export function importCsvNaive(raw: string): number[] {
  const rows = raw.split(';').map(Number);
  return rows.filter((n) => Number.isFinite(n) && n > 0);
}

export function importJsonNaive(raw: string): number[] {
  return JSON.parse(raw) as number[]; // copiaram a fun\xE7\xE3o e a valida\xE7\xE3o ficou para tr\xE1s
}`},"template-method":{file:`src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts`,code:`export abstract class Importer {
  /** O esqueleto \xE9 fixo: nenhuma subclasse consegue pular a valida\xE7\xE3o */
  import(raw: string): number[] {
    return this.parse(raw).filter((n) => this.isValid(n));
  }

  protected abstract parse(raw: string): number[];

  private isValid(n: number): boolean {
    return Number.isFinite(n) && n > 0;
  }
}

export class CsvImporter extends Importer {
  protected parse(raw: string): number[] {
    return raw.split(';').map(Number);
  }
}

export class JsonImporter extends Importer {
  protected parse(raw: string): number[] {
    return JSON.parse(raw) as number[];
  }
}`},"visitor-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts`,code:`export function taxNaive(item: object): number {
  if (item instanceof Goods) return item.price * 0.17;
  if (item instanceof Service) return item.hours * item.rate * 0.05;
  return 0; // Subscription n\xE3o foi tratada: imposto zero, sem aviso
}`},visitor:{file:`src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts`,code:`export interface ItemVisitor<R> {
  goods(item: Goods): R;
  service(item: Service): R;
  subscription(item: Subscription): R; // tipo novo? o compilador cobra todos os visitantes
}

export class Goods {
  constructor(readonly price: number) {}
  accept<R>(v: ItemVisitor<R>): R { return v.goods(this); }
}

export class Service {
  constructor(readonly hours: number, readonly rate: number) {}
  accept<R>(v: ItemVisitor<R>): R { return v.service(this); }
}

export class Subscription {
  constructor(readonly months: number, readonly monthly: number) {}
  accept<R>(v: ItemVisitor<R>): R { return v.subscription(this); }
}

export const taxVisitor: ItemVisitor<number> = {
  goods: (i) => i.price * 0.17,
  service: (i) => i.hours * i.rate * 0.05,
  subscription: (i) => i.months * i.monthly * 0.1,
};

export const totalVisitor: ItemVisitor<number> = {
  goods: (i) => i.price,
  service: (i) => i.hours * i.rate,
  subscription: (i) => i.months * i.monthly,
};`},"singleton-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/creational.ts`,code:`export class AppConfig {
  static created = 0;
  timeout = 10;

  constructor() {
    AppConfig.created++; // cada m\xF3dulo l\xEA e mant\xE9m a sua c\xF3pia
  }
}`},singleton:{file:`src/app/engineering-playground/labs/design-patterns-lab/creational.ts`,code:`export class ConfigRegistry {
  private static instance: ConfigRegistry | null = null;
  static created = 0;
  timeout = 10;

  private constructor() {
    ConfigRegistry.created++;
  }

  static get(): ConfigRegistry {
    return (this.instance ??= new ConfigRegistry());
  }

  /** Estado global atrapalha testes: \xE9 preciso um jeito expl\xEDcito de zer\xE1-lo */
  static reset(): void {
    this.instance = null;
    this.created = 0;
  }
}`},"factory-method-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/creational.ts`,code:`export function sendNaive(kind: string, text: string): string {
  switch (kind) {
    case 'email': return \`E-mail: \${text}\`;
    case 'sms': return \`SMS: \${text.slice(0, 20)}\`;
    case 'push': return \`Push: \${text.slice(0, 40)}\`;
    default: throw new Error(kind);
  }
}

export function previewNaive(kind: string, text: string): string {
  switch (kind) { // o mesmo switch, repetido: "push" foi esquecido aqui
    case 'email': return \`E-mail: \${text}\`;
    case 'sms': return \`SMS: \${text.slice(0, 20)}\`;
    default: throw new Error(kind);
  }
}`},"factory-method":{file:`src/app/engineering-playground/labs/design-patterns-lab/creational.ts`,code:`export interface Channel {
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
    return { name: 'EmailChannel', render: (t) => \`E-mail: \${t}\` };
  }
}

export class SmsNotifier extends Notifier {
  protected createChannel(): Channel {
    return { name: 'SmsChannel', render: (t) => \`SMS: \${t.slice(0, 20)}\` };
  }
}

export class PushNotifier extends Notifier {
  protected createChannel(): Channel {
    return { name: 'PushChannel', render: (t) => \`Push: \${t.slice(0, 40)}\` };
  }
}`},"abstract-factory-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/creational.ts`,code:`export class NaiveCheckout {
  private tax = (v: number) => v * 0.17;
  private format = (v: number) => \`BRL \${v.toFixed(2).replace('.', ',')}\`;

  setRegion(region: string): void {
    this.tax = region === 'eu' ? (v) => v * 0.21 : (v) => v * 0.17;
    // faltou trocar this.format: nada obriga a mudar a fam\xEDlia inteira
  }

  invoice(total: number): string {
    return this.format(total + this.tax(total));
  }
}`},"abstract-factory":{file:`src/app/engineering-playground/labs/design-patterns-lab/creational.ts`,code:`export interface RegionFactory {
  createTax(): (value: number) => number;
  createFormatter(): (value: number) => string;
}

export class BrazilFactory implements RegionFactory {
  createTax = () => (v: number) => v * 0.17;
  createFormatter = () => (v: number) => \`BRL \${v.toFixed(2).replace('.', ',')}\`;
}

export class EuropeFactory implements RegionFactory {
  createTax = () => (v: number) => v * 0.21;
  createFormatter = () => (v: number) => \`EUR \${v.toFixed(2)}\`;
}

export class Checkout {
  constructor(private readonly factory: RegionFactory) {}

  invoice(total: number): string {
    const tax = this.factory.createTax();
    const format = this.factory.createFormatter();
    return format(total + tax(total));
  }
}`},"builder-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/creational.ts`,code:`export class NaiveRequest {
  // Seis par\xE2metros posicionais: trocar dois n\xFAmeros de lugar compila sem erro
  constructor(
    readonly method: string,
    readonly url: string,
    readonly body: string | null,
    readonly timeoutMs: number,
    readonly retries: number,
    readonly gzip: boolean,
  ) {}
}`},builder:{file:`src/app/engineering-playground/labs/design-patterns-lab/creational.ts`,code:`export interface HttpRequest {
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
}`},"prototype-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/creational.ts`,code:`export interface ReportData {
  title: string;
  filters: string[];
}

/** "Copia" s\xF3 a refer\xEAncia do objeto interno: as duas vari\xE1veis dividem os mesmos filtros */
export function copyNaive(source: ReportData): ReportData {
  return { ...source };
}`},prototype:{file:`src/app/engineering-playground/labs/design-patterns-lab/creational.ts`,code:`export class ReportTemplate {
  constructor(public title: string, public filters: string[]) {}

  /** O pr\xF3prio objeto sabe se copiar, inclusive as partes internas */
  clone(): ReportTemplate {
    return new ReportTemplate(this.title, [...this.filters]);
  }
}`},"adapter-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/structural.ts`,code:`/** Biblioteca legada: recebe CENTAVOS e responde com um c\xF3digo em texto */
export class LegacyPayments {
  readonly charged: number[] = [];

  executar(centavos: number): string {
    this.charged.push(centavos);
    return centavos > 0 ? 'COD:00' : 'COD:99';
  }
}

export function payNaive(legacy: LegacyPayments, reais: number): boolean {
  // Unidade errada e compara\xE7\xE3o com "OK", que a biblioteca nunca devolve
  return legacy.executar(reais) === 'OK';
}`},adapter:{file:`src/app/engineering-playground/labs/design-patterns-lab/structural.ts`,code:`export interface PaymentGateway {
  pay(reais: number): { approved: boolean };
}

export class LegacyPaymentsAdapter implements PaymentGateway {
  constructor(private readonly legacy: LegacyPayments) {}

  pay(reais: number): { approved: boolean } {
    const code = this.legacy.executar(Math.round(reais * 100));
    return { approved: code === 'COD:00' };
  }
}`},"bridge-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/structural.ts`,code:"/** Uma classe por combinação: tipos × canais */\nexport const BRIDGE_NAIVE: Record<string, (text: string) => string> = {\n  AlertByEmail: (t) => `E-mail: [!] ${t}`,\n  AlertBySlack: (t) => `Slack: [!] ${t}`,\n  ReportByEmail: (t) => `E-mail: ${t} (PDF)`,\n  ReportBySlack: (t) => `Slack: ${t} (PDF)`,\n  // AlertBySms e ReportBySms ainda não existem\n};"},bridge:{file:`src/app/engineering-playground/labs/design-patterns-lab/structural.ts`,code:`export interface Transport {
  deliver(text: string): string;
}

export const TRANSPORTS: Record<string, Transport> = {
  Email: { deliver: (t) => \`E-mail: \${t}\` },
  Slack: { deliver: (t) => \`Slack: \${t}\` },
  Sms: { deliver: (t) => \`SMS: \${t}\` },
};

export abstract class Message {
  constructor(protected readonly transport: Transport) {}
  abstract send(text: string): string;
}

export class Alert extends Message {
  send(text: string): string {
    return this.transport.deliver(\`[!] \${text}\`);
  }
}

export class Report extends Message {
  send(text: string): string {
    return this.transport.deliver(\`\${text} (PDF)\`);
  }
}`},"composite-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/structural.ts`,code:`export interface NaiveItem {
  price: number;
  content?: NaiveItem[];
}

/** Soma s\xF3 o primeiro n\xEDvel: caixas dentro de caixas s\xE3o ignoradas */
export function totalNaive(items: NaiveItem[]): number {
  let total = 0;
  for (const item of items) {
    total += item.price;
    for (const inner of item.content ?? []) total += inner.price;
  }
  return total;
}`},composite:{file:`src/app/engineering-playground/labs/design-patterns-lab/structural.ts`,code:`export interface OrderPart {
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
  /** Folha ou caixa, a chamada \xE9 a mesma: a recurs\xE3o percorre qualquer profundidade */
  total(): number {
    return this.parts.reduce((sum, p) => sum + p.total(), 0);
  }
}`},"decorator-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/structural.ts`,code:`/** Um comportamento novo = mais um par\xE2metro e mais um if em todos os caminhos */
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
}`},decorator:{file:`src/app/engineering-playground/labs/design-patterns-lab/structural.ts`,code:`export interface HttpClient {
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
}`},"facade-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/structural.ts`,code:`export class Shop {
  stock = 5;
  charged = 0;
  shipments = 0;

  reserve(): void { this.stock--; }
  release(): void { this.stock++; }
  charge(ok: boolean): void { if (!ok) throw new Error('declined'); this.charged++; }
  ship(): void { this.shipments++; }
}

/** Cada tela repete a sequ\xEAncia; esta esqueceu de devolver o estoque quando o pagamento falha */
export function buyNaive(shop: Shop, cardOk: boolean): void {
  shop.reserve();
  shop.charge(cardOk);
  shop.ship();
}`},facade:{file:`src/app/engineering-playground/labs/design-patterns-lab/structural.ts`,code:`export class CheckoutFacade {
  constructor(private readonly shop: Shop) {}

  /** Uma opera\xE7\xE3o simples esconde a ordem e o tratamento de falhas dos subsistemas */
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
}`},"flyweight-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/structural.ts`,code:`export class HeavyMarker {
  readonly icon = new Uint8Array(1024); // uma textura por marcador
  constructor(readonly x: number, readonly y: number, readonly kind: string) {}
}`},flyweight:{file:`src/app/engineering-playground/labs/design-patterns-lab/structural.ts`,code:`/** Estado intr\xEDnseco (compartilhado): o mesmo para todos os marcadores do tipo */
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

/** Estado extr\xEDnseco (posi\xE7\xE3o) fica em cada marcador */
export interface Marker {
  x: number;
  y: number;
  style: MarkerStyle;
}`},"proxy-naive":{file:`src/app/engineering-playground/labs/design-patterns-lab/structural.ts`,code:`export class SalaryReport {
  static loads = 0;
  constructor() {
    SalaryReport.loads++; // consulta pesada, feita ao abrir a tela
  }
  read(): string {
    return 'R$ 1.234.567';
  }
}

export function openNaive(_role: string): string {
  return new SalaryReport().read(); // ningu\xE9m confere o perfil
}`},proxy:{file:`src/app/engineering-playground/labs/design-patterns-lab/structural.ts`,code:`export class SalaryReportProxy {
  private real: { read(): string } | null = null;
  loads = 0;

  constructor(private readonly create: () => { read(): string }) {}

  read(role: string): string {
    if (role !== 'manager') throw new Error('forbidden'); // proxy de prote\xE7\xE3o
    if (!this.real) { // proxy virtual: s\xF3 carrega quando \xE9 preciso
      this.real = this.create();
      this.loads++;
    }
    return this.real.read();
  }
}`},"step-player":{file:`src/app/engineering-playground/shared/step-player.ts`,code:`/**
 * Reprodutor de passos: aplica, no ritmo escolhido, os passos j\xE1 calculados por um algoritmo real.
 * Executar, pausar, continuar, avan\xE7ar um passo, reiniciar e velocidade. O tempo de anima\xE7\xE3o \xE9
 * medido \xE0 parte (s\xF3 enquanto toca), separado do tempo do algoritmo.
 */
export class StepPlayer {
  readonly index = signal(0);
  readonly total = signal(0);
  readonly playing = signal(false);
  /** Passos por segundo */
  readonly speed = signal(30);
  readonly animationMs = signal(0);
  readonly done = computed(() => this.total() > 0 && this.index() >= this.total());
  readonly started = computed(() => this.index() > 0);

  private frame = 0;
  private last = 0;
  private carry = 0;

  constructor(
    /** Aplica o passo de n\xFAmero i (0-based) */
    private readonly apply: (i: number) => void,
    destroyRef: DestroyRef,
    private readonly onFinish: () => void = () => {},
  ) {
    destroyRef.onDestroy(() => cancelAnimationFrame(this.frame));
  }

  /** Novo conjunto de passos (o estado visual deve ser restaurado por quem chama) */
  load(total: number): void {
    this.pause();
    this.total.set(total);
    this.index.set(0);
    this.animationMs.set(0);
    this.carry = 0;
  }

  play(): void {
    if (this.playing() || this.done()) return;
    if (prefersReducedMotion()) return this.finish();
    this.playing.set(true);
    this.last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - this.last, 250);
      this.last = now;
      this.animationMs.update((ms) => ms + dt);
      this.carry += (dt * this.speed()) / 1000;
      while (this.carry >= 1 && this.index() < this.total()) {
        this.carry--;
        this.step();
      }
      if (this.done()) {
        this.playing.set(false);
        this.onFinish();
        return;
      }
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  pause(): void {
    cancelAnimationFrame(this.frame);
    this.playing.set(false);
  }

  /** Avan\xE7a um passo (pausa a reprodu\xE7\xE3o) */
  stepOnce(): void {
    this.pause();
    this.step();
    if (this.done()) this.onFinish();
  }

  /** Aplica todos os passos restantes de uma vez */
  finish(): void {
    this.pause();
    while (this.index() < this.total()) this.step();
    this.onFinish();
  }

  private step(): void {
    const i = this.index();
    if (i >= this.total()) return;
    this.apply(i);
    this.index.set(i + 1);
  }
}`}};var za=(t,e)=>e.id;function Va(t,e){if(t&1&&(_u(),Qp(0,`line`,6)),t&2){let a=e.$implicit;uh(`pd-dashed`,a.dashed)(`pd-live`,a.live),qp(`x1`,a.a.x)(`y1`,a.a.y)(`x2`,a.b.x)(`y2`,a.b.y)}}function Ua(t,e){if(t&1&&(_u(),Gc(0,`g`),Qp(1,`rect`),Gc(2,`text`,7),uw(3),zc(),Gc(4,`text`,8),uw(5),zc()()),t&2){let a=e.$implicit,n=AD();ew(`pd-node pd-`+a.kind),uh(`pd-on`,a.id===n.active()),qp(`transform`,a.at),Zv(),qp(`width`,n.w)(`height`,n.h)(`rx`,a.kind===`store`?20:8),Zv(),qp(`x`,n.w/2),Zv(),vh(n.kinds()[a.kind]),Zv(),qp(`x`,n.w/2)(`textLength`,a.fit),Zv(),vh(a.text)}}var Z=150;var se=46;var Qt=190;var Kt=84;var ve=8;function Xt(t,e,a){let n=e.x-t.x,r=e.y-t.y,s=Math.min(n?(Z/2+a)/Math.abs(n):1/0,r?(se/2+a)/Math.abs(r):1/0,1);return{x:t.x+n*s,y:t.y+r*s}}var Yt=(()=>{class t{constructor(){this.i18n=D(C),this.diagram=HP.required(),this.active=HP(null),this.previous=HP(null),this.kinds=HP.required(),this.label=HP.required(),this.w=Z,this.h=se,this.bounds=Fw(()=>{let a=this.diagram().nodes,n=a.map(i=>i.col),r=a.map(i=>i.row),s=Math.min(...n);return{min:s,w:(Math.max(...n)-s)*Qt+Z+ve*2,h:Math.max(...r)*Kt+se+ve*2}}),this.box=Fw(()=>`0 0 ${this.bounds().w} ${this.bounds().h}`),this.width=Fw(()=>this.bounds().w*1.25),this.boxes=Fw(()=>this.diagram().nodes.map(a=>{let n=this.center(a),r=this.i18n.t(a.label);return{id:a.id,kind:a.kind,text:r,at:`translate(${n.x-Z/2},${n.y-se/2})`,fit:r.length>21?Z-14:null}})),this.lines=Fw(()=>{let a=new Map(this.diagram().nodes.map(s=>[s.id,s])),[n,r]=[this.active(),this.previous()];return this.diagram().edges.flatMap(s=>{let i=a.get(s.from),c=a.get(s.to);if(!i||!c)return[];let[d,p]=[this.center(i),this.center(c)],u=!!n&&!!r&&n!==r&&(s.from===r&&s.to===n||s.from===n&&s.to===r);return[{a:Xt(d,p,2),b:Xt(p,d,4),dashed:!!s.dashed,live:u}]})})}center(a){return{x:ve+(a.col-this.bounds().min)*Qt+Z/2,y:ve+a.row*Kt+se/2}}static{this.ɵfac=function(n){return new(n||t)}}static{this.ɵcmp=yI({type:t,selectors:[[`app-pattern-diagram`]],inputs:{diagram:[1,`diagram`],active:[1,`active`],previous:[1,`previous`],kinds:[1,`kinds`],label:[1,`label`]},decls:9,vars:5,consts:[[`role`,`region`,`tabindex`,`0`,1,`pd-scroll`],[`role`,`img`],[`id`,`pd-arrow`,`viewBox`,`0 0 10 10`,`refX`,`9`,`refY`,`5`,`markerWidth`,`11`,`markerHeight`,`11`,`markerUnits`,`userSpaceOnUse`,`orient`,`auto-start-reverse`],[`d`,`M0 0L10 5L0 10z`,1,`pd-head`],[`marker-end`,`url(#pd-arrow)`,1,`pd-edge`,3,`pd-dashed`,`pd-live`],[3,`class`,`pd-on`],[`marker-end`,`url(#pd-arrow)`,1,`pd-edge`],[`y`,`19`,1,`pd-kind`],[`y`,`35`,`lengthAdjust`,`spacingAndGlyphs`,1,`pd-name`]],template:function(n,r){n&1&&(Gc(0,`div`,0),_u(),Gc(1,`svg`,1)(2,`defs`)(3,`marker`,2),Qp(4,`path`,3),zc()(),yD(5,Va,1,8,`:svg:line`,4,gD),yD(7,Ua,6,13,`:svg:g`,5,za),zc()()),n&2&&(qp(`aria-label`,r.label()),Zv(),lh(`max-width`,r.width(),`px`),qp(`viewBox`,r.box())(`aria-label`,r.label()),Zv(4),vD(r.lines()),Zv(2),vD(r.boxes()))},styles:[`[_nghost-%COMP%]{display:block}.pd-scroll[_ngcontent-%COMP%]{overflow-x:auto}svg[_ngcontent-%COMP%]{display:block;width:100%;min-width:300px;height:auto;margin:0 auto}.pd-edge[_ngcontent-%COMP%]{stroke:var(--%NS%text-soft);stroke-width:1.6}.pd-dashed[_ngcontent-%COMP%]{stroke-dasharray:5 4}.pd-live[_ngcontent-%COMP%]{stroke:var(--%NS%accent);stroke-width:3}.pd-head[_ngcontent-%COMP%]{fill:var(--%NS%text-soft)}rect[_ngcontent-%COMP%]{fill:var(--%NS%surface);stroke:var(--%NS%border-strong);stroke-width:1.5}.pd-client[_ngcontent-%COMP%]   rect[_ngcontent-%COMP%]{stroke:var(--%NS%accent-2)}.pd-abstract[_ngcontent-%COMP%]   rect[_ngcontent-%COMP%]{stroke:var(--%NS%accent);stroke-dasharray:6 3}.pd-class[_ngcontent-%COMP%]   rect[_ngcontent-%COMP%]{stroke:var(--%NS%accent)}.pd-store[_ngcontent-%COMP%]   rect[_ngcontent-%COMP%]{stroke:var(--%NS%success)}.pd-on[_ngcontent-%COMP%]   rect[_ngcontent-%COMP%]{fill:var(--%NS%accent-soft);stroke:var(--%NS%accent);stroke-width:4}text[_ngcontent-%COMP%]{text-anchor:middle}.pd-kind[_ngcontent-%COMP%]{font:9.5px var(--%NS%font-mono);fill:var(--%NS%text-soft)}.pd-name[_ngcontent-%COMP%]{font:600 12px var(--%NS%font);fill:var(--%NS%heading)}`]})}}return t})();var Zt=[`creational`,`structural`,`behavioral`,`architectural`];var l=(t,e,a,n=`info`)=>({at:t,text:{pt:e,en:a},tone:n});var b=(t,e,a=`info`)=>({text:{pt:t,en:e},tone:a});var v=(t,e,a,n)=>({label:{pt:t,en:e},without:typeof a==`number`?String(a):a,with:typeof n==`number`?String(n):n});var m=(t,e,a,n,r)=>({id:t,label:e,kind:a,col:n,row:r});function E(...t){return t.map(e=>{let a=e.includes(`..>`),[n,r]=e.split(a?`..>`:`>`);return{from:n,to:r,dashed:a}})}function S(t){let e=a=>new Intl.NumberFormat(a,{style:`currency`,currency:`BRL`}).format(t);return{pt:e(`pt-BR`),en:e(`en-US`)}}var V={"pt-BR":{catalog:`Catálogo`,search:`Pesquisar padrão`,searchHint:`Nome, problema ou caso de uso`,category:`Categoria`,all:`Todas`,categories:{creational:`Criacionais (GoF)`,structural:`Estruturais (GoF)`,behavioral:`Comportamentais (GoF)`,architectural:`Arquiteturais e distribuídos`},results:t=>t===1?`1 padrão`:`${t} padr\xF5es`,none:`Nenhum padrão encontrado. Tente outra palavra ou a categoria "Todas".`,previous:`Anterior`,next:`Próximo`,demo:`Demonstração interativa`,noControls:`Use os botões para executar ações.`,reset:`Reiniciar demonstração`,hint:`Execute uma ação: as duas implementações rodam com a mesma entrada.`,without:`Sem o padrão`,with:`Com o padrão`,diagram:`Diagrama`,diagramAlt:(t,e)=>`Diagrama do padr\xE3o ${t}${e?`. Ativo agora: ${e}`:``}`,kinds:{client:`cliente`,abstract:`abstração`,class:`implementação`,store:`dados`},state:`Estado atual das duas versões`,metric:`Medida`,problem:`Problema`,pros:`Vantagens`,cons:`Desvantagens`,uses:`Casos de uso`,avoid:`Quando não usar`,code:`Código`,tsWith:`TypeScript com o padrão (executado na demonstração)`,tsWithout:`TypeScript sem o padrão (executado na demonstração)`,java:`Java (exemplo educacional, não executado)`,javaFile:`Java 21`,tones:{ok:`Certo`,bad:`Problema`,info:`Passo`}},en:{catalog:`Catalog`,search:`Search pattern`,searchHint:`Name, problem or use case`,category:`Category`,all:`All`,categories:{creational:`Creational (GoF)`,structural:`Structural (GoF)`,behavioral:`Behavioral (GoF)`,architectural:`Architectural and distributed`},results:t=>t===1?`1 pattern`:`${t} patterns`,none:`No pattern found. Try another word or the "All" category.`,previous:`Previous`,next:`Next`,demo:`Interactive demo`,noControls:`Use the buttons to run actions.`,reset:`Reset demo`,hint:`Run an action: both implementations execute with the same input.`,without:`Without the pattern`,with:`With the pattern`,diagram:`Diagram`,diagramAlt:(t,e)=>`Diagram of the ${t} pattern${e?`. Active now: ${e}`:``}`,kinds:{client:`client`,abstract:`abstraction`,class:`implementation`,store:`data`},state:`Current state of both versions`,metric:`Measure`,problem:`Problem`,pros:`Advantages`,cons:`Disadvantages`,uses:`Use cases`,avoid:`When not to use it`,code:`Code`,tsWith:`TypeScript with the pattern (run by the demo)`,tsWithout:`TypeScript without the pattern (run by the demo)`,java:`Java (educational example, not executed)`,javaFile:`Java 21`,tones:{ok:`Right`,bad:`Problem`,info:`Step`}}};var ea={steps:[c(`Escolha um padrão no catálogo. Pesquise por nome, problema ou caso de uso, ou filtre por categoria.`,`Pick a pattern in the catalog. Search by name, problem or use case, or filter by category.`),c(`Ajuste os parâmetros e execute uma ação. A mesma entrada roda na versão sem o padrão e na versão com ele.`,`Adjust the parameters and run an action. The same input goes to the version without the pattern and to the one with it.`),c(`Acompanhe no diagrama qual objeto está ativo e compare os dois registros de execução.`,`Follow the active object in the diagram and compare both execution logs.`),c(`Veja o código: o TypeScript exibido é o mesmo que acabou de ser executado.`,`Read the code: the TypeScript shown is the very code that just ran.`)],concepts:[{title:c(`GoF`,`GoF`),text:c(`22 dos 23 padrões do livro "Design Patterns" (Gamma, Helm, Johnson e Vlissides), divididos em criacionais, estruturais e comportamentais. O Interpreter ficou de fora.`,`22 of the 23 patterns in the "Design Patterns" book (Gamma, Helm, Johnson and Vlissides), split into creational, structural and behavioral. Interpreter is not included.`)},{title:c(`Composição em vez de herança`,`Composition over inheritance`),text:c(`Strategy, Decorator, Bridge e State trocam subclasses por objetos combináveis em tempo de execução.`,`Strategy, Decorator, Bridge and State replace subclasses with objects combined at run time.`)},{title:c(`Aberto/fechado`,`Open/closed`),text:c(`Incluir um comportamento novo sem alterar o que já funciona é o ganho comum a boa parte dos padrões.`,`Adding behavior without changing what already works is the gain most patterns share.`)},{title:c(`Padrão tem custo`,`Patterns have a cost`),text:c(`Cada um acrescenta indireção. Por isso todos trazem uma seção "Quando não usar".`,`Each one adds indirection. That is why they all include a "When not to use it" section.`)}],realVsSimulated:c(`Real: as duas implementações de cada padrão são classes TypeScript executadas no navegador, e os números das tabelas vêm delas. Simulado: os sistemas externos (broker, serviço de pagamento, banco) são objetos em memória, e os tempos de Circuit Breaker, Retry e Cache Aside usam um relógio simulado, sem espera real. O código Java é educacional e não é executado.`,`Real: both implementations of each pattern are TypeScript classes running in the browser, and the numbers in the tables come from them. Simulated: external systems (broker, payment service, database) are in-memory objects, and the timings in Circuit Breaker, Retry and Cache Aside use a simulated clock, with no real waiting. The Java code is educational and is not executed.`)};function Wa(t,e){let a=[];for(let n of t){if(n.id===e)return a;n.run(),a.push(n.id)}return a}function Ja(t,e){let a=[];for(let n of t){if(n.id===e){let r=[...a].reverse();for(let s of r)s.compensate();return{completed:!1,done:a.map(s=>s.id),compensated:r.map(s=>s.id)}}n.run(),a.push(n)}return{completed:!0,done:a.map(n=>n.id),compensated:[]}}var q={order:{label:{pt:`Criar pedido`,en:`Create order`},undo:{pt:`Cancelar pedido`,en:`Cancel order`}},payment:{label:{pt:`Cobrar pagamento`,en:`Charge payment`},undo:{pt:`Estornar pagamento`,en:`Refund payment`}},stock:{label:{pt:`Reservar estoque`,en:`Reserve stock`},undo:{pt:`Liberar estoque`,en:`Release stock`}},shipping:{label:{pt:`Agendar entrega`,en:`Schedule delivery`},undo:{pt:`Cancelar entrega`,en:`Cancel delivery`}}};var J=Object.keys(q);function aa(){let t=()=>Object.fromEntries(J.map(c=>[c,0])),e=t(),a=t(),n=0,r=0,s=c=>J.map(d=>({id:d,run:()=>c[d]++,compensate:()=>c[d]--})),i=(c,d)=>J.reduce((p,u)=>p+c[u]-d,0);return{controls:[{id:`fail`,kind:`select`,label:{pt:`Falhar em`,en:`Fail at`},value:`stock`,options:[{value:`none`,label:{pt:`Nenhum passo`,en:`No step`}},...J.map(c=>({value:c,label:q[c].label}))]}],actions:[{id:`checkout`,label:{pt:`Executar checkout`,en:`Run checkout`}}],act(c,d){let p=d.fail,u=Wa(s(e),p),h=Ja(s(a),p);u.length===J.length&&n++,h.completed&&r++;let C=q[p];return{without:[...u.map(k=>b(`${q[k].label.pt}: ok`,`${q[k].label.en}: ok`)),...C?[b(`${C.label.pt} falhou; ${u.length} passos ficaram sem desfazer`,`${C.label.en} failed; ${u.length} steps were never undone`,u.length?`bad`:`info`)]:[]],with:[...h.done.map(k=>l(k,`${q[k].label.pt}: ok`,`${q[k].label.en}: ok`,`ok`)),...C?[l(p,`${C.label.pt} falhou`,`${C.label.en} failed`,`bad`)]:[],...h.compensated.map(k=>l(k,`Compensa\xE7\xE3o: ${q[k].undo.pt}`,`Compensation: ${q[k].undo.en}`)),l(`orchestrator`,h.completed?`Saga concluída`:`Saga desfeita: sistema consistente`,h.completed?`Saga completed`:`Saga rolled back: consistent system`,`ok`)]}},facts:()=>[v(`Checkouts concluídos`,`Completed checkouts`,n,r),v(`Pagamentos cobrados`,`Charged payments`,e.payment,a.payment),v(`Efeitos órfãos (sem checkout concluído)`,`Orphan effects (no completed checkout)`,i(e,n),i(a,r))],diagram:()=>({nodes:[m(`orchestrator`,{pt:`Orquestrador`,en:`Orchestrator`},`class`,1.3,0),...J.map((c,d)=>m(c,q[c].label,`client`,d*.95-.1,1.2))],edges:E(...J.map(c=>`orchestrator>${c}`))})}}function Qa(t,e){let a=0;for(let n of t)n.customer===e&&(a+=n.amount);return{total:a,scanned:t.length}}var je=class{constructor(){this.rows=[],this.pending=[]}registerSale(e){if(e.amount<=0)throw new Error(`invalid amount`);this.rows.push(e),this.pending.push(e)}};var Fe=class{constructor(){this.totals=new Map}project(e){let a=e.splice(0);for(let n of a)this.totals.set(n.customer,(this.totals.get(n.customer)??0)+n.amount);return a.length}totalOf(e){return this.totals.get(e)??0}};function na(){let t=new je,e=new Fe,a=[],n=[`Ana`,`Bruno`,`Carla`],r=c$1(7),s=(c,d)=>{a.push({customer:c,amount:d}),t.registerSale({customer:c,amount:d})};for(let c=0;c<300;c++)s(n[c%3],10+Math.floor(r()*90));e.project(t.pending);let i=null;return{controls:[{id:`customer`,kind:`select`,label:{pt:`Cliente`,en:`Customer`},value:`Ana`,options:n.map(c=>({value:c,label:c}))},{id:`amount`,kind:`number`,label:{pt:`Valor da venda (R$)`,en:`Sale amount (R$)`},value:`80`,min:1,max:1e4}],actions:[{id:`sell`,label:{pt:`Comando: registrar venda`,en:`Command: register sale`}},{id:`query`,label:{pt:`Consulta: total do cliente`,en:`Query: customer's total`}},{id:`project`,label:{pt:`Executar projeção`,en:`Run projection`}}],act(c,d){let p=d.customer;if(c===`sell`)return s(p,Number(d.amount)),{without:[b(`Venda gravada na única tabela`,`Sale stored in the single table`)],with:[l(`write`,`Modelo de escrita valida e grava`,`The write model validates and stores`,`ok`),l(`events`,`${t.pending.length} evento(s) \xE0 espera da proje\xE7\xE3o`,`${t.pending.length} event(s) waiting for the projection`)]};if(c===`project`){let k=e.project(t.pending);return{without:[b(`Não há modelo de leitura separado`,`There is no separate read model`)],with:[l(`events`,`${k} evento(s) aplicados`,`${k} event(s) applied`),l(`read`,`Modelo de leitura atualizado`,`Read model up to date`,`ok`)]}}let u=Qa(a,p),h=e.totalOf(p),C=u.total!==h;return i=[S(u.total),S(h),String(u.scanned),`1`],{without:[b(`Percorreu ${u.scanned} vendas para somar ${S(u.total).pt}`,`Scanned ${u.scanned} sales to sum ${S(u.total).en}`,`bad`)],with:[l(`client`,`Consulta vai direto ao modelo de leitura`,`The query goes straight to the read model`),l(`read`,`1 registro lido: ${S(h).pt}`,`1 record read: ${S(h).en}`,`ok`),...C?[l(`events`,`Valor atrasado: há vendas ainda não projetadas (consistência eventual)`,`Stale value: some sales were not projected yet (eventual consistency)`,`bad`)]:[]]}},facts:()=>[v(`Último total consultado`,`Last total queried`,i?i[0]:`—`,i?i[1]:`—`),v(`Registros lidos na consulta`,`Records read by the query`,i?i[2]:`—`,i?i[3]:`—`),v(`Eventos não projetados`,`Events not yet projected`,{pt:`não se aplica`,en:`not applicable`},t.pending.length)],diagram:()=>({nodes:[m(`client`,{pt:`Cliente`,en:`Client`},`client`,0,.5),m(`write`,`SalesWriteModel`,`class`,1.3,0),m(`events`,{pt:`Eventos`,en:`Events`},`store`,2.6,.5),m(`read`,`SalesReadModel`,`class`,1.3,1)],edges:E(`client>write`,`write>events`,`events>read`,`client>read`)})}}var Be=class{constructor(){this.balance=0}deposit(e){this.balance+=e}withdraw(e){this.balance-=e}};var Le=class{constructor(){this.events=[]}deposit(e){this.append(`deposited`,e)}withdraw(e){return e>this.balanceAt()?!1:(this.append(`withdrawn`,e),!0)}balanceAt(e=1/0){return this.events.filter(a=>a.version<=e).reduce((a,n)=>n.type===`deposited`?a+n.amount:a-n.amount,0)}append(e,a){this.events.push({version:this.events.length+1,type:e,amount:a})}};function oa(){let t=new Be,e=new Le,a=null,n={deposited:{pt:`depósito`,en:`deposit`},withdrawn:{pt:`saque`,en:`withdrawal`}};return{controls:[{id:`amount`,kind:`number`,label:{pt:`Valor (R$)`,en:`Amount (R$)`},value:`100`,min:1,max:1e4},{id:`version`,kind:`number`,label:{pt:`Reconstruir até a versão`,en:`Rebuild up to version`},value:`1`,min:0,max:50}],actions:[{id:`deposit`,label:{pt:`Depositar`,en:`Deposit`}},{id:`withdraw`,label:{pt:`Sacar`,en:`Withdraw`}},{id:`rebuild`,label:{pt:`Reconstruir estado`,en:`Rebuild state`}}],act(r,s){let i=Number(s.amount);if(r===`rebuild`){let p=Math.min(Number(s.version),e.events.length);return a={version:p,balance:e.balanceAt(p)},{without:[b(`Impossível: só existe o saldo atual`,`Impossible: only the current balance exists`,`bad`)],with:[...e.events.slice(0,p).map(u=>l(`store`,`v${u.version}: ${n[u.type].pt} de ${S(u.amount).pt}`,`v${u.version}: ${n[u.type].en} of ${S(u.amount).en}`)),l(`state`,`Saldo na vers\xE3o ${p}: ${S(a.balance).pt}`,`Balance at version ${p}: ${S(a.balance).en}`,`ok`)]}}if(e.events.length>=50)return{without:[b(`Limite da demonstração`,`Demo limit`)],with:[b(`Limite de 50 eventos na demonstração: reinicie`,`Limit of 50 events in the demo: reset it`)]};let c=!0;r===`deposit`?(t.deposit(i),e.deposit(i)):(t.withdraw(i),c=e.withdraw(i));let d=e.events[e.events.length-1];return{without:[b(`Saldo sobrescrito: ${S(t.balance).pt}`,`Balance overwritten: ${S(t.balance).en}`,t.balance<0?`bad`:`info`)],with:c?[l(`account`,`Comando aceito: ${n[d.type].pt}`,`Command accepted: ${n[d.type].en}`),l(`store`,`Evento v${d.version} acrescentado`,`Event v${d.version} appended`,`ok`),l(`state`,`Saldo: ${S(e.balanceAt()).pt}`,`Balance: ${S(e.balanceAt()).en}`)]:[l(`account`,`Saldo insuficiente: nenhum evento gravado`,`Insufficient funds: no event stored`,`ok`)]}},facts:()=>[v(`Saldo`,`Balance`,S(t.balance),S(e.balanceAt())),v(`Histórico`,`History`,{pt:`não existe`,en:`none`},e.events.map(r=>`${r.type===`deposited`?`+`:`−`}${r.amount}`).join(` `)||`—`),v(`Última reconstrução`,`Last rebuild`,`—`,a?{pt:`v${a.version}: ${S(a.balance).pt}`,en:`v${a.version}: ${S(a.balance).en}`}:`—`)],diagram:()=>({nodes:[m(`account`,`Account`,`class`,0,0),m(`store`,{pt:`Eventos (${e.events.length})`,en:`Events (${e.events.length})`},`store`,1.3,0),m(`state`,{pt:`Estado`,en:`State`},`class`,2.6,0)],edges:E(`account>store`,`store>state`)})}}var fe=class{constructor(){this.up=!0,this.delivered=[]}publish(e){if(!this.up)throw new Error(`broker down`);this.delivered.push(e)}};function Ka(t,e,a){t.push(a),e.publish(a)}var ze=class{constructor(){this.orders=[],this.outbox=[]}placeOrder(e){let a=[...this.orders,e],n=[...this.outbox,{id:e,attempts:0,sent:!1}];this.orders=a,this.outbox=n}};function Xa(t,e,a){let n=0;for(let r of t.outbox.filter(s=>!s.sent)){r.attempts++;try{e.publish(r.id),n++,a||(r.sent=!0)}catch(s){break}}return n}var Ve=class{constructor(){this.seen=new Set,this.processed=0,this.duplicates=0}consume(e){if(this.seen.has(e)){this.duplicates++;return}this.seen.add(e),this.processed++}};function ra(){let t=[],e=new fe,a=new ze,n=new fe,r=new Ve,s=1,i=()=>a.outbox.filter(c=>!c.sent).length;return{controls:[{id:`down`,kind:`check`,label:{pt:`Broker fora do ar`,en:`Broker down`},value:`true`},{id:`ack`,kind:`check`,label:{pt:`Perder a confirmação (gera duplicata)`,en:`Lose the acknowledgement (causes a duplicate)`},value:`false`}],actions:[{id:`order`,label:{pt:`Criar pedido`,en:`Place order`}},{id:`relay`,label:{pt:`Executar relay`,en:`Run relay`}}],act(c,d){if(e.up=n.up=d.down!==`true`,c===`order`){let P=s++,le=!1;try{Ka(t,e,P)}catch(O){le=!0}return a.placeOrder(P),{without:[b(`Pedido ${P} gravado`,`Order ${P} stored`),le?b(`Falha ao publicar: o evento se perdeu`,`Publishing failed: the event was lost`,`bad`):b(`Evento publicado`,`Event published`,`ok`)],with:[l(`service`,`Transa\xE7\xE3o do pedido ${P}`,`Transaction for order ${P}`),l(`db`,`Pedido e linha da outbox gravados juntos`,`Order and outbox row stored together`,`ok`)]}}let p=n.delivered.length,u=i(),h=Xa(a,n,d.ack===`true`),C=r.duplicates;for(let P of n.delivered.slice(p))r.consume(P);let k=r.duplicates-C,R=[l(`relay`,u?`${u} evento(s) pendentes`:`Nada pendente`,u?`${u} pending event(s)`:`Nothing pending`)];return u&&!h&&R.push(l(`broker`,`Broker fora do ar: a linha continua na outbox`,`Broker down: the row stays in the outbox`,`bad`)),h&&R.push(l(`broker`,`${h} evento(s) publicados`,`${h} event(s) published`,`ok`)),h&&d.ack===`true`&&R.push(l(`relay`,`Confirmação perdida: serão reenviados`,`Acknowledgement lost: they will be resent`,`bad`)),h&&R.push(l(`consumer`,k?`${k} duplicata(s) descartadas pelo id`:`Processado uma vez`,k?`${k} duplicate(s) discarded by id`:`Processed once`,`ok`)),{without:[b(`Não há o que reenviar: eventos perdidos não ficaram registrados`,`There is nothing to resend: lost events were not recorded`,t.length>e.delivered.length?`bad`:`info`)],with:R}},facts:()=>[v(`Pedidos gravados`,`Orders stored`,t.length,a.orders.length),v(`Eventos perdidos`,`Lost events`,t.length-e.delivered.length,0),v(`Pendentes na outbox`,`Pending in the outbox`,`—`,i()),v(`Processados / duplicatas descartadas`,`Processed / duplicates discarded`,`${e.delivered.length} / \u2014`,`${r.processed} / ${r.duplicates}`)],diagram:()=>({nodes:[m(`service`,`OrderService`,`client`,0,0),m(`db`,{pt:`Banco: pedidos + outbox`,en:`DB: orders + outbox`},`store`,1.3,0),m(`relay`,`Relay`,`class`,2.6,0),m(`broker`,`Broker`,`store`,2.6,1),m(`consumer`,{pt:`Consumidor`,en:`Consumer`},`class`,1.3,1)],edges:E(`service>db`,`db>relay`,`relay>broker`,`broker>consumer`)})}}function Ya(t){return t?{ok:!0,ms:50}:{ok:!1,ms:2e3}}function Za(t,e,a){if(!t.allow(a))return{ok:!1,ms:1,blocked:!0};let n=e;return t.record(n,a),{ok:n,ms:n?50:2e3,blocked:!1}}function sa(){let t=new u({window:4,minCalls:3,threshold:.5,openMs:1e4,halfOpenCalls:1}),e=0,a=0,n=0,r=[0,0];return{controls:[{id:`down`,kind:`check`,label:{pt:`Serviço externo fora do ar`,en:`External service down`},value:`true`}],actions:[{id:`call`,label:{pt:`Chamar serviço`,en:`Call service`}},{id:`clock`,label:{pt:`Avançar 10 s`,en:`Advance 10 s`}}],act(s,i){if(s===`clock`){e+=1e4;let C=b(`Rel\xF3gio simulado: ${e/1e3} s`,`Simulated clock: ${e/1e3} s`);return{without:[C],with:[C]}}let c=i.down!==`true`,d=Ya(c);a+=d.ms;let p=t.state,u=Za(t,c,e);n+=u.ms,r=[r[0]+1,r[1]+(u.blocked?0:1)];let h=[l(`client`,`Chamada ao serviço`,`Calling the service`)];return u.blocked?h.push(l(`breaker`,`Circuito aberto: resposta de fallback em 1 ms`,`Circuit open: fallback answer in 1 ms`,`ok`)):(p===`open`&&h.push(l(`breaker`,`Tempo de espera cumprido: meio-aberto, uma chamada de teste`,`Wait time elapsed: half-open, one trial call`)),h.push(l(`service`,u.ok?`Resposta em 50 ms`:`Timeout após 2.000 ms`,u.ok?`Answer in 50 ms`:`Timeout after 2,000 ms`,u.ok?`ok`:`bad`)),h.push(l(`breaker`,`Estado: ${t.state}`,`State: ${t.state}`,t.state===`closed`?`ok`:`bad`))),{without:[b(d.ok?`Resposta em 50 ms`:`Timeout: 2.000 ms esperando`,d.ok?`Answer in 50 ms`:`Timeout: 2,000 ms waiting`,d.ok?`ok`:`bad`)],with:h}},facts:()=>[v(`Tempo total esperando (simulado)`,`Total time waiting (simulated)`,`${a} ms`,`${n} ms`),v(`Chamadas que chegaram ao serviço`,`Calls that reached the service`,r[0],r[1]),v(`Estado do circuito`,`Circuit state`,`—`,t.state)],diagram:()=>({nodes:[m(`client`,{pt:`Cliente`,en:`Client`},`client`,0,0),m(`breaker`,`CircuitBreaker`,`class`,1.3,0),m(`service`,{pt:`Serviço externo`,en:`External service`},`store`,2.6,0)],edges:E(`client>breaker`,`breaker>service`)})}}function en(t,e){for(let a=0;a<e;a++)if(t(0))return{ok:!0,delays:Array(a).fill(0)};return{ok:!1,delays:Array(e-1).fill(0)}}function tn(t,e,a,n=200){let r=[],s=0;for(let i=0;i<e;i++){if(t(s))return{ok:!0,delays:r};if(i===e-1)break;let c=n*2**i,d=Math.round(c/2+a()*c/2);r.push(d),s+=d}return{ok:!1,delays:r}}function ia(){let t=c$1(11),e=[0,0],a=[],n=0;return{controls:[{id:`outage`,kind:`number`,label:{pt:`Duração da instabilidade (ms)`,en:`Outage duration (ms)`},value:`700`,min:0,max:5e3},{id:`attempts`,kind:`number`,label:{pt:`Tentativas`,en:`Attempts`},value:`5`,min:1,max:6}],actions:[{id:`call`,label:{pt:`Chamar com falha transitória`,en:`Call with a transient failure`}}],act(r,s){let i=Number(s.outage),c=Number(s.attempts),d=h=>h>=i,p=en(d,c),u=tn(d,c,t);return n++,e=[e[0]+Number(p.ok),e[1]+Number(u.ok)],a=u.delays.map(h=>`${h} ms`),{without:[b(`${p.delays.length+1} tentativa(s) sem esperar`,`${p.delays.length+1} attempt(s) with no wait`),b(p.ok?`Sucesso`:`Todas falharam: a instabilidade ainda não tinha passado`,p.ok?`Success`:`All failed: the outage was not over yet`,p.ok?`ok`:`bad`)],with:[l(`client`,`Tentativa 1`,`Attempt 1`),...u.delays.flatMap((h,C)=>[l(`policy`,`Falhou: espera ${h} ms (teto ${200*2**C} ms)`,`Failed: waits ${h} ms (cap ${200*2**C} ms)`),l(`service`,`Tentativa ${C+2}`,`Attempt ${C+2}`)]),l(`service`,u.ok?`Sucesso`:`Falha definitiva: é hora de desistir`,u.ok?`Success`:`Final failure: time to give up`,u.ok?`ok`:`bad`)]}},facts:()=>[v(`Sucessos / execuções`,`Successes / runs`,`${e[0]} / ${n}`,`${e[1]} / ${n}`),v(`Esperas da última execução`,`Waits in the last run`,`0 ms`,a.join(`, `)||`—`)],diagram:()=>({nodes:[m(`client`,{pt:`Cliente`,en:`Client`},`client`,0,0),m(`policy`,{pt:`Política de retry`,en:`Retry policy`},`class`,1.3,0),m(`service`,{pt:`Serviço`,en:`Service`},`store`,2.6,0)],edges:E(`client>policy`,`policy>service`)})}}function an(t,e,a){let n=Math.min(t,a);return{slow:n,fast:Math.min(e,a-n)}}var ye=class{constructor(e,a){this.name=e,this.capacity=a,this.used=0,this.rejected=0}tryEnter(){return this.used>=this.capacity?(this.rejected++,!1):(this.used++,!0)}get inUse(){return this.used}};function ca(){let e=null;return{controls:[{id:`slow`,kind:`number`,label:{pt:`Chamadas a pagamentos (lento)`,en:`Calls to payments (slow)`},value:`12`,min:0,max:50},{id:`fast`,kind:`number`,label:{pt:`Chamadas ao catálogo (saudável)`,en:`Calls to catalog (healthy)`},value:`5`,min:0,max:50}],actions:[{id:`load`,label:{pt:`Enviar carga simultânea`,en:`Send concurrent load`}}],act(a,n){let r=Number(n.slow),s=Number(n.fast),i=an(r,s,10),c=new ye(`payments`,5),d=new ye(`catalog`,5);for(let u=0;u<r;u++)c.tryEnter();for(let u=0;u<s;u++)d.tryEnter();e={shared:i,slow:c,fast:d,asked:s};let p=i.fast<Math.min(s,5);return{without:[b(`Pagamentos ocupou ${i.slow} de 10 threads`,`Payments took ${i.slow} of 10 threads`,i.slow>5?`bad`:`info`),b(`Cat\xE1logo atendeu ${i.fast} de ${s}`,`Catalog served ${i.fast} of ${s}`,p?`bad`:`ok`)],with:[l(`app`,`Cada dependência tem o próprio compartimento`,`Each dependency has its own compartment`),l(`payments`,`${c.inUse} em uso, ${c.rejected} rejeitadas na hora`,`${c.inUse} in use, ${c.rejected} rejected immediately`,c.rejected?`bad`:`ok`),l(`catalog`,`Cat\xE1logo atendeu ${d.inUse} de ${s}`,`Catalog served ${d.inUse} of ${s}`,`ok`)]}},facts:()=>[v(`Threads`,`Threads`,{pt:`10 compartilhadas`,en:`10 shared`},`5 + 5`),v(`Catálogo atendido`,`Catalog served`,e?`${e.shared.fast} / ${e.asked}`:`—`,e?`${e.fast.inUse} / ${e.asked}`:`—`),v(`Pagamentos em andamento`,`Payments in flight`,e?e.shared.slow:`—`,e?e.slow.inUse:`—`)],diagram:()=>({nodes:[m(`app`,{pt:`Aplicação`,en:`Application`},`client`,0,.5),m(`payments`,{pt:`Pool pagamentos (5)`,en:`Payments pool (5)`},`class`,1.5,0),m(`catalog`,{pt:`Pool catálogo (5)`,en:`Catalog pool (5)`},`class`,1.5,1)],edges:E(`app>payments`,`app>catalog`)})}}var xe=class{constructor(){this.reads=0,this.prices=new Map([[1,100],[2,200],[3,300]])}read(e){return this.reads++,this.prices.get(e)}write(e,a){this.prices.set(e,a)}};function ta(t,e){return t.read(e)}var Ue=class{constructor(e,a){this.db=e,this.cache=a,this.values=new Map}get(e,a){if(this.cache.get(e,a))return{price:this.values.get(e),hit:!0};let n=this.db.read(e);return this.values.set(e,n),this.cache.set(e,a),{price:n,hit:!1}}update(e,a){this.db.write(e,a),this.values.delete(e),this.cache.delete(e)}};function la(){let t=new xe,e=new xe,a=new Ue(e,new o(2,3e4)),n=0;return{controls:[{id:`id`,kind:`select`,label:{pt:`Produto`,en:`Product`},value:`1`,options:[`1`,`2`,`3`].map(r=>({value:r,label:`#${r}`}))}],actions:[{id:`read`,label:{pt:`Ler preço`,en:`Read price`}},{id:`write`,label:{pt:`Aumentar preço em 10`,en:`Raise the price by 10`}},{id:`clock`,label:{pt:`Avançar 30 s (TTL)`,en:`Advance 30 s (TTL)`}}],act(r,s){let i=Number(s.id);if(r===`clock`)return n+=3e4,{without:[b(`Nada muda`,`Nothing changes`)],with:[l(`cache`,`Entradas antigas expiraram`,`Old entries expired`)]};if(r===`write`){let p=ta(t,i)+10;return t.reads--,t.write(i,p),a.update(i,p),{without:[b(`Banco atualizado: ${p}`,`Database updated: ${p}`)],with:[l(`db`,`Banco atualizado: ${p}`,`Database updated: ${p}`),l(`cache`,`Chave invalidada: a próxima leitura busca o valor novo`,`Key invalidated: the next read fetches the new value`,`ok`)]}}let c=ta(t,i),d=a.get(i,n);return{without:[b(`Consulta ao banco: ${c}`,`Database query: ${c}`)],with:d.hit?[l(`app`,`Pede o produto #${i}`,`Asks for product #${i}`),l(`cache`,`Hit: ${d.price}, sem tocar no banco`,`Hit: ${d.price}, without touching the database`,`ok`)]:[l(`app`,`Pede o produto #${i}`,`Asks for product #${i}`),l(`cache`,`Miss`,`Miss`,`bad`),l(`db`,`L\xEA ${d.price} do banco`,`Reads ${d.price} from the database`),l(`cache`,`Guarda no cache por 30 s`,`Stores it in the cache for 30 s`,`ok`)]}},facts:()=>[v(`Leituras no banco`,`Database reads`,t.reads,e.reads),v(`Hits / misses`,`Hits / misses`,`—`,`${a.cache.hits} / ${a.cache.misses}`),v(`Entradas no cache (máx. 2, LRU)`,`Cache entries (max. 2, LRU)`,`—`,a.cache.size)],diagram:()=>({nodes:[m(`app`,`PriceService`,`class`,0,.5),m(`cache`,`LruCache`,`store`,1.5,0),m(`db`,{pt:`Banco`,en:`Database`},`store`,1.5,1)],edges:E(`app>cache`,`app>db`)})}}function on(t){return t<=1e3?`Analyst`:t<=1e4?`Manager`:`Director`}var ie=class{constructor(e,a){this.name=e,this.limit=a,this.next=null}setNext(e){return this.next=e,e}handle(e,a){return a.push(this.name),e<=this.limit?this.name:this.next?this.next.handle(e,a):null}};function da(){let t=0,e=!1;return{controls:[{id:`amount`,kind:`number`,label:{pt:`Valor da despesa (R$)`,en:`Expense amount (R$)`},value:`5000`,min:1,max:5e5},{id:`away`,kind:`check`,label:{pt:`Gerente de férias`,en:`Manager on vacation`},value:`false`}],actions:[{id:`request`,label:{pt:`Pedir aprovação`,en:`Request approval`}}],act(a,n){let r=Number(n.amount);e=n.away===`true`;let s=new ie(`Analyst`,1e3),i=new ie(`Manager`,1e4),c=new ie(`Director`,1e5);(e?s:s.setNext(i)).setNext(c);let d=[],p=s.handle(r,d),u=on(r);return(u===`Manager`&&e||r>1e5)&&t++,{without:[u===`Manager`&&e?b(`Enviado ao gerente, que está de férias: o pedido parou`,`Sent to the manager, who is on vacation: the request is stuck`,`bad`):r>1e5?b(`Diretor aprovou acima do próprio limite`,`Director approved above their own limit`,`bad`):b(`Aprovado por ${u}`,`Approved by ${u}`,`ok`)],with:[l(`client`,`Despesa de ${S(r).pt}`,`Expense of ${S(r).en}`),...d.map(k=>k===p?l(k,`${k} aprova`,`${k} approves`,`ok`):l(k,`${k}: acima do meu limite, passo adiante`,`${k}: above my limit, passing it on`)),...p?[]:[b(`Ninguém na cadeia pode aprovar: pedido recusado explicitamente`,`Nobody in the chain can approve: explicitly refused`,`ok`)]]}},facts:()=>[v(`Pedidos presos ou aprovados indevidamente`,`Requests stuck or wrongly approved`,t,0),v(`Mudar a ordem ou remover um aprovador`,`Reorder or remove an approver`,{pt:`editar os ifs`,en:`edit the ifs`},{pt:`remontar a cadeia`,en:`rebuild the chain`})],diagram:()=>{let a=e?[`Analyst`,`Director`]:[`Analyst`,`Manager`,`Director`];return{nodes:[m(`client`,{pt:`Pedido`,en:`Request`},`client`,0,0),...a.map((n,r)=>m(n,n,`class`,(r+1)*1.1,0))],edges:E(`client>Analyst`,...a.slice(1).map((n,r)=>`${a[r]}>${n}`))}}}}var Ge=class{constructor(){this.text=``,this.previous=``}append(e){this.previous=this.text,this.text+=e}upper(){this.previous=this.text,this.text=this.text.toUpperCase()}undo(){this.text=this.previous}};var He=class{constructor(e){this.suffix=e}execute(e){return e+this.suffix}undo(e){return e.slice(0,e.length-this.suffix.length)}};var We=class{constructor(){this.before=``}execute(e){return this.before=e,e.toUpperCase()}undo(){return this.before}};var Je=class{constructor(){this.text=``,this.done=[],this.undone=[]}run(e){this.text=e.execute(this.text),this.done.push(e),this.undone.length=0}undo(){let e=this.done.pop();return e?(this.text=e.undo(this.text),this.undone.push(e),!0):!1}redo(){let e=this.undone.pop();return e?(this.text=e.execute(this.text),this.done.push(e),!0):!1}};function pa(){let t=new Ge,e=new Je,a=n=>`"${n}"`;return{controls:[{id:`word`,kind:`select`,label:{pt:`Texto`,en:`Text`},value:`java `,options:[`java `,`angular `,`kafka `].map(n=>({value:n,label:n.trim()}))}],actions:[{id:`append`,label:{pt:`Escrever`,en:`Write`}},{id:`upper`,label:{pt:`Maiúsculas`,en:`Uppercase`}},{id:`undo`,label:{pt:`Desfazer`,en:`Undo`}},{id:`redo`,label:{pt:`Refazer`,en:`Redo`}}],act(n,r){let s=t.text,i=!0;n===`append`?(t.append(r.word),e.text.length<60&&e.run(new He(r.word))):n===`upper`?(t.upper(),e.run(new We)):n===`undo`?(t.undo(),i=e.undo()):i=e.redo();let c=t.text!==e.text,d=l(`editor`,`Texto: ${a(e.text)}`,`Text: ${a(e.text)}`,`ok`),p={append:{pt:`AppendCommand executado e empilhado`,en:`AppendCommand executed and pushed`},upper:{pt:`UpperCommand executado e empilhado`,en:`UpperCommand executed and pushed`},undo:i?{pt:`Comando desempilhado e desfeito`,en:`Command popped and undone`}:{pt:`Nada a desfazer`,en:`Nothing to undo`},redo:i?{pt:`Comando refeito`,en:`Command redone`}:{pt:`Nada a refazer`,en:`Nothing to redo`}};return{without:[n===`redo`?b(`Refazer não existe nesta versão`,`Redo does not exist in this version`,`bad`):b(`${a(s)} \u2192 ${a(t.text)}${c?` (estado divergente)`:``}`,`${a(s)} \u2192 ${a(t.text)}${c?` (state diverged)`:``}`,c?`bad`:`info`)],with:[l(`client`,`A\xE7\xE3o: ${n}`,`Action: ${n}`),{at:n===`undo`||n===`redo`?`history`:`command`,text:p[n],tone:`info`},d]}},facts:()=>[v(`Texto`,`Text`,a(t.text),a(e.text)),v(`Ações que podem ser desfeitas`,`Actions that can be undone`,{pt:`no máximo 1`,en:`at most 1`},e.done.length),v(`Ações que podem ser refeitas`,`Actions that can be redone`,0,e.undone.length)],diagram:()=>({nodes:[m(`client`,{pt:`Botões`,en:`Buttons`},`client`,0,0),m(`command`,`Command`,`abstract`,1.3,0),m(`editor`,`Editor`,`class`,2.6,0),m(`history`,{pt:`Hist\xF3rico (${e.done.length})`,en:`History (${e.done.length})`},`store`,1.3,1)],edges:E(`client>command`,`command>editor`,`command>history`,`history>editor`)})}}var Ce=class{constructor(e,a){this.total=e,this.pageSize=a,this.requests=0}page(e){this.requests++;let a=e*this.pageSize;return Array.from({length:Math.max(0,Math.min(this.pageSize,this.total-a))},(n,r)=>a+r+1)}};function rn(t){let e=[],a=Math.floor(t.total/t.pageSize);for(let n=0;n<a;n++)e.push(...t.page(n));return e}var Qe=class{constructor(e){this.api=e}*[Symbol.iterator](){for(let e=0;;e++){let a=this.api.page(e);if(yield*O(a),a.length<this.api.pageSize)return}}};function ua(){let t=null;return{controls:[{id:`total`,kind:`number`,label:{pt:`Registros`,en:`Records`},value:`23`,min:1,max:200},{id:`page`,kind:`number`,label:{pt:`Tamanho da página`,en:`Page size`},value:`5`,min:1,max:50}],actions:[{id:`all`,label:{pt:`Ler todos`,en:`Read all`}},{id:`first`,label:{pt:`Ler só os 3 primeiros`,en:`Read only the first 3`}}],act(e,a){let n=Number(a.total),r=Number(a.page),s=new Ce(n,r),i=new Ce(n,r),c=rn(s);e===`first`&&(c=c.slice(0,3));let d=[];for(let u of new Qe(i))if(d.push(u),e===`first`&&d.length===3)break;let p=e===`first`?Math.min(3,n):n;return t=[c.length,d.length,s.requests,i.requests],{without:[b(`${s.requests} p\xE1ginas buscadas com \xEDndice manual`,`${s.requests} pages fetched with a manual index`),b(`${c.length} de ${p} registros${c.length<p?`: a última página foi perdida`:``}`,`${c.length} of ${p} records${c.length<p?`: the last page was lost`:``}`,c.length<p?`bad`:`ok`)],with:[l(`client`,`for (const item of colecao)`,`for (const item of collection)`),l(`iterator`,`Busca p\xE1ginas sob demanda: ${i.requests}`,`Fetches pages on demand: ${i.requests}`),l(`api`,`${d.length} de ${p} registros entregues`,`${d.length} of ${p} records delivered`,`ok`)]}},facts:()=>[v(`Registros lidos`,`Records read`,t?t[0]:`—`,t?t[1]:`—`),v(`Páginas buscadas`,`Pages fetched`,t?t[2]:`—`,t?t[3]:`—`)],diagram:()=>({nodes:[m(`client`,`for…of`,`client`,0,0),m(`iterator`,`PagedCollection`,`class`,1.3,0),m(`api`,`PagedApi`,`store`,2.6,0)],edges:E(`client>iterator`,`iterator>api`)})}}var Ke=class{constructor(){this.landing=!1,this.messages=0,this.others=[]}requestLanding(){return this.messages+=this.others.length,this.others.some(e=>e.landing)?!1:this.landing=!0}};var Xe=class{constructor(){this.current=null,this.queue=[],this.messages=0}request(e){return this.messages++,!this.current||this.current===e?(this.current=e,`cleared`):(this.queue.includes(e)||this.queue.push(e),`queued`)}release(){return this.messages++,this.current=this.queue.shift()??null}};function ma(){let t=[`AB101`,`CD202`,`EF303`,`GH404`],e=new Map(t.map(n=>[n,new Ke]));for(let[n,r]of e)r.others.push(...[...e].filter(([s])=>s!==n).map(([,s])=>s));let a=new Xe;return{controls:[{id:`plane`,kind:`select`,label:{pt:`Avião`,en:`Plane`},value:t[0],options:t.map(n=>({value:n,label:n}))}],actions:[{id:`request`,label:{pt:`Pedir pouso`,en:`Request landing`}},{id:`release`,label:{pt:`Liberar a pista`,en:`Clear the runway`}}],act(n,r){let s=r.plane;if(n===`release`){for(let u of e.values())u.landing=!1;let d=a.current,p=a.release();return{without:[b(`Pista livre, mas ninguém é avisado: cada avião precisa perguntar de novo`,`Runway free, but nobody is told: each plane has to ask again`,`bad`)],with:[...d?[l(d,`${d} liberou a pista`,`${d} cleared the runway`)]:[],l(`tower`,p?`A torre chama o próximo da fila`:`Fila vazia`,p?`The tower calls the next in line`:`Empty queue`),...p?[l(p,`${p} autorizado a pousar`,`${p} cleared to land`,`ok`)]:[]]}}let i=e.get(s).requestLanding(),c=a.request(s);return{without:[b(`${s} consulta os outros ${t.length-1} avi\xF5es`,`${s} asks the other ${t.length-1} planes`),i?b(`${s} pousa`,`${s} lands`,`ok`):b(`Pista ocupada: terá de tentar de novo`,`Runway busy: it will have to try again`,`bad`)],with:[l(s,`${s} fala s\xF3 com a torre`,`${s} only talks to the tower`),l(`tower`,c===`cleared`?`Pista livre: pouso autorizado`:`Pista com ${a.current}: ${s} entra na fila`,c===`cleared`?`Runway free: landing cleared`:`Runway taken by ${a.current}: ${s} joins the queue`,`ok`)]}},facts:()=>[v(`Mensagens trocadas`,`Messages exchanged`,[...e.values()].reduce((n,r)=>n+r.messages,0),a.messages),v(`Conexões entre objetos`,`Links between objects`,t.length*(t.length-1),t.length),v(`Fila`,`Queue`,{pt:`não existe`,en:`none`},a.queue.join(`, `)||`—`)],diagram:()=>({nodes:[m(`tower`,`Tower`,`class`,1.3,.5),...t.map((n,r)=>m(n,n,`client`,r%2*2.6,r<2?0:1))],edges:E(...t.map(n=>`${n}>tower`))})}}var Ye=class{constructor(){this.data={name:`Ana`,limit:1e3},this.saved=this.data}save(){this.saved=this.data}restore(){this.data=this.saved}};var Ze=class{constructor(e){this.state=e}open(){return F({},this.state)}};var et=class{constructor(){this.data={name:`Ana`,limit:1e3}}save(){return new Ze(F({},this.data))}restore(e){this.data=e.open()}};function ha(){let t=new Ye,e=new et,a=[e.save()],n=0;return{controls:[{id:`limit`,kind:`number`,label:{pt:`Novo limite (R$)`,en:`New limit (R$)`},value:`2500`,min:0,max:1e5}],actions:[{id:`edit`,label:{pt:`Alterar limite`,en:`Change limit`}},{id:`save`,label:{pt:`Salvar versão`,en:`Save version`}},{id:`restore`,label:{pt:`Restaurar última versão`,en:`Restore last version`}}],act(r,s){let i=Number(s.limit);if(r===`edit`)return t.data.limit=i,e.data.limit=i,{without:[b(`Limite = ${i}`,`Limit = ${i}`)],with:[l(`form`,`Limite = ${i}`,`Limit = ${i}`)]};if(r===`save`)return t.save(),a.push(e.save()),{without:[b(`Guardou uma referência ao mesmo objeto`,`Stored a reference to the same object`,`bad`)],with:[l(`form`,`save() cria um memento com cópia do estado`,`save() creates a memento with a copy of the state`),l(`history`,`${a.length} vers\xF5es guardadas`,`${a.length} versions stored`,`ok`)]};t.restore(),e.restore(a[a.length-1]);let c=t.data.limit!==e.data.limit;return c&&n++,{without:[b(c?`Nada mudou: limite continua ${t.data.limit}`:`Limite = ${t.data.limit}`,c?`Nothing changed: the limit is still ${t.data.limit}`:`Limit = ${t.data.limit}`,c?`bad`:`info`)],with:[l(`history`,`Entrega o último memento`,`Hands over the last memento`),l(`form`,`restore(): limite = ${e.data.limit}`,`restore(): limit = ${e.data.limit}`,`ok`)]}},facts:()=>[v(`Limite atual`,`Current limit`,t.data.limit,e.data.limit),v(`Versões guardadas`,`Stored versions`,0,a.length),v(`Restaurações que falharam`,`Failed restores`,n,0)],diagram:()=>({nodes:[m(`form`,`Form`,`class`,0,0),m(`memento`,`FormMemento`,`class`,1.3,0),m(`history`,{pt:`Histórico`,en:`History`},`store`,2.6,0)],edges:E(`form>memento`,`history>memento`)})}}var tt=class{setPrice(e,a,n){a(e),n(e)}};var at=class{constructor(){this.listeners=new Map}subscribe(e,a){return this.listeners.set(e,a),()=>this.listeners.delete(e)}publish(e){for(let a of this.listeners.values())a(e)}get ids(){return[...this.listeners.keys()]}};function ga(){let t=[`Email`,`Search`,`Analytics`,`Audit`],e=new at,a=new Map,n={},r=new tt,s={Email:0,Search:0},i=100,c=0,d=p=>a.set(p,e.subscribe(p,u=>{n[p]=u,c++}));return d(`Email`),d(`Search`),{controls:[{id:`observer`,kind:`select`,label:{pt:`Observador`,en:`Observer`},value:`Analytics`,options:t.map(p=>({value:p,label:p}))}],actions:[{id:`subscribe`,label:{pt:`Inscrever`,en:`Subscribe`}},{id:`unsubscribe`,label:{pt:`Cancelar inscrição`,en:`Unsubscribe`}},{id:`publish`,label:{pt:`Publicar novo preço`,en:`Publish a new price`}}],act(p,u){let h=u.observer;if(p===`publish`){i+=10,r.setPrice(i,()=>s.Email++,()=>s.Search++);let C=e.ids;e.publish(i);let k=C.filter(P=>!(P in s)),R=Object.keys(s).filter(P=>!C.includes(P));return{without:[b(`Email e Search chamados diretamente com ${i}`,`Email and Search called directly with ${i}`),...k.map(P=>b(`${P} se inscreveu, mas n\xE3o foi avisado`,`${P} subscribed but was not notified`,`bad`)),...R.map(P=>b(`${P} cancelou, mas continua recebendo`,`${P} unsubscribed but still receives it`,`bad`))],with:[l(`subject`,`publish(${i})`,`publish(${i})`),...C.map(P=>l(P,`${P} recebeu ${n[P]}`,`${P} received ${n[P]}`,`ok`)),...C.length?[]:[b(`Nenhum observador inscrito`,`No observer subscribed`)]]}}if(p===`subscribe`){let C=a.has(h);return C||d(h),{without:[b(h in s?`${h} j\xE1 \xE9 chamado no c\xF3digo`:`Incluir ${h} exige alterar NaiveCatalog`,h in s?`${h} is already called in the code`:`Adding ${h} requires changing NaiveCatalog`,h in s?`info`:`bad`)],with:[l(h,C?`${h} j\xE1 estava inscrito`:`${h} inscrito em tempo de execu\xE7\xE3o`,C?`${h} was already subscribed`:`${h} subscribed at run time`,`ok`)]}}return a.get(h)?.(),a.delete(h),{without:[b(`Remover ${h} exige alterar NaiveCatalog`,`Removing ${h} requires changing NaiveCatalog`,`bad`)],with:[l(`subject`,`${h} n\xE3o receber\xE1 os pr\xF3ximos eventos`,`${h} will not receive the next events`,`ok`)]}},facts:()=>[v(`Observadores`,`Observers`,`2 (Email, Search)`,`${e.ids.length}${e.ids.length?` (${e.ids.join(`, `)})`:``}`),v(`Notificações entregues`,`Notifications delivered`,s.Email+s.Search,c)],diagram:()=>({nodes:[m(`subject`,`Subject`,`class`,0,.5),...e.ids.map((p,u)=>m(p,p,`client`,1.4+u%2*1.2,Math.floor(u/2)))],edges:E(...e.ids.map(p=>`subject>${p}`))})}}var nt=class{constructor(){this.paid=!1,this.shipped=!1,this.cancelled=!1}pay(){this.paid=!0}ship(){this.shipped=!0}deliver(){}cancel(){this.cancelled=!0}};var sn={name:`created`,on:{pay:()=>cn,cancel:()=>ba}};var cn={name:`paid`,on:{ship:()=>ln,cancel:()=>ba}};var ln={name:`shipped`,on:{deliver:()=>dn}};var dn={name:`delivered`,on:{}};var ba={name:`cancelled`,on:{}};var ot=class{constructor(){this.state=sn}fire(e){let a=this.state.on[e];return a?(this.state=a(),!0):!1}};function va(){let t=new ot,e=new nt,a=0,n=()=>[`paid`,`shipped`,`cancelled`].filter(i=>e[i]).join(` + `)||`created`,r=()=>e.cancelled&&e.shipped||e.shipped&&!e.paid,s=[`pay`,`ship`,`deliver`,`cancel`];return{controls:[],actions:[{id:`pay`,label:{pt:`Pagar`,en:`Pay`}},{id:`ship`,label:{pt:`Enviar`,en:`Ship`}},{id:`deliver`,label:{pt:`Entregar`,en:`Deliver`}},{id:`cancel`,label:{pt:`Cancelar`,en:`Cancel`}}],act(i){let c=s.find(u=>u===i),d=t.state.name;e[c]();let p=t.fire(c);return p||a++,{without:[b(`${c}() \u2192 ${n()}`,`${c}() \u2192 ${n()}`,r()?`bad`:`info`),...r()?[b(`Combinação impossível no negócio`,`A combination that cannot exist in the business`,`bad`)]:[]],with:[l(d,`Evento "${c}" em "${d}"`,`Event "${c}" in "${d}"`),p?l(t.state.name,`Transi\xE7\xE3o v\xE1lida: ${d} \u2192 ${t.state.name}`,`Valid transition: ${d} \u2192 ${t.state.name}`,`ok`):l(d,`Transi\xE7\xE3o inv\xE1lida recusada; estado continua "${d}"`,`Invalid transition refused; the state is still "${d}"`,`bad`)]}},facts:()=>[v(`Estado`,`State`,n(),t.state.name),v(`Estado consistente?`,`Consistent state?`,r()?{pt:`não`,en:`no`}:{pt:`sim`,en:`yes`},{pt:`sim`,en:`yes`}),v(`Transições inválidas recusadas`,`Invalid transitions refused`,0,a)],diagram:()=>({nodes:[m(`created`,`created`,`class`,0,0),m(`paid`,`paid`,`class`,1.2,0),m(`shipped`,`shipped`,`class`,2.4,0),m(`delivered`,`delivered`,`store`,2.4,1),m(`cancelled`,`cancelled`,`store`,.6,1)],edges:E(`created>paid`,`paid>shipped`,`shipped>delivered`,`created>cancelled`,`paid>cancelled`)})}}function we(t,e,a){return t===`economy`?8+e*.5+a*.02:t===`express`?20+e*1.2+a*.05:t===`pickup`?0:NaN}var ke=[`economy`,`express`];var ee=[{id:`economy`,cost:(t,e)=>8+t*.5+e*.02},{id:`express`,cost:(t,e)=>20+t*1.2+e*.05},{id:`pickup`,cost:()=>0}];var rt=class{constructor(e){this.strategy=e}use(e){this.strategy=e}quote(e,a){return this.strategy.cost(e,a)}};function fa(){let t=new rt(ee[0]),e=`economy`,a=null,n={economy:{pt:`Econômico`,en:`Economy`},express:{pt:`Expresso`,en:`Express`},pickup:{pt:`Retirada na loja`,en:`Store pickup`}};return{controls:[{id:`kind`,kind:`select`,label:{pt:`Estratégia de frete`,en:`Freight strategy`},value:`economy`,options:ee.map(r=>({value:r.id,label:n[r.id]}))},{id:`kg`,kind:`number`,label:{pt:`Peso (kg)`,en:`Weight (kg)`},value:`4`,min:1,max:100},{id:`km`,kind:`number`,label:{pt:`Distância (km)`,en:`Distance (km)`},value:`600`,min:1,max:5e3}],actions:[{id:`quote`,label:{pt:`Calcular frete`,en:`Quote freight`}},{id:`cheapest`,label:{pt:`Encontrar o mais barato`,en:`Find the cheapest`}}],act(r,s){let i=Number(s.kg),c=Number(s.km);if(r===`cheapest`){let d=ke.reduce((u,h)=>we(u,i,c)<=we(h,i,c)?u:h),p=ee.reduce((u,h)=>u.cost(i,c)<=h.cost(i,c)?u:h);return e=p.id,a=[S(we(d,i,c)),S(p.cost(i,c))],{without:[b(`Comparou s\xF3 ${ke.length} op\xE7\xF5es: ${n[d].pt}, ${a[0].pt}`,`Compared only ${ke.length} options: ${n[d].en}, ${a[0].en}`,d===p.id?`ok`:`bad`)],with:[...ee.map(u=>l(`strategy`,`${n[u.id].pt}: ${S(u.cost(i,c)).pt}`,`${n[u.id].en}: ${S(u.cost(i,c)).en}`)),l(`context`,`Melhor: ${n[p.id].pt}`,`Best: ${n[p.id].en}`,`ok`)]}}return e=s.kind,t.use(ee.find(d=>d.id===e)),a=[S(we(e,i,c)),S(t.quote(i,c))],{without:[b(`if/else at\xE9 achar "${e}": ${a[0].pt}`,`if/else until "${e}" is found: ${a[0].en}`,`ok`)],with:[l(`client`,`Escolhe ${n[e].pt}`,`Picks ${n[e].en}`),l(`context`,`calculator.quote() delega o cálculo`,`calculator.quote() delegates the calculation`),l(`strategy`,`Frete: ${a[1].pt}`,`Freight: ${a[1].en}`,`ok`)]}},facts:()=>[v(`Último frete`,`Last quote`,a?a[0]:`—`,a?a[1]:`—`),v(`Opções consideradas na comparação`,`Options considered when comparing`,ke.length,ee.length),v(`Incluir uma estratégia`,`Adding a strategy`,{pt:`editar if e lista`,en:`edit the if and the list`},{pt:`um objeto novo`,en:`one new object`})],diagram:()=>({nodes:[m(`client`,{pt:`Cliente`,en:`Client`},`client`,0,0),m(`context`,`FreightCalculator`,`class`,1.3,0),m(`strategy`,n[e],`class`,2.6,0)],edges:E(`client>context`,`context>strategy`)})}}function pn(t){return t.split(`;`).map(Number).filter(a=>Number.isFinite(a)&&a>0)}function un(t){return JSON.parse(t)}var Se=class{import(e){return this.parse(e).filter(a=>this.isValid(a))}isValid(e){return Number.isFinite(e)&&e>0}};var st=class extends Se{parse(e){return e.split(`;`).map(Number)}};var it=class extends Se{parse(e){return JSON.parse(e)}};function ya(){let t=[0,0],e=`json`;return{controls:[{id:`kind`,kind:`select`,label:{pt:`Formato`,en:`Format`},value:`json`,options:[{value:`csv`,label:`CSV`},{value:`json`,label:`JSON`}]},{id:`invalid`,kind:`check`,label:{pt:`Incluir valor inválido (-5)`,en:`Include an invalid value (-5)`},value:`true`}],actions:[{id:`import`,label:{pt:`Importar arquivo`,en:`Import file`}}],act(a,n){e=n.kind;let r=n.invalid===`true`?[10,-5,30]:[10,20,30],s=e===`csv`?r.join(`;`):JSON.stringify(r),i=e===`csv`?pn(s):un(s),c=(e===`csv`?new st:new it).import(s),d=i.some(p=>p<=0);return d&&(t=[t[0]+1,t[1]]),{without:[b(`${s} \u2192 [${i.join(`, `)}]${d?` — valor inválido gravado`:``}`,`${s} \u2192 [${i.join(`, `)}]${d?` — invalid value saved`:``}`,d?`bad`:`ok`)],with:[l(`client`,`import(${s})`,`import(${s})`),l(`base`,`Importer.import() define a sequência`,`Importer.import() defines the sequence`),l(`sub`,`parse() de ${e.toUpperCase()}`,`${e.toUpperCase()} parse()`),l(`base`,`Valida\xE7\xE3o comum: [${c.join(`, `)}]`,`Shared validation: [${c.join(`, `)}]`,`ok`)]}},facts:()=>[v(`Valores inválidos gravados`,`Invalid values saved`,t[0],t[1])],diagram:()=>({nodes:[m(`client`,{pt:`Cliente`,en:`Client`},`client`,0,0),m(`base`,`Importer`,`abstract`,1.3,0),m(`sub`,e===`csv`?`CsvImporter`:`JsonImporter`,`class`,1.3,1)],edges:E(`client>base`,`sub..>base`,`base>sub`)})}}function mn(t){return t instanceof $e?t.price*.17:t instanceof Ee?t.hours*t.rate*.05:0}var $e=class{constructor(e){this.price=e}accept(e){return e.goods(this)}};var Ee=class{constructor(e,a){this.hours=e,this.rate=a}accept(e){return e.service(this)}};var ct=class{constructor(e,a){this.months=e,this.monthly=a}accept(e){return e.subscription(this)}};var hn={goods:t=>t.price*.17,service:t=>t.hours*t.rate*.05,subscription:t=>t.months*t.monthly*.1};var gn={goods:t=>t.price,service:t=>t.hours*t.rate,subscription:t=>t.months*t.monthly};function xa(){let t=[new $e(200),new Ee(10,100),new ct(12,50)],e=null,a=`tax`;return{controls:[{id:`op`,kind:`select`,label:{pt:`Operação`,en:`Operation`},value:`tax`,options:[{value:`tax`,label:{pt:`Imposto`,en:`Tax`}},{value:`total`,label:{pt:`Total bruto`,en:`Gross total`}}]}],actions:[{id:`visit`,label:{pt:`Percorrer os itens`,en:`Visit the items`}}],act(n,r){a=r.op;let s=a===`tax`?hn:gn,i=t.map(u=>u.accept(s)),c=S(i.reduce((u,h)=>u+h,0)),d=S(t.reduce((u,h)=>u+mn(h),0));e=[a===`tax`?d:{pt:`não implementado`,en:`not implemented`},c];let p=[`Goods`,`Service`,`Subscription`];return{without:[a===`tax`?b(`Imposto: ${d.pt} \u2014 a assinatura ficou com imposto zero`,`Tax: ${d.en} \u2014 the subscription got zero tax`,`bad`):b(`Operação nova: outra sequência de instanceof para escrever`,`New operation: another instanceof chain to write`,`bad`)],with:[l(`visitor`,`Visitante: ${a}`,`Visitor: ${a}`),...i.map((u,h)=>l(p[h],`${p[h]}.accept(): ${S(u).pt}`,`${p[h]}.accept(): ${S(u).en}`)),l(`visitor`,`Resultado: ${c.pt}`,`Result: ${c.en}`,`ok`)]}},facts:()=>[v(`Último resultado`,`Last result`,e?e[0]:`—`,e?e[1]:`—`),v(`Tipo esquecido`,`Forgotten type`,{pt:`falha silenciosa`,en:`silent failure`},{pt:`erro de compilação`,en:`compile error`})],diagram:()=>({nodes:[m(`visitor`,a===`tax`?`taxVisitor`:`totalVisitor`,`class`,0,1),...[`Goods`,`Service`,`Subscription`].map((n,r)=>m(n,n,`client`,1.5,r))],edges:E(`visitor>Goods`,`visitor>Service`,`visitor>Subscription`)})}}var Q=class t{static{this.created=0}constructor(){this.timeout=10,t.created++}};var B=class t{static{this.instance=null}static{this.created=0}constructor(){this.timeout=10,t.created++}static get(){return this.instance??=new t}static reset(){this.instance=null,this.created=0}};function wa(){B.reset(),Q.created=0;let t=new Map,e=n=>(t.has(n)||t.set(n,new Q),t.get(n)),a={a:`OrderModule`,b:`PaymentModule`};return{controls:[{id:`module`,kind:`select`,label:{pt:`Módulo`,en:`Module`},value:`a`,options:[{value:`a`,label:`OrderModule`},{value:`b`,label:`PaymentModule`}]}],actions:[{id:`read`,label:{pt:`Ler configuração`,en:`Read configuration`}},{id:`raise`,label:{pt:`Aumentar o timeout em 5 s`,en:`Raise the timeout by 5 s`}}],act(n,r){let s=r.module,i=Q.created,c=B.created,d=e(s),p=B.get();n===`raise`&&(d.timeout+=5,p.timeout+=5);let u=Q.created>i,h=B.created>c;return{without:[b(u?`${a[s]} criou a pr\xF3pria AppConfig`:`${a[s]} usa a c\xF3pia que j\xE1 tinha`,u?`${a[s]} created its own AppConfig`:`${a[s]} uses the copy it already had`,u?`bad`:`info`),b(`timeout lido por ${a[s]}: ${d.timeout} s`,`timeout read by ${a[s]}: ${d.timeout} s`)],with:[l(s,`${a[s]} chama ConfigRegistry.get()`,`${a[s]} calls ConfigRegistry.get()`),l(`registry`,h?`Primeiro acesso: a instância é criada`:`A instância existente é devolvida`,h?`First access: the instance is created`:`The existing instance is returned`,`ok`),l(s,`timeout lido: ${p.timeout} s`,`timeout read: ${p.timeout} s`)]}},facts(){let n=s=>t.has(s)?`${t.get(s).timeout} s`:`—`,r=B.created?`${B.get().timeout} s`:`—`;return[v(`Instâncias criadas`,`Instances created`,Q.created,B.created),v(`timeout visto por OrderModule`,`timeout seen by OrderModule`,n(`a`),r),v(`timeout visto por PaymentModule`,`timeout seen by PaymentModule`,n(`b`),r)]},diagram:()=>({nodes:[m(`a`,`OrderModule`,`client`,0,0),m(`b`,`PaymentModule`,`client`,0,1),m(`registry`,`ConfigRegistry`,`class`,1.4,.5)],edges:E(`a>registry`,`b>registry`)})}}function vn(t,e){switch(t){case`email`:return`E-mail: ${e}`;case`sms`:return`SMS: ${e.slice(0,20)}`;case`push`:return`Push: ${e.slice(0,40)}`;default:throw new Error(t)}}function fn(t,e){switch(t){case`email`:return`E-mail: ${e}`;case`sms`:return`SMS: ${e.slice(0,20)}`;default:throw new Error(t)}}var ce=class{preview(e){return this.createChannel().render(e)}};var dt=class extends ce{createChannel(){return{name:`EmailChannel`,render:e=>`E-mail: ${e}`}}};var pt=class extends ce{createChannel(){return{name:`SmsChannel`,render:e=>`SMS: ${e.slice(0,20)}`}}};var ut=class extends ce{createChannel(){return{name:`PushChannel`,render:e=>`Push: ${e.slice(0,40)}`}}};var lt={email:{label:`Email`,make:()=>new dt},sms:{label:`Sms`,make:()=>new pt},push:{label:`Push`,make:()=>new ut}};function ka(){let t=0,e=`email`,a=`Pedido 1042 confirmado / Order 1042 confirmed`;return{controls:[{id:`kind`,kind:`select`,label:{pt:`Tipo de notificação`,en:`Notification type`},value:`email`,options:[{value:`email`,label:`E-mail`},{value:`sms`,label:`SMS`},{value:`push`,label:`Push`}]}],actions:[{id:`send`,label:{pt:`Enviar`,en:`Send`}},{id:`preview`,label:{pt:`Pré-visualizar`,en:`Preview`}}],act(n,r){e=r.kind;let{label:s,make:i}=lt[e],c=i().preview(a),d=n===`send`?vn:fn,p;try{p=b(`switch \u2192 "${d(e,a)}"`,`switch \u2192 "${d(e,a)}"`,`ok`)}catch(u){t++,p=b(`Erro: este switch n\xE3o conhece "${e}" (foi esquecido ao criar o tipo)`,`Error: this switch does not know "${e}" (it was forgotten when the type was added)`,`bad`)}return{without:[b(`O cliente escolhe a classe num switch`,`The client picks the class in a switch`),p],with:[l(`client`,`O cliente só conhece Notifier`,`The client only knows Notifier`),l(`creator`,`${s}Notifier executa o fluxo comum`,`${s}Notifier runs the shared flow`),l(`product`,`createChannel() devolve ${s}Channel`,`createChannel() returns ${s}Channel`,`ok`),l(`client`,`Resultado: "${c}"`,`Result: "${c}"`,`ok`)]}},facts:()=>[v(`Lugares a alterar para um tipo novo`,`Places to change for a new type`,`2 switch`,{pt:`1 subclasse`,en:`1 subclass`}),v(`Falhas por caso esquecido`,`Failures due to a forgotten case`,t,0)],diagram:()=>({nodes:[m(`client`,{pt:`Cliente`,en:`Client`},`client`,0,0),m(`abstract`,`Notifier`,`abstract`,1.3,0),m(`creator`,`${lt[e].label}Notifier`,`class`,1.3,1),m(`product`,`${lt[e].label}Channel`,`class`,2.6,1)],edges:E(`client>abstract`,`creator..>abstract`,`creator>product`)})}}var mt=class{constructor(){this.tax=e=>e*.17,this.format=e=>`BRL ${e.toFixed(2).replace(`.`,`,`)}`}setRegion(e){this.tax=e===`eu`?a=>a*.21:a=>a*.17}invoice(e){return this.format(e+this.tax(e))}};var ht=class{constructor(){this.createTax=()=>e=>e*.17,this.createFormatter=()=>e=>`BRL ${e.toFixed(2).replace(`.`,`,`)}`}};var gt=class{constructor(){this.createTax=()=>e=>e*.21,this.createFormatter=()=>e=>`EUR ${e.toFixed(2)}`}};var bt=class{constructor(e){this.factory=e}invoice(e){let a=this.factory.createTax();return this.factory.createFormatter()(e+a(e))}};function Ca(){let t=new mt,e=`br`,a=0;return{controls:[{id:`region`,kind:`select`,label:{pt:`Região`,en:`Region`},value:`eu`,options:[{value:`br`,label:{pt:`Brasil`,en:`Brazil`}},{value:`eu`,label:{pt:`Europa`,en:`Europe`}}]},{id:`total`,kind:`number`,label:{pt:`Total`,en:`Total`},value:`100`,min:1,max:1e5}],actions:[{id:`invoice`,label:{pt:`Emitir fatura`,en:`Issue invoice`}}],act(n,r){e=r.region;let s=Number(r.total);t.setRegion(e);let i=t.invoice(s),c=new bt(e===`eu`?new gt:new ht).invoice(s),d=i!==c;return d&&a++,{without:[b(`Imposto e formato são trocados separadamente`,`Tax and format are switched separately`),b(`Fatura: ${i}${d?` — imposto europeu com formato brasileiro`:``}`,`Invoice: ${i}${d?` — European tax with the Brazilian format`:``}`,d?`bad`:`ok`)],with:[l(`client`,`Checkout recebe uma fábrica`,`Checkout receives a factory`),l(`factory`,`${e===`eu`?`EuropeFactory`:`BrazilFactory`} selecionada`,`${e===`eu`?`EuropeFactory`:`BrazilFactory`} selected`),l(`tax`,`createTax(): regra da mesma família`,`createTax(): rule from the same family`),l(`format`,`createFormatter(): formato da mesma família`,`createFormatter(): format from the same family`),l(`client`,`Fatura: ${c}`,`Invoice: ${c}`,`ok`)]}},facts:()=>[v(`Faturas com famílias misturadas`,`Invoices mixing families`,a,0),v(`Garantia de consistência`,`Consistency guarantee`,{pt:`disciplina do programador`,en:`programmer's discipline`},{pt:`a própria fábrica`,en:`the factory itself`})],diagram:()=>({nodes:[m(`client`,`Checkout`,`client`,0,.5),m(`factory`,e===`eu`?`EuropeFactory`:`BrazilFactory`,`class`,1.3,.5),m(`tax`,`Tax`,`class`,2.6,0),m(`format`,`Formatter`,`class`,2.6,1)],edges:E(`client>factory`,`factory>tax`,`factory>format`)})}}var vt=class{constructor(e,a,n,r,s,i){this.method=e,this.url=a,this.body=n,this.timeoutMs=r,this.retries=s,this.gzip=i}};var ft=class{constructor(e,a){this.method=e,this.url=a,this.body=null,this.timeoutMs=2e3,this.retries=0}withBody(e){return this.body=e,this}withTimeout(e){return this.timeoutMs=e,this}withRetries(e){return this.retries=e,this}build(){if(this.method===`GET`&&this.body!==null)throw new Error(`GET does not accept a body`);let{method:e,url:a,body:n,timeoutMs:r,retries:s}=this;return Object.freeze({method:e,url:a,body:n,timeoutMs:r,retries:s})}};function Sa(){let t=`—`,e=`—`;return{controls:[{id:`method`,kind:`select`,label:{pt:`Método`,en:`Method`},value:`POST`,options:[{value:`GET`,label:`GET`},{value:`POST`,label:`POST`}]},{id:`timeout`,kind:`number`,label:{pt:`Timeout (ms)`,en:`Timeout (ms)`},value:`3000`,min:1,max:6e4},{id:`retries`,kind:`number`,label:{pt:`Tentativas extras`,en:`Retries`},value:`2`,min:0,max:10},{id:`body`,kind:`check`,label:{pt:`Enviar corpo`,en:`Send a body`},value:`true`}],actions:[{id:`build`,label:{pt:`Montar requisição`,en:`Build request`}}],act(a,n){let r=Number(n.timeout),s=Number(n.retries),i=n.body===`true`?`{"id":1}`:null,c=new vt(n.method,`/orders`,i,s,r,!1);t=`timeout=${c.timeoutMs} retries=${c.retries}`;let d=new ft(n.method,`/orders`).withTimeout(r).withRetries(s);i&&d.withBody(i);let p=[l(`client`,`new RequestBuilder("${n.method}", "/orders")`,`new RequestBuilder("${n.method}", "/orders")`),l(`builder`,`withTimeout(${r}).withRetries(${s})${i?`.withBody(…)`:``}`,`withTimeout(${r}).withRetries(${s})${i?`.withBody(…)`:``}`)];try{let h=d.build();e=`timeout=${h.timeoutMs} retries=${h.retries}`,p.push(l(`product`,`build(): objeto imut\xE1vel e v\xE1lido (${e})`,`build(): immutable, valid object (${e})`,`ok`))}catch(h){e=`Error`,p.push(l(`builder`,`build() recusou: GET não aceita corpo`,`build() refused: GET does not accept a body`,`ok`))}let u=n.method===`GET`&&!!i;return{without:[b(`new NaiveRequest("${n.method}", "/orders", \u2026, ${s}, ${r}, false)`,`new NaiveRequest("${n.method}", "/orders", \u2026, ${s}, ${r}, false)`),r===s?b(`Os dois números são iguais: a inversão não aparece`,`Both numbers are equal: the swap goes unnoticed`):b(`Timeout e tentativas foram invertidos na chamada: ${t}`,`Timeout and retries were swapped in the call: ${t}`,`bad`),...u?[b(`GET com corpo foi aceito sem aviso`,`A GET with a body was accepted silently`,`bad`)]:[]],with:p}},facts:()=>[v(`Última requisição`,`Last request`,t,e),v(`Validação`,`Validation`,{pt:`nenhuma`,en:`none`},`build()`)],diagram:()=>({nodes:[m(`client`,{pt:`Cliente`,en:`Client`},`client`,0,0),m(`builder`,`RequestBuilder`,`class`,1.3,0),m(`product`,`HttpRequest`,`class`,2.6,0)],edges:E(`client>builder`,`builder>product`)})}}function yn(t){return F({},t)}var yt=class t{constructor(e,a){this.title=e,this.filters=a}clone(){return new t(this.title,[...this.filters])}};function $a(){let t=[{title:`Vendas`,filters:[`2026`]}],e=[new yt(`Vendas`,[`2026`])],a=n=>n?`[${n.filters.join(`, `)}]`:`—`;return{controls:[{id:`filter`,kind:`select`,label:{pt:`Filtro a adicionar`,en:`Filter to add`},value:`DF`,options:[`DF`,`SP`,`online`,`VIP`].map(n=>({value:n,label:n}))}],actions:[{id:`clone`,label:{pt:`Clonar o modelo`,en:`Clone the template`}},{id:`edit`,label:{pt:`Adicionar filtro à última cópia`,en:`Add filter to the last copy`}}],act(n,r){if((n===`clone`||e.length===1)&&(t.push(yn(t[0])),e.push(e[0].clone())),n===`clone`)return{without:[b(`{ ...modelo } copiou a referência da lista de filtros`,`{ ...template } copied the reference to the filter list`)],with:[l(`client`,`O cliente pede uma cópia`,`The client asks for a copy`),l(`proto`,`clone() copia também a lista interna`,`clone() also copies the inner list`,`ok`),l(`copy`,`C\xF3pia ${e.length-1} criada`,`Copy ${e.length-1} created`,`ok`)]};let s=r.filter;return t[t.length-1].filters.push(s),e[e.length-1].filters.push(s),{without:[b(`Filtro "${s}" adicionado \xE0 c\xF3pia\u2026`,`Filter "${s}" added to the copy\u2026`),b(`\u2026e o modelo original tamb\xE9m mudou: ${a(t[0])}`,`\u2026and the original template changed too: ${a(t[0])}`,`bad`)],with:[l(`copy`,`Filtro "${s}" adicionado \xE0 c\xF3pia: ${a(e[e.length-1])}`,`Filter "${s}" added to the copy: ${a(e[e.length-1])}`),l(`proto`,`O original continua igual: ${a(e[0])}`,`The original is unchanged: ${a(e[0])}`,`ok`)]}},facts:()=>[v(`Filtros do modelo original`,`Original template's filters`,a(t[0]),a(e[0])),v(`Filtros da última cópia`,`Last copy's filters`,t.length>1?a(t[t.length-1]):`—`,e.length>1?a(e[e.length-1]):`—`),v(`Cópias`,`Copies`,t.length-1,e.length-1)],diagram:()=>({nodes:[m(`client`,{pt:`Cliente`,en:`Client`},`client`,0,0),m(`proto`,`ReportTemplate`,`class`,1.3,0),m(`copy`,{pt:`Cópia`,en:`Copy`},`class`,2.6,0)],edges:E(`client>proto`,`proto>copy`)})}}var Pe=class{constructor(){this.charged=[]}executar(e){return this.charged.push(e),e>0?`COD:00`:`COD:99`}};function wn(t,e){return t.executar(e)===`OK`}var xt=class{constructor(e){this.legacy=e}pay(e){return{approved:this.legacy.executar(Math.round(e*100))===`COD:00`}}};function Pa(){let t=new Pe,e=new Pe,a=new xt(e),n=r=>S(r.charged.reduce((s,i)=>s+i,0)/100);return{controls:[{id:`amount`,kind:`number`,label:{pt:`Valor (R$)`,en:`Amount (R$)`},value:`150`,min:1,max:1e4}],actions:[{id:`pay`,label:{pt:`Pagar`,en:`Pay`}}],act(r,s){let i=Number(s.amount),c=wn(t,i),d=a.pay(i).approved,p=S(i/100),u=Math.round(i*100);return{without:[b(`legacy.executar(${i}) \u2014 o n\xFAmero foi lido como centavos`,`legacy.executar(${i}) \u2014 the number was read as cents`,`bad`),b(`Cobrado ${p.pt}; resposta interpretada como ${c?`aprovada`:`recusada`}`,`Charged ${p.en}; answer read as ${c?`approved`:`declined`}`,`bad`)],with:[l(`client`,`gateway.pay(${i})`,`gateway.pay(${i})`),l(`adapter`,`Converte para ${u} centavos`,`Converts to ${u} cents`),l(`legacy`,`executar() responde COD:00`,`executar() answers COD:00`),l(`adapter`,`Traduz o c\xF3digo: approved = ${d}`,`Translates the code: approved = ${d}`,`ok`)]}},facts:()=>[v(`Total cobrado`,`Total charged`,n(t),n(e)),v(`Cobranças`,`Charges`,t.charged.length,e.charged.length)],diagram:()=>({nodes:[m(`client`,{pt:`Cliente`,en:`Client`},`client`,0,0),m(`target`,`PaymentGateway`,`abstract`,1.3,0),m(`adapter`,`LegacyPaymentsAdapter`,`class`,1.3,1),m(`legacy`,`LegacyPayments`,`class`,2.6,1)],edges:E(`client>target`,`adapter..>target`,`adapter>legacy`)})}}var kn={AlertByEmail:t=>`E-mail: [!] ${t}`,AlertBySlack:t=>`Slack: [!] ${t}`,ReportByEmail:t=>`E-mail: ${t} (PDF)`,ReportBySlack:t=>`Slack: ${t} (PDF)`};var Ea={Email:{deliver:t=>`E-mail: ${t}`},Slack:{deliver:t=>`Slack: ${t}`},Sms:{deliver:t=>`SMS: ${t}`}};var Te=class{constructor(e){this.transport=e}};var wt=class extends Te{send(e){return this.transport.deliver(`[!] ${e}`)}};var kt=class extends Te{send(e){return this.transport.deliver(`${e} (PDF)`)}};function Ta(){let t=`Alert`,e=`Email`,a=0;return{controls:[{id:`type`,kind:`select`,label:{pt:`Abstração`,en:`Abstraction`},value:`Alert`,options:[{value:`Alert`,label:`Alert`},{value:`Report`,label:`Report`}]},{id:`channel`,kind:`select`,label:{pt:`Implementação`,en:`Implementation`},value:`Email`,options:Object.keys(Ea).map(n=>({value:n,label:n}))}],actions:[{id:`send`,label:{pt:`Enviar`,en:`Send`}}],act(n,r){t=r.type,e=r.channel;let s=`${t}By${e}`,i=kn[s];i||a++;let c=new(t===`Alert`?wt:kt)(Ea[e]).send(`CPU 97%`);return{without:[i?b(`${s}: "${i(`CPU 97%`)}"`,`${s}: "${i(`CPU 97%`)}"`,`ok`):b(`A classe ${s} n\xE3o existe: \xE9 preciso escrev\xEA-la`,`The class ${s} does not exist: it must be written`,`bad`)],with:[l(`client`,`new ${t}(${e})`,`new ${t}(${e})`),l(`type`,`${t} formata o conte\xFAdo`,`${t} formats the content`),l(`transport`,`${e} entrega: "${c}"`,`${e} delivers: "${c}"`,`ok`)]}},facts:()=>[v(`Classes para 2 tipos e 3 canais`,`Classes for 2 types and 3 channels`,`2 × 3 = 6`,`2 + 3 = 5`),v(`Classes para 5 tipos e 5 canais`,`Classes for 5 types and 5 channels`,`5 × 5 = 25`,`5 + 5 = 10`),v(`Combinações inexistentes encontradas`,`Missing combinations hit`,a,0)],diagram:()=>({nodes:[m(`client`,{pt:`Cliente`,en:`Client`},`client`,0,0),m(`type`,t,`class`,1.3,0),m(`transport`,e,`class`,2.6,0)],edges:E(`client>type`,`type>transport`)})}}function Cn(t){let e=0;for(let a of t){e+=a.price;for(let n of a.content??[])e+=n.price}return e}var Ct=class{constructor(e){this.price=e}total(){return this.price}};var Ae=class{constructor(){this.parts=[]}add(...e){return this.parts.push(...e),this}total(){return this.parts.reduce((e,a)=>e+a.total(),0)}};function Aa(){let t=new Ae,e=[],a=t,n=e,r=0,s=0,i=null;return{controls:[{id:`price`,kind:`number`,label:{pt:`Preço do produto`,en:`Product price`},value:`50`,min:1,max:1e3}],actions:[{id:`product`,label:{pt:`Adicionar produto`,en:`Add product`}},{id:`box`,label:{pt:`Adicionar caixa dentro da última`,en:`Add a box inside the last one`}},{id:`total`,label:{pt:`Calcular total`,en:`Compute total`}}],act(c,d){let p=Number(d.price);if(c===`total`){let C=Cn(e),k=t.total();return i=[C,k],{without:[b(`Dois la\xE7os aninhados: ${S(C).pt}${C!==k?` — itens mais profundos ignorados`:``}`,`Two nested loops: ${S(C).en}${C!==k?` — deeper items ignored`:``}`,C===k?`ok`:`bad`)],with:[l(`client`,`pedido.total()`,`order.total()`),...Array.from({length:r},(R,P)=>l(`box${P+1}`,`Caixa ${P+1} repassa total() aos seus itens`,`Box ${P+1} forwards total() to its items`)),l(`root`,`Total: ${S(k).pt}`,`Total: ${S(k).en}`,`ok`)]}}if(i=null,c===`box`){if(r>=4)return{without:[b(`Limite de 4 caixas na demonstração`,`Limit of 4 boxes in the demo`)],with:[b(`Limite de 4 caixas na demonstração`,`Limit of 4 boxes in the demo`)]};let C=new Ae,k={price:0,content:[]};a.add(C),n.push(k),a=C,n=k.content,r++}a.add(new Ct(p)),n.push({price:p}),s++;let u=r?`box${r}`:`root`,h=S(p);return{without:[b(`Produto de ${h.pt} no n\xEDvel ${r}`,`${h.en} product at level ${r}`)],with:[l(`client`,`add() vale para produto ou caixa`,`add() works for a product or a box`),l(u,`Produto de ${h.pt} no n\xEDvel ${r}`,`${h.en} product at level ${r}`,`ok`)]}},facts:()=>[v(`Produtos`,`Products`,s,s),v(`Profundidade das caixas`,`Box depth`,r,r),v(`Último total`,`Last total`,i?S(i[0]):`—`,i?S(i[1]):`—`)],diagram:()=>({nodes:[m(`client`,{pt:`Cliente`,en:`Client`},`client`,0,0),m(`root`,{pt:`Pedido (Box)`,en:`Order (Box)`},`class`,1.2,0),...Array.from({length:r},(c,d)=>m(`box${d+1}`,{pt:`Caixa ${d+1}`,en:`Box ${d+1}`},`class`,1.2+(d+1)%2*1.2,Math.ceil((d+1)/2)))],edges:E(`client>root`,...Array.from({length:r},(c,d)=>`${d?`box${d}`:`root`}>box${d+1}`))})}}function Sn(t,e,a,n){if(a&&e.has(`/rates`))return e.get(`/rates`);let r;if(n)try{r=t()}catch(s){r=t()}else r=t();return a&&e.set(`/rates`,r),r}var St=class{constructor(e){this.inner=e}get(e){try{return this.inner.get(e)}catch(a){return this.inner.get(e)}}};var $t=class{constructor(e){this.inner=e,this.entries=new Map}get(e){let a=this.entries.get(e);if(a!==void 0)return a;let n=this.inner.get(e);return this.entries.set(e,n),n}};var Et=class{constructor(e){this.inner=e,this.calls=0}get(e){return this.calls++,this.inner.get(e)}};var te=class{constructor(){this.network=0}get(e){if(this.network++,this.network%2===1)throw new Error(`503 ${e}`);return`200 OK`}};function _a(){let t=``,e=[`HttpClient`],a=new te,n=a,r=null,s=new te,i=new Map,c=0,d=0,p=u=>{let h=[`retry`,`cache`,`metrics`].filter(C=>u[C]===`true`).join(`,`);h===t&&a.network||(t=h,a=new te,s=new te,i=new Map,n=a,r=null,e=[`HttpClient`],u.retry===`true`&&(n=new St(n),e.unshift(`RetryClient`)),u.cache===`true`&&(n=new $t(n),e.unshift(`CacheClient`)),u.metrics===`true`&&(n=r=new Et(n),e.unshift(`MetricsClient`)))};return{controls:[{id:`retry`,kind:`check`,label:{pt:`Retry (nova tentativa)`,en:`Retry`},value:`true`},{id:`cache`,kind:`check`,label:{pt:`Cache`,en:`Cache`},value:`false`},{id:`metrics`,kind:`check`,label:{pt:`Métricas`,en:`Metrics`},value:`false`}],actions:[{id:`get`,label:{pt:`Chamar get("/rates")`,en:`Call get("/rates")`}}],act(u,h){p(h);let C=a.network,k=!0;try{n.get(`/rates`)}catch(O){k=!1,c++}let R=a.network-C,P=!0;try{Sn(()=>s.get(`/rates`),i,h.cache===`true`,h.retry===`true`)}catch(O){P=!1,d++}let le=R?e:e.slice(0,e.indexOf(`CacheClient`)+1);return{without:[b(`Uma função com um parâmetro e um if por comportamento`,`One function with a parameter and an if per behavior`),b(P?`Resposta recebida`:`Erro 503 (sem nova tentativa)`,P?`Response received`:`Error 503 (no retry)`,P?`ok`:`bad`),...h.metrics===`true`?[b(`Métricas ignoradas: exigem mudar a assinatura da função`,`Metrics ignored: they require changing the function signature`,`bad`)]:[]],with:[l(`client`,`Composi\xE7\xE3o: ${e.join(` → `)}`,`Composition: ${e.join(` → `)}`),...le.map(O=>O===`HttpClient`?l(O,`${R} ${R===1?`acesso`:`acessos`} \xE0 rede`,`${R} network ${R===1?`call`:`calls`}`,k?`ok`:`bad`):O===`CacheClient`&&!R?l(O,`Encontrado no cache: a rede não foi usada`,`Found in the cache: the network was not used`,`ok`):l(O,`${O} repassa a chamada`,`${O} forwards the call`)),l(`client`,k?`Resposta 200 OK`:`Erro 503: adicione o Retry`,k?`Response 200 OK`:`Error 503: add Retry`,k?`ok`:`bad`)]}},facts:()=>[v(`Chamadas com erro`,`Failed calls`,d,c),v(`Acessos à rede (composição atual)`,`Network calls (current composition)`,s.network,a.network),v(`Chamadas medidas`,`Measured calls`,`—`,r?r.calls:`—`)],diagram:()=>({nodes:[m(`client`,{pt:`Cliente`,en:`Client`},`client`,0,0),...e.map((u,h)=>m(u,u,`class`,1.1*((h+1)%3),Math.floor((h+1)/3)))],edges:E(`client>${e[0]}`,...e.slice(1).map((u,h)=>`${e[h]}>${u}`))})}}var _e=class{constructor(){this.stock=5,this.charged=0,this.shipments=0}reserve(){this.stock--}release(){this.stock++}charge(e){if(!e)throw new Error(`declined`);this.charged++}ship(){this.shipments++}};function $n(t,e){t.reserve(),t.charge(e),t.ship()}var Pt=class{constructor(e){this.shop=e}buy(e){this.shop.reserve();try{this.shop.charge(e)}catch(a){return this.shop.release(),!1}return this.shop.ship(),!0}};function Ra(){let t=new _e,e=new _e,a=new Pt(e),n=e.stock;return{controls:[{id:`declined`,kind:`check`,label:{pt:`Cartão recusado`,en:`Card declined`},value:`true`}],actions:[{id:`buy`,label:{pt:`Comprar`,en:`Buy`}}],act(r,s){let i=s.declined!==`true`;if(t.stock===0||e.stock===0)return{without:[b(`Sem estoque: reinicie a demonstração`,`Out of stock: reset the demo`,`bad`)],with:[b(`Estoque: ${e.stock}. Reinicie para repetir`,`Stock: ${e.stock}. Reset to repeat`)]};try{$n(t,i)}catch(d){}let c=a.buy(i);return{without:[b(`A tela chama reserve(), charge() e ship()`,`The screen calls reserve(), charge() and ship()`),i?b(`Compra concluída`,`Purchase completed`,`ok`):b(`Pagamento recusado e o item continuou reservado`,`Payment declined and the item stayed reserved`,`bad`)],with:[l(`client`,`facade.buy()`,`facade.buy()`),l(`stock`,`Estoque reservado`,`Stock reserved`),l(`payment`,c?`Pagamento aprovado`:`Pagamento recusado`,c?`Payment approved`:`Payment declined`,c?`ok`:`bad`),c?l(`shipping`,`Envio agendado`,`Shipment scheduled`,`ok`):l(`stock`,`A fachada devolveu o item ao estoque`,`The facade returned the item to stock`,`ok`)]}},facts:()=>[v(`Estoque`,`Stock`,t.stock,e.stock),v(`Vendas pagas`,`Paid sales`,t.charged,e.charged),v(`Itens presos em reserva`,`Items stuck in reservation`,n-t.stock-t.charged,n-e.stock-e.charged)],diagram:()=>({nodes:[m(`client`,{pt:`Tela`,en:`Screen`},`client`,0,1),m(`facade`,`CheckoutFacade`,`class`,1.3,1),m(`stock`,{pt:`Estoque`,en:`Stock`},`class`,2.6,0),m(`payment`,{pt:`Pagamento`,en:`Payment`},`class`,2.6,1),m(`shipping`,{pt:`Envio`,en:`Shipping`},`class`,2.6,2)],edges:E(`client>facade`,`facade>stock`,`facade>payment`,`facade>shipping`)})}}var Tt=class{constructor(e,a,n){this.x=e,this.y=a,this.kind=n,this.icon=new Uint8Array(1024)}};var At=class{constructor(e){this.kind=e,this.icon=new Uint8Array(1024)}};var Re=class{constructor(){this.styles=new Map}get(e){let a=this.styles.get(e);return a||this.styles.set(e,a=new At(e)),a}get size(){return this.styles.size}};function Da(){let t=[`store`,`depot`,`truck`,`alert`],e=[],a=[],n=new Re,r=s=>({pt:`${(s/1024).toLocaleString(`pt-BR`)} KiB`,en:`${(s/1024).toLocaleString(`en-US`)} KiB`});return{controls:[{id:`count`,kind:`number`,label:{pt:`Marcadores (até 5.000)`,en:`Markers (up to 5,000)`},value:`1000`,min:1,max:5e3}],actions:[{id:`create`,label:{pt:`Criar marcadores`,en:`Create markers`}}],act(s,i){let c=Number(i.count);return n=new Re,e=Array.from({length:c},(d,p)=>new Tt(p,p,t[p%4])),a=Array.from({length:c},(d,p)=>({x:p,y:p,style:n.get(t[p%4])})),{without:[b(`${c} texturas alocadas, uma por marcador`,`${c} textures allocated, one per marker`,c>n.size?`bad`:`info`)],with:[l(`client`,`Pede ${c} marcadores`,`Asks for ${c} markers`),l(`factory`,`Reutiliza estilos já criados`,`Reuses styles already created`),l(`style`,`${n.size} estilos compartilhados por ${c} marcadores`,`${n.size} styles shared by ${c} markers`,`ok`)]}},facts:()=>[v(`Objetos de estilo`,`Style objects`,e.length,n.size),v(`Bytes de textura alocados (soma dos arrays)`,`Texture bytes allocated (sum of the arrays)`,r(e.reduce((s,i)=>s+i.icon.length,0)),r([...new Set(a.map(s=>s.style))].reduce((s,i)=>s+i.icon.length,0)))],diagram:()=>({nodes:[m(`client`,{pt:`Mapa`,en:`Map`},`client`,0,0),m(`factory`,`MarkerStyleFactory`,`class`,1.3,0),m(`style`,`MarkerStyle`,`class`,2.6,0)],edges:E(`client>factory`,`factory>style`)})}}var De=class t{static{this.loads=0}constructor(){t.loads++}read(){return`R$ 1.234.567`}};function En(t){return new De().read()}var _t=class{constructor(e){this.create=e,this.real=null,this.loads=0}read(e){if(e!==`manager`)throw new Error(`forbidden`);return this.real||(this.real=this.create(),this.loads++),this.real.read()}};function Ma(){De.loads=0;let t=0,e=0,a=new _t(()=>({read:()=>`R$ 1.234.567`}));return{controls:[{id:`role`,kind:`select`,label:{pt:`Perfil`,en:`Role`},value:`analyst`,options:[{value:`analyst`,label:{pt:`Analista`,en:`Analyst`}},{value:`manager`,label:{pt:`Gerente`,en:`Manager`}}]}],actions:[{id:`open`,label:{pt:`Abrir relatório`,en:`Open report`}}],act(n,r){let s=r.role;En(s),t++;let i=s!==`manager`;i&&e++;let c=a.loads,d=[l(`client`,`read("${s}")`,`read("${s}")`)];try{a.read(s),d.push(l(`proxy`,`Perfil autorizado`,`Role authorized`,`ok`),a.loads>c?l(`real`,`Primeiro acesso: relatório carregado`,`First access: report loaded`):l(`proxy`,`Relatório já carregado: reutilizado`,`Report already loaded: reused`,`ok`))}catch(p){d.push(l(`proxy`,`Acesso negado; o relatório nem foi carregado`,`Access denied; the report was not even loaded`,`ok`))}return{without:[b(`A consulta pesada roda a cada abertura`,`The heavy query runs on every opening`,`bad`),i?b(`O analista viu dados restritos`,`The analyst saw restricted data`,`bad`):b(`O gerente viu os dados`,`The manager saw the data`,`ok`)],with:d}},facts:()=>[v(`Cargas do relatório`,`Report loads`,t,a.loads),v(`Acessos indevidos`,`Improper accesses`,e,0)],diagram:()=>({nodes:[m(`client`,{pt:`Cliente`,en:`Client`},`client`,0,0),m(`proxy`,`SalaryReportProxy`,`class`,1.3,0),m(`real`,`SalaryReport`,`class`,2.6,0)],edges:E(`client>proxy`,`proxy..>real`)})}}var Na=[{id:`saga`,name:`Saga`,category:`architectural`,summary:c(`Coordena uma transação entre serviços com passos locais e compensações.`,`Coordinates a transaction across services with local steps and compensations.`),problem:c(`Não há uma transação única cobrindo pedido, pagamento, estoque e entrega.`,`There is no single transaction covering order, payment, stock and delivery.`),without:c(`Se o estoque falhar, o pagamento já foi cobrado e ninguém estorna.`,`If stock fails, the payment was already charged and nobody refunds it.`),with:c(`O orquestrador compensa os passos concluídos, na ordem inversa.`,`The orchestrator compensates the completed steps in reverse order.`),pros:[c(`Consistência sem bloquear recursos entre serviços`,`Consistency without locking resources across services`),c(`O fluxo e as falhas ficam explícitos`,`The flow and its failures are explicit`)],cons:[c(`Há estados intermediários visíveis`,`Intermediate states are visible`),c(`Cada passo precisa de uma compensação idempotente`,`Each step needs an idempotent compensation`)],uses:[c(`Checkout, reservas de viagem, abertura de conta`,`Checkout, travel bookings, account opening`),c(`Processos BPMN com eventos de compensação`,`BPMN processes with compensation events`)],avoid:c(`Se tudo está no mesmo banco: uma transação ACID é mais simples.`,`If everything is in the same database: an ACID transaction is simpler.`),java:`class SagaOrchestrator {
  boolean run(List<SagaStep> steps) {
    Deque<SagaStep> done = new ArrayDeque<>();
    for (SagaStep step : steps) {
      try {
        step.execute();
        done.push(step);
      } catch (Exception e) {
        done.forEach(SagaStep::compensate); // pilha: ordem inversa
        return false;
      }
    }
    return true;
  }
}`},{id:`cqrs`,name:`CQRS`,category:`architectural`,summary:c(`Separa o modelo que altera dados do modelo que responde consultas.`,`Separates the model that changes data from the model that answers queries.`),problem:c(`O modelo ideal para validar uma venda é péssimo para somar totais por cliente.`,`The ideal model for validating a sale is terrible for summing totals per customer.`),without:c(`Cada relatório percorre todas as vendas.`,`Each report scans every sale.`),with:c(`Uma projeção mantém o total pronto: a consulta lê um registro.`,`A projection keeps the total ready: the query reads one record.`),pros:[c(`Leitura e escrita escalam separadas`,`Reads and writes scale separately`),c(`Cada modelo é simples para o seu fim`,`Each model is simple for its purpose`)],cons:[c(`Consistência eventual entre os modelos`,`Eventual consistency between the models`),c(`Mais peças para operar`,`More moving parts`)],uses:[c(`Painéis e buscas sobre dados transacionais`,`Dashboards and search on transactional data`),c(`Combinado com Event Sourcing`,`Combined with Event Sourcing`)],avoid:c(`CRUD simples: a separação só acrescenta atraso e código.`,`Simple CRUD: the split only adds delay and code.`),java:`// comando: valida e grava no modelo de escrita
@Transactional
public void handle(RegisterSale cmd) {
  sales.save(Sale.register(cmd.customer(), cmd.amount()));
  events.publishEvent(new SaleRegistered(cmd.customer(), cmd.amount()));
}

// proje\xE7\xE3o: atualiza o modelo de leitura depois do commit
@TransactionalEventListener
public void on(SaleRegistered e) {
  jdbc.update("UPDATE customer_totals SET total = total + ? WHERE customer = ?",
      e.amount(), e.customer());
}`},{id:`event-sourcing`,name:`Event Sourcing`,category:`architectural`,summary:c(`Guarda os eventos que aconteceram e calcula o estado a partir deles.`,`Stores the events that happened and derives the state from them.`),problem:c(`O saldo atual não explica como se chegou até ele.`,`The current balance does not explain how it came to be.`),without:c(`Cada operação sobrescreve o valor: o histórico se perde.`,`Each operation overwrites the value: history is lost.`),with:c(`Os eventos são imutáveis; o estado de qualquer versão pode ser reconstruído.`,`Events are immutable; the state at any version can be rebuilt.`),pros:[c(`Auditoria completa e viagem no tempo`,`Full audit trail and time travel`),c(`Novas projeções a partir de eventos antigos`,`New projections from old events`)],cons:[c(`Mudar o formato dos eventos exige versionamento`,`Changing event formats requires versioning`),c(`Muitos eventos pedem snapshots`,`Many events call for snapshots`)],uses:[c(`Contas, apólices, estoques com auditoria`,`Accounts, insurance policies, audited inventories`),c(`Integração por eventos`,`Event-based integration`)],avoid:c(`Quando só o estado atual interessa e não há exigência de auditoria.`,`When only the current state matters and there is no audit requirement.`),java:`class Account {
  private final List<AccountEvent> events = new ArrayList<>();

  void withdraw(BigDecimal amount) {
    if (amount.compareTo(balance()) > 0) throw new InsufficientFunds();
    events.add(new Withdrawn(amount));
  }

  BigDecimal balance() {
    return events.stream()
        .map(e -> switch (e) {
          case Deposited d -> d.amount();
          case Withdrawn w -> w.amount().negate();
        })
        .reduce(BigDecimal.ZERO, BigDecimal::add);
  }
}`},{id:`transactional-outbox`,name:`Transactional Outbox`,category:`architectural`,summary:c(`Grava o evento na mesma transação do dado e o publica depois.`,`Stores the event in the same transaction as the data and publishes it later.`),problem:c(`Banco e broker não dividem uma transação: um pode confirmar e o outro falhar.`,`Database and broker do not share a transaction: one may commit while the other fails.`),without:c(`Pedido gravado, broker fora do ar: o evento se perde para sempre.`,`Order stored, broker down: the event is lost forever.`),with:c(`A linha da outbox é reenviada até ser confirmada; o consumidor descarta repetições.`,`The outbox row is resent until acknowledged; the consumer discards repeats.`),pros:[c(`Nenhum evento perdido`,`No lost events`),c(`Não exige transação distribuída (2PC)`,`No distributed transaction (2PC) required`)],cons:[c(`Entrega "pelo menos uma vez": o consumidor precisa ser idempotente`,`At-least-once delivery: the consumer must be idempotent`),c(`Um relay a mais para operar`,`One more relay to operate`)],uses:[c(`Publicação de eventos de domínio`,`Publishing domain events`),c(`Debezium lendo a tabela outbox (CDC)`,`Debezium reading the outbox table (CDC)`)],avoid:c(`Se perder um evento é aceitável, como em métricas de navegação.`,`If losing an event is acceptable, as in navigation metrics.`),java:`@Transactional // uma \xFAnica transa\xE7\xE3o local
public void placeOrder(Order order) {
  orders.save(order);
  outbox.save(new OutboxRow(UUID.randomUUID(), "OrderPlaced", toJson(order)));
}

@Scheduled(fixedDelay = 500)
public void relay() {
  for (OutboxRow row : outbox.findPendingOrderByCreatedAt(100)) {
    kafka.send("orders", row.id().toString(), row.payload()).join();
    outbox.markSent(row.id()); // se cair aqui, o evento \xE9 reenviado
  }
}`},{id:`circuit-breaker`,name:`Circuit Breaker`,category:`architectural`,summary:c(`Interrompe chamadas a um serviço que está falhando e testa a volta aos poucos.`,`Stops calling a failing service and probes its recovery gradually.`),problem:c(`Esperar o timeout de um serviço caído consome threads e derruba quem chama.`,`Waiting for a dead service to time out burns threads and takes the caller down.`),without:c(`Toda chamada espera 2.000 ms para falhar.`,`Every call waits 2,000 ms to fail.`),with:c(`Depois de algumas falhas o circuito abre e responde na hora com o fallback.`,`After a few failures the circuit opens and answers immediately with the fallback.`),pros:[c(`Falha rápida e proteção em cascata`,`Fails fast and prevents cascading failures`),c(`Dá tempo para o serviço se recuperar`,`Gives the service time to recover`)],cons:[c(`Limites mal ajustados abrem o circuito sem motivo`,`Badly tuned thresholds open the circuit for no reason`)],uses:[c(`Integrações externas e serviços críticos`,`External integrations and critical services`),c(`Resilience4j, service meshes`,`Resilience4j, service meshes`)],avoid:c(`Chamadas locais ou sem alternativa de resposta.`,`Local calls, or calls with no alternative answer.`),java:`@CircuitBreaker(name = "credit", fallbackMethod = "cachedScore")
public Score score(String customerId) {
  return creditClient.score(customerId);
}

Score cachedScore(String customerId, CallNotPermittedException e) {
  return cache.lastKnown(customerId); // circuito aberto: resposta imediata
}

/* application.yml
resilience4j.circuitbreaker.instances.credit:
  slidingWindowSize: 20
  failureRateThreshold: 50
  waitDurationInOpenState: 10s */`},{id:`retry`,name:`Retry`,category:`architectural`,summary:c(`Repete uma operação que falhou por um motivo passageiro, esperando cada vez mais.`,`Repeats an operation that failed for a transient reason, waiting longer each time.`),problem:c(`Uma instabilidade de poucos milissegundos vira erro para o usuário.`,`A glitch of a few milliseconds becomes an error for the user.`),without:c(`Todas as tentativas acontecem na hora, antes de o serviço voltar.`,`All attempts happen at once, before the service is back.`),with:c(`Espera exponencial com jitter dá tempo de recuperação e espalha os clientes.`,`Exponential backoff with jitter gives time to recover and spreads the clients out.`),pros:[c(`Absorve falhas transitórias`,`Absorbs transient failures`)],cons:[c(`Aumenta a carga de quem já está em dificuldade`,`Adds load to a service already struggling`),c(`Aumenta a latência total`,`Adds to the total latency`)],uses:[c(`Rede, filas, bloqueios de banco`,`Network, queues, database locks`),c(`Spring Retry, Resilience4j`,`Spring Retry, Resilience4j`)],avoid:c(`Operações não idempotentes e erros permanentes (400, 403, validação).`,`Non-idempotent operations and permanent errors (400, 403, validation).`),java:`@Retryable(
    retryFor = TransientDataAccessException.class,
    maxAttempts = 5,
    backoff = @Backoff(delay = 200, multiplier = 2, random = true)) // jitter
public Quote quote(long id) {
  return client.quote(id);
}

@Recover
Quote recover(TransientDataAccessException e, long id) {
  throw new QuoteUnavailable(id, e);
}`},{id:`bulkhead`,name:`Bulkhead`,category:`architectural`,summary:c(`Isola recursos por dependência, como os compartimentos de um navio.`,`Isolates resources per dependency, like the compartments of a ship.`),problem:c(`Um serviço lento ocupa o pool inteiro e derruba funcionalidades saudáveis.`,`A slow service fills the whole pool and takes healthy features down.`),without:c(`Dez threads compartilhadas: pagamentos fica com todas.`,`Ten shared threads: payments takes them all.`),with:c(`Cada dependência tem cinco; o catálogo continua atendendo.`,`Each dependency has five; the catalog keeps serving.`),pros:[c(`A falha fica contida`,`Failure stays contained`),c(`Rejeição imediata em vez de espera`,`Immediate rejection instead of waiting`)],cons:[c(`Capacidade ociosa num compartimento não ajuda o outro`,`Idle capacity in one compartment does not help the other`)],uses:[c(`Pools de threads e conexões por integração`,`Thread and connection pools per integration`),c(`Limites de CPU e memória por contêiner`,`CPU and memory limits per container`)],avoid:c(`Com uma única dependência: não há o que isolar.`,`With a single dependency: there is nothing to isolate.`),java:`@Bulkhead(name = "payments", type = Bulkhead.Type.SEMAPHORE, fallbackMethod = "busy")
public Receipt pay(Order order) {
  return paymentsClient.pay(order);
}

Receipt busy(Order order, BulkheadFullException e) {
  return Receipt.pending(order.id()); // rejei\xE7\xE3o imediata
}

/* resilience4j.bulkhead.instances:
  payments: { maxConcurrentCalls: 5, maxWaitDuration: 0 }
  catalog:  { maxConcurrentCalls: 5, maxWaitDuration: 0 } */`},{id:`cache-aside`,name:`Cache Aside`,category:`architectural`,summary:c(`A aplicação consulta o cache, preenche na falta e invalida ao escrever.`,`The application checks the cache, fills it on a miss and invalidates it on writes.`),problem:c(`As mesmas leituras chegam ao banco repetidas vezes.`,`The same reads hit the database over and over.`),without:c(`Toda leitura vai ao banco.`,`Every read goes to the database.`),with:c(`Só a primeira leitura vai ao banco; escrever apaga a chave.`,`Only the first read reaches the database; writing deletes the key.`),pros:[c(`Só guarda o que é usado`,`Only stores what is used`),c(`Se o cache cair, o banco ainda responde`,`If the cache goes down, the database still answers`)],cons:[c(`Janela de dado desatualizado`,`A window of stale data`),c(`Chave popular expirando causa Cache Stampede`,`A popular key expiring causes a cache stampede`)],uses:[c(`Catálogos, perfis, configurações`,`Catalogs, profiles, settings`),c(`Redis na frente de um banco relacional`,`Redis in front of a relational database`)],avoid:c(`Dados que mudam a cada leitura ou que nunca podem estar atrasados.`,`Data that changes on every read or that can never be stale.`),java:`public Price price(long id) {
  String key = "price:" + id;
  Price cached = redis.get(key);
  if (cached != null) return cached;           // hit

  Price fresh = repository.findPrice(id);       // miss
  redis.set(key, fresh, Duration.ofSeconds(30));
  return fresh;
}

@Transactional
public void update(long id, BigDecimal value) {
  repository.updatePrice(id, value);
  redis.delete("price:" + id); // invalida em vez de atualizar
}`}];var Me=[...[{id:`singleton`,name:`Singleton`,category:`creational`,summary:c(`Garante uma única instância de uma classe, com um ponto de acesso conhecido.`,`Guarantees a single instance of a class, with a known access point.`),problem:c(`Vários módulos precisam enxergar o mesmo recurso (configuração, registro, pool), mas cada um cria o seu.`,`Several modules need to see the same resource (configuration, registry, pool), but each one creates its own.`),without:c(`Cada módulo instancia AppConfig: uma alteração feita por um não chega ao outro.`,`Each module instantiates AppConfig: a change made by one never reaches the other.`),with:c(`O construtor é privado e get() devolve sempre a mesma instância.`,`The constructor is private and get() always returns the same instance.`),pros:[c(`Estado único e consistente`,`Single, consistent state`),c(`Criação adiada até o primeiro uso`,`Creation deferred until first use`)],cons:[c(`É estado global: dificulta testes e esconde dependências`,`It is global state: it hurts testing and hides dependencies`),c(`Em Java, exige cuidado com concorrência`,`In Java, it needs care with concurrency`)],uses:[c(`Configuração carregada uma vez`,`Configuration loaded once`),c(`Beans de escopo singleton do Spring, gerenciados pelo contêiner`,`Spring singleton-scoped beans, managed by the container`)],avoid:c(`Quando há injeção de dependências: deixe o contêiner controlar o ciclo de vida em vez de chamar get() pelo código.`,`When dependency injection is available: let the container own the lifecycle instead of calling get() all over the code.`),java:`public enum ConfigRegistry {
  INSTANCE; // a JVM garante uma \xFAnica inst\xE2ncia, inclusive com threads

  private volatile int timeout = 10;

  public int timeout() { return timeout; }
  public void setTimeout(int seconds) { this.timeout = seconds; }
}

// uso
int t = ConfigRegistry.INSTANCE.timeout();`},{id:`factory-method`,name:`Factory Method`,category:`creational`,summary:c(`Deixa as subclasses decidirem qual objeto criar, mantendo o fluxo comum na classe base.`,`Lets subclasses decide which object to create, keeping the shared flow in the base class.`),problem:c(`O mesmo switch de criação aparece em vários pontos e sempre falta um caso em algum deles.`,`The same creation switch shows up in several places and one of them always misses a case.`),without:c(`Enviar e pré-visualizar têm, cada um, o seu switch. "Push" foi esquecido na pré-visualização.`,`Send and preview each have their own switch. "Push" was forgotten in the preview.`),with:c(`Cada Notifier sabe criar o seu canal; o cliente usa só a abstração.`,`Each Notifier knows how to create its channel; the client only uses the abstraction.`),pros:[c(`Tipo novo sem alterar o código existente`,`New types without changing existing code`),c(`A criação fica em um só lugar`,`Creation lives in one place`)],cons:[c(`Uma subclasse a mais para cada produto`,`One more subclass per product`)],uses:[c(`Frameworks que delegam a criação à aplicação`,`Frameworks that delegate creation to the application`),c(`Canais de notificação, exportadores, conectores`,`Notification channels, exporters, connectors`)],avoid:c(`Se só existe um tipo de produto, ou se uma função simples que devolve o objeto já resolve.`,`If there is only one kind of product, or if a simple function returning the object is enough.`),java:`abstract class Notifier {
  protected abstract Channel createChannel();

  public final String preview(String text) {
    return createChannel().render(text);
  }
}

class PushNotifier extends Notifier {
  @Override
  protected Channel createChannel() {
    return text -> "Push: " + text.substring(0, Math.min(40, text.length()));
  }
}`},{id:`abstract-factory`,name:`Abstract Factory`,category:`creational`,summary:c(`Cria famílias de objetos relacionados que precisam ser usados juntos.`,`Creates families of related objects that must be used together.`),problem:c(`Imposto e formato da fatura dependem da região; trocar um e esquecer o outro gera uma fatura errada.`,`Invoice tax and format depend on the region; switching one and forgetting the other produces a wrong invoice.`),without:c(`Cada parte é trocada separadamente: imposto europeu com formato brasileiro.`,`Each part is switched separately: European tax with the Brazilian format.`),with:c(`A fábrica da região entrega a família completa, sempre coerente.`,`The region's factory delivers the whole family, always coherent.`),pros:[c(`Famílias consistentes por construção`,`Consistent families by construction`),c(`Trocar a família é trocar um objeto`,`Switching the family means switching one object`)],cons:[c(`Incluir um produto novo muda todas as fábricas`,`Adding a new product changes every factory`)],uses:[c(`Regras por país ou por cliente`,`Rules per country or per customer`),c(`Kits de interface e drivers de banco`,`UI kits and database drivers`)],avoid:c(`Quando os objetos não precisam combinar entre si: use fábricas independentes.`,`When the objects do not need to match each other: use independent factories.`),java:`interface RegionFactory {
  TaxRule createTax();
  InvoiceFormatter createFormatter();
}

class EuropeFactory implements RegionFactory {
  public TaxRule createTax() { return v -> v.multiply(new BigDecimal("0.21")); }
  public InvoiceFormatter createFormatter() { return v -> "EUR " + v; }
}

class Checkout {
  private final RegionFactory factory;
  Checkout(RegionFactory factory) { this.factory = factory; }

  String invoice(BigDecimal total) {
    var tax = factory.createTax().apply(total);
    return factory.createFormatter().format(total.add(tax));
  }
}`},{id:`builder`,name:`Builder`,category:`creational`,summary:c(`Monta um objeto complexo passo a passo e só o entrega quando é válido.`,`Assembles a complex object step by step and only delivers it when it is valid.`),problem:c(`Construtores com muitos parâmetros do mesmo tipo são fáceis de chamar na ordem errada.`,`Constructors with many parameters of the same type are easy to call in the wrong order.`),without:c(`Timeout e tentativas trocados de lugar: o código compila e falha em produção.`,`Timeout and retries swapped: the code compiles and fails in production.`),with:c(`Cada valor tem nome, e build() valida antes de criar o objeto imutável.`,`Each value has a name, and build() validates before creating the immutable object.`),pros:[c(`Leitura clara na chamada`,`Clear at the call site`),c(`Objeto final imutável e validado`,`Immutable, validated result`)],cons:[c(`Mais código para manter`,`More code to maintain`)],uses:[c(`Requisições HTTP, consultas, objetos de teste`,`HTTP requests, queries, test objects`),c(`Lombok @Builder, StringBuilder, HttpRequest.newBuilder()`,`Lombok @Builder, StringBuilder, HttpRequest.newBuilder()`)],avoid:c(`Objetos com dois ou três campos obrigatórios: um record ou construtor basta.`,`Objects with two or three required fields: a record or constructor is enough.`),java:`HttpRequest request = new RequestBuilder("POST", "/orders")
    .withBody("{\\"id\\":1}")
    .withTimeout(Duration.ofSeconds(3))
    .withRetries(2)
    .build();

// dentro do builder
public HttpRequest build() {
  if (method.equals("GET") && body != null) {
    throw new IllegalStateException("GET does not accept a body");
  }
  return new HttpRequest(method, url, body, timeout, retries); // record imut\xE1vel
}`},{id:`prototype`,name:`Prototype`,category:`creational`,summary:c(`Cria objetos copiando um modelo existente, que sabe se clonar corretamente.`,`Creates objects by copying an existing template that knows how to clone itself correctly.`),problem:c(`Copiar um objeto por fora costuma copiar só as referências internas.`,`Copying an object from the outside usually copies only the inner references.`),without:c(`A cópia rasa divide a lista de filtros com o original: editar uma muda as duas.`,`The shallow copy shares the filter list with the original: editing one changes both.`),with:c(`clone() copia também as partes internas.`,`clone() also copies the inner parts.`),pros:[c(`Evita reconstruir objetos caros`,`Avoids rebuilding expensive objects`),c(`A regra de cópia fica no próprio objeto`,`The copy rule lives in the object itself`)],cons:[c(`Referências circulares complicam a cópia profunda`,`Circular references complicate deep copies`)],uses:[c(`Modelos de relatório e documentos`,`Report and document templates`),c(`Configurações de base com pequenas variações`,`Base configurations with small variations`)],avoid:c(`Com objetos imutáveis: podem ser compartilhados sem cópia.`,`With immutable objects: they can be shared without copying.`),java:`class ReportTemplate {
  private final String title;
  private final List<String> filters;

  ReportTemplate(String title, List<String> filters) {
    this.title = title;
    this.filters = new ArrayList<>(filters); // c\xF3pia defensiva
  }

  // construtor de c\xF3pia: prefer\xEDvel a Object.clone()
  ReportTemplate copy() { return new ReportTemplate(title, filters); }
}`},{id:`adapter`,name:`Adapter`,category:`structural`,summary:c(`Converte a interface de uma classe na interface que o cliente espera.`,`Converts the interface of a class into the one the client expects.`),problem:c(`Uma biblioteca legada usa outras unidades, nomes e códigos de resposta.`,`A legacy library uses different units, names and response codes.`),without:c(`O cliente envia reais onde a biblioteca espera centavos e não entende a resposta.`,`The client sends reais where the library expects cents, and misreads the answer.`),with:c(`O adaptador converte a unidade e traduz o código num só lugar.`,`The adapter converts the unit and translates the code in a single place.`),pros:[c(`Isola o legado do domínio`,`Isolates legacy code from the domain`),c(`Trocar de fornecedor muda só o adaptador`,`Changing vendors only changes the adapter`)],cons:[c(`Mais uma camada de indireção`,`One more layer of indirection`)],uses:[c(`Integração com sistemas legados e SDKs`,`Integration with legacy systems and SDKs`),c(`Portas e adaptadores (arquitetura hexagonal)`,`Ports and adapters (hexagonal architecture)`)],avoid:c(`Se você controla as duas pontas: ajuste a interface original.`,`If you control both ends: change the original interface.`),java:`@Component
class LegacyPaymentsAdapter implements PaymentGateway {
  private final LegacyPayments legacy;

  LegacyPaymentsAdapter(LegacyPayments legacy) { this.legacy = legacy; }

  @Override
  public PaymentResult pay(BigDecimal reais) {
    long cents = reais.movePointRight(2).longValueExact();
    String code = legacy.executar(cents);
    return new PaymentResult("COD:00".equals(code));
  }
}`},{id:`bridge`,name:`Bridge`,category:`structural`,summary:c(`Separa duas dimensões que variam de forma independente e as liga por composição.`,`Separates two dimensions that vary independently and links them by composition.`),problem:c(`Tipos de mensagem × canais de envio: com herança, o número de classes se multiplica.`,`Message types × delivery channels: with inheritance, the number of classes multiplies.`),without:c(`Uma classe para cada combinação; as de SMS ainda não foram escritas.`,`One class per combination; the SMS ones have not been written yet.`),with:c(`A mensagem recebe o transporte: qualquer tipo funciona com qualquer canal.`,`The message receives the transport: any type works with any channel.`),pros:[c(`m + n classes em vez de m × n`,`m + n classes instead of m × n`),c(`As duas dimensões evoluem separadas`,`Both dimensions evolve separately`)],cons:[c(`Exige reconhecer as duas dimensões cedo`,`Requires spotting both dimensions early`)],uses:[c(`JDBC: API única, drivers por banco`,`JDBC: a single API, one driver per database`),c(`Notificações, relatórios, renderização`,`Notifications, reports, rendering`)],avoid:c(`Quando só uma das dimensões varia de fato.`,`When only one of the dimensions really varies.`),java:`abstract class Message {
  protected final Transport transport;
  protected Message(Transport transport) { this.transport = transport; }
  abstract String send(String text);
}

class Alert extends Message {
  Alert(Transport transport) { super(transport); }
  String send(String text) { return transport.deliver("[!] " + text); }
}

new Alert(new SmsTransport()).send("CPU 97%");`},{id:`composite`,name:`Composite`,category:`structural`,summary:c(`Trata objetos individuais e grupos de objetos pela mesma interface.`,`Treats individual objects and groups of objects through the same interface.`),problem:c(`O total de um pedido com caixas dentro de caixas exige percorrer uma árvore.`,`The total of an order with boxes inside boxes requires walking a tree.`),without:c(`Laços aninhados até certo nível: o que estiver mais fundo é ignorado.`,`Nested loops down to a certain level: anything deeper is ignored.`),with:c(`Produto e caixa têm total(): a recursão cobre qualquer profundidade.`,`Products and boxes both have total(): recursion covers any depth.`),pros:[c(`O cliente não distingue folha de grupo`,`The client does not tell leaves from groups`),c(`Novos tipos de item sem mudar o cliente`,`New item types without changing the client`)],cons:[c(`Difícil restringir quais itens cabem em cada grupo`,`Hard to restrict which items fit in each group`)],uses:[c(`Menus, organogramas, sistemas de arquivos`,`Menus, org charts, file systems`),c(`Árvore de componentes do Angular e do DOM`,`The Angular component tree and the DOM`)],avoid:c(`Se a estrutura é plana: uma lista resolve.`,`If the structure is flat: a list is enough.`),java:`sealed interface OrderPart permits Product, Box {
  BigDecimal total();
}

record Product(BigDecimal price) implements OrderPart {
  public BigDecimal total() { return price; }
}

record Box(List<OrderPart> parts) implements OrderPart {
  public BigDecimal total() {
    return parts.stream().map(OrderPart::total).reduce(BigDecimal.ZERO, BigDecimal::add);
  }
}`},{id:`decorator`,name:`Decorator`,category:`structural`,summary:c(`Acrescenta comportamentos a um objeto envolvendo-o em outros com a mesma interface.`,`Adds behavior to an object by wrapping it in others with the same interface.`),problem:c(`Cache, retry e métricas são opcionais e combináveis; com flags, a função vira um emaranhado.`,`Cache, retry and metrics are optional and combinable; with flags, the function becomes a tangle.`),without:c(`Um parâmetro e um if para cada comportamento, dentro da mesma função.`,`One parameter and one if per behavior, inside the same function.`),with:c(`Cada comportamento é uma camada; a composição é decidida em tempo de execução.`,`Each behavior is a layer; the composition is decided at run time.`),pros:[c(`Responsabilidades separadas e combináveis`,`Separate, combinable responsibilities`),c(`Não altera a classe original`,`Does not change the original class`)],cons:[c(`A ordem das camadas muda o resultado`,`The order of the layers changes the result`),c(`Muitas camadas dificultam a depuração`,`Many layers make debugging harder`)],uses:[c(`InputStream do Java, interceptors HTTP do Angular`,`Java's InputStream, Angular HTTP interceptors`),c(`@Cacheable e @Transactional (via proxies)`,`@Cacheable and @Transactional (through proxies)`)],avoid:c(`Quando a combinação é fixa: escreva uma classe só.`,`When the combination is fixed: write a single class.`),java:`class CacheClient implements HttpClient {
  private final HttpClient inner;
  private final Map<String, String> entries = new ConcurrentHashMap<>();

  CacheClient(HttpClient inner) { this.inner = inner; }

  public String get(String url) {
    return entries.computeIfAbsent(url, inner::get);
  }
}

HttpClient client = new MetricsClient(new CacheClient(new RetryClient(new RealClient())));`},{id:`facade`,name:`Facade`,category:`structural`,summary:c(`Oferece uma interface simples para um conjunto de subsistemas.`,`Offers a simple interface to a set of subsystems.`),problem:c(`Comprar envolve estoque, pagamento e envio, numa ordem certa e com tratamento de falha.`,`Buying involves stock, payment and shipping, in a given order and with failure handling.`),without:c(`Cada tela repete a sequência; esta não devolve o estoque quando o cartão é recusado.`,`Each screen repeats the sequence; this one does not return the stock when the card is declined.`),with:c(`CheckoutFacade.buy() concentra a ordem e a compensação.`,`CheckoutFacade.buy() holds the order of calls and the compensation.`),pros:[c(`Cliente simples e desacoplado`,`Simple, decoupled client`),c(`A regra de orquestração fica em um lugar`,`The orchestration rule lives in one place`)],cons:[c(`Pode virar um "objeto deus"`,`It may become a "god object"`)],uses:[c(`Serviços de aplicação`,`Application services`),c(`SLF4J (fachada de logging)`,`SLF4J (a logging facade)`)],avoid:c(`Se só repassa a chamada para um único método.`,`If it just forwards the call to a single method.`),java:`@Service
class CheckoutFacade {
  private final Stock stock; private final Payments payments; private final Shipping shipping;
  // construtor omitido

  public boolean buy(Order order) {
    stock.reserve(order);
    try {
      payments.charge(order);
    } catch (DeclinedException e) {
      stock.release(order);
      return false;
    }
    shipping.schedule(order);
    return true;
  }
}`},{id:`flyweight`,name:`Flyweight`,category:`structural`,summary:c(`Compartilha o estado comum entre muitos objetos para gastar menos memória.`,`Shares the common state among many objects to use less memory.`),problem:c(`Milhares de marcadores de mapa carregam, cada um, uma cópia da mesma textura.`,`Thousands of map markers each carry a copy of the same texture.`),without:c(`Uma textura de 1 KiB alocada para cada marcador.`,`A 1 KiB texture allocated for every marker.`),with:c(`O estilo é compartilhado; só a posição fica em cada marcador.`,`The style is shared; only the position stays in each marker.`),pros:[c(`Menos memória e menos trabalho para o GC`,`Less memory and less work for the GC`)],cons:[c(`Separar estado interno e externo complica o modelo`,`Splitting intrinsic and extrinsic state complicates the model`),c(`O estado compartilhado precisa ser imutável`,`The shared state must be immutable`)],uses:[c(`Integer.valueOf e o pool de strings do Java`,`Java's Integer.valueOf and string pool`),c(`Sprites em jogos, estilos de célula em planilhas`,`Game sprites, spreadsheet cell styles`)],avoid:c(`Com poucas instâncias: meça a memória antes de otimizar.`,`With few instances: measure memory before optimizing.`),java:`final class MarkerStyleFactory {
  private final Map<String, MarkerStyle> styles = new ConcurrentHashMap<>();

  MarkerStyle get(String kind) {
    return styles.computeIfAbsent(kind, MarkerStyle::load);
  }
}

// estado extr\xEDnseco em cada marcador; o intr\xEDnseco \xE9 compartilhado
record Marker(int x, int y, MarkerStyle style) {}`},{id:`proxy`,name:`Proxy`,category:`structural`,summary:c(`Coloca um substituto na frente de um objeto para controlar o acesso a ele.`,`Places a substitute in front of an object to control access to it.`),problem:c(`Um relatório pesado é carregado sempre, e para qualquer perfil.`,`A heavy report is always loaded, and for any role.`),without:c(`A consulta roda a cada abertura e ninguém confere a permissão.`,`The query runs on every opening and nobody checks the permission.`),with:c(`O proxy confere o perfil e só carrega o relatório no primeiro acesso autorizado.`,`The proxy checks the role and only loads the report on the first authorized access.`),pros:[c(`Controle de acesso e carga tardia sem tocar no objeto real`,`Access control and lazy loading without touching the real object`)],cons:[c(`Esconde custo: uma chamada simples pode disparar I/O`,`Hides cost: a simple call may trigger I/O`)],uses:[c(`Lazy loading do Hibernate`,`Hibernate lazy loading`),c(`Proxies do Spring para segurança e transações`,`Spring proxies for security and transactions`)],avoid:c(`Se não há nada a controlar: a indireção só atrapalha.`,`If there is nothing to control: the indirection only gets in the way.`),java:`class SalaryReportProxy implements Report {
  private final Supplier<Report> loader;
  private final Security security;
  private Report real;

  // construtor omitido
  public synchronized String read() {
    security.require("MANAGER");          // proxy de prote\xE7\xE3o
    if (real == null) real = loader.get(); // proxy virtual
    return real.read();
  }
}`},{id:`chain-of-responsibility`,name:`Chain of Responsibility`,category:`behavioral`,summary:c(`Passa um pedido por uma cadeia de objetos até que um deles o resolva.`,`Passes a request along a chain of objects until one of them handles it.`),problem:c(`A regra de aprovação muda com alçadas, férias e exceções.`,`The approval rule changes with limits, vacations and exceptions.`),without:c(`Um if/else fixo envia o pedido ao gerente mesmo quando ele está de férias.`,`A fixed if/else sends the request to the manager even when they are on vacation.`),with:c(`A cadeia é remontada sem o gerente e o pedido segue para o próximo.`,`The chain is rebuilt without the manager and the request moves on to the next one.`),pros:[c(`Quem pede não conhece quem resolve`,`The requester does not know who handles it`),c(`Ordem configurável`,`Configurable order`)],cons:[c(`Um pedido pode chegar ao fim sem tratamento`,`A request may reach the end unhandled`)],uses:[c(`Filtros do Spring Security e servlets`,`Spring Security and servlet filters`),c(`Alçadas de aprovação, middlewares`,`Approval limits, middlewares`)],avoid:c(`Quando há sempre um único tratador conhecido.`,`When there is always a single, known handler.`),java:`abstract class Approver {
  private Approver next;

  Approver setNext(Approver next) { this.next = next; return next; }

  final Optional<String> handle(BigDecimal amount) {
    if (amount.compareTo(limit()) <= 0) return Optional.of(name());
    return next == null ? Optional.empty() : next.handle(amount);
  }

  abstract BigDecimal limit();
  abstract String name();
}`},{id:`command`,name:`Command`,category:`behavioral`,summary:c(`Transforma uma ação em objeto, que pode ser guardado, desfeito e refeito.`,`Turns an action into an object that can be stored, undone and redone.`),problem:c(`Desfazer exige saber o que foi feito, não só o estado anterior.`,`Undo requires knowing what was done, not just the previous state.`),without:c(`Guarda apenas um estado anterior: o segundo desfazer não faz nada, e não existe refazer.`,`Keeps only one previous state: the second undo does nothing, and there is no redo.`),with:c(`Cada comando sabe se executar e se desfazer; duas pilhas dão o histórico.`,`Each command knows how to run and undo itself; two stacks provide the history.`),pros:[c(`Desfazer, refazer, filas e auditoria`,`Undo, redo, queues and auditing`),c(`Separa quem pede de quem executa`,`Separates the requester from the executor`)],cons:[c(`Uma classe por ação`,`One class per action`)],uses:[c(`Editores, filas de trabalho, macros`,`Editors, job queues, macros`),c(`Lado de comando do CQRS`,`The command side of CQRS`)],avoid:c(`Ações simples, sem histórico nem fila.`,`Simple actions with no history or queue.`),java:`interface Command { void execute(); void undo(); }

class Editor {
  private final Deque<Command> done = new ArrayDeque<>();
  private final Deque<Command> undone = new ArrayDeque<>();

  void run(Command c) { c.execute(); done.push(c); undone.clear(); }

  void undo() {
    if (done.isEmpty()) return;
    Command c = done.pop();
    c.undo();
    undone.push(c);
  }
}`},{id:`iterator`,name:`Iterator`,category:`behavioral`,summary:c(`Percorre uma coleção sem expor como ela é armazenada.`,`Walks a collection without exposing how it is stored.`),problem:c(`Uma API paginada obriga cada cliente a fazer a conta das páginas.`,`A paginated API forces every client to do the page math.`),without:c(`A divisão inteira descarta a última página, incompleta.`,`Integer division drops the last, incomplete page.`),with:c(`for…of pede item a item; as páginas são buscadas sob demanda.`,`for…of asks item by item; pages are fetched on demand.`),pros:[c(`O cliente não conhece páginas nem índices`,`The client knows nothing about pages or indexes`),c(`Avaliação preguiçosa: busca só o necessário`,`Lazy evaluation: fetches only what is needed`)],cons:[c(`Esconde o custo de cada busca`,`Hides the cost of each fetch`)],uses:[c(`Iterable do Java, geradores do JavaScript`,`Java's Iterable, JavaScript generators`),c(`Cursores de banco e APIs paginadas`,`Database cursors and paginated APIs`)],avoid:c(`Para um array em memória: o laço nativo já é um iterador.`,`For an in-memory array: the native loop is already an iterator.`),java:`class PagedCollection implements Iterable<Integer> {
  public Iterator<Integer> iterator() {
    return new Iterator<>() {
      private int page = 0;
      private Iterator<Integer> current = api.page(page).iterator();

      public boolean hasNext() {
        if (!current.hasNext()) current = api.page(++page).iterator();
        return current.hasNext();
      }

      public Integer next() {
        if (!hasNext()) throw new NoSuchElementException();
        return current.next();
      }
    };
  }
}`},{id:`mediator`,name:`Mediator`,category:`behavioral`,summary:c(`Centraliza a comunicação entre objetos que não precisam se conhecer.`,`Centralizes communication between objects that do not need to know each other.`),problem:c(`Aviões que combinam o pouso entre si trocam mensagens com todos os outros.`,`Planes that arrange landings among themselves exchange messages with every other plane.`),without:c(`n × (n − 1) conexões, e ninguém avisa quando a pista é liberada.`,`n × (n − 1) links, and nobody tells the others when the runway is free.`),with:c(`Só a torre conhece a fila e chama o próximo.`,`Only the tower knows the queue and calls the next plane.`),pros:[c(`Menos acoplamento entre os participantes`,`Less coupling among participants`),c(`A regra de coordenação fica em um lugar`,`The coordination rule lives in one place`)],cons:[c(`O mediador pode concentrar lógica demais`,`The mediator may collect too much logic`)],uses:[c(`Formulários com campos dependentes`,`Forms with dependent fields`),c(`Barramentos de comandos, controle de tráfego`,`Command buses, traffic control`)],avoid:c(`Com dois objetos que só falam entre si.`,`With two objects that only talk to each other.`),java:`class Tower {
  private final Queue<String> queue = new ArrayDeque<>();
  private String current;

  synchronized boolean request(String plane) {
    if (current == null) { current = plane; return true; }
    queue.offer(plane);
    return false;
  }

  synchronized Optional<String> release() {
    current = queue.poll();
    return Optional.ofNullable(current);
  }
}`},{id:`memento`,name:`Memento`,category:`behavioral`,summary:c(`Guarda e restaura o estado de um objeto sem expor seus detalhes.`,`Stores and restores an object's state without exposing its details.`),problem:c(`Salvar "o objeto" guarda só a referência: ao restaurar, nada muda.`,`Saving "the object" only keeps the reference: restoring changes nothing.`),without:c(`save() e o formulário apontam para o mesmo objeto.`,`save() and the form point to the same object.`),with:c(`O memento guarda uma cópia, que só o formulário sabe abrir.`,`The memento keeps a copy that only the form knows how to open.`),pros:[c(`Preserva o encapsulamento`,`Preserves encapsulation`),c(`Restauração simples de versões`,`Simple version restore`)],cons:[c(`Cópias grandes ou frequentes custam memória`,`Large or frequent copies cost memory`)],uses:[c(`Rascunhos, pontos de salvamento, snapshots`,`Drafts, save points, snapshots`),c(`Snapshots em Event Sourcing`,`Snapshots in Event Sourcing`)],avoid:c(`Estados enormes: guarde só as diferenças (Command).`,`Huge states: store only the differences (Command).`),java:`class Form {
  private String name;
  private BigDecimal limit;

  record Memento(String name, BigDecimal limit) {} // imut\xE1vel

  Memento save() { return new Memento(name, limit); }

  void restore(Memento m) {
    this.name = m.name();
    this.limit = m.limit();
  }
}`},{id:`observer`,name:`Observer`,category:`behavioral`,summary:c(`Avisa automaticamente todos os interessados quando algo muda.`,`Automatically notifies every interested party when something changes.`),problem:c(`Quem muda o preço precisa conhecer e chamar cada sistema interessado.`,`Whoever changes the price has to know and call every interested system.`),without:c(`As chamadas estão fixas no código: um interessado novo não recebe nada.`,`The calls are hard-coded: a new interested party receives nothing.`),with:c(`Quem publica só conhece a lista de inscritos, que muda em tempo de execução.`,`The publisher only knows the subscriber list, which changes at run time.`),pros:[c(`Baixo acoplamento entre emissor e receptores`,`Low coupling between sender and receivers`),c(`Inscrição dinâmica`,`Dynamic subscription`)],cons:[c(`Esquecer de cancelar a inscrição causa vazamento de memória`,`Forgetting to unsubscribe leaks memory`),c(`A ordem das notificações não deve ser presumida`,`The notification order should not be assumed`)],uses:[c(`RxJS e Signals no Angular`,`RxJS and Signals in Angular`),c(`ApplicationEventPublisher do Spring, eventos de domínio`,`Spring's ApplicationEventPublisher, domain events`)],avoid:c(`Quando a ordem e o resultado de cada chamada importam: chame diretamente.`,`When the order and result of each call matter: call directly.`),java:`// Spring: o publicador n\xE3o conhece os ouvintes
record PriceChanged(long productId, BigDecimal price) {}

@Service
class Catalog {
  private final ApplicationEventPublisher events;
  Catalog(ApplicationEventPublisher events) { this.events = events; }

  void changePrice(long id, BigDecimal price) {
    events.publishEvent(new PriceChanged(id, price));
  }
}

@Component
class SearchIndex {
  @EventListener
  void on(PriceChanged event) { /* reindexa o produto */ }
}`},{id:`state`,name:`State`,category:`behavioral`,summary:c(`Muda o comportamento do objeto conforme o seu estado interno.`,`Changes an object's behavior according to its internal state.`),problem:c(`Booleanos soltos permitem combinações que não existem no negócio.`,`Loose booleans allow combinations that do not exist in the business.`),without:c(`Um pedido pode ficar "enviado" e "cancelado" ao mesmo tempo.`,`An order can be "shipped" and "cancelled" at the same time.`),with:c(`Cada estado declara suas transições; as demais são recusadas.`,`Each state declares its transitions; the others are refused.`),pros:[c(`Transições explícitas e testáveis`,`Explicit, testable transitions`),c(`Estados impossíveis não são representáveis`,`Impossible states cannot be represented`)],cons:[c(`Mais estrutura para poucos estados`,`More structure for just a few states`)],uses:[c(`Pedidos, chamados, conexões, players`,`Orders, tickets, connections, players`),c(`Spring Statemachine, motores BPM`,`Spring Statemachine, BPM engines`)],avoid:c(`Com dois estados e uma transição: um booleano basta.`,`With two states and one transition: a boolean is enough.`),java:`enum OrderState {
  CREATED   { OrderState on(Event e) { return switch (e) { case PAY -> PAID; case CANCEL -> CANCELLED; default -> invalid(e); }; } },
  PAID      { OrderState on(Event e) { return switch (e) { case SHIP -> SHIPPED; case CANCEL -> CANCELLED; default -> invalid(e); }; } },
  SHIPPED   { OrderState on(Event e) { return e == Event.DELIVER ? DELIVERED : invalid(e); } },
  DELIVERED { OrderState on(Event e) { return invalid(e); } },
  CANCELLED { OrderState on(Event e) { return invalid(e); } };

  abstract OrderState on(Event e);

  OrderState invalid(Event e) {
    throw new IllegalStateException(this + " does not accept " + e);
  }
}`},{id:`strategy`,name:`Strategy`,category:`behavioral`,summary:c(`Encapsula algoritmos intercambiáveis atrás de uma interface comum.`,`Encapsulates interchangeable algorithms behind a common interface.`),problem:c(`O cálculo de frete tem várias regras, e cada tela precisa conhecer todas.`,`Freight has several rules, and every screen needs to know them all.`),without:c(`O if/else calcula certo, mas a lista usada na comparação não inclui a retirada.`,`The if/else computes correctly, but the list used for comparing leaves pickup out.`),with:c(`As estratégias são objetos: calcular, trocar e comparar usam a mesma lista.`,`Strategies are objects: quoting, switching and comparing use the same list.`),pros:[c(`Regra nova sem alterar quem a usa`,`New rules without changing their users`),c(`Cada algoritmo é testado sozinho`,`Each algorithm is tested on its own`)],cons:[c(`O cliente precisa escolher a estratégia`,`The client has to choose the strategy`)],uses:[c(`Frete, descontos, meios de pagamento`,`Freight, discounts, payment methods`),c(`Comparator do Java`,`Java's Comparator`)],avoid:c(`Se as regras nunca mudam: um switch exaustivo é mais direto.`,`If the rules never change: an exhaustive switch is more direct.`),java:`interface FreightStrategy {
  String id();
  BigDecimal cost(int kg, int km);
}

@Service
class FreightCalculator {
  private final Map<String, FreightStrategy> strategies;

  // o Spring injeta todas as implementa\xE7\xF5es encontradas
  FreightCalculator(List<FreightStrategy> all) {
    this.strategies = all.stream().collect(Collectors.toMap(FreightStrategy::id, s -> s));
  }

  BigDecimal quote(String id, int kg, int km) {
    return strategies.get(id).cost(kg, km);
  }
}`},{id:`template-method`,name:`Template Method`,category:`behavioral`,summary:c(`Define o esqueleto de um algoritmo e deixa alguns passos para as subclasses.`,`Defines the skeleton of an algorithm and leaves some steps to the subclasses.`),problem:c(`Importadores copiados e colados perdem passos importantes pelo caminho.`,`Copy-pasted importers lose important steps along the way.`),without:c(`A versão JSON ficou sem validação e grava valores inválidos.`,`The JSON version lost its validation and saves invalid values.`),with:c(`A classe base fixa a sequência; cada formato só implementa parse().`,`The base class fixes the sequence; each format only implements parse().`),pros:[c(`Passos obrigatórios não podem ser pulados`,`Mandatory steps cannot be skipped`),c(`Elimina duplicação`,`Removes duplication`)],cons:[c(`Herança acopla as subclasses ao esqueleto`,`Inheritance couples subclasses to the skeleton`)],uses:[c(`JdbcTemplate, AbstractController, testes de integração`,`JdbcTemplate, AbstractController, integration tests`),c(`Importações e processamento em lote`,`Imports and batch processing`)],avoid:c(`Se os passos variam muito: prefira composição (Strategy).`,`If the steps vary a lot: prefer composition (Strategy).`),java:`abstract class Importer {
  // final: ningu\xE9m altera a sequ\xEAncia
  public final List<Integer> importFile(String raw) {
    return parse(raw).stream().filter(this::isValid).toList();
  }

  protected abstract List<Integer> parse(String raw);

  private boolean isValid(int n) { return n > 0; }
}`},{id:`visitor`,name:`Visitor`,category:`behavioral`,summary:c(`Acrescenta operações a uma hierarquia de classes sem modificá-las.`,`Adds operations to a class hierarchy without modifying the classes.`),problem:c(`Imposto, total e exportação precisam tratar cada tipo de item de um jeito.`,`Tax, total and export must treat each kind of item differently.`),without:c(`Uma sequência de instanceof: o tipo novo cai no "return 0", em silêncio.`,`A chain of instanceof: the new type silently falls into "return 0".`),with:c(`O compilador exige que todo visitante trate todos os tipos.`,`The compiler requires every visitor to handle every type.`),pros:[c(`Operação nova sem tocar nos itens`,`New operations without touching the items`),c(`Tipo esquecido vira erro de compilação`,`A forgotten type becomes a compile error`)],cons:[c(`Um tipo novo obriga a mudar todos os visitantes`,`A new type forces a change in every visitor`)],uses:[c(`Compiladores e árvores sintáticas`,`Compilers and syntax trees`),c(`Exportação de documentos`,`Document export`)],avoid:c(`Quando os tipos mudam mais que as operações. Em Java 21, sealed + switch resolve boa parte dos casos.`,`When types change more often than operations. In Java 21, sealed + switch covers most cases.`),java:`// Java 21: sealed interface + pattern matching d\xE1 a mesma garantia
sealed interface Item permits Goods, Service, Subscription {}
record Goods(double price) implements Item {}
record Service(int hours, double rate) implements Item {}
record Subscription(int months, double monthly) implements Item {}

static double tax(Item item) {
  return switch (item) { // sem default: faltar um tipo n\xE3o compila
    case Goods g        -> g.price() * 0.17;
    case Service s      -> s.hours() * s.rate() * 0.05;
    case Subscription u -> u.months() * u.monthly() * 0.10;
  };
}`}],...Na];var ae=Me.map(t=>t.id);var Tn={singleton:wa,"factory-method":ka,"abstract-factory":Ca,builder:Sa,prototype:$a,adapter:Pa,bridge:Ta,composite:Aa,decorator:_a,facade:Ra,flyweight:Da,proxy:Ma,"chain-of-responsibility":da,command:pa,iterator:ua,mediator:ma,memento:ha,observer:ga,state:va,strategy:fa,"template-method":ya,visitor:xa,saga:aa,cqrs:na,"event-sourcing":oa,"transactional-outbox":ra,"circuit-breaker":sa,retry:ia,bulkhead:ca,"cache-aside":la};function Rt(t){let e=Tn[t];if(!e)throw new Error(`Padr\xE3o sem demonstra\xE7\xE3o: ${t}`);return e()}var qa=t=>t.normalize(`NFD`).replace(/[\u0300-\u036f]/g,``).toLowerCase();function Ia(t,e){let a=qa(t).split(/\s+/).filter(Boolean);return Me.filter(n=>{if(e!==`all`&&n.category!==e)return!1;let r=qa([n.name,n.summary.pt,n.summary.en,n.problem.pt,n.problem.en,...n.uses.flatMap(s=>[s.pt,s.en])].join(` `));return a.every(s=>r.includes(s))})}function An(t,e){return this.id()+e.id}var Ba=(t,e)=>e.id;var _n=(t,e)=>e.value;function Rn(t,e){if(t&1&&(Ci(0,`option`,10),uw(1),qc()),t&2){let a=e.$implicit,n=AD(),r=Iw(0);Gp(`value`,a)(`selected`,n.category()===a),Zv(),vh(r.categories[a])}}function Dn(t,e){if(t&1){let a=CD();Ci(0,`li`)(1,`button`,35),Xp(`click`,function(){let r=hu(a).$implicit,s=AD(3);return gu(s.select(r.id))}),uw(2),qc()()}if(t&2){let a=e.$implicit,n=AD(3);Zv(),uh(`lab-on`,a.id===n.id()),qp(`aria-pressed`,a.id===n.id()),Zv(),vh(a.name)}}function Mn(t,e){if(t&1&&(Ci(0,`div`)(1,`h2`,19),uw(2),qc(),Ci(3,`ul`,34),yD(4,Dn,3,4,`li`,null,Ba),qc()()),t&2){let a=AD().$implicit,n=Iw(0);AD();let r=Iw(0);Zv(2),vh(r.categories[a]),Zv(2),vD(n)}}function Nn(t,e){if(t&1&&(Nh(0),fD(1,Mn,6,1,`div`)),t&2){let a=e.$implicit,n=Ew(AD().inCategory(a));Zv(),hD(n.length?1:-1)}}function On(t,e){if(t&1&&(Ci(0,`p`,12),uw(1),qc()),t&2){AD();let a=Iw(0);Zv(),vh(a.none)}}function qn(t,e){if(t&1){let a=CD();Ci(0,`label`,36)(1,`input`,37),Xp(`change`,function(r){hu(a);let s=AD().$implicit,i=AD();return gu(i.setValue(s,r.target.checked?`true`:`false`))}),qc(),uw(2),qc()}if(t&2){let a=AD().$implicit,n=AD();Zv(),Gp(`checked`,n.values()[a.id]===`true`),Zv(),Yc(` `,n.i18n.t(a.label))}}function In(t,e){if(t&1&&(Ci(0,`option`,10),uw(1),qc()),t&2){let a=e.$implicit,n=AD(2).$implicit,r=AD();Gp(`value`,a.value)(`selected`,r.values()[n.id]===a.value),Zv(),vh(r.i18n.t(a.label))}}function jn(t,e){if(t&1){let a=CD();Ci(0,`label`,7),uw(1),Ci(2,`select`,8),Xp(`change`,function(r){hu(a);let s=AD().$implicit,i=AD();return gu(i.setValue(s,r.target.value))}),yD(3,In,2,3,`option`,10,_n),qc()()}if(t&2){let a=AD().$implicit,n=AD();Zv(),Yc(` `,n.i18n.t(a.label),` `),Zv(2),vD(a.options)}}function Fn(t,e){if(t&1){let a=CD();Ci(0,`label`,7),uw(1),Ci(2,`input`,38,0),Xp(`change`,function(){hu(a);let r=VD(3),s=AD().$implicit,i=AD();return i.setValue(s,r.value),gu(r.value=i.values()[s.id])}),qc()()}if(t&2){let a=AD().$implicit,n=AD();Zv(),Yc(` `,n.i18n.t(a.label),` `),Zv(),Gp(`min`,a.min??0)(`max`,a.max??1e6)(`numValue`,n.values()[a.id])}}function Bn(t,e){if(t&1&&fD(0,qn,3,2,`label`,36)(1,jn,5,1,`label`,7)(2,Fn,4,4,`label`,7),t&2){let a,n=e.$implicit;hD((a=n.kind)===`check`?0:a===`select`?1:2)}}function Ln(t,e){if(t&1&&(Ci(0,`p`,12),uw(1),qc()),t&2){AD();let a=Iw(0);Zv(),vh(a.noControls)}}function zn(t,e){if(t&1){let a=CD();Ci(0,`button`,39),Xp(`click`,function(){let r=hu(a).$implicit,s=AD();return gu(s.act(r.id))}),uw(1),qc()}if(t&2){let a=e.$implicit,n=AD();Zv(),vh(n.i18n.t(a.label))}}function Vn(t,e){if(t&1){let a=CD();Ci(0,`app-step-controls`,40),Xp(`reset`,function(){hu(a);let r=AD();return gu(r.replay())}),qc()}if(t&2){let a=AD();Gp(`player`,a.player)}}function Un(t,e){if(t&1&&(Ci(0,`p`,12),uw(1),qc()),t&2){AD();let a=Iw(0);Zv(),vh(a.hint)}}function Gn(t,e){if(t&1&&(Ci(0,`li`)(1,`span`,44),uw(2),qc(),Ci(3,`span`,45),uw(4),qc(),uw(5),qc()),t&2){let a=e.$implicit,n=AD(2),r=Iw(0);ew(`dp-`+(a.tone??`info`)),Zv(2),vh(a.tone===`ok`?`✓`:a.tone===`bad`?`✗`:`›`),Zv(2),Yc(``,r.tones[a.tone??`info`],`: `),Zv(),vh(n.i18n.t(a.text))}}function Hn(t,e){if(t&1&&(Ci(0,`div`,41)(1,`h3`,42),uw(2),qc(),Ci(3,`ol`),yD(4,Gn,6,5,`li`,43,gD),qc()()),t&2){let a=e.$implicit,n=AD(),r=Iw(0);uh(`dp-log-ok`,a===`with`),Zv(2),vh(a===`with`?r.with:r.without),Zv(2),vD(n.shown()[a])}}function Wn(t,e){if(t&1&&(Ci(0,`tr`)(1,`th`,46),uw(2),qc(),Ci(3,`td`),uw(4),qc(),Ci(5,`td`),uw(6),qc()()),t&2){let a=e.$implicit,n=AD();Zv(2),vh(n.i18n.t(a.label)),Zv(2),vh(n.i18n.t(a.without)),Zv(2),vh(n.i18n.t(a.with))}}function Jn(t,e){if(t&1&&(Ci(0,`li`),uw(1),qc()),t&2){let a=e.$implicit,n=AD();Zv(),vh(n.i18n.t(a))}}function Qn(t,e){if(t&1&&(Ci(0,`li`),uw(1),qc()),t&2){let a=e.$implicit,n=AD();Zv(),vh(n.i18n.t(a))}}function Kn(t,e){if(t&1&&(Ci(0,`li`),uw(1),qc()),t&2){let a=e.$implicit,n=AD();Zv(),vh(n.i18n.t(a))}}var ja=`design-patterns`;var Fa=t=>Object.fromEntries(t.map(e=>[e.id,e.value]));var Bo=(()=>{class t{constructor(){this.i18n=D(C),this.storage=D(h),this.destroyRef=D(Ce$1),this.t=v$1(V),this.guide=ea,this.categories=Zt,this.query=Go(``),this.category=Go(`all`),this.found=Fw(()=>Ia(this.query(),this.category())),this.sides=[`without`,`with`],this.id=Go(this.storage.read(ja,`pattern`,d(ae),`strategy`)),this.info=Fw(()=>Me.find(a=>a.id===this.id())),this.demo=Go(Rt(this.id())),this.values=Go(Fa(this.demo().controls)),this.run=Go(null),this.lastAction=Go(null),this.turn=Go(0),this.player=new a(()=>{},this.destroyRef),this.controls=Fw(()=>this.demo().controls),this.actions=Fw(()=>this.demo().actions),this.facts=Fw(()=>(this.turn(),this.demo().facts())),this.diagram=Fw(()=>(this.turn(),this.demo().diagram())),this.shown=Fw(()=>{let a=this.run(),n=this.player.index();return{without:a?.without.slice(0,n)??[],with:a?.with.slice(0,n)??[]}}),this.active=Fw(()=>this.shown().with.at(-1)?.at??null),this.previous=Fw(()=>this.shown().with.at(-2)?.at??null),this.activeName=Fw(()=>{let a=this.diagram().nodes.find(n=>n.id===this.active());return a?this.i18n.t(a.label):``}),this.codeRefs=Fw(()=>[{id:this.id(),title:c(V[`pt-BR`].tsWith,V.en.tsWith)},{id:`${this.id()}-naive`,title:c(V[`pt-BR`].tsWithout,V.en.tsWithout)},{id:`java`,title:c(V[`pt-BR`].java,V.en.java),java:!0}]),this.snippets=Fw(()=>G(F({},Jt),{java:{file:this.t().javaFile,code:this.info().java}})),this.quick=new $({title:c(`Observer: quem muda o preço não precisa conhecer os interessados`,`Observer: whoever changes the price does not need to know who cares`),intro:c(`Um serviço novo quer saber quando o preço muda. Veja o que acontece com e sem o padrão.`,`A new service wants to know when the price changes. See what happens with and without the pattern.`),steps:[{text:c(`O padrão Observer foi carregado com dois inscritos: Email e Search.`,`The Observer pattern is loaded with two subscribers: Email and Search.`),run:()=>this.select(`observer`,!1),hot:`diagram`,ms:6e3},{text:c(`O serviço Analytics se inscreve em tempo de execução: o diagrama ganhou um nó.`,`The Analytics service subscribes at run time: the diagram gained a node.`),run:()=>this.act(`subscribe`),hot:`diagram`,ms:7e3},{text:c(`Um novo preço é publicado. Nas duas versões, a entrada é a mesma.`,`A new price is published. Both versions receive the same input.`),run:()=>this.act(`publish`),hot:`logs`,ms:9e3},{text:c(`Sem o padrão, Analytics não foi avisado: as chamadas estão fixas no código. Com o padrão, os três receberam.`,`Without the pattern, Analytics was not notified: the calls are hard-coded. With it, all three received the price.`),hot:`facts`,ms:9e3}],conclusion:c(`Baixo acoplamento: o emissor só conhece uma lista de inscritos. É a mesma ideia de RxJS, dos Signals do Angular e dos eventos do Spring.`,`Low coupling: the sender only knows a list of subscribers. It is the same idea behind RxJS, Angular Signals and Spring events.`)},this.destroyRef,()=>this.player.pause()),this.player.speed.set(2)}inCategory(a){return this.found().filter(n=>n.category===a)}select(a,n=!0){this.id.set(a),this.reset(),n&&this.storage.write(ja,`pattern`,a)}move(a){let n=ae.indexOf(this.id());this.select(ae[(n+a+ae.length)%ae.length])}reset(){this.demo.set(Rt(this.id())),this.values.set(Fa(this.demo().controls)),this.run.set(null),this.lastAction.set(null),this.player.load(0)}setValue(a,n){let r=n;if(a.kind===`number`){let s=Math.round(Number(n));r=String(Number.isFinite(s)?Math.min(a.max??s,Math.max(a.min??s,s)):a.value)}this.values.update(s=>G(F({},s),{[a.id]:r}))}act(a){let n=this.demo().act(a,this.values());this.turn.update(r=>r+1),this.run.set(n),this.lastAction.set(a),this.player.load(Math.max(n.with.length,n.without.length)),this.player.play()}replay(){this.player.load(this.player.total())}static{this.ɵfac=function(n){return new(n||t)}}static{this.ɵcmp=yI({type:t,selectors:[[`app-design-patterns-lab`]],decls:113,vars:53,consts:[[`n`,``],[`lab`,`design-patterns`,3,`guide`],[3,`demo`],[1,`lab-panel`,`dp-catalog`],[1,`lab-row`],[1,`lab-field`,`dp-search`],[`type`,`search`,`maxlength`,`60`,3,`input`,`placeholder`,`value`],[1,`lab-field`],[3,`change`],[`value`,`all`,3,`selected`],[3,`value`,`selected`],[`aria-live`,`polite`,1,`lab-note`],[1,`lab-note`],[1,`lab-panel`,`dp-main`],[1,`dp-head`],[1,`dp-title`],[1,`dp-summary`],[`type`,`button`,1,`btn-x`,`btn-ghost-x`,3,`click`],[1,`dp-cards`],[1,`lab-h`],[1,`dp-bad`],[1,`dp-ok`],[`type`,`button`,1,`btn-x`,`btn-primary-x`],[3,`diagram`,`active`,`previous`,`kinds`,`label`],[3,`player`],[1,`lab-two`],[1,`dp-log`,3,`dp-log-ok`],[`role`,`region`,`tabindex`,`0`,1,`lab-scroll`],[1,`lab-table`],[`scope`,`col`],[1,`lab-list`],[1,`dp-avoid`],[`open`,``,1,`lab-details`],[3,`refs`,`snippets`],[1,`dp-list`],[`type`,`button`,1,`dp-item`,3,`click`],[1,`dp-check`],[`type`,`checkbox`,3,`change`,`checked`],[`type`,`number`,3,`change`,`min`,`max`,`numValue`],[`type`,`button`,1,`btn-x`,`btn-primary-x`,3,`click`],[3,`reset`,`player`],[1,`dp-log`],[1,`lab-sub`],[3,`class`],[`aria-hidden`,`true`,1,`dp-mark`],[1,`visually-hidden`],[`scope`,`row`]],template:function(n,r){if(n&1&&(Nh(0),Ci(1,`app-lab-page`,1),zp(2,`app-quick-demo`,2),Ci(3,`section`,3)(4,`div`,4)(5,`label`,5),uw(6),Ci(7,`input`,6),Xp(`input`,function(i){return r.query.set(i.target.value)}),qc()(),Ci(8,`label`,7),uw(9),Ci(10,`select`,8),Xp(`change`,function(i){return r.category.set(i.target.value)}),Ci(11,`option`,9),uw(12),qc(),yD(13,Rn,2,3,`option`,10,mD),qc()(),Ci(15,`p`,11),uw(16),qc()(),yD(17,Nn,2,2,null,null,mD),fD(19,On,2,1,`p`,12),qc(),Ci(20,`section`,13)(21,`div`,14)(22,`div`)(23,`p`,12),uw(24),qc(),Ci(25,`h2`,15),uw(26),qc(),Ci(27,`p`,16),uw(28),qc()(),Ci(29,`div`,4)(30,`button`,17),Xp(`click`,function(){return r.move(-1)}),uw(31),qc(),Ci(32,`button`,17),Xp(`click`,function(){return r.move(1)}),uw(33),qc()()(),Ci(34,`div`,18)(35,`div`)(36,`h3`,19),uw(37),qc(),Ci(38,`p`),uw(39),qc()(),Ci(40,`div`,20)(41,`h3`,19),uw(42),qc(),Ci(43,`p`),uw(44),qc()(),Ci(45,`div`,21)(46,`h3`,19),uw(47),qc(),Ci(48,`p`),uw(49),qc()()(),Ci(50,`h3`,19),uw(51),qc(),Ci(52,`div`,4),yD(53,Bn,3,1,null,null,An,!0,Ln,2,1,`p`,12),qc(),Ci(56,`div`,4),yD(57,zn,2,1,`button`,22,Ba),Ci(59,`button`,17),Xp(`click`,function(){return r.reset()}),uw(60),qc()(),Ci(61,`div`)(62,`h3`,19),uw(63),qc(),zp(64,`app-pattern-diagram`,23),qc(),fD(65,Vn,1,1,`app-step-controls`,24)(66,Un,2,1,`p`,12),Ci(67,`div`,25),yD(68,Hn,6,3,`div`,26,mD),qc(),Ci(70,`div`,27)(71,`table`,28)(72,`caption`),uw(73),qc(),Ci(74,`thead`)(75,`tr`)(76,`th`,29),uw(77),qc(),Ci(78,`th`,29),uw(79),qc(),Ci(80,`th`,29),uw(81),qc()()(),Ci(82,`tbody`),yD(83,Wn,7,3,`tr`,null,gD),qc()()(),Ci(85,`div`,25)(86,`div`)(87,`h3`,19),uw(88),qc(),Ci(89,`ul`,30),yD(90,Jn,2,1,`li`,null,gD),qc()(),Ci(92,`div`)(93,`h3`,19),uw(94),qc(),Ci(95,`ul`,30),yD(96,Qn,2,1,`li`,null,gD),qc()(),Ci(98,`div`)(99,`h3`,19),uw(100),qc(),Ci(101,`ul`,30),yD(102,Kn,2,1,`li`,null,gD),qc()(),Ci(104,`div`)(105,`h3`,19),uw(106),qc(),Ci(107,`p`,31),uw(108),qc()()(),Ci(109,`details`,32)(110,`summary`),uw(111),qc(),zp(112,`app-lab-code`,33),qc()()()),n&2){let s=Ew(r.t()),i=r.info();Zv(),Gp(`guide`,r.guide),Zv(),Gp(`demo`,r.quick),Zv(),qp(`aria-label`,s.catalog),Zv(3),Yc(` `,s.search,` `),Zv(),Gp(`placeholder`,s.searchHint)(`value`,r.query()),Zv(2),Yc(` `,s.category,` `),Zv(2),Gp(`selected`,r.category()===`all`),Zv(),vh(s.all),Zv(),vD(r.categories),Zv(3),vh(s.results(r.found().length)),Zv(),vD(r.categories),Zv(2),hD(r.found().length?-1:19),Zv(),qp(`aria-label`,i.name),Zv(4),vh(s.categories[i.category]),Zv(2),vh(i.name),Zv(2),vh(r.i18n.t(i.summary)),Zv(3),vh(s.previous),Zv(2),vh(s.next),Zv(4),vh(s.problem),Zv(2),vh(r.i18n.t(i.problem)),Zv(3),vh(s.without),Zv(2),vh(r.i18n.t(i.without)),Zv(3),vh(s.with),Zv(2),vh(r.i18n.t(i.with)),Zv(2),vh(s.demo),Zv(2),vD(r.controls()),Zv(4),vD(r.actions()),Zv(3),vh(s.reset),Zv(),uh(`lab-hot`,r.quick.hot()===`diagram`),Zv(2),vh(s.diagram),Zv(),Gp(`diagram`,r.diagram())(`active`,r.active())(`previous`,r.previous())(`kinds`,s.kinds)(`label`,s.diagramAlt(i.name,r.activeName())),Zv(),hD(r.run()?65:66),Zv(2),uh(`lab-hot`,r.quick.hot()===`logs`),Zv(),vD(r.sides),Zv(2),uh(`lab-hot`,r.quick.hot()===`facts`),qp(`aria-label`,s.state),Zv(3),vh(s.state),Zv(4),vh(s.metric),Zv(2),vh(s.without),Zv(2),vh(s.with),Zv(2),vD(r.facts()),Zv(5),vh(s.pros),Zv(2),vD(i.pros),Zv(4),vh(s.cons),Zv(2),vD(i.cons),Zv(4),vh(s.uses),Zv(2),vD(i.uses),Zv(4),vh(s.avoid),Zv(2),vh(r.i18n.t(i.avoid)),Zv(3),vh(s.code),Zv(),Gp(`refs`,r.codeRefs())(`snippets`,r.snippets())}},dependencies:[v$2,de,T,at$1,j,Yt],styles:[`.dp-catalog[_ngcontent-%COMP%]{margin-bottom:20px}.dp-search[_ngcontent-%COMP%]{flex:1 1 220px}.dp-list[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 0;padding:0;list-style:none}.dp-item[_ngcontent-%COMP%]{min-height:34px;padding:5px 12px;border:1px solid var(--%NS%border-strong);border-radius:999px;background:var(--%NS%surface);color:var(--%NS%text);font-size:.86rem;cursor:pointer}.dp-item[_ngcontent-%COMP%]:hover{border-color:var(--%NS%accent)}.dp-head[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px}.dp-title[_ngcontent-%COMP%]{margin:0;font-size:1.5rem}.dp-summary[_ngcontent-%COMP%]{margin:4px 0 0;max-width:68ch}.dp-cards[_ngcontent-%COMP%]{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:12px}.dp-cards[_ngcontent-%COMP%] > div[_ngcontent-%COMP%]{padding:12px 14px;border:1px solid var(--%NS%border);border-top:3px solid var(--%NS%accent-2);border-radius:var(--%NS%radius-sm);background:var(--%NS%surface-2)}.dp-cards[_ngcontent-%COMP%]   .dp-bad[_ngcontent-%COMP%]{border-top-color:var(--%NS%danger)}.dp-cards[_ngcontent-%COMP%]   .dp-ok[_ngcontent-%COMP%]{border-top-color:var(--%NS%success)}.dp-cards[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{margin:6px 0 0;font-size:.9rem}.dp-check[_ngcontent-%COMP%]{display:flex;align-items:center;gap:8px;min-height:40px;font-size:.9rem}.dp-log[_ngcontent-%COMP%]{min-height:120px;padding:12px 14px;border:1px solid var(--%NS%border);border-left:4px solid var(--%NS%danger);border-radius:var(--%NS%radius-sm)}.dp-log-ok[_ngcontent-%COMP%]{border-left-color:var(--%NS%success)}.dp-log[_ngcontent-%COMP%]   ol[_ngcontent-%COMP%]{display:grid;gap:5px;margin:8px 0 0;padding:0;list-style:none;font-size:.88rem}.dp-log[_ngcontent-%COMP%]   li[_ngcontent-%COMP%]{display:flex;gap:8px;overflow-wrap:anywhere}.dp-mark[_ngcontent-%COMP%]{flex:none;width:14px;font-weight:700;color:var(--%NS%text-soft)}.dp-ok[_ngcontent-%COMP%]   .dp-mark[_ngcontent-%COMP%]{color:var(--%NS%success)}.dp-bad[_ngcontent-%COMP%]   .dp-mark[_ngcontent-%COMP%]{color:var(--%NS%danger)}.dp-avoid[_ngcontent-%COMP%]{margin:6px 0 0;font-size:.9rem}`]})}}return t})();export{Bo as DesignPatternsLabComponent};