import { clearStoredPreferences } from '../../../testing/test-icons';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import initSqlJs, { SqlJsStatic } from 'sql.js';
import { LAB_STORAGE_PREFIX } from '../../shared/lab-storage.service';
import { SqlPlaygroundComponent } from './sql-playground.component';
import { SNIPPETS } from './sql-playground.snippets';
import { SqlClient, SqlClientError } from './sql.client';
import { MAX_ROWS, ROW_SCAN_CAP, ResultSet, compareResults, createDatabase, execute, readSchema } from './sql.engine';
import { CHALLENGES, EXAMPLES, commentedSolution, solutionSql } from './sql.exercises';
import { highlightSql } from './sql.highlight';
import { SqlRequest, SqlResponse } from './sql.messages';
import { CUSTOMER_COUNT, ORDER_COUNT, seedSql } from './sql.seed';

const set = (columns: string[], rows: (string | number | null)[][]): ResultSet => ({ columns, rows, total: rows.length, truncated: false });

describe('SQL Playground — dados, destaque e comparação (sem WebAssembly)', () => {
  // Idioma e preferências salvos por outras suítes não podem vazar para cá
  beforeEach(() => clearStoredPreferences());

  it('o seed é determinístico e usa apenas e-mails do domínio reservado example.com', () => {
    const a = seedSql();
    expect(a).toBe(seedSql());
    expect(seedSql(7)).not.toBe(a);
    const emails = a.match(/[\w.]+@[\w.]+/g) ?? [];
    expect(emails.length).toBe(CUSTOMER_COUNT);
    expect(emails.every((e) => e.endsWith('@example.com'))).toBeTrue();
  });

  it('destaque de sintaxe preserva o texto e classifica os tokens', () => {
    const sql = "-- total\nSELECT COUNT(*), name FROM t WHERE x = 'it''s' AND n > 2.5 /* fim */";
    const tokens = highlightSql(sql);
    expect(tokens.map((t) => t.text).join('')).toBe(sql);
    const kind = (text: string) => tokens.find((t) => t.text.includes(text))?.kind;
    expect(kind('-- total')).toBe('comment');
    expect(kind('SELECT')).toBe('keyword');
    expect(kind('COUNT')).toBe('function');
    expect(kind("'it''s'")).toBe('string');
    expect(kind('2.5')).toBe('number');
    expect(kind('/* fim */')).toBe('comment');
    // "count" sem parênteses é identificador comum; string não fechada continua sendo string
    expect(highlightSql('SELECT count FROM t').find((t) => t.text.includes('count'))?.kind).toBe('plain');
    const open = highlightSql("SELECT 'abc");
    expect(open[open.length - 1]).toEqual({ kind: 'string', text: "'abc" });
  });

  it('comparação ignora nomes de colunas, respeita a ordem só quando exigido e tolera ponto flutuante', () => {
    const expected = set(['a', 'b'], [[1, 'x'], [2, 'y']]);
    expect(compareResults(set(['p', 'q'], [[1, 'x'], [2, 'y']]), expected, true)).toEqual({ ok: true });
    expect(compareResults(set(['a', 'b'], [[2, 'y'], [1, 'x']]), expected, false)).toEqual({ ok: true });
    expect(compareResults(set(['a', 'b'], [[2, 'y'], [1, 'x']]), expected, true)).toEqual({ ok: false, reason: 'order' });
    expect(compareResults(set(['a'], [[1], [2]]), expected, false)).toEqual({ ok: false, reason: 'columns', expected: 2, got: 1 });
    expect(compareResults(set(['a', 'b'], [[1, 'x']]), expected, false)).toEqual({ ok: false, reason: 'rows', expected: 2, got: 1 });
    expect(compareResults(set(['a', 'b'], [[1, 'x'], [2, 'z']]), expected, false)).toEqual({ ok: false, reason: 'values' });
    expect(compareResults(undefined, expected, false)).toEqual({ ok: false, reason: 'noResult' });
    expect(compareResults(set(['v'], [[0.1 + 0.2]]), set(['v'], [[0.3]]), true)).toEqual({ ok: true });
    // NULL ≠ texto 'NULL'; número ≠ texto com o mesmo valor
    expect(compareResults(set(['v'], [[null]]), set(['v'], [['NULL']]), true).ok).toBeFalse();
    expect(compareResults(set(['v'], [['1']]), set(['v'], [[1]]), true).ok).toBeFalse();
  });

  it('há ao menos 20 exemplos e 15 desafios, com ids únicos e os três níveis', () => {
    expect(EXAMPLES.length).toBeGreaterThanOrEqual(20);
    expect(CHALLENGES.length).toBeGreaterThanOrEqual(15);
    expect(new Set(EXAMPLES.map((e) => e.id)).size).toBe(EXAMPLES.length);
    expect(new Set(CHALLENGES.map((c) => c.id)).size).toBe(CHALLENGES.length);
    for (const lv of ['basic', 'intermediate', 'advanced']) {
      expect(EXAMPLES.filter((e) => e.level === lv).length).withContext(lv).toBeGreaterThanOrEqual(5);
      expect(CHALLENGES.filter((c) => c.level === lv).length).withContext(lv).toBeGreaterThanOrEqual(5);
    }
    const c = CHALLENGES[0];
    expect(commentedSolution(c, (l) => l.en)).toContain('-- Only the two requested columns');
    expect(solutionSql(c)).not.toContain('--');
  });
});

