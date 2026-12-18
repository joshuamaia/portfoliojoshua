import { L } from '../../../i18n/i18n';
import { CircuitBreaker, LruCache, rng } from '../architecture-lab/sim.parts';
import { PatternDemo, Step, edges, fact, money, node, note, step } from './pattern.model';

// #region snippet:saga-naive
export interface SagaStep {
  id: string;
  run(): void;
  compensate(): void;
}

/** Para no primeiro erro e deixa o que já foi feito pelo caminho */
export function checkoutNaive(steps: SagaStep[], failAt: string): string[] {
  const done: string[] = [];
  for (const s of steps) {
    if (s.id === failAt) return done;
    s.run();
    done.push(s.id);
  }
  return done;
}
// #endregion

// #region snippet:saga
export interface SagaResult {
  completed: boolean;
  done: string[];
  compensated: string[];
}

/** Orquestrador: em caso de falha, compensa os passos concluídos em ordem inversa */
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
}
// #endregion

const SAGA_STEPS: Record<string, { label: L; undo: L }> = {
  order: { label: { pt: 'Criar pedido', en: 'Create order' }, undo: { pt: 'Cancelar pedido', en: 'Cancel order' } },
  payment: { label: { pt: 'Cobrar pagamento', en: 'Charge payment' }, undo: { pt: 'Estornar pagamento', en: 'Refund payment' } },
  stock: { label: { pt: 'Reservar estoque', en: 'Reserve stock' }, undo: { pt: 'Liberar estoque', en: 'Release stock' } },
  shipping: { label: { pt: 'Agendar entrega', en: 'Schedule delivery' }, undo: { pt: 'Cancelar entrega', en: 'Cancel delivery' } },
};
const SAGA_IDS = Object.keys(SAGA_STEPS);

export function sagaDemo(): PatternDemo {
  const effects = () => Object.fromEntries(SAGA_IDS.map((i) => [i, 0])) as Record<string, number>;
  const naive = effects();
  const saga = effects();
  let naiveOk = 0;
  let sagaOk = 0;
  const steps = (store: Record<string, number>): SagaStep[] => SAGA_IDS.map((id) => ({ id, run: () => store[id]++, compensate: () => store[id]-- }));
  const orphans = (store: Record<string, number>, ok: number) => SAGA_IDS.reduce((s, i) => s + store[i] - ok, 0);
  return {
    controls: [
      {
        id: 'fail',
        kind: 'select',
        label: { pt: 'Falhar em', en: 'Fail at' },
        value: 'stock',
        options: [{ value: 'none', label: { pt: 'Nenhum passo', en: 'No step' } }, ...SAGA_IDS.map((i) => ({ value: i, label: SAGA_STEPS[i].label }))],
      },
    ],
    actions: [{ id: 'checkout', label: { pt: 'Executar checkout', en: 'Run checkout' } }],
    act(_, v) {
      const fail = v['fail'];
      const done = checkoutNaive(steps(naive), fail);
      const r = runSaga(steps(saga), fail);
      if (done.length === SAGA_IDS.length) naiveOk++;
      if (r.completed) sagaOk++;
      const failed = SAGA_STEPS[fail];
      return {
        without: [
          ...done.map((i) => note(`${SAGA_STEPS[i].label.pt}: ok`, `${SAGA_STEPS[i].label.en}: ok`)),
          ...(failed ? [note(`${failed.label.pt} falhou; ${done.length} passos ficaram sem desfazer`, `${failed.label.en} failed; ${done.length} steps were never undone`, done.length ? 'bad' : 'info')] : []),
        ],
        with: [
          ...r.done.map((i) => step(i, `${SAGA_STEPS[i].label.pt}: ok`, `${SAGA_STEPS[i].label.en}: ok`, 'ok')),
          ...(failed ? [step(fail, `${failed.label.pt} falhou`, `${failed.label.en} failed`, 'bad')] : []),
          ...r.compensated.map((i) => step(i, `Compensação: ${SAGA_STEPS[i].undo.pt}`, `Compensation: ${SAGA_STEPS[i].undo.en}`)),
          step('orchestrator', r.completed ? 'Saga concluída' : 'Saga desfeita: sistema consistente', r.completed ? 'Saga completed' : 'Saga rolled back: consistent system', 'ok'),
        ],
      };
    },
    facts: () => [
      fact('Checkouts concluídos', 'Completed checkouts', naiveOk, sagaOk),
      fact('Pagamentos cobrados', 'Charged payments', naive['payment'], saga['payment']),
      fact('Efeitos órfãos (sem checkout concluído)', 'Orphan effects (no completed checkout)', orphans(naive, naiveOk), orphans(saga, sagaOk)),
    ],
    diagram: () => ({
      nodes: [node('orchestrator', { pt: 'Orquestrador', en: 'Orchestrator' }, 'class', 1.3, 0), ...SAGA_IDS.map((id, i) => node(id, SAGA_STEPS[id].label, 'client', i * 0.95 - 0.1, 1.2))],
      edges: edges(...SAGA_IDS.map((i) => `orchestrator>${i}`)),
    }),
  };
}

