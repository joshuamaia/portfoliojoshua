import { clearStoredPreferences, useLang } from '../../../testing/test-icons';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CircuitBreaker } from '../architecture-lab/sim.parts';
import { Broker, EventSourcedAccount, IdempotentConsumer, OrderDatabase, SalesReadModel, SalesWriteModel, callProtected, relay, retryWithBackoff, runSaga } from './architectural';
import { AppendCommand, Approver, Editor, Form, Order, PagedApi, PagedCollection, STRATEGIES, Subject, Tower, UpperCommand } from './behavioral';
import { BrazilFactory, Checkout, ConfigRegistry, EuropeFactory, ReportTemplate, RequestBuilder } from './creational';
import { DesignPatternsLabComponent } from './design-patterns-lab.component';
import { SNIPPETS } from './design-patterns-lab.snippets';
import { CATEGORIES, Run, Values } from './pattern.model';
import { PATTERNS, createDemo, searchPatterns } from './patterns.registry';
import { Box, CacheClient, CheckoutFacade, FlakyClient, LegacyPayments, LegacyPaymentsAdapter, MarkerStyleFactory, MetricsClient, Product, RetryClient, SalaryReportProxy, Shop } from './structural';

const bad = (r: Run['with']) => r.filter((s) => s.tone === 'bad').length;
function play(id: string, actions: [string, Values?][]) {
  const demo = createDemo(id);
  const base = Object.fromEntries(demo.controls.map((c) => [c.id, c.value]));
  return { demo, runs: actions.map(([a, v]) => demo.act(a, { ...base, ...v })) };
}
const factOf = (id: ReturnType<typeof play>, i: number) => id.demo.facts()[i];

describe('Design Patterns Lab: catálogo', () => {
  beforeEach(() => clearStoredPreferences());

  it('tem 30 padrões nas quatro categorias, com textos nos dois idiomas, Java e os dois trechos TypeScript', () => {
    expect(PATTERNS.length).toBe(30);
    expect(CATEGORIES.map((c) => PATTERNS.filter((p) => p.category === c).length)).toEqual([5, 7, 10, 8]);
    expect(new Set(PATTERNS.map((p) => p.id)).size).toBe(30);
    for (const p of PATTERNS) {
      for (const t of [p.summary, p.problem, p.without, p.with, p.avoid, ...p.pros, ...p.cons, ...p.uses]) {
        expect(t.pt.length).withContext(p.id).toBeGreaterThan(5);
        expect(t.en.length).withContext(p.id).toBeGreaterThan(5);
      }
      expect(p.java.length).withContext(p.id).toBeGreaterThan(100);
      expect(SNIPPETS[p.id]?.code).withContext(p.id).toBeTruthy();
      expect(SNIPPETS[`${p.id}-naive`]?.code).withContext(p.id).toBeTruthy();
    }
  });

  it('toda ação de toda demonstração produz registros nas duas versões, com nós que existem no diagrama', () => {
    for (const p of PATTERNS) {
      const demo = createDemo(p.id);
      const values = Object.fromEntries(demo.controls.map((c) => [c.id, c.value]));
      for (const round of [1, 2]) {
        for (const a of demo.actions) {
          const run = demo.act(a.id, values);
          expect(run.with.length).withContext(`${p.id}/${a.id}/${round}`).toBeGreaterThan(0);
          expect(run.without.length).withContext(`${p.id}/${a.id}/${round}`).toBeGreaterThan(0);
          const ids = demo.diagram().nodes.map((n) => n.id);
          for (const s of run.with) if (s.at) expect(ids).withContext(`${p.id}/${a.id}`).toContain(s.at);
          for (const s of [...run.with, ...run.without]) expect(s.text.pt && s.text.en).withContext(p.id).toBeTruthy();
        }
      }
      for (const e of demo.diagram().edges) {
        const ids = demo.diagram().nodes.map((n) => n.id);
        expect(ids).withContext(p.id).toContain(e.from);
        expect(ids).withContext(p.id).toContain(e.to);
      }
      expect(demo.facts().length).toBeGreaterThan(0);
    }
  });

  it('a busca ignora acentos e combina com a categoria', () => {
    expect(searchPatterns('saga', 'all').map((p) => p.id)).toEqual(['saga']);
    expect(searchPatterns('notificacoes', 'all').some((p) => p.id === 'bridge')).toBeTrue();
    expect(searchPatterns('', 'creational').length).toBe(5);
    expect(searchPatterns('saga', 'creational')).toEqual([]);
  });
});

