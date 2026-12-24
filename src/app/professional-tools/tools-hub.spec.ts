import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { I18nService } from '../i18n/i18n.service';
import { settle } from '../ai-playground/shared/ai-testing';
import { TOOLS, TOOL_CATEGORIES } from './tools.catalog';
import { TOOLS_ROUTES } from './tools.routes';
import { filterTools, normalize } from './pages/tools-search';
import { ToolsHomeComponent } from './pages/tools-home.component';
import { TOOLS_STORAGE_PREFIX, ToolPrefsService } from './shared/tool-prefs.service';
import { checkFile, formatBytes, safeFilename } from './shared/file-io';
import { fill, localize } from './shared/tool-text';
import { TOOL_ICONS } from './shared/tool-icons';
import { JsonStudioComponent } from './tools/json-studio/json-studio.component';
import { RegexStudioComponent } from './tools/regex-studio/regex-studio.component';
import { CronStudioComponent } from './tools/cron-studio/cron-studio.component';

function clearPrefs(): void {
  for (const k of Object.keys(localStorage)) if (k.startsWith(TOOLS_STORAGE_PREFIX)) localStorage.removeItem(k);
}

describe('Professional Tools · registro, hub e preferências', () => {
  beforeEach(clearPrefs);
  afterEach(clearPrefs);

  it('catálogo: ids únicos, rota e ícone para cada ferramenta, categorias conhecidas e textos nos dois idiomas', () => {
    const ids = TOOLS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    const routed = TOOLS_ROUTES.map((r) => r.path);
    for (const t of TOOLS) {
      expect(routed).toContain(t.id);
      expect(TOOL_ICONS[t.id]).toBeDefined();
      expect(t.categories.length).toBeGreaterThan(0);
      expect(t.categories.every((c) => TOOL_CATEGORIES.includes(c))).toBeTrue();
      expect(t.name.pt && t.name.en && t.description.pt && t.description.en).toBeTruthy();
      expect(TOOLS_ROUTES.find((r) => r.path === t.id)!.loadComponent).toBeDefined();
    }
  });

  it('pesquisa sem acentos, nos dois idiomas, com todas as palavras e filtro por categoria', () => {
    expect(normalize('Conversão')).toBe('conversao');
    expect(filterTools(TOOLS, 'quartz', null).map((t) => t.id)).toEqual(['cron-studio']);
    expect(filterTools(TOOLS, 'expressao regular', null).map((t) => t.id)).toEqual(['regex-studio']);
    expect(filterTools(TOOLS, 'schema typescript', null).map((t) => t.id).sort()).toEqual(['api-contract', 'json-studio']);
    expect(filterTools(TOOLS, 'openapi mock', null).map((t) => t.id)).toEqual(['api-contract']);
    expect(filterTools(TOOLS, '', 'data').every((t) => t.categories.includes('data'))).toBeTrue();
    expect(filterTools(TOOLS, 'zzz-inexistente', null)).toEqual([]);
  });

  it('favoritas e recentes persistem só ids, descartam ids desconhecidos e podem ser apagadas', () => {
    localStorage.setItem(`${TOOLS_STORAGE_PREFIX}:hub:favorites`, JSON.stringify(['json-studio', 'nao-existe']));
    const prefs = new ToolPrefsService();
    expect(prefs.favorites()).toEqual([]); // lista com id inválido é rejeitada por inteiro
    prefs.toggleFavorite('cron-studio');
    prefs.toggleFavorite('json-studio');
    prefs.toggleFavorite('cron-studio');
    expect(prefs.favorites()).toEqual(['json-studio']);
    prefs.visit('regex-studio', 1);
    prefs.visit('json-studio', 2);
    prefs.visit('regex-studio', 3);
    expect(prefs.recent().map((r) => r.id)).toEqual(['regex-studio', 'json-studio']);
    const again = new ToolPrefsService();
    expect(again.favorites()).toEqual(['json-studio']);
    expect(again.recent().length).toBe(2);
    const stored = Object.keys(localStorage).filter((k) => k.startsWith(TOOLS_STORAGE_PREFIX));
    expect(stored.sort()).toEqual([`${TOOLS_STORAGE_PREFIX}:hub:favorites`, `${TOOLS_STORAGE_PREFIX}:hub:recent`]);
    again.clear();
    expect(Object.keys(localStorage).some((k) => k.startsWith(TOOLS_STORAGE_PREFIX))).toBeFalse();
  });

  it('hub lista as ferramentas, filtra e ordena por uso recente', async () => {
    TestBed.configureTestingModule({ imports: [ToolsHomeComponent], providers: [provideRouter([])] });
    TestBed.inject(I18nService).setLang('pt-BR');
    const fixture = TestBed.createComponent(ToolsHomeComponent);
    await settle(fixture, () => true);
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.th-card').length).toBe(TOOLS.length);
    expect(el.textContent).toContain('Sem cadastro. Sem backend.');
    const hub = fixture.componentInstance;
    hub.query.set('cron');
    await settle(fixture, () => true);
    expect(el.querySelectorAll('.th-card').length).toBe(1);
    hub.clearFilters();
    hub.prefs.visit('regex-studio', Date.now());
    hub.prefs.setSort('recent');
    await settle(fixture, () => true);
    expect(el.querySelector('.th-card .card-title')!.textContent).toContain('Regex Studio');
    expect(hub.filtered()[0].id).toBe('regex-studio');
  });

  it('utilitários: limite de arquivo, nomes seguros, bytes e textos', () => {
    const f = new File(['x'.repeat(10)], 'a.json', { type: 'application/json' });
    expect(checkFile(f, 5)).toBe('too-large');
    expect(checkFile(f, 100, '.csv')).toBe('type');
    expect(checkFile(f, 100, '.json,.txt')).toBeNull();
    expect(safeFilename('../etc/pass:wd?.txt')).toBe('_etc_pass_wd_.txt');
    expect(formatBytes(1536, 'en')).toBe('1.5 KB');
    expect(fill('{a} e {b}', { a: 1, b: 'x' })).toBe('1 e x');
    expect(localize({ x: { pt: 'olá', en: 'hi' }, list: [{ pt: 'a', en: 'b' }] }, true)).toEqual({ x: 'hi', list: ['b'] });
  });
});

