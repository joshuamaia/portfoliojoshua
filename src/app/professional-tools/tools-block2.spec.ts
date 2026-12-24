import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { I18nService } from '../i18n/i18n.service';
import { settle } from '../ai-playground/shared/ai-testing';
import { isValidCnpj, isValidCpf } from './core/br-docs';
import { DataSchema, MAX_RECORDS_PER_ENTITY, checkIntegrity, generate, planSchema, possibleValues } from './core/test-data';
import { DataConverterComponent } from './tools/data-converter/data-converter.component';
import { DiffMergeComponent } from './tools/diff-merge/diff-merge.component';
import { TestDataFactoryComponent } from './tools/test-data-factory/test-data-factory.component';
import { TEMPLATES } from './tools/test-data-factory/test-data.content';

describe('Professional Tools · gerador de dados de teste', () => {
  it('todos os modelos são válidos, geram dados e mantêm a integridade referencial', () => {
    for (const tpl of TEMPLATES) {
      const r = generate(tpl.schema, 'spec');
      expect(r.ok).withContext(tpl.id).toBeTrue();
      if (!r.ok) continue;
      tpl.schema.entities.forEach((e, i) => expect(r.entities[i].records.length).withContext(`${tpl.id}.${e.name}`).toBe(e.count));
      for (const it of checkIntegrity(tpl.schema, r.entities)) expect(it.broken).withContext(it.field).toBe(0);
    }
  });

  it('é reproduzível pela semente e independente entre campos', () => {
    const s = TEMPLATES[0].schema;
    const a = generate(s, 'x');
    const b = generate(s, 'x');
    const c = generate(s, 'y');
    expect(a.ok && b.ok && JSON.stringify(a.entities) === JSON.stringify(b.entities)).toBeTrue();
    expect(a.ok && c.ok && JSON.stringify(a.entities) !== JSON.stringify(c.entities)).toBeTrue();
    // mudar um campo não altera os valores dos outros
    const changed: DataSchema = structuredClone(s);
    changed.entities[2].fields[3] = { name: 'cpf', type: 'cnpj' };
    const d = generate(changed, 'x');
    const names = (x: typeof a) => (x.ok ? x.entities[2].records.map((r) => String(r['nome'])) : []);
    expect(names(d)).toEqual(names(a));
    expect(names(a).length).toBe(50);
  });

  it('respeita faixas, nulos, ausentes, únicos, valores permitidos e documentos válidos', () => {
    const s: DataSchema = {
      locale: 'pt-BR',
      entities: [
        {
          name: 'x',
          count: 2000,
          fields: [
            { name: 'n', type: 'int', min: '5', max: '9' },
            { name: 'm', type: 'money', min: '10', max: '20' },
            { name: 'd', type: 'date', min: '2026-02-01', max: '2026-02-28' },
            { name: 'u', type: 'int', min: '1', max: '5000', unique: true },
            { name: 'e', type: 'enum', values: ['a', 'b'] },
            { name: 'v', type: 'text', values: ['só isto'] },
            { name: 'z', type: 'int', nullProb: 0.5 },
            { name: 'o', type: 'int', optionalProb: 0.5 },
            { name: 'cpf', type: 'cpf' },
            { name: 'cnpj', type: 'cnpj', alphanumeric: true },
            { name: 'mail', type: 'email' },
            { name: 'code', type: 'code', value: '\\AB-##-AA' },
          ],
        },
      ],
    };
    const r = generate(s, 'faixas');
    expect(r.ok).toBeTrue();
    if (!r.ok) return;
    const recs = r.entities[0].records;
    expect(recs.every((x) => (x['n'] as number) >= 5 && (x['n'] as number) <= 9 && Number.isInteger(x['n']))).toBeTrue();
    expect(recs.every((x) => (x['m'] as number) >= 10 && (x['m'] as number) <= 20 && Math.abs(Math.round((x['m'] as number) * 100) - (x['m'] as number) * 100) < 1e-6)).toBeTrue();
    expect(recs.every((x) => /^2026-02-(0[1-9]|1\d|2[0-8])$/.test(x['d'] as string))).toBeTrue();
    expect(new Set(recs.map((x) => x['u'])).size).toBe(2000);
    expect(new Set(recs.map((x) => x['e']))).toEqual(new Set(['a', 'b']));
    expect(recs.every((x) => x['v'] === 'só isto')).toBeTrue();
    const nulls = recs.filter((x) => x['z'] === null).length;
    expect(nulls).toBeGreaterThan(850);
    expect(nulls).toBeLessThan(1150);
    const missing = recs.filter((x) => !('o' in x)).length;
    expect(missing).toBeGreaterThan(850);
    expect(missing).toBeLessThan(1150);
    expect(recs.every((x) => isValidCpf(x['cpf'] as string) && isValidCnpj(x['cnpj'] as string))).toBeTrue();
    expect(recs.every((x) => /@example\.(com|org|net)$/.test(x['mail'] as string))).toBeTrue();
    expect(recs.every((x) => /^AB-\d\d-[A-Z]{2}$/.test(x['code'] as string))).toBeTrue();
    const st = r.entities[0].stats.find((x) => x.name === 'n')!;
    expect([st.min, st.max, st.distinct]).toEqual(['5', '9', 5]);
  });

  it('acusa problemas do schema antes de gerar', () => {
    const bad: DataSchema = {
      locale: 'en',
      entities: [
        { name: 'a', count: MAX_RECORDS_PER_ENTITY + 1, fields: [{ name: 'id', type: 'sequence' }, { name: 'b_id', type: 'ref', ref: 'b.id' }] },
        { name: 'b', count: 3, fields: [{ name: 'id', type: 'sequence' }, { name: 'a_id', type: 'ref', ref: 'a.id' }, { name: 'flag', type: 'boolean', unique: true }, { name: 'x', type: 'ref', ref: 'c.id' }] },
      ],
    };
    const codes = planSchema(bad).issues.map((i) => i.code);
    expect(codes).toEqual(jasmine.arrayContaining(['count', 'unique-impossible', 'ref-missing', 'cycle']));
    expect(possibleValues({ name: 'd', type: 'date', min: '2026-01-01', max: '2026-01-31' })).toBe(31);
    const r = generate(bad, 's');
    expect(r.ok).toBeFalse();
  });

  it('para com aviso quando não há valores únicos suficientes', () => {
    const r = generate({ locale: 'en', entities: [{ name: 'x', count: 50, fields: [{ name: 'c', type: 'code', value: '#', unique: true }] }] }, 's');
    expect(!r.ok && r.uniqueFailed?.field).toBe('c');
  });
});