describe('SQL Playground — SQLite real (sql.js / WebAssembly)', () => {
  // Idioma e preferências salvos por outras suítes não podem vazar para cá
  beforeEach(() => clearStoredPreferences());

  let SQL: SqlJsStatic;
  beforeAll(async () => {
    SQL = await initSqlJs({ locateFile: () => '/assets/sqljs/sql-wasm-browser.wasm' });
  });

  it('cria o banco com as 7 tabelas, chaves estrangeiras e lacunas intencionais', () => {
    const db = createDatabase(SQL);
    const schema = readSchema(db);
    expect(schema.map((t) => t.name).sort()).toEqual(['categories', 'customers', 'inventory', 'order_items', 'orders', 'payments', 'products']);
    const orders = schema.find((t) => t.name === 'orders')!;
    expect(orders.rows).toBe(ORDER_COUNT);
    expect(orders.foreignKeys).toEqual([{ from: 'customer_id', table: 'customers', to: 'id' }]);
    expect(orders.columns.find((c) => c.name === 'id')!.pk).toBeTrue();
    const one = (sql: string) => execute(db, sql).sets[0].rows[0][0];
    expect(one('SELECT COUNT(*) FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)')).toBeGreaterThan(0);
    expect(one("SELECT COUNT(*) FROM payments WHERE status = 'refused'")).toBeGreaterThan(0);
    expect(execute(db, 'PRAGMA foreign_key_check').sets.reduce((n, s) => n + s.total, 0)).toBe(0);
    db.close();
  });

  it('impõe as chaves estrangeiras e as restrições CHECK', () => {
    const db = createDatabase(SQL);
    expect(() => execute(db, "INSERT INTO orders (customer_id, order_date, status) VALUES (999, '2025-01-01', 'paid')")).toThrowError(/FOREIGN KEY/);
    expect(() => execute(db, "UPDATE orders SET status = 'lost' WHERE id = 1")).toThrowError(/CHECK/);
    db.close();
  });

  it('limita as linhas exibidas, para de contar no teto e conta só linhas alteradas por DML', () => {
    const db = createDatabase(SQL);
    const big = execute(db, 'WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n LIMIT 1200) SELECT x FROM n').sets[0];
    expect(big.rows.length).toBe(MAX_ROWS);
    expect(big.total).toBe(1200);
    expect(big.truncated).toBeTrue();
    const huge = execute(db, `WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM n LIMIT ${ROW_SCAN_CAP + 50}) SELECT x FROM n`).sets[0];
    expect(huge.total).toBe(ROW_SCAN_CAP);
    const dml = execute(db, 'UPDATE products SET price = price + 1 WHERE category_id = 7; CREATE VIEW v AS SELECT 1; SELECT COUNT(*) FROM v;');
    expect(dml.statements).toBe(3);
    expect(dml.changes).toBe(5);
    expect(dml.sets.length).toBe(1);
    expect(() => execute(db, 'SELECT 1;'.repeat(3000))).toThrowError(/20000/);
    db.close();
  });

  it('todos os exemplos executam (o de integridade falha de propósito; o infinito é pulado)', () => {
    for (const ex of EXAMPLES) {
      if (ex.id === 'endless') continue;
      const db = createDatabase(SQL);
      if (ex.id === 'fk-error') expect(() => execute(db, ex.sql)).withContext(ex.id).toThrowError(/FOREIGN KEY/);
      else expect(execute(db, ex.sql).sets.length).withContext(ex.id).toBeGreaterThan(0);
      db.close();
    }
  });

  it('cada desafio tem solução com resultado não vazio, validada contra si mesma e rejeitando uma resposta errada', () => {
    for (const c of CHALLENGES) {
      const db = createDatabase(SQL);
      const expected = execute(db, solutionSql(c)).sets.at(-1)!;
      expect(expected.total).withContext(c.id).toBeGreaterThan(0);
      expect(compareResults(execute(db, solutionSql(c)).sets.at(-1), expected, c.ordered)).withContext(c.id).toEqual({ ok: true });
      const wrong = execute(db, 'SELECT 1 AS x').sets[0];
      expect(compareResults(wrong, expected, c.ordered).ok).withContext(c.id).toBeFalse();
      db.close();
    }
  });

  it('aceita soluções alternativas equivalentes', () => {
    const db = createDatabase(SQL);
    const check = (id: string, sql: string) => {
      const c = CHALLENGES.find((x) => x.id === id)!;
      return compareResults(execute(db, sql).sets.at(-1), execute(db, solutionSql(c)).sets.at(-1)!, c.ordered);
    };
    expect(check('no-orders', 'SELECT name FROM customers WHERE id NOT IN (SELECT customer_id FROM orders)')).toEqual({ ok: true });
    expect(check('never-sold', 'SELECT p.name FROM products p LEFT JOIN order_items i ON i.product_id = p.id WHERE i.order_id IS NULL')).toEqual({ ok: true });
    expect(check('top5', 'SELECT name, price FROM products ORDER BY price ASC LIMIT 5').ok).toBeFalse();
    db.close();
  });
});

