import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { I18nService } from '../i18n/i18n.service';
import { settle } from '../ai-playground/shared/ai-testing';
import { Obj, listEndpoints } from './core/openapi';
import { ApiContractComponent } from './tools/api-contract/api-contract.component';
import { JwtSecurityComponent } from './tools/jwt-security/jwt-security.component';
import { SqlStudioComponent } from './tools/sql-studio/sql-studio.component';

describe('Professional Tools · componentes do Bloco 3', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(I18nService).setLang('pt-BR');
  });

  it('SQL Studio abre o SQLite real no worker, executa, analisa e não persiste o histórico por padrão', async () => {
    const fixture = TestBed.createComponent(SqlStudioComponent);
    const c = fixture.componentInstance;
    fixture.detectChanges();
    await settle(fixture, () => c.status() !== 'loading' && c.tables().length > 0, 1000);
    expect(c.status()).withContext(c.failure()).toBe('ready');
    expect(c.tables().length).toBe(7);
    c.setSql('SELECT COUNT(*) AS n FROM customers;');
    await c.run();
    expect(c.current()!.columns).toEqual(['n']);
    expect(Number(c.current()!.rows[0][0])).toBeGreaterThan(0);
    c.setSql('SELECT * FROM tabela_que_nao_existe;');
    await c.run();
    expect(c.message()!.kind).toBe('error');
    expect(c.message()!.text).toContain('tabela_que_nao_existe');
    c.setSql("SELECT * FROM orders WHERE status = 'paid';");
    await c.analyze();
    expect(c.analysis()!.length).toBe(1);
    expect(c.history().length).toBeGreaterThan(0);
    expect(Object.keys(localStorage).some((k) => localStorage.getItem(k)?.includes('tabela_que_nao_existe'))).toBeFalse();
    fixture.destroy();
  }, 30000);

  it('JWT & Security distingue token válido, expirado e alg=none e limpa tudo', async () => {
    const fixture = TestBed.createComponent(JwtSecurityComponent);
    const c = fixture.componentInstance;
    fixture.detectChanges();
    await c.example('valid', true);
    await c.verify();
    await settle(fixture, () => c.verifyOutcome()?.status === 'valid', 300);
    expect(c.verifyOutcome()!.status).toBe('valid');
    await c.example('expired', true);
    await settle(fixture, () => c.claims().some((x) => x.status === 'expired'), 300);
    expect(c.claims().some((x) => x.status === 'expired')).toBeTrue();
    await c.example('none', true);
    await c.verify();
    await settle(fixture, () => !!c.verifyOutcome(), 300);
    expect(c.verifyOutcome()!.status).toBe('rejected');
    c.clearAll();
    expect(c.token()).toBe('');
    expect(c.key()).toBe('');
    expect(Object.values(localStorage).some((v) => String(v).includes('eyJ'))).toBeFalse();
    fixture.destroy();
  });

  it('API Contract Studio valida, edita visualmente com desfazer, gera payload e simula o mock', async () => {
    const fixture = TestBed.createComponent(ApiContractComponent);
    const c = fixture.componentInstance;
    fixture.detectChanges();
    await settle(fixture, () => c.text().startsWith('openapi:'), 300);
    expect(c.counts().e).toBe(0);
    const before = listEndpoints(c.doc()).length;
    c.newPath.set('/produtos/{produtoId}');
    c.startNewEndpoint();
    await c.saveOperation();
    expect(listEndpoints(c.doc()).length).toBe(before + 1);
    expect(c.text()).toContain('/produtos/{produtoId}');
    await c.undo();
    expect(listEndpoints(c.doc()).length).toBe(before);
    c.generatePayload();
    c.validateCurrentPayload();
    expect(c.payloadResult()!.ok).toBeTrue();
    c.payload.set('{"x":');
    c.validateCurrentPayload();
    expect(c.payloadResult()!.ok).toBeFalse();
    c.mockLatency.set(0);
    c.selectMockEp('post /pedidos');
    c.send();
    await settle(fixture, () => !c.mockBusy(), 300);
    expect(c.mockResponse()!.status).toBe(201);
    c.mockHeaders.set('');
    c.send();
    await settle(fixture, () => !c.mockBusy(), 300);
    expect(c.mockResponse()!.status).toBe(401);
    c.setCodeOutput('curl');
    expect(c.code()).toContain("curl -X POST 'https://api.example.com/v1/pedidos'");
    // texto inválido não substitui o último contrato válido
    c.onText('openapi: [');
    await settle(fixture, () => !!c.parseError(), 1500);
    expect(((c.doc() as Obj)['info'] as Obj)['title']).toContain('Pedidos');
    fixture.destroy();
  });
});
