import { DEFAULT_CONVERT, convert, decodeBytes, detectFormat } from './convert';
import { cleanCnpj, cnpjCheckDigits, generateCnpj, generateCpf, isValidCnpj, isValidCpf } from './br-docs';
import { csvCell, DEFAULT_CSV_WRITE, detectDelimiter, inferCell, parseCsv, recordsToCsv, tableToRecords } from './csv';
import { JsonValue } from './json';
import { cryptoRng, seededRng, uuidV4 } from './random';
import { parseSqlInserts, quoteIdent, recordsToSql, sqlLiteral } from './sql-insert';
import { escapeXml, jsonToXml, parseXml, xmlName } from './xml';
import { parseYaml, toYaml } from './yaml';

describe('Professional Tools · CSV', () => {
  it('lê aspas, aspas duplicadas, delimitador dentro de aspas e quebra de linha no campo', () => {
    const t = parseCsv('nome,obs\r\n"Silva, Ana","disse ""oi""\nem duas linhas"\r\nBruno,ok\r\n');
    expect(t.headers).toEqual(['nome', 'obs']);
    expect(t.rows).toEqual([
      ['Silva, Ana', 'disse "oi"\nem duas linhas'],
      ['Bruno', 'ok'],
    ]);
    expect(t.errors).toEqual([]);
  });

  it('detecta ponto e vírgula e tabulação, ignorando delimitadores entre aspas', () => {
    expect(detectDelimiter('a;b;c\n1;"2,5";3\n')).toBe(';');
    expect(detectDelimiter('a\tb\n1\t2\n')).toBe('\t');
    expect(parseCsv('a;b\n1;2').delimiter).toBe(';');
  });

  it('acusa aspas não fechadas e contagem de colunas diferente', () => {
    expect(parseCsv('a,b\n"x,1').errors.map((e) => e.code)).toContain('unclosed-quote');
    const e = parseCsv('a,b\n1,2,3').errors[0];
    expect(e).toEqual(jasmine.objectContaining({ code: 'column-count', line: 2, expected: 2, found: 3 }));
  });

  it('remove BOM, dedupe cabeçalhos e gera nomes sem cabeçalho', () => {
    expect(parseCsv('\ufeffid,id,\n1,2,3').headers).toEqual(['id', 'id_2', 'column3']);
    expect(parseCsv('1,2', { header: false }).headers).toEqual(['column1', 'column2']);
  });

  it('infere tipos preservando zeros à esquerda e respeitando o separador decimal', () => {
    const o = { emptyAsNull: true, inferTypes: true, decimal: '.' as const };
    expect(<unknown>inferCell('42', o)).toBe(42);
    expect(<unknown>inferCell('-3.5', o)).toBe(-3.5);
    expect(<unknown>inferCell('01310100', o)).toBe('01310100');
    expect(<unknown>inferCell('true', o)).toBe(true);
    expect(<unknown>inferCell('', o)).toBeNull();
    expect(<unknown>inferCell('1.234,56', { ...o, decimal: ',' })).toBe(1234.56);
    expect(<unknown>inferCell('3,5', o)).toBe('3,5');
    expect(<unknown>inferCell('12345678901234567890', o)).toBe('12345678901234567890');
  });

  it('converte tabela em registros com chaves seguras', () => {
    const recs = tableToRecords(parseCsv('__proto__,n\nx,1'));
    expect(Object.keys(recs[0])).toEqual(['__proto__', 'n']);
    expect(Object.getPrototypeOf(recs[0])).toBe(Object.prototype);
  });

  it('exporta achatando objetos e protegendo contra fórmulas', () => {
    const r = recordsToCsv([{ id: 1, cliente: { nome: 'Ana' }, f: '=HYPERLINK("x")' }, { id: 2, extra: 'a,b' }] as JsonValue[]);
    expect(r.columns).toEqual(['id', 'cliente.nome', 'f', 'extra']);
    expect(r.flattened).toBeTrue();
    const lines = r.text.split('\r\n');
    expect(lines[1]).toBe(`1,Ana,"'=HYPERLINK(""x"")",`);
    expect(lines[2]).toBe('2,,,"a,b"');
    expect(csvCell('-5', DEFAULT_CSV_WRITE)).toBe("'-5");
    expect(csvCell(-5, DEFAULT_CSV_WRITE)).toBe('-5');
    expect(csvCell('-5', { ...DEFAULT_CSV_WRITE, formulaGuard: false })).toBe('-5');
  });

  it('ida e volta preserva os valores', () => {
    const data: JsonValue[] = [{ a: 'x "y"', b: 'linha1\nlinha2', c: 3 }];
    const back = tableToRecords(parseCsv(recordsToCsv(data).text));
    expect(back as unknown).toEqual(data as unknown);
  });
});