describe('Professional Tools · componentes do Bloco 1', () => {
  beforeEach(clearPrefs);
  afterEach(clearPrefs);

  it('JSON Studio valida, formata, mostra erro com linha e gera código', async () => {
    TestBed.configureTestingModule({ imports: [JsonStudioComponent], providers: [provideRouter([])] });
    TestBed.inject(I18nService).setLang('pt-BR');
    const fixture = TestBed.createComponent(JsonStudioComponent);
    const c = fixture.componentInstance;
    await settle(fixture, () => true);
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('JSON válido');
    c.text.set('{"b":1,"a":[1,2]}');
    c.sort();
    expect(c.text()).toBe('{\n  "a": [\n    1,\n    2\n  ],\n  "b": 1\n}');
    c.minify();
    expect(c.text()).toBe('{"a":[1,2],"b":1}');
    c.loadExample('invalid');
    await settle(fixture, () => true);
    expect(c.error()!.line).toBe(4);
    expect(el.querySelector('.lab-error')!.textContent).toContain('Linha 4');
    c.loadExample('order');
    c.tab.set('code');
    c.target.set('java-record');
    await settle(fixture, () => true);
    expect(c.generated()!.code).toContain('public record Root(');
    c.pathExpr.set('$.items[?(@.quantity > 1)].sku');
    const r = c.pathResult();
    const skus: unknown[] = r && r.ok ? r.matches.map((m) => m.value as unknown) : [];
    expect(skus).toEqual(['MS-010']);
    c.validateNow();
    expect(c.schemaResult()!.valid).toBeTrue();
    c.compareNow();
    expect(c.diff()!.rows!.map((d) => d.path)).toEqual(['$.status', '$.items[1].quantity', '$.coupon']);
  });

  it('JSON Studio não salva o conteúdo do editor', async () => {
    TestBed.configureTestingModule({ imports: [JsonStudioComponent], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(JsonStudioComponent);
    fixture.componentInstance.text.set('{"segredo":"valor-sensivel"}');
    await settle(fixture, () => true);
    const all = Object.keys(localStorage).map((k) => localStorage.getItem(k) ?? '').join('');
    expect(all).not.toContain('valor-sensivel');
  });

  it('Regex Studio executa no worker e mostra as correspondências', async () => {
    TestBed.configureTestingModule({ imports: [RegexStudioComponent], providers: [provideRouter([])] });
    TestBed.inject(I18nService).setLang('pt-BR');
    const fixture = TestBed.createComponent(RegexStudioComponent);
    const c = fixture.componentInstance;
    await settle(fixture, () => c.state().status === 'done');
    expect(c.run()!.matches.length).toBe(2);
    c.pattern.set('(');
    await settle(fixture, () => c.state().status === 'error');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Expressão inválida');
  });

  it('Cron Studio explica, lista execuções e monta o calendário', async () => {
    TestBed.configureTestingModule({ imports: [CronStudioComponent], providers: [provideRouter([])] });
    TestBed.inject(I18nService).setLang('pt-BR');
    const fixture = TestBed.createComponent(CronStudioComponent);
    const c = fixture.componentInstance;
    c.setZone('UTC');
    c.reference.set(Date.parse('2026-01-02T10:00:00Z'));
    await settle(fixture, () => true);
    expect(c.explanation()).toBe('Às 09:00, de segunda a sexta-feira.');
    expect(c.search()!.runs.length).toBe(10);
    expect(c.calendar().cells.filter((x) => x && x.count > 0).length).toBe(22);
    c.expr.set('0 9 * *');
    await settle(fixture, () => true);
    expect(c.errors()[0]).toContain('5');
  });
});