// #region snippet:cqrs-naive
export interface SaleRow {
  customer: string;
  amount: number;
}

/** O mesmo modelo atende escrita e relatório: cada consulta percorre todas as vendas */
export function reportNaive(rows: SaleRow[], customer: string): { total: number; scanned: number } {
  let total = 0;
  for (const r of rows) if (r.customer === customer) total += r.amount;
  return { total, scanned: rows.length };
}
// #endregion

// #region snippet:cqrs
export class SalesWriteModel {
  readonly rows: SaleRow[] = [];
  readonly pending: SaleRow[] = [];

  /** Comando: valida a regra de negócio e registra a mudança para as projeções */
  registerSale(sale: SaleRow): void {
    if (sale.amount <= 0) throw new Error('invalid amount');
    this.rows.push(sale);
    this.pending.push(sale);
  }
}

export class SalesReadModel {
  private readonly totals = new Map<string, number>();

  /** Projeção: atualiza o modelo de leitura depois da escrita (consistência eventual) */
  project(events: SaleRow[]): number {
    const batch = events.splice(0);
    for (const e of batch) this.totals.set(e.customer, (this.totals.get(e.customer) ?? 0) + e.amount);
    return batch.length;
  }

  totalOf(customer: string): number {
    return this.totals.get(customer) ?? 0;
  }
}
// #endregion

export function cqrsDemo(): PatternDemo {
  const write = new SalesWriteModel();
  const read = new SalesReadModel();
  const naive: SaleRow[] = [];
  const names = ['Ana', 'Bruno', 'Carla'];
  const random = rng(7);
  const sell = (customer: string, amount: number) => {
    naive.push({ customer, amount });
    write.registerSale({ customer, amount });
  };
  for (let i = 0; i < 300; i++) sell(names[i % 3], 10 + Math.floor(random() * 90));
  read.project(write.pending);
  let last: [L, L, string, string] | null = null;
  return {
    controls: [
      { id: 'customer', kind: 'select', label: { pt: 'Cliente', en: 'Customer' }, value: 'Ana', options: names.map((n) => ({ value: n, label: n })) },
      { id: 'amount', kind: 'number', label: { pt: 'Valor da venda (R$)', en: 'Sale amount (R$)' }, value: '80', min: 1, max: 10000 },
    ],
    actions: [
      { id: 'sell', label: { pt: 'Comando: registrar venda', en: 'Command: register sale' } },
      { id: 'query', label: { pt: 'Consulta: total do cliente', en: "Query: customer's total" } },
      { id: 'project', label: { pt: 'Executar projeção', en: 'Run projection' } },
    ],
    act(action, v) {
      const c = v['customer'];
      if (action === 'sell') {
        sell(c, Number(v['amount']));
        return { without: [note('Venda gravada na única tabela', 'Sale stored in the single table')], with: [step('write', 'Modelo de escrita valida e grava', 'The write model validates and stores', 'ok'), step('events', `${write.pending.length} evento(s) à espera da projeção`, `${write.pending.length} event(s) waiting for the projection`)] };
      }
      if (action === 'project') {
        const n = read.project(write.pending);
        return { without: [note('Não há modelo de leitura separado', 'There is no separate read model')], with: [step('events', `${n} evento(s) aplicados`, `${n} event(s) applied`), step('read', 'Modelo de leitura atualizado', 'Read model up to date', 'ok')] };
      }
      const a = reportNaive(naive, c);
      const b = read.totalOf(c);
      const stale = a.total !== b;
      last = [money(a.total), money(b), String(a.scanned), '1'];
      return {
        without: [note(`Percorreu ${a.scanned} vendas para somar ${money(a.total).pt}`, `Scanned ${a.scanned} sales to sum ${money(a.total).en}`, 'bad')],
        with: [
          step('client', 'Consulta vai direto ao modelo de leitura', 'The query goes straight to the read model'),
          step('read', `1 registro lido: ${money(b).pt}`, `1 record read: ${money(b).en}`, 'ok'),
          ...(stale ? [step('events', 'Valor atrasado: há vendas ainda não projetadas (consistência eventual)', 'Stale value: some sales were not projected yet (eventual consistency)', 'bad')] : []),
        ],
      };
    },
    facts: () => [
      fact('Último total consultado', 'Last total queried', last ? last[0] : '—', last ? last[1] : '—'),
      fact('Registros lidos na consulta', 'Records read by the query', last ? last[2] : '—', last ? last[3] : '—'),
      fact('Eventos não projetados', 'Events not yet projected', { pt: 'não se aplica', en: 'not applicable' }, write.pending.length),
    ],
    diagram: () => ({
      nodes: [node('client', { pt: 'Cliente', en: 'Client' }, 'client', 0, 0.5), node('write', 'SalesWriteModel', 'class', 1.3, 0), node('events', { pt: 'Eventos', en: 'Events' }, 'store', 2.6, 0.5), node('read', 'SalesReadModel', 'class', 1.3, 1)],
      edges: edges('client>write', 'write>events', 'events>read', 'client>read'),
    }),
  };
}