describe('Professional Tools · XML', () => {
  it('converte atributos, texto, repetição e vazio', () => {
    const r = parseXml('<pedido id="7"><item>a</item><item>b</item><obs/><total moeda="BRL">10.5</total></pedido>');
    expect(r.ok).toBeTrue();
    if (r.ok) {
      expect(r.rootName).toBe('pedido');
      expect(r.value as unknown).toEqual({ pedido: { '@id': '7', item: ['a', 'b'], obs: null, total: { '@moeda': 'BRL', '#text': '10.5' } } });
    }
  });

  it('agrupa três ou mais repetições num único array', () => {
    const r = parseXml('<r><i>1</i><i>2</i><i>3</i></r>', { inferTypes: true });
    expect(r.ok && (r.value as unknown)).toEqual({ r: { i: [1, 2, 3] } });
  });

  it('recusa DOCTYPE e entidades (XXE / billion laughs) e informa erro de sintaxe', () => {
    const xxe = parseXml('<?xml version="1.0"?><!DOCTYPE x [<!ENTITY e SYSTEM "file:///etc/passwd">]><x>&e;</x>');
    expect(xxe.ok).toBeFalse();
    if (!xxe.ok) expect(xxe.code).toBe('doctype');
    const bad = parseXml('<a><b></a>');
    expect(bad.ok).toBeFalse();
    if (!bad.ok) expect(bad.code).toBe('syntax');
  });

  it('gera XML escapado, com nomes válidos e ida e volta', () => {
    expect(xmlName('1 nome')).toBe('_1_nome');
    expect(xmlName('xmlData')).toBe('_xmlData');
    expect(escapeXml('a<b & "c"', true)).toBe('a&lt;b &amp; &quot;c&quot;');
    const xml = jsonToXml({ pedido: { '@id': 7, item: ['a', 'b'], nota: '<x>' } });
    expect(xml).toContain('<pedido id="7">');
    expect(xml).toContain('<nota>&lt;x&gt;</nota>');
    const back = parseXml(xml, { inferTypes: true });
    expect(back.ok && (back.value as unknown)).toEqual({ pedido: { '@id': 7, item: ['a', 'b'], nota: '<x>' } });
  });

  it('embrulha arrays na raiz', () => {
    const xml = jsonToXml([1, 2], { declaration: false, indent: 0 });
    expect(xml.trim()).toBe('<root><item>1</item><item>2</item></root>');
  });
});

describe('Professional Tools · YAML', () => {
  it('lê documento, múltiplos documentos e aponta erros', async () => {
    const r = await parseYaml('nome: Ana\nidade: 30\ntags: [a, b]\n');
    expect(r.ok && (r.value as unknown)).toEqual({ nome: 'Ana', idade: 30, tags: ['a', 'b'] });
    const multi = await parseYaml('a: 1\n---\nb: 2\n');
    expect(multi.ok && multi.documents).toBe(2);
    const bad = await parseYaml('a: [1, 2\n');
    expect(bad.ok).toBeFalse();
    const dup = await parseYaml('a: 1\na: 2\n');
    expect(dup.ok).toBeFalse();
  });

  it('usa o esquema core (sem tags de tipos arbitrários) e limita aliases', async () => {
    const r = await parseYaml('d: 2026-01-01\nflag: yes\n');
    // no esquema core, datas e "yes" continuam texto
    expect(r.ok && (r.value as unknown)).toEqual({ d: '2026-01-01', flag: 'yes' });
    const bomb = ['a: &a [x, x, x, x, x, x, x, x, x, x]', ...'bcdefgh'.split('').map((k, i) => `${k}: &${k} [${Array(10).fill('*' + 'abcdefgh'[i]).join(', ')}]`)].join('\n');
    const b = await parseYaml(bomb);
    expect(b.ok).toBeFalse();
  });

  it('serializa e volta ao mesmo valor', async () => {
    const v: JsonValue = { a: [1, { b: 'x: y' }], c: null };
    const back = await parseYaml(await toYaml(v));
    expect(back.ok && (back.value as unknown)).toEqual(v as unknown);
  });
});