describe('Design Patterns Lab: comportamento dos padrões', () => {
  beforeEach(() => clearStoredPreferences());

  it('criacionais: instância única, família coerente, validação no build e cópia independente', () => {
    ConfigRegistry.reset();
    expect(ConfigRegistry.get()).toBe(ConfigRegistry.get());
    expect(ConfigRegistry.created).toBe(1);
    expect(new Checkout(new BrazilFactory()).invoice(100)).toBe('BRL 117,00');
    expect(new Checkout(new EuropeFactory()).invoice(100)).toBe('EUR 121.00');
    expect(() => new RequestBuilder('GET', '/').withBody('x').build()).toThrowError();
    expect(new RequestBuilder('POST', '/').withTimeout(5).withRetries(2).build()).toEqual({ method: 'POST', url: '/', body: null, timeoutMs: 5, retries: 2 });
    const t = new ReportTemplate('a', ['x']);
    t.clone().filters.push('y');
    expect(t.filters).toEqual(['x']);
  });

  it('estruturais: conversão de unidade, recursão, composição de decorators, fachada com compensação, compartilhamento e proxy', () => {
    const legacy = new LegacyPayments();
    expect(new LegacyPaymentsAdapter(legacy).pay(12.34).approved).toBeTrue();
    expect(legacy.charged).toEqual([1234]);
    expect(new Box().add(new Product(10), new Box().add(new Product(5), new Box().add(new Product(1)))).total()).toBe(16);

    const base = new FlakyClient();
    const metrics = new MetricsClient(new CacheClient(new RetryClient(base)));
    expect(metrics.get('/')).toBe('200 OK');
    expect(metrics.get('/')).toBe('200 OK');
    expect(base.network).toBe(2);
    expect(metrics.calls).toBe(2);
    expect(() => new FlakyClient().get('/')).toThrowError();

    const shop = new Shop();
    const facade = new CheckoutFacade(shop);
    expect(facade.buy(false)).toBeFalse();
    expect(shop.stock).toBe(5);
    expect(facade.buy(true)).toBeTrue();
    expect([shop.stock, shop.charged, shop.shipments]).toEqual([4, 1, 1]);

    const styles = new MarkerStyleFactory();
    expect(styles.get('a')).toBe(styles.get('a'));
    expect(styles.size).toBe(1);

    const proxy = new SalaryReportProxy(() => ({ read: () => 'ok' }));
    expect(() => proxy.read('analyst')).toThrowError();
    expect(proxy.loads).toBe(0);
    proxy.read('manager');
    proxy.read('manager');
    expect(proxy.loads).toBe(1);
  });

  it('comportamentais: cadeia, desfazer/refazer, iteração preguiçosa, fila do mediador e memento', () => {
    const a = new Approver('A', 10);
    a.setNext(new Approver('B', 100));
    const visited: string[] = [];
    expect(a.handle(50, visited)).toBe('B');
    expect(visited).toEqual(['A', 'B']);
    expect(a.handle(500, [])).toBeNull();

    const e = new Editor();
    e.run(new AppendCommand('ab'));
    e.run(new UpperCommand());
    e.run(new AppendCommand('c'));
    expect(e.text).toBe('ABc');
    e.undo();
    e.undo();
    expect(e.text).toBe('ab');
    e.redo();
    expect(e.text).toBe('AB');
    e.run(new AppendCommand('!'));
    expect(e.redo()).toBeFalse();

    const api = new PagedApi(23, 5);
    expect([...new PagedCollection(api)].length).toBe(23);
    const lazy = new PagedApi(23, 5);
    for (const x of new PagedCollection(lazy)) if (x === 3) break;
    expect(lazy.requests).toBe(1);
    expect([...new PagedCollection(new PagedApi(10, 5))].length).toBe(10);

    const tower = new Tower();
    expect(tower.request('X')).toBe('cleared');
    expect(tower.request('Y')).toBe('queued');
    expect(tower.release()).toBe('Y');

    const form = new Form();
    const saved = form.save();
    form.data.limit = 1;
    form.restore(saved);
    expect(form.data.limit).toBe(1000);
  });

  it('Observer propaga a todos os inscritos e respeita o cancelamento', () => {
    const s = new Subject<number>();
    const got: string[] = [];
    s.subscribe('a', (n) => got.push(`a${n}`));
    const off = s.subscribe('b', (n) => got.push(`b${n}`));
    s.publish(1);
    off();
    s.publish(2);
    expect(got).toEqual(['a1', 'b1', 'a2']);
  });

  it('State aceita só transições válidas; a versão ingênua fica inconsistente', () => {
    const o = new Order();
    expect(o.fire('ship')).toBeFalse();
    expect(o.state.name).toBe('created');
    expect(['pay', 'ship', 'cancel', 'deliver'].map((x) => o.fire(x as 'pay'))).toEqual([true, true, false, true]);
    expect(o.state.name).toBe('delivered');
    const p = play('state', [['pay'], ['ship'], ['cancel']]);
    expect(factOf(p, 1).without).toEqual({ pt: 'não', en: 'no' });
    expect(STRATEGIES.find((s) => s.id === 'economy')!.cost(4, 600)).toBe(22);
  });

  it('Saga compensa em ordem inversa; a versão ingênua deixa efeitos órfãos', () => {
    const log: string[] = [];
    const steps = ['a', 'b', 'c'].map((id) => ({ id, run: () => log.push(id), compensate: () => log.push(`-${id}`) }));
    expect(runSaga(steps, 'c')).toEqual({ completed: false, done: ['a', 'b'], compensated: ['b', 'a'] });
    expect(log).toEqual(['a', 'b', '-b', '-a']);
    expect(runSaga(steps, 'none').completed).toBeTrue();
    const p = play('saga', [['checkout', { fail: 'stock' }], ['checkout', { fail: 'none' }]]);
    expect(factOf(p, 2)).toEqual(jasmine.objectContaining({ without: '2', with: '0' }));
  });

  it('CQRS atrasa a leitura até a projeção; Event Sourcing reconstrói qualquer versão', () => {
    const w = new SalesWriteModel();
    const r = new SalesReadModel();
    w.registerSale({ customer: 'x', amount: 10 });
    expect(r.totalOf('x')).toBe(0);
    expect(r.project(w.pending)).toBe(1);
    expect(r.totalOf('x')).toBe(10);
    expect(w.pending.length).toBe(0);
    expect(() => w.registerSale({ customer: 'x', amount: 0 })).toThrowError();

    const a = new EventSourcedAccount();
    a.deposit(100);
    expect(a.withdraw(30)).toBeTrue();
    expect(a.withdraw(500)).toBeFalse();
    expect([a.balanceAt(0), a.balanceAt(1), a.balanceAt(2), a.balanceAt()]).toEqual([0, 100, 70, 70]);
  });

  it('Outbox reenvia até confirmar, e o consumidor idempotente descarta a duplicata', () => {
    const db = new OrderDatabase();
    const broker = new Broker();
    const consumer = new IdempotentConsumer();
    db.placeOrder(1);
    broker.up = false;
    expect(relay(db, broker, false)).toBe(0);
    expect(db.outbox[0]).toEqual({ id: 1, attempts: 1, sent: false });
    broker.up = true;
    relay(db, broker, true);
    relay(db, broker, false);
    expect(relay(db, broker, false)).toBe(0);
    broker.delivered.forEach((id) => consumer.consume(id));
    expect([consumer.processed, consumer.duplicates]).toEqual([1, 1]);
  });

  it('Circuit Breaker abre, responde rápido e se recupera; Retry espera cada vez mais', () => {
    const b = new CircuitBreaker({ window: 4, minCalls: 3, threshold: 0.5, openMs: 1000, halfOpenCalls: 1 });
    for (let i = 0; i < 3; i++) callProtected(b, false, 0);
    expect(callProtected(b, true, 500).blocked).toBeTrue();
    expect(callProtected(b, true, 1500).ok).toBeTrue();
    expect(b.state).toBe('closed');
    const r = retryWithBackoff((t) => t >= 700, 5, () => 1);
    expect(r).toEqual({ ok: true, delays: [200, 400, 800] });
    expect(retryWithBackoff(() => false, 3, () => 0)).toEqual({ ok: false, delays: [100, 200] });
  });

  it('os cenários padrão mostram o problema na versão ingênua e não na versão com o padrão', () => {
    const cases: [string, [string, Values?][]][] = [
      ['factory-method', [['preview', { kind: 'push' }]]], ['abstract-factory', [['invoice']]], ['builder', [['build']]], ['prototype', [['clone'], ['edit']]], ['adapter', [['pay']]],
      ['bridge', [['send', { channel: 'Sms' }]]], ['composite', [['box'], ['box'], ['box'], ['total']]], ['flyweight', [['create']]], ['iterator', [['all']]], ['observer', [['subscribe'], ['publish']]],
      ['template-method', [['import']]], ['visitor', [['visit']]], ['bulkhead', [['load']]], ['cqrs', [['query']]],
    ];
    for (const [id, actions] of cases) {
      const last = play(id, actions).runs.at(-1)!;
      if (id !== 'bulkhead') expect(bad(last.with)).withContext(id).toBe(0);
      expect(bad(last.without)).withContext(id).toBeGreaterThan(0);
    }
  });
});