// #region snippet:event-sourcing-naive
export class NaiveAccount {
  balance = 0; // só o valor atual: como se chegou até ele?
  deposit(v: number): void { this.balance += v; }
  withdraw(v: number): void { this.balance -= v; }
}
// #endregion

// #region snippet:event-sourcing
export interface AccountEvent {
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
    if (amount > this.balanceAt()) return false; // a regra usa o estado reconstruído
    this.append('withdrawn', amount);
    return true;
  }

  /** Estado = redução dos eventos até uma versão; os eventos nunca mudam */
  balanceAt(version = Infinity): number {
    return this.events
      .filter((e) => e.version <= version)
      .reduce((b, e) => (e.type === 'deposited' ? b + e.amount : b - e.amount), 0);
  }

  private append(type: AccountEvent['type'], amount: number): void {
    this.events.push({ version: this.events.length + 1, type, amount });
  }
}
// #endregion

export function eventSourcingDemo(): PatternDemo {
  const naive = new NaiveAccount();
  const account = new EventSourcedAccount();
  let rebuilt: { version: number; balance: number } | null = null;
  const EVENT: Record<AccountEvent['type'], L> = { deposited: { pt: 'depósito', en: 'deposit' }, withdrawn: { pt: 'saque', en: 'withdrawal' } };
  return {
    controls: [
      { id: 'amount', kind: 'number', label: { pt: 'Valor (R$)', en: 'Amount (R$)' }, value: '100', min: 1, max: 10000 },
      { id: 'version', kind: 'number', label: { pt: 'Reconstruir até a versão', en: 'Rebuild up to version' }, value: '1', min: 0, max: 50 },
    ],
    actions: [
      { id: 'deposit', label: { pt: 'Depositar', en: 'Deposit' } },
      { id: 'withdraw', label: { pt: 'Sacar', en: 'Withdraw' } },
      { id: 'rebuild', label: { pt: 'Reconstruir estado', en: 'Rebuild state' } },
    ],
    act(action, v) {
      const amount = Number(v['amount']);
      if (action === 'rebuild') {
        const version = Math.min(Number(v['version']), account.events.length);
        rebuilt = { version, balance: account.balanceAt(version) };
        return {
          without: [note('Impossível: só existe o saldo atual', 'Impossible: only the current balance exists', 'bad')],
          with: [...account.events.slice(0, version).map((e) => step('store', `v${e.version}: ${EVENT[e.type].pt} de ${money(e.amount).pt}`, `v${e.version}: ${EVENT[e.type].en} of ${money(e.amount).en}`)), step('state', `Saldo na versão ${version}: ${money(rebuilt.balance).pt}`, `Balance at version ${version}: ${money(rebuilt.balance).en}`, 'ok')],
        };
      }
      if (account.events.length >= 50) return { without: [note('Limite da demonstração', 'Demo limit')], with: [note('Limite de 50 eventos na demonstração: reinicie', 'Limit of 50 events in the demo: reset it')] };
      let ok = true;
      if (action === 'deposit') {
        naive.deposit(amount);
        account.deposit(amount);
      } else {
        naive.withdraw(amount);
        ok = account.withdraw(amount);
      }
      const last = account.events[account.events.length - 1];
      return {
        without: [note(`Saldo sobrescrito: ${money(naive.balance).pt}`, `Balance overwritten: ${money(naive.balance).en}`, naive.balance < 0 ? 'bad' : 'info')],
        with: ok
          ? [step('account', `Comando aceito: ${EVENT[last.type].pt}`, `Command accepted: ${EVENT[last.type].en}`), step('store', `Evento v${last.version} acrescentado`, `Event v${last.version} appended`, 'ok'), step('state', `Saldo: ${money(account.balanceAt()).pt}`, `Balance: ${money(account.balanceAt()).en}`)]
          : [step('account', 'Saldo insuficiente: nenhum evento gravado', 'Insufficient funds: no event stored', 'ok')],
      };
    },
    facts: () => [
      fact('Saldo', 'Balance', money(naive.balance), money(account.balanceAt())),
      fact('Histórico', 'History', { pt: 'não existe', en: 'none' }, account.events.map((e) => `${e.type === 'deposited' ? '+' : '−'}${e.amount}`).join(' ') || '—'),
      fact('Última reconstrução', 'Last rebuild', '—', rebuilt ? { pt: `v${rebuilt.version}: ${money(rebuilt.balance).pt}`, en: `v${rebuilt.version}: ${money(rebuilt.balance).en}` } : '—'),
    ],
    diagram: () => ({ nodes: [node('account', 'Account', 'class', 0, 0), node('store', { pt: `Eventos (${account.events.length})`, en: `Events (${account.events.length})` }, 'store', 1.3, 0), node('state', { pt: 'Estado', en: 'State' }, 'class', 2.6, 0)], edges: edges('account>store', 'store>state') }),
  };
}