describe('Professional Tools · SQL INSERT', () => {
  it('escapa identificadores e literais por dialeto', () => {
    expect(quoteIdent('pedido"x', 'postgres')).toBe('"pedido""x"');
    expect(quoteIdent('dbo.t', 'sqlserver')).toBe('[dbo].[t]');
    expect(quoteIdent('a`b', 'mysql')).toBe('`a``b`');
    expect(sqlLiteral("O'Brien", 'postgres')).toBe("'O''Brien'");
    expect(sqlLiteral('c:\\dir', 'mysql')).toBe("'c:\\\\dir'");
    expect(sqlLiteral('ção', 'sqlserver')).toBe("N'ção'");
    expect(sqlLiteral(true, 'postgres')).toBe('TRUE');
    expect(sqlLiteral(true, 'mysql')).toBe('1');
    expect(sqlLiteral(null, 'oracle')).toBe('NULL');
    expect(sqlLiteral({ a: 1 }, 'postgres')).toBe(`'{"a":1}'`);
  });

  it('gera lotes, CREATE TABLE e INSERT ALL no Oracle', () => {
    const recs: Record<string, JsonValue>[] = [{ id: 1, v: 1.5 }, { id: 2, v: 2 }, { id: 3, ok: true }];
    const pg = recordsToSql(recs, { dialect: 'postgres', table: 'medidas', batch: 2, createTable: true });
    expect(pg).toContain('CREATE TABLE "medidas" (\n  "id" BIGINT,\n  "v" NUMERIC,\n  "ok" BOOLEAN\n);');
    expect(pg).toContain('INSERT INTO "medidas" ("id", "v", "ok") VALUES\n  (1, 1.5, NULL),\n  (2, 2, NULL);');
    expect(pg).toContain('VALUES (3, NULL, TRUE);');
    const ora = recordsToSql(recs.slice(0, 2), { dialect: 'oracle', table: 't', batch: 10, createTable: false });
    expect(ora).toMatch(/^INSERT ALL\n {2}INTO "t" .*\n {2}INTO "t" .*\nSELECT 1 FROM DUAL;/);
  });
});