/** Worker falso: responde só quando o teste mandar */
class FakeWorker {
  onmessage: ((e: MessageEvent<SqlResponse>) => void) | null = null;
  onerror: ((e: ErrorEvent) => void) | null = null;
  posted: SqlRequest[] = [];
  terminated = false;
  postMessage(msg: SqlRequest) {
    this.posted.push(msg);
  }
  terminate() {
    this.terminated = true;
  }
  reply(res: SqlResponse) {
    this.onmessage?.({ data: res } as MessageEvent<SqlResponse>);
  }
}

describe('SQL Playground — cliente do worker', () => {
  // Idioma e preferências salvos por outras suítes não podem vazar para cá
  beforeEach(() => clearStoredPreferences());

  let workers: FakeWorker[];
  let client: SqlClient;
  beforeEach(() => {
    jasmine.clock().install();
    workers = [];
    client = new SqlClient(() => {
      const w = new FakeWorker();
      workers.push(w);
      return w as unknown as Worker;
    });
  });
  afterEach(() => jasmine.clock().uninstall());

  it('entrega a resposta à requisição certa e ignora respostas antigas', async () => {
    const p = client.request({ type: 'init' });
    const w = workers[0];
    w.reply({ id: 999, type: 'error', message: 'stale' });
    expect(client.busy).toBeTrue();
    w.reply({ id: w.posted[0].id, type: 'ready', schema: [], ms: 1 });
    expect((await p).type).toBe('ready');
    expect(client.busy).toBeFalse();
  });

  it('prazo estourado encerra o worker, rejeita com timeout e recria na próxima requisição', async () => {
    const p = client.request({ type: 'exec', sql: 'SELECT 1' }, 5000);
    jasmine.clock().tick(5001);
    await expectAsync(p).toBeRejectedWith(new SqlClientError('timeout'));
    expect(workers[0].terminated).toBeTrue();
    expect(client.restarts).toBe(1);
    void client.request({ type: 'init' }).catch(() => {});
    expect(workers.length).toBe(2);
    client.dispose();
  });

  it('cancelar rejeita com cancelled e encerra o worker', async () => {
    const p = client.request({ type: 'exec', sql: 'SELECT 1' });
    client.cancel();
    await expectAsync(p).toBeRejectedWith(new SqlClientError('cancelled'));
    expect(workers[0].terminated).toBeTrue();
  });
});

