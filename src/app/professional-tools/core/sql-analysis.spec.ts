import initSqlJs, { Database, SqlJsStatic } from 'sql.js';
import { executeScript, explain, importTable, inferAffinity, isSqliteFile, readSchema } from '../tools/sql-studio/sql-studio.engine';
import { SQL_SAMPLES } from '../tools/sql-studio/sql-samples';
import { compareCells, tableNameFrom } from '../tools/sql-studio/sql-studio.component';
import { formatSql, lintStatement, planFindings, planTree, splitStatements, statementKind, stripComments, tokenizeSql, whereColumns } from './sql-analysis';

const codes = (sql: string) => lintStatement(sql, 0).map((f) => f.code);

describe('SQL Studio — análise textual', () => {
  it('tokeniza preservando o texto, strings, identificadores e comentários', () => {
    const sql = `SELECT "a;b", 'it''s; ok', [x y] -- fim; ainda comentário\nFROM t /* ; */ WHERE n >= 1.5e3;`;
    const toks = tokenizeSql(sql);
    expect(toks.map((t) => t.text).join('')).toBe(sql);
    expect(toks.find((t) => t.kind === 'string')?.text).toBe("'it''s; ok'");
    expect(toks.filter((t) => t.kind === 'quoted').map((t) => t.text)).toEqual(['"a;b"', '[x y]']);
    expect(toks.find((t) => t.kind === 'number')?.text).toBe('1.5e3');
    expect(toks.find((t) => t.text === '>=')?.kind).toBe('punct');
  });

  it('divide instruções só em ";" fora de textos, comentários e corpos de trigger', () => {
    const sql = `INSERT INTO t VALUES ('a;b'); -- x;y
CREATE TRIGGER tg AFTER INSERT ON t BEGIN UPDATE t SET v = 1; DELETE FROM u; END;
SELECT 1;   ;
SELECT 2`;
    const parts = splitStatements(sql).map((s) => s.text);
    expect(parts.length).toBe(4);
    expect(parts[0]).toBe("INSERT INTO t VALUES ('a;b');");
    expect(parts[1]).toContain('DELETE FROM u; END;');
    expect(parts[3]).toBe('SELECT 2');
    expect(splitStatements('-- só comentário\n;;')).toEqual([]);
    expect(stripComments('a /* b */ c -- d')).toBe('a  c ');
  });

  it('formata cláusulas e subconsultas sem alterar textos e é idempotente', () => {
    const sql = "select a.id, count(*) as n from a left join b on b.a_id = a.id where a.x = 'from where' and a.y in (select y from c where z > 1) group by a.id order by n desc limit 5";
    const out = formatSql(sql);
    expect(out).toContain("'from where'");
    expect(out.split('\n')[0]).toBe('SELECT a.id, COUNT(*) AS n');
    for (const clause of ['FROM a', 'LEFT JOIN b ON b.a_id = a.id', 'WHERE', 'GROUP BY a.id', 'ORDER BY n DESC', 'LIMIT 5']) expect(out).toContain(clause);
    expect(out).toMatch(/\n {2}AND a\.y IN \(\n {4}SELECT y\n/);
    expect(formatSql(out)).toBe(out);
    // as palavras (fora de espaços) não mudam, só a caixa das palavras-chave
    const words = (s: string) => tokenizeSql(s).filter((t) => t.kind !== 'space').map((t) => t.text.toLowerCase());
    expect(words(out)).toEqual(words(sql));
  });

  it('classifica a instrução, inclusive depois de CTEs', () => {
    expect(statementKind('with x as (select 1) delete from t where id in (select * from x)')).toBe('DELETE');
    expect(statementKind('  select 1')).toBe('SELECT');
    expect(statementKind('EXPLAIN QUERY PLAN SELECT 1')).toBe('EXPLAIN');
  });

  it('detecta operações destrutivas e consultas arriscadas', () => {
    expect(codes('DELETE FROM pedidos')).toContain('no-where-delete');
    expect(codes('DELETE FROM pedidos WHERE id = 1')).not.toContain('no-where-delete');
    expect(codes('UPDATE t SET a = 1')).toContain('no-where-update');
    // WHERE só dentro da subconsulta não conta como filtro do UPDATE
    expect(codes('UPDATE t SET a = (SELECT b FROM u WHERE u.id = 1)')).toContain('no-where-update');
    expect(codes('DROP TABLE clientes')).toContain('destructive-ddl');
    expect(codes('SELECT * FROM t WHERE id = 1')).toEqual(['select-star']);
    expect(codes('SELECT COUNT(*) FROM t')).toEqual([]);
    expect(codes('SELECT a FROM t')).toEqual(['no-filter']);
    expect(codes('SELECT a FROM t, u')).toContain('cartesian');
    expect(codes('SELECT a FROM t JOIN u WHERE t.x = 1')).toContain('cartesian');
    expect(codes('SELECT a FROM t JOIN u ON u.t_id = t.id WHERE t.x = 1')).toEqual([]);
    expect(codes("SELECT a FROM t WHERE nome LIKE '%silva'")).toContain('leading-wildcard');
    expect(codes("SELECT a FROM t WHERE nome LIKE 'silva%'")).not.toContain('leading-wildcard');
    expect(codes("SELECT a FROM t WHERE lower(email) = 'x'")).toContain('function-on-column');
    // palavras dentro de textos e comentários não disparam regras
    expect(codes("SELECT 'DELETE FROM x' AS s FROM t WHERE id = 1 -- SELECT *")).toEqual([]);
  });

  it('monta a árvore do plano e interpreta SCAN e B-tree temporária', () => {
    const rows = [
      { id: 2, parent: 0, detail: 'SCAN o' },
      { id: 5, parent: 0, detail: 'SEARCH c USING INTEGER PRIMARY KEY (rowid=?)' },
      { id: 9, parent: 5, detail: 'CORRELATED SCALAR SUBQUERY 1' },
      { id: 20, parent: 0, detail: 'USE TEMP B-TREE FOR ORDER BY' },
    ];
    const tree = planTree(rows);
    expect(tree.map((n) => n.detail)).toEqual(['SCAN o', 'SEARCH c USING INTEGER PRIMARY KEY (rowid=?)', 'USE TEMP B-TREE FOR ORDER BY']);
    expect(tree[1].children[0].detail).toBe('CORRELATED SCALAR SUBQUERY 1');
    const f = planFindings(rows, 'SELECT o.id FROM orders o JOIN c ON c.id = o.c WHERE o.status = 1 ORDER BY o.d', 0);
    expect(f.map((x) => [x.code, x.detail, x.source])).toEqual([
      ['scan-with-filter', 'o', 'plan'],
      ['temp-btree', 'ORDER BY', 'plan'],
    ]);
    expect(planFindings(rows, 'SELECT id FROM orders', 0).map((x) => x.code)).toEqual(['temp-btree']);
    expect(whereColumns('SELECT 1 FROM t JOIN u ON u.tid = t.id WHERE t.status = 2 AND created_at BETWEEN 1 AND 2 ORDER BY x')).toEqual(['tid', 'status', 'created_at']);
  });
});

describe('SQL Studio — motor SQLite (sql.js real)', () => {
  let SQL: SqlJsStatic;
  let db: Database;

  beforeAll(async () => {
    SQL = await initSqlJs({ locateFile: () => '/assets/sqljs/sql-wasm-browser.wasm' });
  });

  beforeEach(() => {
    db = new SQL.Database();
    db.exec('PRAGMA foreign_keys = ON;');
  });

  afterEach(() => db.close());

  it('as 5 bases de exemplo carregam, têm chaves, índices e views, e as consultas sugeridas rodam', () => {
    for (const s of SQL_SAMPLES) {
      const d = new SQL.Database();
      d.exec('PRAGMA foreign_keys = ON;');
      d.exec(s.sql());
      const schema = readSchema(d);
      const tables = schema.tables.filter((t) => t.kind === 'table');
      expect(tables.length).withContext(s.id).toBeGreaterThanOrEqual(4);
      expect(tables.every((t) => (t.rows ?? 0) > 0)).withContext(s.id).toBeTrue();
      expect(tables.some((t) => t.foreignKeys.length > 0)).withContext(s.id).toBeTrue();
      expect(schema.indexes.length).withContext(s.id).toBeGreaterThan(0);
      // integridade referencial dos dados gerados
      expect(d.exec('PRAGMA foreign_key_check').length).withContext(s.id).toBe(0);
      const out = executeScript(d, s.query);
      expect(out.error).withContext(s.id).toBeUndefined();
      expect(out.results.at(-1)!.total).withContext(s.id).toBeGreaterThan(0);
      if (s.id !== 'ecommerce') expect(schema.tables.some((t) => t.kind === 'view')).withContext(s.id).toBeTrue();
      d.close();
    }
  });

  it('executa CRUD, JOIN, GROUP BY/HAVING, subconsulta e CTE, com alterações por instrução', () => {
    const out = executeScript(
      db,
      `CREATE TABLE a (id INTEGER PRIMARY KEY, g TEXT);
       INSERT INTO a (g) VALUES ('x'), ('x'), ('y');
       CREATE TABLE b (a_id INTEGER REFERENCES a(id), v REAL);
       INSERT INTO b VALUES (1, 1.5), (1, 2.5), (2, 4), (3, 10);
       UPDATE b SET v = v * 2 WHERE a_id = 3;
       DELETE FROM b WHERE v = 1.5;
       WITH s AS (SELECT a.g, SUM(b.v) AS total FROM a JOIN b ON b.a_id = a.id GROUP BY a.g HAVING SUM(b.v) > 1)
       SELECT g, total FROM s WHERE total > (SELECT MIN(total) FROM s) ORDER BY g;`,
    );
    expect(out.error).toBeUndefined();
    expect(out.statements).toBe(7);
    expect(out.results.map((r) => r.changes)).toEqual([0, 3, 0, 4, 1, 1, 0]);
    expect(out.changes).toBe(9);
    expect(out.mutated).toBeTrue();
    const last = out.results.at(-1)!;
    expect(last.columns).toEqual(['g', 'total']);
    expect(last.rows).toEqual([['y', 20]]);
    expect(executeScript(db, 'SELECT 1').mutated).toBeFalse();
  });

  it('para no primeiro erro, informa a instrução e mantém as anteriores aplicadas', () => {
    const out = executeScript(db, 'CREATE TABLE t (id INTEGER PRIMARY KEY, n TEXT NOT NULL); INSERT INTO t (n) VALUES (\'a\'); INSERT INTO t (n) VALUES (NULL); SELECT 1;');
    expect(out.error?.at).toBe(2);
    expect(out.error?.message).toContain('NOT NULL');
    expect(out.results.length).toBe(2);
    expect(executeScript(db, 'SELECT COUNT(*) FROM t').results[0].rows).toEqual([[1]]);
    const syntax = executeScript(db, 'SELECT 1; SELEC 2;');
    expect(syntax.error?.at).toBe(1);
    expect(syntax.error?.message).toContain('syntax error');
  });

  it('limita as linhas enviadas, conta as demais e rotula BLOBs', () => {
    const out = executeScript(db, 'WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 1234) SELECT i, x\'00ff\' AS b FROM n;', 100);
    const r = out.results[0];
    expect(r.rows.length).toBe(100);
    expect(r.total).toBe(1234);
    expect(r.truncated).toBeTrue();
    expect(r.rows[0]).toEqual([1, '<BLOB 2 bytes>']);
  });

  it('lê esquema com PK composta, FK, índices automáticos e de usuário', () => {
    db.exec(`CREATE TABLE p (id INTEGER PRIMARY KEY, email TEXT UNIQUE);
      CREATE TABLE i (p_id INTEGER NOT NULL REFERENCES p(id), k TEXT, PRIMARY KEY (p_id, k));
      CREATE INDEX ix_k ON i(k);
      CREATE VIEW v AS SELECT id FROM p;`);
    const s = readSchema(db);
    const i = s.tables.find((t) => t.name === 'i')!;
    expect(i.columns.map((c) => [c.name, c.pk, c.notNull])).toEqual([
      ['p_id', 1, true],
      ['k', 2, false],
    ]);
    expect(i.foreignKeys).toEqual([{ from: 'p_id', table: 'p', to: 'id' }]);
    expect(s.indexes.find((x) => x.name === 'ix_k')).toEqual({ name: 'ix_k', table: 'i', unique: false, columns: ['k'], auto: false });
    expect(s.indexes.filter((x) => x.auto).length).toBe(2);
    expect(s.tables.find((t) => t.name === 'v')?.kind).toBe('view');
    expect(s.tables.find((t) => t.name === 'v')?.rows).toBeNull();
    expect(s.bytes).toBeGreaterThan(0);
  });

  it('EXPLAIN QUERY PLAN não executa a instrução e mostra o uso de índice', () => {
    db.exec('CREATE TABLE t (id INTEGER PRIMARY KEY, c TEXT); INSERT INTO t VALUES (1, \'a\');');
    expect(explain(db, 'DELETE FROM t')).not.toBeNull();
    expect(executeScript(db, 'SELECT COUNT(*) FROM t').results[0].rows).toEqual([[1]]);
    expect(explain(db, 'SELECT * FROM t WHERE c = 1')!.map((r) => r.detail)).toEqual(['SCAN t']);
    db.exec('CREATE INDEX ix_c ON t(c)');
    expect(explain(db, '-- comentário\nSELECT * FROM t WHERE c = 1;')![0].detail).toContain('USING');
    expect(explain(db, 'CREATE TABLE x (a)')).toBeNull();
  });

  it('importa CSV com tipos inferidos (zeros à esquerda continuam texto) e substitui tabela', () => {
    expect(inferAffinity(['1', '', '20'])).toBe('INTEGER');
    expect(inferAffinity(['1', '2.5'])).toBe('REAL');
    expect(inferAffinity(['01310-100', '1'])).toBe('TEXT');
    expect(inferAffinity(['007'])).toBe('TEXT');
    expect(inferAffinity(['', ''])).toBe('TEXT');
    expect(inferAffinity(['10,5', '3'], ',')).toBe('REAL');
    expect(inferAffinity(['10,5'])).toBe('TEXT');
    importTable(db, 'br', ['v'], [['10,5'], ['3']], true, ',');
    expect(executeScript(db, 'SELECT SUM(v) FROM br').results[0].rows).toEqual([[13.5]]);
    const r = importTable(db, 'clientes x', ['id', 'cep', 'nota'], [['1', '01310', '9.5'], ['2', '20000', ''], ['3', '30000']], true);
    expect(r.types).toEqual(['INTEGER', 'TEXT', 'REAL']);
    expect(executeScript(db, 'SELECT id, cep, nota, typeof(id) FROM "clientes x" ORDER BY id').results[0].rows).toEqual([
      [1, '01310', 9.5, 'integer'],
      [2, '20000', null, 'integer'],
      [3, '30000', null, 'integer'],
    ]);
    importTable(db, 'clientes x', ['a'], [['z']], true);
    expect(readSchema(db).tables.find((t) => t.name === 'clientes x')!.columns.map((c) => c.name)).toEqual(['a']);
    expect(() => importTable(db, 'clientes x', ['a'], [['z']], false)).toThrowError(/already exists/);
  });

  it('exporta e reabre o banco binário; reconhece só arquivos SQLite 3', () => {
    db.exec("CREATE TABLE t (v TEXT); INSERT INTO t VALUES ('ok');");
    const bytes = db.export();
    expect(isSqliteFile(bytes)).toBeTrue();
    expect(isSqliteFile(new TextEncoder().encode('SQLite format 2'.padEnd(120, ' ')))).toBeFalse();
    const copy = new SQL.Database(bytes);
    expect(executeScript(copy, 'SELECT v FROM t').results[0].rows).toEqual([['ok']]);
    copy.close();
  });

  it('utilitários do componente: ordenação de células e nome de tabela a partir do arquivo', () => {
    expect([3, null, 'b', 1, 'a10', 'a9'].sort(compareCells)).toEqual([1, 3, 'a9', 'a10', 'b', null]);
    expect(tableNameFrom('Relatório de Vendas (2025).csv')).toBe('relatorio_de_vendas_2025');
    expect(tableNameFrom('2025.csv')).toBe('t_2025');
    expect(tableNameFrom('---.csv')).toBe('importado');
  });
});