describe('Professional Tools · aleatoriedade e documentos brasileiros', () => {
  it('a mesma semente gera a mesma sequência; sementes diferentes divergem', () => {
    const a = seededRng('demo');
    const b = seededRng('demo');
    const c = seededRng('outra');
    const sa = Array.from({ length: 5 }, () => a.next());
    expect(Array.from({ length: 5 }, () => b.next())).toEqual(sa);
    expect(Array.from({ length: 5 }, () => c.next())).not.toEqual(sa);
    expect(sa.every((x) => x >= 0 && x < 1)).toBeTrue();
  });

  it('distribui inteiros de forma aproximadamente uniforme', () => {
    const rng = seededRng('uniforme');
    const counts = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i < 60_000; i++) counts[rng.int(0, 5)]++;
    for (const n of counts) expect(Math.abs(n - 10_000)).toBeLessThan(500);
    const cr = cryptoRng();
    for (let i = 0; i < 100; i++) {
      const x = cr.int(3, 7);
      expect(x).toBeGreaterThanOrEqual(3);
      expect(x).toBeLessThanOrEqual(7);
    }
  });

  it('gera UUID v4 bem formado', () => {
    expect(uuidV4(seededRng('u'))).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  it('valida CPF e rejeita dígitos errados e sequências repetidas', () => {
    expect(isValidCpf('529.982.247-25')).toBeTrue();
    expect(isValidCpf('529.982.247-24')).toBeFalse();
    expect(isValidCpf('111.111.111-11')).toBeFalse();
    const rng = seededRng('cpf');
    for (let i = 0; i < 200; i++) expect(isValidCpf(generateCpf(rng))).toBeTrue();
  });

  it('valida CNPJ numérico e alfanumérico (exemplo oficial da Receita: 12.ABC.345/01DE-35)', () => {
    expect(isValidCnpj('11.222.333/0001-81')).toBeTrue();
    expect(isValidCnpj('11.222.333/0001-80')).toBeFalse();
    expect(cnpjCheckDigits('12ABC34501DE')).toBe('35');
    expect(isValidCnpj('12.ABC.345/01DE-35')).toBeTrue();
    expect(isValidCnpj('12.abc.345/01de-35')).toBeTrue();
    expect(isValidCnpj('00.000.000/0000-00')).toBeFalse();
    expect(cleanCnpj('12.ABC.345/01DE-35')).toBe('12ABC34501DE35');
    const rng = seededRng('cnpj');
    for (let i = 0; i < 200; i++) {
      expect(isValidCnpj(generateCnpj(rng))).toBeTrue();
      expect(isValidCnpj(generateCnpj(rng, { alphanumeric: true }))).toBeTrue();
    }
    expect(generateCnpj(rng, { formatted: false })).toMatch(/^\d{14}$/);
  });
});

describe('Professional Tools · leitura de INSERT', () => {
  it('lê várias linhas, aspas duplicadas, NULL, booleanos, comentários e INSERT ALL', () => {
    const r = parseSqlInserts("-- c\nINSERT INTO \"t\" (a, b) VALUES (1, 'O''Neil'), (-2.5, NULL);\n/* x */ INSERT ALL\n  INTO t2 (x) VALUES (TRUE)\n  INTO t2 (x) VALUES (FALSE)\nSELECT 1 FROM DUAL;");
    expect(r.ok).toBeTrue();
    if (r.ok) {
      expect(r.statements).toBe(2);
      expect(r.tables[0].records as unknown).toEqual([{ a: 1, b: "O'Neil" }, { a: -2.5, b: null }]);
      expect(r.tables[1].records as unknown).toEqual([{ x: true }, { x: false }]);
    }
  });

  it('usa escapes com barra no MySQL e recusa funções e contagem errada', () => {
    const my = parseSqlInserts("INSERT INTO `t` (`a`) VALUES ('c:\\\\dir\\'s');");
    expect(my.ok && (my.tables[0].records[0]['a'] as unknown)).toBe("c:\\dir's");
    const fn = parseSqlInserts('INSERT INTO t (a) VALUES (now());');
    expect(fn.ok).toBeFalse();
    if (!fn.ok) expect([fn.code, fn.line, fn.column]).toEqual(['unsupported-expression', 1, 27]);
    const cnt = parseSqlInserts('INSERT INTO t (a, b) VALUES (1);');
    expect(!cnt.ok && cnt.code).toBe('column-count');
    expect(!parseSqlInserts('UPDATE t SET a = 1;').ok).toBeTrue();
  });

  it('ida e volta com o gerador em todos os dialetos', () => {
    const recs: Record<string, JsonValue>[] = [{ id: 1, nome: "D'Ávila \\ x", ok: true, v: null }];
    for (const d of ['postgres', 'mysql', 'sqlite', 'sqlserver'] as const) {
      const back = parseSqlInserts(recordsToSql(recs, { dialect: d, table: 't', batch: 10, createTable: false }));
      expect(back.ok && (back.tables[0].records[0]['nome'] as unknown)).withContext(d).toBe("D'Ávila \\ x");
    }
  });
});

describe('Professional Tools · pipeline de conversão', () => {
  it('detecta formatos', () => {
    expect(detectFormat('{"a":1}')).toBe('json');
    expect(detectFormat('<a/>')).toBe('xml');
    expect(detectFormat('-- x\nINSERT INTO t VALUES (1);')).toBe('sql');
    expect(detectFormat('a;b\n1;2\n3;4')).toBe('csv');
    expect(detectFormat('nome: Ana\nidade: 3')).toBe('yaml');
    expect(detectFormat('  ')).toBeNull();
  });

  it('JSON → CSV avisa achatamento e colunas ausentes', async () => {
    const r = await convert('[{"a":{"b":1}},{"a":{"b":2},"c":3}]', 'json', 'csv');
    expect(r.ok).toBeTrue();
    if (r.ok) {
      expect(r.output).toBe('a.b,c\r\n1,\r\n2,3\r\n');
      expect(r.warnings.map((w) => w.code)).toEqual(['flattened', 'mixed-columns']);
      expect(r.warnings[1]).toEqual({ code: 'mixed-columns', n: 1 });
      expect(r.stats.records).toBe(2);
      expect(r.table?.columns).toEqual(['a.b', 'c']);
    }
  });

  it('XML → CSV usa a lista interna e SQL → JSON lê várias tabelas', async () => {
    const x = await convert('<r><i><n>1</n></i><i><n>2</n></i></r>', 'xml', 'csv');
    expect(x.ok && x.output).toBe('n\r\n1\r\n2\r\n');
    expect(x.ok && x.warnings.some((w) => w.code === 'unwrapped')).toBeTrue();
    const s = await convert('INSERT INTO a (x) VALUES (1); INSERT INTO b (y) VALUES (2);', 'sql', 'json');
    expect(s.ok && (JSON.parse(s.output) as unknown)).toEqual({ a: [{ x: 1 }], b: [{ y: 2 }] });
  });

  it('CSV → SQL renomeia colunas e trata texto vazio como NULL', async () => {
    const o = structuredClone(DEFAULT_CONVERT);
    o.sql = { ...o.sql, table: 'p', columns: ['codigo', 'descricao'], emptyAsNull: true };
    o.csvIn.emptyAsNull = false;
    const r = await convert('id,nome\n1,\n', 'csv', 'sql', o);
    expect(r.ok && r.output).toBe('INSERT INTO "p" ("codigo", "descricao") VALUES (1, NULL);\n');
  });

  it('erros trazem formato e posição', async () => {
    const j = await convert('{"a":}', 'json', 'yaml');
    expect(!j.ok && j.failure.format).toBe('json');
    const x = await convert('<!DOCTYPE a><a/>', 'xml', 'json');
    expect(!x.ok && x.failure.format === 'xml' && x.failure.code).toBe('doctype');
  });

  it('decodifica Windows-1252 quando o UTF-8 é inválido', () => {
    const bytes = new Uint8Array([0x63, 0x61, 0x66, 0xe9]);
    expect(decodeBytes(bytes, 'auto')).toEqual({ text: 'café', encoding: 'windows-1252' });
    expect(decodeBytes(new TextEncoder().encode('café'), 'auto').encoding).toBe('utf-8');
  });
});
