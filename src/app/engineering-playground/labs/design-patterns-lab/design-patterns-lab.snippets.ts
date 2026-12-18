// Arquivo gerado por scripts/generate-snippets.mjs a partir dos marcadores
// "#region snippet:<id>" do código-fonte. Não editar manualmente.

export const SNIPPETS: Record<string, { file: string; code: string }> = {
  "saga-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/architectural.ts",
    "code": "export interface SagaStep {\n  id: string;\n  run(): void;\n  compensate(): void;\n}\n\n/** Para no primeiro erro e deixa o que já foi feito pelo caminho */\nexport function checkoutNaive(steps: SagaStep[], failAt: string): string[] {\n  const done: string[] = [];\n  for (const s of steps) {\n    if (s.id === failAt) return done;\n    s.run();\n    done.push(s.id);\n  }\n  return done;\n}"
  },
  "saga": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/architectural.ts",
    "code": "export interface SagaResult {\n  completed: boolean;\n  done: string[];\n  compensated: string[];\n}\n\n/** Orquestrador: em caso de falha, compensa os passos concluídos em ordem inversa */\nexport function runSaga(steps: SagaStep[], failAt: string): SagaResult {\n  const done: SagaStep[] = [];\n  for (const s of steps) {\n    if (s.id === failAt) {\n      const compensated = [...done].reverse();\n      for (const c of compensated) c.compensate();\n      return { completed: false, done: done.map((d) => d.id), compensated: compensated.map((d) => d.id) };\n    }\n    s.run();\n    done.push(s);\n  }\n  return { completed: true, done: done.map((d) => d.id), compensated: [] };\n}"
  },
  "cqrs-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/architectural.ts",
    "code": "export interface SaleRow {\n  customer: string;\n  amount: number;\n}\n\n/** O mesmo modelo atende escrita e relatório: cada consulta percorre todas as vendas */\nexport function reportNaive(rows: SaleRow[], customer: string): { total: number; scanned: number } {\n  let total = 0;\n  for (const r of rows) if (r.customer === customer) total += r.amount;\n  return { total, scanned: rows.length };\n}"
  },
  "cqrs": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/architectural.ts",
    "code": "export class SalesWriteModel {\n  readonly rows: SaleRow[] = [];\n  readonly pending: SaleRow[] = [];\n\n  /** Comando: valida a regra de negócio e registra a mudança para as projeções */\n  registerSale(sale: SaleRow): void {\n    if (sale.amount <= 0) throw new Error('invalid amount');\n    this.rows.push(sale);\n    this.pending.push(sale);\n  }\n}\n\nexport class SalesReadModel {\n  private readonly totals = new Map<string, number>();\n\n  /** Projeção: atualiza o modelo de leitura depois da escrita (consistência eventual) */\n  project(events: SaleRow[]): number {\n    const batch = events.splice(0);\n    for (const e of batch) this.totals.set(e.customer, (this.totals.get(e.customer) ?? 0) + e.amount);\n    return batch.length;\n  }\n\n  totalOf(customer: string): number {\n    return this.totals.get(customer) ?? 0;\n  }\n}"
  },
  "event-sourcing-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/architectural.ts",
    "code": "export class NaiveAccount {\n  balance = 0; // só o valor atual: como se chegou até ele?\n  deposit(v: number): void { this.balance += v; }\n  withdraw(v: number): void { this.balance -= v; }\n}"
  },
  "event-sourcing": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/architectural.ts",
    "code": "export interface AccountEvent {\n  version: number;\n  type: 'deposited' | 'withdrawn';\n  amount: number;\n}\n\nexport class EventSourcedAccount {\n  readonly events: AccountEvent[] = [];\n\n  deposit(amount: number): void {\n    this.append('deposited', amount);\n  }\n\n  withdraw(amount: number): boolean {\n    if (amount > this.balanceAt()) return false; // a regra usa o estado reconstruído\n    this.append('withdrawn', amount);\n    return true;\n  }\n\n  /** Estado = redução dos eventos até uma versão; os eventos nunca mudam */\n  balanceAt(version = Infinity): number {\n    return this.events\n      .filter((e) => e.version <= version)\n      .reduce((b, e) => (e.type === 'deposited' ? b + e.amount : b - e.amount), 0);\n  }\n\n  private append(type: AccountEvent['type'], amount: number): void {\n    this.events.push({ version: this.events.length + 1, type, amount });\n  }\n}"
  },
  "transactional-outbox-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/architectural.ts",
    "code": "export class Broker {\n  up = true;\n  readonly delivered: number[] = [];\n  publish(id: number): void {\n    if (!this.up) throw new Error('broker down');\n    this.delivered.push(id);\n  }\n}\n\n/** Duas escritas sem transação comum: se a segunda falhar, o evento se perde */\nexport function placeOrderNaive(orders: number[], broker: Broker, id: number): void {\n  orders.push(id);\n  broker.publish(id);\n}"
  },
  "transactional-outbox": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/architectural.ts",
    "code": "export interface OutboxRow {\n  id: number;\n  attempts: number;\n  sent: boolean;\n}\n\nexport class OrderDatabase {\n  orders: number[] = [];\n  outbox: OutboxRow[] = [];\n\n  /** Pedido e evento na mesma transação: ou os dois são gravados, ou nenhum */\n  placeOrder(id: number): void {\n    const orders = [...this.orders, id];\n    const outbox = [...this.outbox, { id, attempts: 0, sent: false }];\n    this.orders = orders;\n    this.outbox = outbox;\n  }\n}\n\n/** Publica o que está pendente; se a confirmação se perder, a linha é enviada de novo */\nexport function relay(db: OrderDatabase, broker: Broker, ackLost: boolean): number {\n  let published = 0;\n  for (const row of db.outbox.filter((r) => !r.sent)) {\n    row.attempts++;\n    try {\n      broker.publish(row.id);\n      published++;\n      if (!ackLost) row.sent = true;\n    } catch {\n      break; // mantém a ordem: tenta de novo na próxima execução\n    }\n  }\n  return published;\n}\n\n/** Entrega \"pelo menos uma vez\" exige um consumidor idempotente */\nexport class IdempotentConsumer {\n  private readonly seen = new Set<number>();\n  processed = 0;\n  duplicates = 0;\n\n  consume(id: number): void {\n    if (this.seen.has(id)) {\n      this.duplicates++;\n      return;\n    }\n    this.seen.add(id);\n    this.processed++;\n  }\n}"
  },
  "circuit-breaker-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/architectural.ts",
    "code": "/** Toda chamada espera o timeout inteiro, mesmo com o serviço fora do ar há minutos */\nexport function callNaive(up: boolean): { ok: boolean; ms: number } {\n  return up ? { ok: true, ms: 50 } : { ok: false, ms: 2000 };\n}"
  },
  "circuit-breaker": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/architectural.ts",
    "code": "/** Usa o mesmo CircuitBreaker do Architecture Lab */\nexport function callProtected(breaker: CircuitBreaker, up: boolean, now: number): { ok: boolean; ms: number; blocked: boolean } {\n  if (!breaker.allow(now)) return { ok: false, ms: 1, blocked: true }; // falha rápida: usa o fallback\n  const ok = up;\n  breaker.record(ok, now);\n  return { ok, ms: ok ? 50 : 2000, blocked: false };\n}"
  },
  "retry-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/architectural.ts",
    "code": "/** Repete na hora: cinco tentativas em poucos milissegundos não dão tempo de recuperação */\nexport function retryNaive(call: (elapsed: number) => boolean, attempts: number): { ok: boolean; delays: number[] } {\n  for (let i = 0; i < attempts; i++) if (call(0)) return { ok: true, delays: Array(i).fill(0) };\n  return { ok: false, delays: Array(attempts - 1).fill(0) };\n}"
  },
  "retry": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/architectural.ts",
    "code": "/** Espera exponencial com jitter: base × 2^n, sorteada entre metade e o valor cheio */\nexport function retryWithBackoff(\n  call: (elapsed: number) => boolean,\n  attempts: number,\n  random: () => number,\n  baseMs = 200,\n): { ok: boolean; delays: number[] } {\n  const delays: number[] = [];\n  let elapsed = 0;\n  for (let i = 0; i < attempts; i++) {\n    if (call(elapsed)) return { ok: true, delays };\n    if (i === attempts - 1) break;\n    const cap = baseMs * 2 ** i;\n    const delay = Math.round(cap / 2 + (random() * cap) / 2);\n    delays.push(delay);\n    elapsed += delay;\n  }\n  return { ok: false, delays };\n}"
  },
  "bulkhead-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/architectural.ts",
    "code": "/** Um único pool: chamadas lentas a um serviço ocupam todas as threads */\nexport function admitShared(slow: number, fast: number, threads: number): { slow: number; fast: number } {\n  const slowIn = Math.min(slow, threads);\n  return { slow: slowIn, fast: Math.min(fast, threads - slowIn) };\n}"
  },
  "bulkhead": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/architectural.ts",
    "code": "export class Compartment {\n  private used = 0;\n  rejected = 0;\n  constructor(readonly name: string, readonly capacity: number) {}\n\n  tryEnter(): boolean {\n    if (this.used >= this.capacity) {\n      this.rejected++;\n      return false;\n    }\n    this.used++;\n    return true;\n  }\n  get inUse(): number {\n    return this.used;\n  }\n}"
  },
  "cache-aside-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/architectural.ts",
    "code": "export class PriceDatabase {\n  reads = 0;\n  private readonly prices = new Map<number, number>([[1, 100], [2, 200], [3, 300]]);\n  read(id: number): number {\n    this.reads++;\n    return this.prices.get(id)!;\n  }\n  write(id: number, price: number): void {\n    this.prices.set(id, price);\n  }\n}\n\n/** Sem cache: toda leitura vai ao banco */\nexport function priceNaive(db: PriceDatabase, id: number): number {\n  return db.read(id);\n}"
  },
  "cache-aside": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/architectural.ts",
    "code": "/** A aplicação controla o cache: lê, preenche na falta e invalida ao escrever */\nexport class PriceService {\n  private readonly values = new Map<number, number>();\n\n  constructor(private readonly db: PriceDatabase, readonly cache: LruCache) {}\n\n  get(id: number, now: number): { price: number; hit: boolean } {\n    if (this.cache.get(id, now)) return { price: this.values.get(id)!, hit: true };\n    const price = this.db.read(id);\n    this.values.set(id, price);\n    this.cache.set(id, now);\n    return { price, hit: false };\n  }\n\n  update(id: number, price: number): void {\n    this.db.write(id, price);\n    this.values.delete(id);\n    this.cache.delete(id);\n  }\n}"
  },
  "chain-of-responsibility-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts",
    "code": "export function approverNaive(amount: number): string {\n  if (amount <= 1000) return 'Analyst';\n  else if (amount <= 10000) return 'Manager'; // e se o gerente estiver de férias?\n  else return 'Director';\n}"
  },
  "chain-of-responsibility": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts",
    "code": "export class Approver {\n  private next: Approver | null = null;\n\n  constructor(readonly name: string, private readonly limit: number) {}\n\n  setNext(next: Approver): Approver {\n    this.next = next;\n    return next;\n  }\n\n  /** Resolve ou passa adiante; `visited` registra o caminho percorrido */\n  handle(amount: number, visited: string[]): string | null {\n    visited.push(this.name);\n    if (amount <= this.limit) return this.name;\n    return this.next ? this.next.handle(amount, visited) : null;\n  }\n}"
  },
  "command-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts",
    "code": "export class NaiveEditor {\n  text = '';\n  private previous = '';\n\n  append(s: string): void { this.previous = this.text; this.text += s; }\n  upper(): void { this.previous = this.text; this.text = this.text.toUpperCase(); }\n  /** Só guarda um estado anterior: o segundo \"desfazer\" não funciona */\n  undo(): void { this.text = this.previous; }\n}"
  },
  "command": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts",
    "code": "export interface Command {\n  execute(text: string): string;\n  undo(text: string): string;\n}\n\nexport class AppendCommand implements Command {\n  constructor(private readonly suffix: string) {}\n  execute(text: string): string { return text + this.suffix; }\n  undo(text: string): string { return text.slice(0, text.length - this.suffix.length); }\n}\n\nexport class UpperCommand implements Command {\n  private before = '';\n  execute(text: string): string { this.before = text; return text.toUpperCase(); }\n  undo(): string { return this.before; }\n}\n\nexport class Editor {\n  text = '';\n  readonly done: Command[] = [];\n  readonly undone: Command[] = [];\n\n  run(command: Command): void {\n    this.text = command.execute(this.text);\n    this.done.push(command);\n    this.undone.length = 0; // uma ação nova invalida o \"refazer\"\n  }\n\n  undo(): boolean {\n    const command = this.done.pop();\n    if (!command) return false;\n    this.text = command.undo(this.text);\n    this.undone.push(command);\n    return true;\n  }\n\n  redo(): boolean {\n    const command = this.undone.pop();\n    if (!command) return false;\n    this.text = command.execute(this.text);\n    this.done.push(command);\n    return true;\n  }\n}"
  },
  "iterator-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts",
    "code": "export class PagedApi {\n  requests = 0;\n  constructor(readonly total: number, readonly pageSize: number) {}\n\n  page(index: number): number[] {\n    this.requests++;\n    const start = index * this.pageSize;\n    return Array.from({ length: Math.max(0, Math.min(this.pageSize, this.total - start)) }, (_, i) => start + i + 1);\n  }\n}\n\n/** O cliente faz a conta das páginas (e perde a última, incompleta) */\nexport function readAllNaive(api: PagedApi): number[] {\n  const out: number[] = [];\n  const pages = Math.floor(api.total / api.pageSize);\n  for (let i = 0; i < pages; i++) out.push(...api.page(i));\n  return out;\n}"
  },
  "iterator": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts",
    "code": "export class PagedCollection implements Iterable<number> {\n  constructor(private readonly api: PagedApi) {}\n\n  /** Busca a próxima página só quando o consumidor pede mais um item */\n  *[Symbol.iterator](): Iterator<number> {\n    for (let i = 0; ; i++) {\n      const items = this.api.page(i);\n      yield* items;\n      if (items.length < this.api.pageSize) return;\n    }\n  }\n}"
  },
  "mediator-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts",
    "code": "/** Cada avião conhece todos os outros e pergunta a um por um */\nexport class NaivePlane {\n  landing = false;\n  messages = 0;\n  readonly others: NaivePlane[] = [];\n\n  requestLanding(): boolean {\n    this.messages += this.others.length;\n    if (this.others.some((p) => p.landing)) return false; // precisa tentar de novo sozinho\n    return (this.landing = true);\n  }\n}"
  },
  "mediator": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts",
    "code": "export class Tower {\n  current: string | null = null;\n  readonly queue: string[] = [];\n  messages = 0;\n\n  /** Os aviões só falam com a torre; ela decide e organiza a fila */\n  request(plane: string): 'cleared' | 'queued' {\n    this.messages++;\n    if (!this.current || this.current === plane) {\n      this.current = plane;\n      return 'cleared';\n    }\n    if (!this.queue.includes(plane)) this.queue.push(plane);\n    return 'queued';\n  }\n\n  release(): string | null {\n    this.messages++;\n    return (this.current = this.queue.shift() ?? null);\n  }\n}"
  },
  "memento-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts",
    "code": "export class NaiveForm {\n  data = { name: 'Ana', limit: 1000 };\n  private saved = this.data;\n\n  save(): void { this.saved = this.data; } // guarda a referência, não o conteúdo\n  restore(): void { this.data = this.saved; }\n}"
  },
  "memento": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts",
    "code": "/** O memento é opaco para quem o guarda: só o próprio formulário lê o conteúdo */\nexport class FormMemento {\n  constructor(private readonly state: { name: string; limit: number }) {}\n  open(): { name: string; limit: number } {\n    return { ...this.state };\n  }\n}\n\nexport class Form {\n  data = { name: 'Ana', limit: 1000 };\n  save(): FormMemento { return new FormMemento({ ...this.data }); }\n  restore(memento: FormMemento): void { this.data = memento.open(); }\n}"
  },
  "observer-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts",
    "code": "/** Quem publica conhece e chama cada interessado: um novo exige mudar esta classe */\nexport class NaiveCatalog {\n  setPrice(price: number, email: (p: number) => void, search: (p: number) => void): void {\n    email(price);\n    search(price);\n  }\n}"
  },
  "observer": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts",
    "code": "export type Listener<T> = (event: T) => void;\n\nexport class Subject<T> {\n  private readonly listeners = new Map<string, Listener<T>>();\n\n  subscribe(id: string, listener: Listener<T>): () => void {\n    this.listeners.set(id, listener);\n    return () => this.listeners.delete(id);\n  }\n\n  publish(event: T): void {\n    for (const listener of this.listeners.values()) listener(event);\n  }\n\n  get ids(): string[] {\n    return [...this.listeners.keys()];\n  }\n}"
  },
  "state-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts",
    "code": "/** Três booleanos permitem 8 combinações; só algumas fazem sentido */\nexport class NaiveOrder {\n  paid = false;\n  shipped = false;\n  cancelled = false;\n\n  pay(): void { this.paid = true; }\n  ship(): void { this.shipped = true; }\n  deliver(): void { /* esqueceram de verificar o envio */ }\n  cancel(): void { this.cancelled = true; }\n}"
  },
  "state": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts",
    "code": "export type OrderEvent = 'pay' | 'ship' | 'deliver' | 'cancel';\n\nexport interface OrderState {\n  readonly name: string;\n  /** Próximo estado para cada evento aceito; ausente = transição inválida */\n  readonly on: Partial<Record<OrderEvent, () => OrderState>>;\n}\n\nexport const created: OrderState = { name: 'created', on: { pay: () => paid, cancel: () => cancelled } };\nexport const paid: OrderState = { name: 'paid', on: { ship: () => shipped, cancel: () => cancelled } };\nexport const shipped: OrderState = { name: 'shipped', on: { deliver: () => delivered } };\nexport const delivered: OrderState = { name: 'delivered', on: {} };\nexport const cancelled: OrderState = { name: 'cancelled', on: {} };\n\nexport class Order {\n  state: OrderState = created;\n\n  fire(event: OrderEvent): boolean {\n    const next = this.state.on[event];\n    if (!next) return false;\n    this.state = next();\n    return true;\n  }\n}"
  },
  "strategy-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts",
    "code": "export function freightNaive(kind: string, kg: number, km: number): number {\n  if (kind === 'economy') return 8 + kg * 0.5 + km * 0.02;\n  else if (kind === 'express') return 20 + kg * 1.2 + km * 0.05;\n  else if (kind === 'pickup') return 0;\n  return NaN;\n}\n\n/** A lista de opções vive separada dos cálculos; \"pickup\" ficou de fora */\nexport const NAIVE_KINDS = ['economy', 'express'];"
  },
  "strategy": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts",
    "code": "export interface FreightStrategy {\n  readonly id: string;\n  cost(kg: number, km: number): number;\n}\n\nexport const STRATEGIES: readonly FreightStrategy[] = [\n  { id: 'economy', cost: (kg, km) => 8 + kg * 0.5 + km * 0.02 },\n  { id: 'express', cost: (kg, km) => 20 + kg * 1.2 + km * 0.05 },\n  { id: 'pickup', cost: () => 0 },\n];\n\nexport class FreightCalculator {\n  constructor(private strategy: FreightStrategy) {}\n  use(strategy: FreightStrategy): void {\n    this.strategy = strategy;\n  }\n  quote(kg: number, km: number): number {\n    return this.strategy.cost(kg, km);\n  }\n}"
  },
  "template-method-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts",
    "code": "export function importCsvNaive(raw: string): number[] {\n  const rows = raw.split(';').map(Number);\n  return rows.filter((n) => Number.isFinite(n) && n > 0);\n}\n\nexport function importJsonNaive(raw: string): number[] {\n  return JSON.parse(raw) as number[]; // copiaram a função e a validação ficou para trás\n}"
  },
  "template-method": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts",
    "code": "export abstract class Importer {\n  /** O esqueleto é fixo: nenhuma subclasse consegue pular a validação */\n  import(raw: string): number[] {\n    return this.parse(raw).filter((n) => this.isValid(n));\n  }\n\n  protected abstract parse(raw: string): number[];\n\n  private isValid(n: number): boolean {\n    return Number.isFinite(n) && n > 0;\n  }\n}\n\nexport class CsvImporter extends Importer {\n  protected parse(raw: string): number[] {\n    return raw.split(';').map(Number);\n  }\n}\n\nexport class JsonImporter extends Importer {\n  protected parse(raw: string): number[] {\n    return JSON.parse(raw) as number[];\n  }\n}"
  },
  "visitor-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts",
    "code": "export function taxNaive(item: object): number {\n  if (item instanceof Goods) return item.price * 0.17;\n  if (item instanceof Service) return item.hours * item.rate * 0.05;\n  return 0; // Subscription não foi tratada: imposto zero, sem aviso\n}"
  },
  "visitor": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/behavioral.ts",
    "code": "export interface ItemVisitor<R> {\n  goods(item: Goods): R;\n  service(item: Service): R;\n  subscription(item: Subscription): R; // tipo novo? o compilador cobra todos os visitantes\n}\n\nexport class Goods {\n  constructor(readonly price: number) {}\n  accept<R>(v: ItemVisitor<R>): R { return v.goods(this); }\n}\n\nexport class Service {\n  constructor(readonly hours: number, readonly rate: number) {}\n  accept<R>(v: ItemVisitor<R>): R { return v.service(this); }\n}\n\nexport class Subscription {\n  constructor(readonly months: number, readonly monthly: number) {}\n  accept<R>(v: ItemVisitor<R>): R { return v.subscription(this); }\n}\n\nexport const taxVisitor: ItemVisitor<number> = {\n  goods: (i) => i.price * 0.17,\n  service: (i) => i.hours * i.rate * 0.05,\n  subscription: (i) => i.months * i.monthly * 0.1,\n};\n\nexport const totalVisitor: ItemVisitor<number> = {\n  goods: (i) => i.price,\n  service: (i) => i.hours * i.rate,\n  subscription: (i) => i.months * i.monthly,\n};"
  },
  "singleton-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/creational.ts",
    "code": "export class AppConfig {\n  static created = 0;\n  timeout = 10;\n\n  constructor() {\n    AppConfig.created++; // cada módulo lê e mantém a sua cópia\n  }\n}"
  },
  "singleton": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/creational.ts",
    "code": "export class ConfigRegistry {\n  private static instance: ConfigRegistry | null = null;\n  static created = 0;\n  timeout = 10;\n\n  private constructor() {\n    ConfigRegistry.created++;\n  }\n\n  static get(): ConfigRegistry {\n    return (this.instance ??= new ConfigRegistry());\n  }\n\n  /** Estado global atrapalha testes: é preciso um jeito explícito de zerá-lo */\n  static reset(): void {\n    this.instance = null;\n    this.created = 0;\n  }\n}"
  },
  "factory-method-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/creational.ts",
    "code": "export function sendNaive(kind: string, text: string): string {\n  switch (kind) {\n    case 'email': return `E-mail: ${text}`;\n    case 'sms': return `SMS: ${text.slice(0, 20)}`;\n    case 'push': return `Push: ${text.slice(0, 40)}`;\n    default: throw new Error(kind);\n  }\n}\n\nexport function previewNaive(kind: string, text: string): string {\n  switch (kind) { // o mesmo switch, repetido: \"push\" foi esquecido aqui\n    case 'email': return `E-mail: ${text}`;\n    case 'sms': return `SMS: ${text.slice(0, 20)}`;\n    default: throw new Error(kind);\n  }\n}"
  },
  "factory-method": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/creational.ts",
    "code": "export interface Channel {\n  readonly name: string;\n  render(text: string): string;\n}\n\nexport abstract class Notifier {\n  /** Factory Method: a subclasse decide qual canal criar */\n  protected abstract createChannel(): Channel;\n\n  preview(text: string): string {\n    return this.createChannel().render(text);\n  }\n}\n\nexport class EmailNotifier extends Notifier {\n  protected createChannel(): Channel {\n    return { name: 'EmailChannel', render: (t) => `E-mail: ${t}` };\n  }\n}\n\nexport class SmsNotifier extends Notifier {\n  protected createChannel(): Channel {\n    return { name: 'SmsChannel', render: (t) => `SMS: ${t.slice(0, 20)}` };\n  }\n}\n\nexport class PushNotifier extends Notifier {\n  protected createChannel(): Channel {\n    return { name: 'PushChannel', render: (t) => `Push: ${t.slice(0, 40)}` };\n  }\n}"
  },
  "abstract-factory-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/creational.ts",
    "code": "export class NaiveCheckout {\n  private tax = (v: number) => v * 0.17;\n  private format = (v: number) => `BRL ${v.toFixed(2).replace('.', ',')}`;\n\n  setRegion(region: string): void {\n    this.tax = region === 'eu' ? (v) => v * 0.21 : (v) => v * 0.17;\n    // faltou trocar this.format: nada obriga a mudar a família inteira\n  }\n\n  invoice(total: number): string {\n    return this.format(total + this.tax(total));\n  }\n}"
  },
  "abstract-factory": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/creational.ts",
    "code": "export interface RegionFactory {\n  createTax(): (value: number) => number;\n  createFormatter(): (value: number) => string;\n}\n\nexport class BrazilFactory implements RegionFactory {\n  createTax = () => (v: number) => v * 0.17;\n  createFormatter = () => (v: number) => `BRL ${v.toFixed(2).replace('.', ',')}`;\n}\n\nexport class EuropeFactory implements RegionFactory {\n  createTax = () => (v: number) => v * 0.21;\n  createFormatter = () => (v: number) => `EUR ${v.toFixed(2)}`;\n}\n\nexport class Checkout {\n  constructor(private readonly factory: RegionFactory) {}\n\n  invoice(total: number): string {\n    const tax = this.factory.createTax();\n    const format = this.factory.createFormatter();\n    return format(total + tax(total));\n  }\n}"
  },
  "builder-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/creational.ts",
    "code": "export class NaiveRequest {\n  // Seis parâmetros posicionais: trocar dois números de lugar compila sem erro\n  constructor(\n    readonly method: string,\n    readonly url: string,\n    readonly body: string | null,\n    readonly timeoutMs: number,\n    readonly retries: number,\n    readonly gzip: boolean,\n  ) {}\n}"
  },
  "builder": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/creational.ts",
    "code": "export interface HttpRequest {\n  readonly method: string;\n  readonly url: string;\n  readonly body: string | null;\n  readonly timeoutMs: number;\n  readonly retries: number;\n}\n\nexport class RequestBuilder {\n  private body: string | null = null;\n  private timeoutMs = 2000;\n  private retries = 0;\n\n  constructor(private readonly method: string, private readonly url: string) {}\n\n  withBody(body: string): this { this.body = body; return this; }\n  withTimeout(ms: number): this { this.timeoutMs = ms; return this; }\n  withRetries(n: number): this { this.retries = n; return this; }\n\n  build(): HttpRequest {\n    if (this.method === 'GET' && this.body !== null) throw new Error('GET does not accept a body');\n    const { method, url, body, timeoutMs, retries } = this;\n    return Object.freeze({ method, url, body, timeoutMs, retries });\n  }\n}"
  },
  "prototype-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/creational.ts",
    "code": "export interface ReportData {\n  title: string;\n  filters: string[];\n}\n\n/** \"Copia\" só a referência do objeto interno: as duas variáveis dividem os mesmos filtros */\nexport function copyNaive(source: ReportData): ReportData {\n  return { ...source };\n}"
  },
  "prototype": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/creational.ts",
    "code": "export class ReportTemplate {\n  constructor(public title: string, public filters: string[]) {}\n\n  /** O próprio objeto sabe se copiar, inclusive as partes internas */\n  clone(): ReportTemplate {\n    return new ReportTemplate(this.title, [...this.filters]);\n  }\n}"
  },
  "adapter-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/structural.ts",
    "code": "/** Biblioteca legada: recebe CENTAVOS e responde com um código em texto */\nexport class LegacyPayments {\n  readonly charged: number[] = [];\n\n  executar(centavos: number): string {\n    this.charged.push(centavos);\n    return centavos > 0 ? 'COD:00' : 'COD:99';\n  }\n}\n\nexport function payNaive(legacy: LegacyPayments, reais: number): boolean {\n  // Unidade errada e comparação com \"OK\", que a biblioteca nunca devolve\n  return legacy.executar(reais) === 'OK';\n}"
  },
  "adapter": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/structural.ts",
    "code": "export interface PaymentGateway {\n  pay(reais: number): { approved: boolean };\n}\n\nexport class LegacyPaymentsAdapter implements PaymentGateway {\n  constructor(private readonly legacy: LegacyPayments) {}\n\n  pay(reais: number): { approved: boolean } {\n    const code = this.legacy.executar(Math.round(reais * 100));\n    return { approved: code === 'COD:00' };\n  }\n}"
  },
  "bridge-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/structural.ts",
    "code": "/** Uma classe por combinação: tipos × canais */\nexport const BRIDGE_NAIVE: Record<string, (text: string) => string> = {\n  AlertByEmail: (t) => `E-mail: [!] ${t}`,\n  AlertBySlack: (t) => `Slack: [!] ${t}`,\n  ReportByEmail: (t) => `E-mail: ${t} (PDF)`,\n  ReportBySlack: (t) => `Slack: ${t} (PDF)`,\n  // AlertBySms e ReportBySms ainda não existem\n};"
  },
  "bridge": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/structural.ts",
    "code": "export interface Transport {\n  deliver(text: string): string;\n}\n\nexport const TRANSPORTS: Record<string, Transport> = {\n  Email: { deliver: (t) => `E-mail: ${t}` },\n  Slack: { deliver: (t) => `Slack: ${t}` },\n  Sms: { deliver: (t) => `SMS: ${t}` },\n};\n\nexport abstract class Message {\n  constructor(protected readonly transport: Transport) {}\n  abstract send(text: string): string;\n}\n\nexport class Alert extends Message {\n  send(text: string): string {\n    return this.transport.deliver(`[!] ${text}`);\n  }\n}\n\nexport class Report extends Message {\n  send(text: string): string {\n    return this.transport.deliver(`${text} (PDF)`);\n  }\n}"
  },
  "composite-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/structural.ts",
    "code": "export interface NaiveItem {\n  price: number;\n  content?: NaiveItem[];\n}\n\n/** Soma só o primeiro nível: caixas dentro de caixas são ignoradas */\nexport function totalNaive(items: NaiveItem[]): number {\n  let total = 0;\n  for (const item of items) {\n    total += item.price;\n    for (const inner of item.content ?? []) total += inner.price;\n  }\n  return total;\n}"
  },
  "composite": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/structural.ts",
    "code": "export interface OrderPart {\n  total(): number;\n}\n\nexport class Product implements OrderPart {\n  constructor(private readonly price: number) {}\n  total(): number {\n    return this.price;\n  }\n}\n\nexport class Box implements OrderPart {\n  private readonly parts: OrderPart[] = [];\n  add(...parts: OrderPart[]): this {\n    this.parts.push(...parts);\n    return this;\n  }\n  /** Folha ou caixa, a chamada é a mesma: a recursão percorre qualquer profundidade */\n  total(): number {\n    return this.parts.reduce((sum, p) => sum + p.total(), 0);\n  }\n}"
  },
  "decorator-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/structural.ts",
    "code": "/** Um comportamento novo = mais um parâmetro e mais um if em todos os caminhos */\nexport function fetchNaive(get: () => string, cache: Map<string, string>, useCache: boolean, retry: boolean): string {\n  if (useCache && cache.has('/rates')) return cache.get('/rates')!;\n  let body: string;\n  if (retry) {\n    try { body = get(); } catch { body = get(); }\n  } else {\n    body = get();\n  }\n  if (useCache) cache.set('/rates', body);\n  return body;\n}"
  },
  "decorator": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/structural.ts",
    "code": "export interface HttpClient {\n  get(url: string): string;\n}\n\nexport class RetryClient implements HttpClient {\n  constructor(private readonly inner: HttpClient) {}\n  get(url: string): string {\n    try { return this.inner.get(url); } catch { return this.inner.get(url); }\n  }\n}\n\nexport class CacheClient implements HttpClient {\n  private readonly entries = new Map<string, string>();\n  constructor(private readonly inner: HttpClient) {}\n  get(url: string): string {\n    const cached = this.entries.get(url);\n    if (cached !== undefined) return cached;\n    const body = this.inner.get(url);\n    this.entries.set(url, body);\n    return body;\n  }\n}\n\nexport class MetricsClient implements HttpClient {\n  calls = 0;\n  constructor(private readonly inner: HttpClient) {}\n  get(url: string): string {\n    this.calls++;\n    return this.inner.get(url);\n  }\n}"
  },
  "facade-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/structural.ts",
    "code": "export class Shop {\n  stock = 5;\n  charged = 0;\n  shipments = 0;\n\n  reserve(): void { this.stock--; }\n  release(): void { this.stock++; }\n  charge(ok: boolean): void { if (!ok) throw new Error('declined'); this.charged++; }\n  ship(): void { this.shipments++; }\n}\n\n/** Cada tela repete a sequência; esta esqueceu de devolver o estoque quando o pagamento falha */\nexport function buyNaive(shop: Shop, cardOk: boolean): void {\n  shop.reserve();\n  shop.charge(cardOk);\n  shop.ship();\n}"
  },
  "facade": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/structural.ts",
    "code": "export class CheckoutFacade {\n  constructor(private readonly shop: Shop) {}\n\n  /** Uma operação simples esconde a ordem e o tratamento de falhas dos subsistemas */\n  buy(cardOk: boolean): boolean {\n    this.shop.reserve();\n    try {\n      this.shop.charge(cardOk);\n    } catch {\n      this.shop.release();\n      return false;\n    }\n    this.shop.ship();\n    return true;\n  }\n}"
  },
  "flyweight-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/structural.ts",
    "code": "export class HeavyMarker {\n  readonly icon = new Uint8Array(1024); // uma textura por marcador\n  constructor(readonly x: number, readonly y: number, readonly kind: string) {}\n}"
  },
  "flyweight": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/structural.ts",
    "code": "/** Estado intrínseco (compartilhado): o mesmo para todos os marcadores do tipo */\nexport class MarkerStyle {\n  readonly icon = new Uint8Array(1024);\n  constructor(readonly kind: string) {}\n}\n\nexport class MarkerStyleFactory {\n  private readonly styles = new Map<string, MarkerStyle>();\n  get(kind: string): MarkerStyle {\n    let style = this.styles.get(kind);\n    if (!style) this.styles.set(kind, (style = new MarkerStyle(kind)));\n    return style;\n  }\n  get size(): number {\n    return this.styles.size;\n  }\n}\n\n/** Estado extrínseco (posição) fica em cada marcador */\nexport interface Marker {\n  x: number;\n  y: number;\n  style: MarkerStyle;\n}"
  },
  "proxy-naive": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/structural.ts",
    "code": "export class SalaryReport {\n  static loads = 0;\n  constructor() {\n    SalaryReport.loads++; // consulta pesada, feita ao abrir a tela\n  }\n  read(): string {\n    return 'R$ 1.234.567';\n  }\n}\n\nexport function openNaive(_role: string): string {\n  return new SalaryReport().read(); // ninguém confere o perfil\n}"
  },
  "proxy": {
    "file": "src/app/engineering-playground/labs/design-patterns-lab/structural.ts",
    "code": "export class SalaryReportProxy {\n  private real: { read(): string } | null = null;\n  loads = 0;\n\n  constructor(private readonly create: () => { read(): string }) {}\n\n  read(role: string): string {\n    if (role !== 'manager') throw new Error('forbidden'); // proxy de proteção\n    if (!this.real) { // proxy virtual: só carrega quando é preciso\n      this.real = this.create();\n      this.loads++;\n    }\n    return this.real.read();\n  }\n}"
  },
  "step-player": {
    "file": "src/app/engineering-playground/shared/step-player.ts",
    "code": "/**\n * Reprodutor de passos: aplica, no ritmo escolhido, os passos já calculados por um algoritmo real.\n * Executar, pausar, continuar, avançar um passo, reiniciar e velocidade. O tempo de animação é\n * medido à parte (só enquanto toca), separado do tempo do algoritmo.\n */\nexport class StepPlayer {\n  readonly index = signal(0);\n  readonly total = signal(0);\n  readonly playing = signal(false);\n  /** Passos por segundo */\n  readonly speed = signal(30);\n  readonly animationMs = signal(0);\n  readonly done = computed(() => this.total() > 0 && this.index() >= this.total());\n  readonly started = computed(() => this.index() > 0);\n\n  private frame = 0;\n  private last = 0;\n  private carry = 0;\n\n  constructor(\n    /** Aplica o passo de número i (0-based) */\n    private readonly apply: (i: number) => void,\n    destroyRef: DestroyRef,\n    private readonly onFinish: () => void = () => {},\n  ) {\n    destroyRef.onDestroy(() => cancelAnimationFrame(this.frame));\n  }\n\n  /** Novo conjunto de passos (o estado visual deve ser restaurado por quem chama) */\n  load(total: number): void {\n    this.pause();\n    this.total.set(total);\n    this.index.set(0);\n    this.animationMs.set(0);\n    this.carry = 0;\n  }\n\n  play(): void {\n    if (this.playing() || this.done()) return;\n    if (prefersReducedMotion()) return this.finish();\n    this.playing.set(true);\n    this.last = performance.now();\n    const tick = (now: number) => {\n      const dt = Math.min(now - this.last, 250);\n      this.last = now;\n      this.animationMs.update((ms) => ms + dt);\n      this.carry += (dt * this.speed()) / 1000;\n      while (this.carry >= 1 && this.index() < this.total()) {\n        this.carry--;\n        this.step();\n      }\n      if (this.done()) {\n        this.playing.set(false);\n        this.onFinish();\n        return;\n      }\n      this.frame = requestAnimationFrame(tick);\n    };\n    this.frame = requestAnimationFrame(tick);\n  }\n\n  pause(): void {\n    cancelAnimationFrame(this.frame);\n    this.playing.set(false);\n  }\n\n  /** Avança um passo (pausa a reprodução) */\n  stepOnce(): void {\n    this.pause();\n    this.step();\n    if (this.done()) this.onFinish();\n  }\n\n  /** Aplica todos os passos restantes de uma vez */\n  finish(): void {\n    this.pause();\n    while (this.index() < this.total()) this.step();\n    this.onFinish();\n  }\n\n  private step(): void {\n    const i = this.index();\n    if (i >= this.total()) return;\n    this.apply(i);\n    this.index.set(i + 1);\n  }\n}"
  }
};