// #region snippet:transactional-outbox-naive
export class Broker {
  up = true;
  readonly delivered: number[] = [];
  publish(id: number): void {
    if (!this.up) throw new Error('broker down');
    this.delivered.push(id);
  }
}

/** Duas escritas sem transação comum: se a segunda falhar, o evento se perde */
export function placeOrderNaive(orders: number[], broker: Broker, id: number): void {
  orders.push(id);
  broker.publish(id);
}
// #endregion

// #region snippet:transactional-outbox
export interface OutboxRow {
  id: number;
  attempts: number;
  sent: boolean;
}

export class OrderDatabase {
  orders: number[] = [];
  outbox: OutboxRow[] = [];

  /** Pedido e evento na mesma transação: ou os dois são gravados, ou nenhum */
  placeOrder(id: number): void {
    const orders = [...this.orders, id];
    const outbox = [...this.outbox, { id, attempts: 0, sent: false }];
    this.orders = orders;
    this.outbox = outbox;
  }
}

/** Publica o que está pendente; se a confirmação se perder, a linha é enviada de novo */
export function relay(db: OrderDatabase, broker: Broker, ackLost: boolean): number {
  let published = 0;
  for (const row of db.outbox.filter((r) => !r.sent)) {
    row.attempts++;
    try {
      broker.publish(row.id);
      published++;
      if (!ackLost) row.sent = true;
    } catch {
      break; // mantém a ordem: tenta de novo na próxima execução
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
}
// #endregion

export function outboxDemo(): PatternDemo {
  const naiveOrders: number[] = [];
  const naiveBroker = new Broker();
  const db = new OrderDatabase();
  const broker = new Broker();
  const consumer = new IdempotentConsumer();
  let next = 1;
  const pending = () => db.outbox.filter((r) => !r.sent).length;
  return {
    controls: [
      { id: 'down', kind: 'check', label: { pt: 'Broker fora do ar', en: 'Broker down' }, value: 'true' },
      { id: 'ack', kind: 'check', label: { pt: 'Perder a confirmação (gera duplicata)', en: 'Lose the acknowledgement (causes a duplicate)' }, value: 'false' },
    ],
    actions: [
      { id: 'order', label: { pt: 'Criar pedido', en: 'Place order' } },
      { id: 'relay', label: { pt: 'Executar relay', en: 'Run relay' } },
    ],
    act(action, v) {
      naiveBroker.up = broker.up = v['down'] !== 'true';
      if (action === 'order') {
        const id = next++;
        let lost = false;
        try { placeOrderNaive(naiveOrders, naiveBroker, id); } catch { lost = true; }
        db.placeOrder(id);
        return {
          without: [note(`Pedido ${id} gravado`, `Order ${id} stored`), lost ? note('Falha ao publicar: o evento se perdeu', 'Publishing failed: the event was lost', 'bad') : note('Evento publicado', 'Event published', 'ok')],
          with: [step('service', `Transação do pedido ${id}`, `Transaction for order ${id}`), step('db', 'Pedido e linha da outbox gravados juntos', 'Order and outbox row stored together', 'ok')],
        };
      }
      const from = broker.delivered.length;
      const had = pending();
      const n = relay(db, broker, v['ack'] === 'true');
      const dupBefore = consumer.duplicates;
      for (const id of broker.delivered.slice(from)) consumer.consume(id);
      const dups = consumer.duplicates - dupBefore;
      const steps: Step[] = [step('relay', had ? `${had} evento(s) pendentes` : 'Nada pendente', had ? `${had} pending event(s)` : 'Nothing pending')];
      if (had && !n) steps.push(step('broker', 'Broker fora do ar: a linha continua na outbox', 'Broker down: the row stays in the outbox', 'bad'));
      if (n) steps.push(step('broker', `${n} evento(s) publicados`, `${n} event(s) published`, 'ok'));
      if (n && v['ack'] === 'true') steps.push(step('relay', 'Confirmação perdida: serão reenviados', 'Acknowledgement lost: they will be resent', 'bad'));
      if (n) steps.push(step('consumer', dups ? `${dups} duplicata(s) descartadas pelo id` : 'Processado uma vez', dups ? `${dups} duplicate(s) discarded by id` : 'Processed once', 'ok'));
      return { without: [note('Não há o que reenviar: eventos perdidos não ficaram registrados', 'There is nothing to resend: lost events were not recorded', naiveOrders.length > naiveBroker.delivered.length ? 'bad' : 'info')], with: steps };
    },
    facts: () => [
      fact('Pedidos gravados', 'Orders stored', naiveOrders.length, db.orders.length),
      fact('Eventos perdidos', 'Lost events', naiveOrders.length - naiveBroker.delivered.length, 0),
      fact('Pendentes na outbox', 'Pending in the outbox', '—', pending()),
      fact('Processados / duplicatas descartadas', 'Processed / duplicates discarded', `${naiveBroker.delivered.length} / —`, `${consumer.processed} / ${consumer.duplicates}`),
    ],
    diagram: () => ({
      nodes: [node('service', 'OrderService', 'client', 0, 0), node('db', { pt: 'Banco: pedidos + outbox', en: 'DB: orders + outbox' }, 'store', 1.3, 0), node('relay', 'Relay', 'class', 2.6, 0), node('broker', 'Broker', 'store', 2.6, 1), node('consumer', { pt: 'Consumidor', en: 'Consumer' }, 'class', 1.3, 1)],
      edges: edges('service>db', 'db>relay', 'relay>broker', 'broker>consumer'),
    }),
  };
}

// #region snippet:circuit-breaker-naive
/** Toda chamada espera o timeout inteiro, mesmo com o serviço fora do ar há minutos */
export function callNaive(up: boolean): { ok: boolean; ms: number } {
  return up ? { ok: true, ms: 50 } : { ok: false, ms: 2000 };
}
// #endregion

// #region snippet:circuit-breaker
/** Usa o mesmo CircuitBreaker do Architecture Lab */
export function callProtected(breaker: CircuitBreaker, up: boolean, now: number): { ok: boolean; ms: number; blocked: boolean } {
  if (!breaker.allow(now)) return { ok: false, ms: 1, blocked: true }; // falha rápida: usa o fallback
  const ok = up;
  breaker.record(ok, now);
  return { ok, ms: ok ? 50 : 2000, blocked: false };
}
// #endregion

export function breakerDemo(): PatternDemo {
  const breaker = new CircuitBreaker({ window: 4, minCalls: 3, threshold: 0.5, openMs: 10000, halfOpenCalls: 1 });
  let now = 0;
  let naiveWait = 0;
  let wait = 0;
  let hits = [0, 0];
  return {
    controls: [{ id: 'down', kind: 'check', label: { pt: 'Serviço externo fora do ar', en: 'External service down' }, value: 'true' }],
    actions: [
      { id: 'call', label: { pt: 'Chamar serviço', en: 'Call service' } },
      { id: 'clock', label: { pt: 'Avançar 10 s', en: 'Advance 10 s' } },
    ],
    act(action, v) {
      if (action === 'clock') {
        now += 10000;
        const text = note(`Relógio simulado: ${now / 1000} s`, `Simulated clock: ${now / 1000} s`);
        return { without: [text], with: [text] };
      }
      const up = v['down'] !== 'true';
      const a = callNaive(up);
      naiveWait += a.ms;
      const before = breaker.state;
      const r = callProtected(breaker, up, now);
      wait += r.ms;
      hits = [hits[0] + 1, hits[1] + (r.blocked ? 0 : 1)];
      const steps: Step[] = [step('client', 'Chamada ao serviço', 'Calling the service')];
      if (r.blocked) steps.push(step('breaker', 'Circuito aberto: resposta de fallback em 1 ms', 'Circuit open: fallback answer in 1 ms', 'ok'));
      else {
        if (before === 'open') steps.push(step('breaker', 'Tempo de espera cumprido: meio-aberto, uma chamada de teste', 'Wait time elapsed: half-open, one trial call'));
        steps.push(step('service', r.ok ? 'Resposta em 50 ms' : 'Timeout após 2.000 ms', r.ok ? 'Answer in 50 ms' : 'Timeout after 2,000 ms', r.ok ? 'ok' : 'bad'));
        steps.push(step('breaker', `Estado: ${breaker.state}`, `State: ${breaker.state}`, breaker.state === 'closed' ? 'ok' : 'bad'));
      }
      return { without: [note(a.ok ? 'Resposta em 50 ms' : 'Timeout: 2.000 ms esperando', a.ok ? 'Answer in 50 ms' : 'Timeout: 2,000 ms waiting', a.ok ? 'ok' : 'bad')], with: steps };
    },
    facts: () => [
      fact('Tempo total esperando (simulado)', 'Total time waiting (simulated)', `${naiveWait} ms`, `${wait} ms`),
      fact('Chamadas que chegaram ao serviço', 'Calls that reached the service', hits[0], hits[1]),
      fact('Estado do circuito', 'Circuit state', '—', breaker.state),
    ],
    diagram: () => ({ nodes: [node('client', { pt: 'Cliente', en: 'Client' }, 'client', 0, 0), node('breaker', 'CircuitBreaker', 'class', 1.3, 0), node('service', { pt: 'Serviço externo', en: 'External service' }, 'store', 2.6, 0)], edges: edges('client>breaker', 'breaker>service') }),
  };
}

// #region snippet:retry-naive
/** Repete na hora: cinco tentativas em poucos milissegundos não dão tempo de recuperação */
export function retryNaive(call: (elapsed: number) => boolean, attempts: number): { ok: boolean; delays: number[] } {
  for (let i = 0; i < attempts; i++) if (call(0)) return { ok: true, delays: Array(i).fill(0) };
  return { ok: false, delays: Array(attempts - 1).fill(0) };
}
// #endregion

// #region snippet:retry
/** Espera exponencial com jitter: base × 2^n, sorteada entre metade e o valor cheio */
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
}
// #endregion

export function retryDemo(): PatternDemo {
  const random = rng(11);
  let ok = [0, 0];
  let last: string[] = [];
  let runs = 0;
  return {
    controls: [
      { id: 'outage', kind: 'number', label: { pt: 'Duração da instabilidade (ms)', en: 'Outage duration (ms)' }, value: '700', min: 0, max: 5000 },
      { id: 'attempts', kind: 'number', label: { pt: 'Tentativas', en: 'Attempts' }, value: '5', min: 1, max: 6 },
    ],
    actions: [{ id: 'call', label: { pt: 'Chamar com falha transitória', en: 'Call with a transient failure' } }],
    act(_, v) {
      const outage = Number(v['outage']);
      const attempts = Number(v['attempts']);
      const service = (elapsed: number) => elapsed >= outage;
      const a = retryNaive(service, attempts);
      const b = retryWithBackoff(service, attempts, random);
      runs++;
      ok = [ok[0] + Number(a.ok), ok[1] + Number(b.ok)];
      last = b.delays.map((d) => `${d} ms`);
      return {
        without: [note(`${a.delays.length + 1} tentativa(s) sem esperar`, `${a.delays.length + 1} attempt(s) with no wait`), note(a.ok ? 'Sucesso' : 'Todas falharam: a instabilidade ainda não tinha passado', a.ok ? 'Success' : 'All failed: the outage was not over yet', a.ok ? 'ok' : 'bad')],
        with: [
          step('client', 'Tentativa 1', 'Attempt 1'),
          ...b.delays.flatMap((d, i) => [step('policy', `Falhou: espera ${d} ms (teto ${200 * 2 ** i} ms)`, `Failed: waits ${d} ms (cap ${200 * 2 ** i} ms)`), step('service', `Tentativa ${i + 2}`, `Attempt ${i + 2}`)]),
          step('service', b.ok ? 'Sucesso' : 'Falha definitiva: é hora de desistir', b.ok ? 'Success' : 'Final failure: time to give up', b.ok ? 'ok' : 'bad'),
        ],
      };
    },
    facts: () => [fact('Sucessos / execuções', 'Successes / runs', `${ok[0]} / ${runs}`, `${ok[1]} / ${runs}`), fact('Esperas da última execução', 'Waits in the last run', '0 ms', last.join(', ') || '—')],
    diagram: () => ({ nodes: [node('client', { pt: 'Cliente', en: 'Client' }, 'client', 0, 0), node('policy', { pt: 'Política de retry', en: 'Retry policy' }, 'class', 1.3, 0), node('service', { pt: 'Serviço', en: 'Service' }, 'store', 2.6, 0)], edges: edges('client>policy', 'policy>service') }),
  };
}

// #region snippet:bulkhead-naive
/** Um único pool: chamadas lentas a um serviço ocupam todas as threads */
export function admitShared(slow: number, fast: number, threads: number): { slow: number; fast: number } {
  const slowIn = Math.min(slow, threads);
  return { slow: slowIn, fast: Math.min(fast, threads - slowIn) };
}
// #endregion

// #region snippet:bulkhead
export class Compartment {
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
}
// #endregion

export function bulkheadDemo(): PatternDemo {
  const threads = 10;
  let last: { shared: { slow: number; fast: number }; slow: Compartment; fast: Compartment; asked: number } | null = null;
  return {
    controls: [
      { id: 'slow', kind: 'number', label: { pt: 'Chamadas a pagamentos (lento)', en: 'Calls to payments (slow)' }, value: '12', min: 0, max: 50 },
      { id: 'fast', kind: 'number', label: { pt: 'Chamadas ao catálogo (saudável)', en: 'Calls to catalog (healthy)' }, value: '5', min: 0, max: 50 },
    ],
    actions: [{ id: 'load', label: { pt: 'Enviar carga simultânea', en: 'Send concurrent load' } }],
    act(_, v) {
      const slow = Number(v['slow']);
      const fast = Number(v['fast']);
      const shared = admitShared(slow, fast, threads);
      const pay = new Compartment('payments', threads / 2);
      const cat = new Compartment('catalog', threads / 2);
      for (let i = 0; i < slow; i++) pay.tryEnter();
      for (let i = 0; i < fast; i++) cat.tryEnter();
      last = { shared, slow: pay, fast: cat, asked: fast };
      const starved = shared.fast < Math.min(fast, threads / 2);
      return {
        without: [note(`Pagamentos ocupou ${shared.slow} de ${threads} threads`, `Payments took ${shared.slow} of ${threads} threads`, shared.slow > threads / 2 ? 'bad' : 'info'), note(`Catálogo atendeu ${shared.fast} de ${fast}`, `Catalog served ${shared.fast} of ${fast}`, starved ? 'bad' : 'ok')],
        with: [step('app', 'Cada dependência tem o próprio compartimento', 'Each dependency has its own compartment'), step('payments', `${pay.inUse} em uso, ${pay.rejected} rejeitadas na hora`, `${pay.inUse} in use, ${pay.rejected} rejected immediately`, pay.rejected ? 'bad' : 'ok'), step('catalog', `Catálogo atendeu ${cat.inUse} de ${fast}`, `Catalog served ${cat.inUse} of ${fast}`, 'ok')],
      };
    },
    facts: () => [
      fact('Threads', 'Threads', { pt: '10 compartilhadas', en: '10 shared' }, '5 + 5'),
      fact('Catálogo atendido', 'Catalog served', last ? `${last.shared.fast} / ${last.asked}` : '—', last ? `${last.fast.inUse} / ${last.asked}` : '—'),
      fact('Pagamentos em andamento', 'Payments in flight', last ? last.shared.slow : '—', last ? last.slow.inUse : '—'),
    ],
    diagram: () => ({ nodes: [node('app', { pt: 'Aplicação', en: 'Application' }, 'client', 0, 0.5), node('payments', { pt: 'Pool pagamentos (5)', en: 'Payments pool (5)' }, 'class', 1.5, 0), node('catalog', { pt: 'Pool catálogo (5)', en: 'Catalog pool (5)' }, 'class', 1.5, 1)], edges: edges('app>payments', 'app>catalog') }),
  };
}

// #region snippet:cache-aside-naive
export class PriceDatabase {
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
}
// #endregion

// #region snippet:cache-aside
/** A aplicação controla o cache: lê, preenche na falta e invalida ao escrever */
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
}
// #endregion