describe('Professional Tools · componentes do Bloco 2', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(I18nService).setLang('pt-BR');
  });

  it('Data Converter detecta a origem, converte e avisa perdas', async () => {
    const fixture = TestBed.createComponent(DataConverterComponent);
    const c = fixture.componentInstance;
    await settle(fixture, () => !!c.ok());
    expect(c.detected()).toBe('json');
    expect(c.output().split('\r\n')[0]).toBe('id,cliente.nome,cliente.cidade,total,pago,cupom');
    expect(c.warnings().some((w) => w.includes('achatados'))).toBeTrue();
    expect(c.warnings().some((w) => w.startsWith('2 registro(s)'))).toBeTrue();
    c.loadExample('sql-json');
    await settle(fixture, () => c.source() === 'sql' && c.output().startsWith('['));
    expect(JSON.parse(c.output()).length).toBe(3);
    c.text.set('<!DOCTYPE x><x/>');
    await settle(fixture, () => !!c.failure());
    expect(c.failure()!.msg).toContain('DOCTYPE');
  });

  it('Diff & Merge compara no worker, navega e mescla em três vias', async () => {
    const fixture = TestBed.createComponent(DiffMergeComponent);
    const c = fixture.componentInstance;
    await settle(fixture, () => !!c.lineResult(), 300);
    expect(c.changeCount()).toBeGreaterThan(0);
    expect(c.unified()).toContain('@@');
    c.tab.set('merge3');
    await settle(fixture, () => !!c.m3(), 300);
    expect(c.m3()!.conflicts).toBe(1);
    expect(c.merged3Text()).toContain('<<<<<<< ours');
    c.resolve(0, 'right');
    expect(c.unresolved()).toBe(0);
    expect(c.merged3Text()).toContain('pool: 15');
    expect(c.merged3Text()).toContain('timeout: 45s');
    expect(c.merged3Text()).toContain('port: 9090');
    expect(c.merged3Text()).toContain('- audit');
  });

  it('Test Data Factory gera no worker, mostra estatísticas e exporta', async () => {
    const fixture = TestBed.createComponent(TestDataFactoryComponent);
    const c = fixture.componentInstance;
    fixture.detectChanges();
    void c.generateNow();
    await settle(fixture, () => !!c.result(), 300);
    expect(c.result()!.entities.length).toBe(5);
    expect(c.integrity().every((i) => i.broken === 0)).toBeTrue();
    c.setExport('sql');
    await settle(fixture, () => c.exportPreview().startsWith('CREATE TABLE "categorias"'));
    expect(c.exportPreview()).toContain('INSERT INTO "categorias"');
    expect(localStorage.length === 0 || !Object.values(localStorage).some((v) => String(v).includes('@example.'))).toBeTrue();
  });
});