describe('SQL Playground — componente', () => {
  // Idioma e preferências salvos por outras suítes não podem vazar para cá
  beforeEach(() => clearStoredPreferences());

  const clear = () => Object.keys(localStorage).filter((k) => k.startsWith(LAB_STORAGE_PREFIX)).forEach((k) => localStorage.removeItem(k));
  beforeEach(() => {
    clear();
    TestBed.configureTestingModule({ imports: [SqlPlaygroundComponent], providers: [provideRouter([])] });
  });
  afterEach(clear);

  it('todos os trechos de código exibidos existem no fonte', () => {
    const c = TestBed.createComponent(SqlPlaygroundComponent).componentInstance;
    for (const ref of c.code) expect(SNIPPETS[ref.id]).withContext(ref.id).toBeDefined();
  });

  it('abre exemplos no editor, guarda o editor e o histórico e apaga os dados salvos', () => {
    const fixture = TestBed.createComponent(SqlPlaygroundComponent);
    const c = fixture.componentInstance;
    c.select('examples');
    fixture.detectChanges();
    const cards = fixture.nativeElement.querySelectorAll('.sq-cards li');
    expect(cards.length).toBe(EXAMPLES.length);
    (cards[2].querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(c.editor()).toBe(EXAMPLES[2].sql);
    expect((fixture.nativeElement.querySelector('#sql-input') as HTMLTextAreaElement).value).toBe(EXAMPLES[2].sql);
    TestBed.flushEffects();
    expect(localStorage.getItem(`${LAB_STORAGE_PREFIX}:sql:editor`)).toContain('ORDER BY price DESC');
    c.clearData();
    expect(c.history()).toEqual([]);
    expect(c.solved()).toEqual([]);
  });

  it('descarta histórico salvo inválido e restaura a aba escolhida', () => {
    localStorage.setItem(`${LAB_STORAGE_PREFIX}:sql:history`, JSON.stringify([{ sql: 1 }]));
    localStorage.setItem(`${LAB_STORAGE_PREFIX}:sql:tab`, JSON.stringify('challenges'));
    const fixture = TestBed.createComponent(SqlPlaygroundComponent);
    fixture.detectChanges();
    const c = fixture.componentInstance;
    expect(c.history()).toEqual([]);
    expect(c.tab()).toBe('challenges');
    expect(fixture.nativeElement.querySelectorAll('optgroup option').length).toBe(CHALLENGES.length);
    c.selectChallenge('mom');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.sq-challenge h3').textContent).toContain('Variação mês a mês');
    expect(fixture.nativeElement.querySelector('.sq-solution').textContent).toContain('LAG(revenue)');
  });
});