describe('DesignPatternsLabComponent', () => {
  let fixture: ComponentFixture<DesignPatternsLabComponent>;
  const el = () => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    clearStoredPreferences();
    localStorage.removeItem('engPlayground:v1:design-patterns:pattern');
    await TestBed.configureTestingModule({ imports: [DesignPatternsLabComponent], providers: [provideRouter([])] }).compileComponents();
    fixture = TestBed.createComponent(DesignPatternsLabComponent);
    fixture.detectChanges();
  });

  it('executa uma ação, mostra os dois registros, reinicia e troca de idioma', () => {
    const c = fixture.componentInstance;
    c.act('quote');
    c.player.finish();
    fixture.detectChanges();
    expect(el().querySelectorAll('.dp-log li').length).toBe(4);
    expect(el().textContent).toContain('Frete: R$');
    useLang('en');
    fixture.detectChanges();
    expect(el().textContent).toContain('Freight: R$');
    c.reset();
    fixture.detectChanges();
    expect(el().querySelectorAll('.dp-log li').length).toBe(0);
  });

  it('pesquisa, seleciona, guarda a escolha e limita números fora da faixa', () => {
    const c = fixture.componentInstance;
    c.query.set('compensa');
    fixture.detectChanges();
    expect(el().querySelectorAll('.dp-item').length).toBeGreaterThan(0);
    c.select('flyweight');
    expect(localStorage.getItem('engPlayground:v1:design-patterns:pattern')).toBe('"flyweight"');
    c.setValue(c.controls()[0], '999999');
    expect(c.values()['count']).toBe('5000');
    c.setValue(c.controls()[0], 'abc');
    expect(c.values()['count']).toBe('1000');
    c.move(1);
    expect(c.id()).toBe('proxy');
  });
});