export function cacheAsideDemo(): PatternDemo {
  const naiveDb = new PriceDatabase();
  const db = new PriceDatabase();
  const service = new PriceService(db, new LruCache(2, 30000));
  let now = 0;
  return {
    controls: [{ id: 'id', kind: 'select', label: { pt: 'Produto', en: 'Product' }, value: '1', options: ['1', '2', '3'].map((i) => ({ value: i, label: `#${i}` })) }],
    actions: [
      { id: 'read', label: { pt: 'Ler preço', en: 'Read price' } },
      { id: 'write', label: { pt: 'Aumentar preço em 10', en: 'Raise the price by 10' } },
      { id: 'clock', label: { pt: 'Avançar 30 s (TTL)', en: 'Advance 30 s (TTL)' } },
    ],
    act(action, v) {
      const id = Number(v['id']);
      if (action === 'clock') {
        now += 30000;
        return { without: [note('Nada muda', 'Nothing changes')], with: [step('cache', 'Entradas antigas expiraram', 'Old entries expired')] };
      }
      if (action === 'write') {
        const price = priceNaive(naiveDb, id) + 10;
        naiveDb.reads--;
        naiveDb.write(id, price);
        service.update(id, price);
        return { without: [note(`Banco atualizado: ${price}`, `Database updated: ${price}`)], with: [step('db', `Banco atualizado: ${price}`, `Database updated: ${price}`), step('cache', 'Chave invalidada: a próxima leitura busca o valor novo', 'Key invalidated: the next read fetches the new value', 'ok')] };
      }
      const a = priceNaive(naiveDb, id);
      const b = service.get(id, now);
      return {
        without: [note(`Consulta ao banco: ${a}`, `Database query: ${a}`)],
        with: b.hit ? [step('app', `Pede o produto #${id}`, `Asks for product #${id}`), step('cache', `Hit: ${b.price}, sem tocar no banco`, `Hit: ${b.price}, without touching the database`, 'ok')] : [step('app', `Pede o produto #${id}`, `Asks for product #${id}`), step('cache', 'Miss', 'Miss', 'bad'), step('db', `Lê ${b.price} do banco`, `Reads ${b.price} from the database`), step('cache', 'Guarda no cache por 30 s', 'Stores it in the cache for 30 s', 'ok')],
      };
    },
    facts: () => [fact('Leituras no banco', 'Database reads', naiveDb.reads, db.reads), fact('Hits / misses', 'Hits / misses', '—', `${service.cache.hits} / ${service.cache.misses}`), fact('Entradas no cache (máx. 2, LRU)', 'Cache entries (max. 2, LRU)', '—', service.cache.size)],
    diagram: () => ({ nodes: [node('app', 'PriceService', 'class', 0, 0.5), node('cache', 'LruCache', 'store', 1.5, 0), node('db', { pt: 'Banco', en: 'Database' }, 'store', 1.5, 1)], edges: edges('app>cache', 'app>db') }),
  };
}
