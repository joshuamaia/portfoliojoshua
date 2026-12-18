import { clearStoredPreferences, useLang } from '../../../testing/test-icons';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { l } from '../../lab.model';
import { FlowSpec, NodeSpec, buildXml } from './bpmn-builder';
import { BpmnImportError, parseBpmn } from './bpmn-parser';
import { ANALYSTS, Queued, assign } from './distribution';
import { ENGINE_LIMITS, EngineOptions, WorkflowEngine, teamLoad } from './engine';
import { ExpressionError, evaluate, evaluateCondition, parseAssignments } from './expression';
import { SCENARIOS } from './scenarios';
import { validate } from './validator';
import { parseValue } from './variables-editor.component';
import { WorkflowLabComponent } from './workflow-lab.component';
import { SNIPPETS } from './workflow-lab.snippets';
import { NodeType, Variables, parseDuration } from './workflow.model';

const MANUAL: EngineOptions = { strategy: 'least-loaded', autoAnalysts: false, failureRate: 0 };
const AUTO: EngineOptions = { ...MANUAL, autoAnalysts: true };

/** Processo de teste: [id, tipo, coluna, linha, extras] */
function process(nodes: [string, NodeType, Partial<NodeSpec>?][], flows: (FlowSpec | [string, string])[]): string {
  return buildXml({ id: 'x', name: l('Teste', 'Test'), description: l('', ''), lanes: [{ name: l('Raia', 'Lane'), rows: 1 }], nodes: nodes.map(([id, type, extra], i) => ({ id, type, name: l(id, id), at: [i, 0], ...extra })), flows: flows.map((f) => (Array.isArray(f) ? { from: f[0], to: f[1] } : f)), variables: {}, vary: {} }, 'pt');
}
const engineOf = (xml: string, options = MANUAL, seed = 7) => new WorkflowEngine(parseBpmn(xml).def, options, seed);
const run = (e: WorkflowEngine, max = 5000) => {
  let n = 0;
  while (n < max && e.step()) n++;
  return n;
};
const codes = (xml: string) => {
  const { def, issues } = parseBpmn(xml);
  return [...issues, ...validate(def)].map((i) => i.code);
};
const scenario = (id: string) => SCENARIOS.find((s) => s.id === id)!;

describe('Workflow Lab: expressões', () => {
  beforeEach(() => clearStoredPreferences());

  it('respeita precedência, parênteses, lógica e curto-circuito', () => {
    const v: Variables = { a: 2, b: 3, ok: true, name: 'x' };
    expect(evaluate('a + b * 2', v)).toBe(8);
    expect(evaluate('(a + b) * 2', v)).toBe(10);
    expect(evaluate('-a - 1', v)).toBe(-3);
    expect(evaluateCondition('a < b and not (b <= a) && name == "x"', v)).toBeTrue();
    expect(evaluateCondition('ok or missing', v)).toBeTrue();
    expect(evaluateCondition('${a >= 2}', v)).toBeTrue();
    expect(evaluateCondition('= a != 2', v)).toBeFalse();
    expect(parseAssignments('t = a * 2; big = t > 3')).toEqual([{ name: 't', expression: 'a * 2' }, { name: 'big', expression: 't > 3' }]);
  });

  it('recusa código, propriedades, protótipo, tipos trocados e tamanhos excessivos', () => {
    for (const bad of ['alert(1)', 'window.location', 'a = 1', 'constructor', '__proto__', 'a[0]', '`x`', '', 'a +', '1 +* 2', 'x'.repeat(300), `${'('.repeat(50)}1${')'.repeat(50)}`, '"a" < 2', '1 / 0']) {
      expect(() => evaluate(bad, { a: 1 })).withContext(bad).toThrowError(ExpressionError);
    }
    expect(() => evaluateCondition('a + 1', { a: 1 })).toThrowError(ExpressionError);
    for (const bad of ['true = 1', '__proto__ = 1', 'x == 1', 'x']) expect(() => parseAssignments(bad)).withContext(bad).toThrowError(ExpressionError);
  });

  it('durações ISO 8601 e valores digitados', () => {
    expect([parseDuration('PT30M'), parseDuration('P1DT2H'), parseDuration('PT90S')]).toEqual([30, 1560, 1.5]);
    for (const bad of ['', 'P', 'PT', '30', 'P900D', 'PT0M', undefined]) expect(parseDuration(bad)).withContext(String(bad)).toBeNull();
    expect([parseValue('12,5'), parseValue('true'), parseValue('abc'), parseValue('x'.repeat(200))]).toEqual([12.5, true, 'abc', null]);
  });
});

describe('Workflow Lab: importação e validação', () => {
  beforeEach(() => clearStoredPreferences());

  it('lê os oito cenários nos dois idiomas, sem erros nem avisos', () => {
    expect(SCENARIOS.length).toBe(8);
    for (const s of SCENARIOS) {
      for (const lang of ['pt', 'en'] as const) {
        const { def, issues } = parseBpmn(buildXml(s, lang));
        expect([...issues, ...validate(def)]).withContext(s.id).toEqual([]);
        expect(def.nodes.size).toBe(s.nodes.length);
        expect(def.flows.size).toBe(s.flows.length);
        expect(def.lanes).toEqual(s.lanes.map((x) => x.name[lang]));
        expect([...def.nodes.values()].every((n) => n.lane)).toBeTrue();
      }
    }
  });

  it('recusa arquivos perigosos, grandes, malformados ou sem diagrama', () => {
    const ok = buildXml(SCENARIOS[0], 'pt');
    const code = (xml: string) => {
      try {
        parseBpmn(xml);
        return 'ok';
      } catch (e) {
        return (e as BpmnImportError).code;
      }
    };
    expect(code(ok)).toBe('ok');
    expect(code(ok.replace('<bpmn:definitions', '<!DOCTYPE x [<!ENTITY a SYSTEM "file:///etc/passwd">]><bpmn:definitions'))).toBe('forbidden');
    expect(code(ok.replace('?>', '?><?xml-stylesheet href="https://example.com/x.xsl"?>'))).toBe('forbidden');
    expect(code(ok.replace('</bpmn:process>', '<bpmn:extensionElements><script xmlns="http://www.w3.org/1999/xhtml">alert(1)</script></bpmn:extensionElements></bpmn:process>'))).toBe('forbidden');
    expect(code(ok.replace('id="Score_di"', 'id="Score_di" xmlns:bioc="b" bioc:fill="url(https://example.com/x)"'))).toBe('forbidden');
    expect(code(ok.replace(/ x="\d+"/, ' x="9999999"'))).toBe('malformed');
    expect(code(ok + ' '.repeat(400_000))).toBe('too-large');
    expect(code('<a><b></a>')).toBe('malformed');
    expect(code('<html/>')).toBe('not-bpmn');
    expect(code(ok.replace(/<bpmndi:BPMNDiagram[\s\S]*<\/bpmndi:BPMNDiagram>/, ''))).toBe('no-diagram');
    const many = Array.from({ length: 100 }, (_, i) => `<bpmn:userTask id="U${i}"/>`).join('');
    expect(code(ok.replace('</bpmn:process>', `${many}</bpmn:process>`))).toBe('too-complex');
  });

  it('identifica elementos fora do subconjunto e nunca lê scripts do arquivo', () => {
    const xml = process([['S', 'start'], ['T', 'script', { assign: 'x = 1' }], ['E', 'end']], [['S', 'T'], ['T', 'E']]);
    const issue = (from: string, to: string) => parseBpmn(xml.replace(from, to)).issues;
    expect(issue('</bpmn:process>', '<bpmn:inclusiveGateway id="G" name="Todos"/></bpmn:process>')).toEqual([{ level: 'error', code: 'unsupported', id: 'G', detail: 'Todos (inclusiveGateway)' }]);
    expect(issue('</bpmn:startEvent>', '<bpmn:messageEventDefinition/></bpmn:startEvent>').map((i) => i.code)).toEqual(['unsupported', 'broken-flow']);
    expect(issue('</bpmn:scriptTask>', '<bpmn:script>fetch("https://example.com")</bpmn:script></bpmn:scriptTask>').map((i) => i.code)).toEqual(['script-ignored']);
    expect(issue('sim:assign', 'sim:behavior="toString" sim:assign').length).toBe(0);
  });

  it('aponta os problemas estruturais', () => {
    expect(codes(process([['A', 'user']], []))).toEqual(jasmine.arrayContaining(['no-start', 'no-end', 'dead-end']));
    expect(codes(process([['S', 'start'], ['S2', 'start'], ['E', 'end'], ['X', 'user']], [['S', 'E'], ['S2', 'E'], ['X', 'E']]))).toEqual(['many-starts', 'unreachable']);
    expect(codes(process([['S', 'start'], ['T', 'timer', { duration: 'amanhã' }], ['V', 'service'], ['E', 'end']], [['S', 'T'], ['T', 'V'], ['V', 'E']]))).toEqual(['timer', 'behavior']);
    const gate = (flows: FlowSpec[]) => codes(process([['S', 'start'], ['G', 'exclusive'], ['A', 'user'], ['E', 'end']], [['S', 'G'], ...flows, ['A', 'E']]));
    expect(gate([{ from: 'G', to: 'A' }, { from: 'G', to: 'E', otherwise: true }])).toEqual(['condition-missing']);
    expect(gate([{ from: 'G', to: 'A', when: 'a >' }, { from: 'G', to: 'E', when: 'a' }])).toEqual(['expression', 'no-default']);
    expect(codes(process([['S', 'start'], ['A', 'user'], ['B', 'user'], ['E', 'end']], [['S', 'A'], ['A', 'B'], ['A', 'E'], ['B', 'A']]))).toEqual(['fanout']);
  });
});

describe('Workflow Lab: motor', () => {
  beforeEach(() => clearStoredPreferences());

  it('os oito cenários terminam sozinhos com analistas simulados, sem incidentes', () => {
    for (const s of SCENARIOS) {
      const e = engineOf(buildXml(s, 'pt'), AUTO);
      for (let i = 0; i < 10; i++) expect(e.start(s.variables)).not.toBeNull();
      run(e);
      expect(e.instances.every((i) => i.status === 'completed')).withContext(s.id).toBeTrue();
      expect(e.tasks.every((t) => t.state === 'done')).toBeTrue();
      expect(e.jobs.every((j) => j.state === 'done')).toBeTrue();
    }
  });

  it('a mesma semente repete a mesma execução', () => {
    const history = () => {
      const e = engineOf(buildXml(scenario('deployment'), 'pt'), { ...AUTO, failureRate: 0.3 });
      for (let i = 0; i < 4; i++) e.start({ attempt: 0 });
      run(e);
      return JSON.stringify(e.history);
    };
    expect(history()).toBe(history());
  });

  it('tarefa humana para o fluxo; a decisão muda a variável e o caminho', () => {
    for (const approved of [true, false]) {
      const e = engineOf(buildXml(scenario('credit'), 'pt'));
      const i = e.start({ amount: 20_000, income: 4500 })!; // score médio: análise humana
      run(e);
      expect(i.tokens.map((t) => [t.node, t.state])).toEqual([['Review', 'task']]);
      const task = e.tasks[0];
      expect(e.completeTask(task.id)).toBeFalse(); // decisão obrigatória
      expect(e.completeTask(task.id, approved)).toBeTrue();
      expect(e.completeTask(task.id, approved)).toBeFalse(); // já concluída
      run(e);
      expect(i.status).toBe('completed');
      expect(i.variables['approved']).toBe(approved);
      expect(i.visited.has(approved ? 'EndOk' : 'EndNo')).toBeTrue();
      expect(i.visited.has(approved ? 'EndNo' : 'EndOk')).toBeFalse();
    }
  });

  it('gateway exclusivo: primeira condição verdadeira, fluxo padrão e incidente recuperável', () => {
    const xml = process([['S', 'start'], ['G', 'exclusive'], ['A', 'end'], ['B', 'end']], [['S', 'G'], { from: 'G', to: 'A', when: 'n > 10' }, { from: 'G', to: 'B', when: 'n > 5' }]);
    const e = engineOf(xml);
    const [a, b, c, d] = [20, 7, 1, 'texto'].map((n) => e.start({ n })!);
    run(e);
    expect([a.visited.has('A'), a.visited.has('B'), b.visited.has('B')]).toEqual([true, false, true]);
    expect([c.incident!.code, d.incident!.code]).toEqual(['no-condition', 'expression']);
    e.setVariable(c.id, 'n', 8);
    expect(e.retry(c.id)).toBeTrue();
    run(e);
    expect(c.status).toBe('completed');
    expect(d.status).toBe('incident');
  });

  it('gateway paralelo: divide, espera todos os ramos e une em um token', () => {
    const e = engineOf(buildXml(scenario('onboarding'), 'pt'));
    const i = e.start({})!;
    run(e);
    expect(i.tokens.map((t) => t.state).sort()).toEqual(['join', 'task', 'task']);
    e.completeTask(e.tasks[0].id);
    run(e);
    expect(i.tokens.filter((t) => t.state === 'join').length).toBe(2);
    expect(i.visited.has('Welcome')).toBeFalse();
    e.completeTask(e.tasks[1].id);
    run(e);
    expect(i.tokens.map((t) => t.node)).toEqual(['Welcome']);
    e.completeTask(e.tasks[2].id);
    run(e);
    expect(i.status).toBe('completed');
  });

  it('detecta junção impossível, ciclo sem saída e explosão de tokens sem travar', () => {
    const deadlock = engineOf(process([['S', 'start'], ['G', 'exclusive'], ['J', 'parallel'], ['E', 'end']], [['S', 'G'], { from: 'G', to: 'J', when: 'true' }, { from: 'G', to: 'J', otherwise: true }, ['J', 'E']]));
    const cycle = engineOf(process([['S', 'start'], ['A', 'script', { assign: 'x = 1' }], ['G', 'exclusive'], ['E', 'end']], [['S', 'A'], ['A', 'G'], { from: 'G', to: 'A', when: 'x == 1' }, { from: 'G', to: 'E', otherwise: true }]));
    const bomb = engineOf(process([['S', 'start'], ['G', 'parallel'], ['E', 'end']], [['S', 'G'], ['G', 'E'], ['G', 'E'], ['G', 'E']]).replace('<bpmn:outgoing>Flow_4</bpmn:outgoing>', '<bpmn:outgoing>Flow_4</bpmn:outgoing>'));
    for (const e of [deadlock, cycle, bomb]) {
      e.start({});
      expect(run(e)).toBeLessThan(ENGINE_LIMITS.steps * 2);
    }
    expect(deadlock.instances[0].incident!.code).toBe('deadlock');
    expect(cycle.instances[0].incident!.code).toBe('cycle');
    expect(cycle.instances[0].status).toBe('failed');
    expect(bomb.instances[0].status).toBe('completed');
    const loop = engineOf(process([['S', 'start'], ['M', 'exclusive'], ['G', 'parallel'], ['E', 'end']], [['S', 'M'], ['M', 'G'], ['G', 'M'], ['G', 'M'], ['G', 'E']]));
    loop.start({});
    run(loop);
    expect(loop.instances[0].incident!.code).toBe('tokens');
  });

  it('serviços: fila com dois executores, novas tentativas, incidente e retomada', () => {
    const xml = process([['S', 'start'], ['V', 'service', { behavior: 'payment', minutes: 5 }], ['E', 'end']], [['S', 'V'], ['V', 'E']]);
    const e = engineOf(xml);
    for (let i = 0; i < 5; i++) e.start({});
    for (let i = 0; i < 10; i++) e.step();
    expect(e.jobs.filter((j) => j.state === 'running').length).toBe(2);
    run(e);
    expect(e.clock).toBe(15); // 5 serviços de 5 min em 2 executores
    const failing = engineOf(xml, { ...MANUAL, failureRate: 1 });
    const i = failing.start({})!;
    run(failing);
    expect(i.incident!.code).toBe('service');
    expect(failing.jobs[0].attempt).toBe(3);
    failing.options = MANUAL;
    failing.retry(i.id);
    run(failing);
    expect([i.status, i.variables['paid']]).toEqual(['completed', true]);
    const once = engineOf(xml);
    once.failNext = true;
    once.start({});
    run(once);
    expect(once.history.filter((h) => h.kind === 'job-retry').length).toBe(1);
    expect(once.instances[0].status).toBe('completed');
  });

  it('temporizador e script avançam o relógio e calculam variáveis', () => {
    const e = engineOf(process([['S', 'start'], ['T', 'timer', { duration: 'PT2H' }], ['C', 'script', { assign: 'total = price * 2; big = total > 10' }], ['E', 'end']], [['S', 'T'], ['T', 'C'], ['C', 'E']]));
    const i = e.start({ price: 6 })!;
    run(e);
    expect([e.clock, i.variables['total'], i.variables['big'], i.endedAt]).toEqual([120, 12, true, 120]);
  });

  it('cancelar encerra tarefas e tokens e libera o analista; limite de instâncias', () => {
    const e = engineOf(process([['S', 'start'], ['U', 'user'], ['E', 'end']], [['S', 'U'], ['U', 'E']]), { ...MANUAL, strategy: 'round-robin' });
    for (let i = 0; i < 7; i++) e.start({});
    run(e);
    expect(teamLoad(e.tasks)[0].queue.length).toBe(1);
    expect(e.cancel(1)).toBeTrue();
    expect(e.cancel(1)).toBeFalse();
    expect([e.instances[0].status, e.tasks[0].state, e.tasks[6].state]).toEqual(['cancelled', 'cancelled', 'progress']);
    expect(e.setVariable(1, 'x', 1)).toBeFalse();
    for (let i = 0; i < 30; i++) e.start({});
    expect(e.instances.length).toBe(ENGINE_LIMITS.instances);
  });
});

describe('Workflow Lab: distribuição de tarefas', () => {
  beforeEach(() => clearStoredPreferences());
  const q = (analyst: string, priority: Queued['priority'] = 'normal', minutes = 10): Queued => ({ analyst, priority, minutes });

  it('cada estratégia escolhe o analista esperado', () => {
    expect([0, 1, 6].map((turn) => assign('round-robin', { priority: 'normal' }, [], turn))).toEqual(['ana', 'bruno', 'ana']);
    expect(assign('least-loaded', { priority: 'normal' }, [q('ana'), q('bruno')], 0)).toBe('carla');
    expect(assign('specialty', { specialty: 'technology', priority: 'normal' }, [q('diego')], 0)).toBe('elisa');
    expect(assign('specialty', { priority: 'normal' }, [q('ana')], 0)).toBe('bruno');
    const busy = ANALYSTS.slice(1).map((a) => q(a.id, 'high', 5));
    // Para a tarefa urgente, as de prioridade baixa da Ana não contam como espera
    expect(assign('priority', { priority: 'high' }, [q('ana', 'low', 500), ...busy], 0)).toBe('ana');
    expect(assign('priority', { priority: 'low' }, [q('ana', 'low', 500), ...busy], 0)).toBe('bruno');
  });

  it('a fila individual atende primeiro a maior prioridade', () => {
    const e = engineOf(process([['S', 'start'], ['U', 'user', { minutes: 10 }], ['E', 'end']], [['S', 'U'], ['U', 'E']]), { ...AUTO, strategy: 'round-robin' });
    for (let i = 0; i < 12; i++) e.start({}, i === 6 ? 'low' : 'normal');
    e.start({}, 'high'); // 13ª: também vai para Ana
    run(e);
    const ana = e.tasks.filter((t) => t.analyst === 'ana').sort((a, b) => a.startedAt! - b.startedAt!);
    expect(ana.map((t) => t.instance)).toEqual([1, 13, 7]);
  });
});

describe('WorkflowLabComponent', () => {
  let fixture: ComponentFixture<WorkflowLabComponent>;
  const el = () => fixture.nativeElement as HTMLElement;
  const button = (text: string) => [...el().querySelectorAll('button')].find((b) => b.textContent?.trim() === text)!;
  const until = async (ok: () => unknown) => {
    for (let i = 0; i < 400 && !ok(); i++) {
      await new Promise((r) => setTimeout(r, 25));
      fixture.detectChanges();
    }
    expect(ok()).toBeTruthy();
  };

  beforeEach(async () => {
    clearStoredPreferences();
    Object.keys(localStorage).filter((k) => k.startsWith('engPlayground:v1:workflow')).forEach((k) => localStorage.removeItem(k));
    await TestBed.configureTestingModule({ imports: [WorkflowLabComponent], providers: [provideRouter([])] }).compileComponents();
    fixture = TestBed.createComponent(WorkflowLabComponent);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
  });
  afterEach(() => {
    fixture.destroy();
    el().remove();
  });

  it('desenha o diagrama, destaca tokens e aprova uma tarefa pela tela', async () => {
    await until(() => el().querySelector('[data-element-id="Score"]'));
    expect(el().querySelector('.bjs-powered-by')).not.toBeNull();
    const s = fixture.componentInstance.session;
    s.openScenario('purchase');
    s.launch(1);
    while (s.step());
    fixture.detectChanges();
    await until(() => el().querySelector('[data-element-id="Manager"].wf-active'));
    expect(el().querySelector('.wf-token')!.textContent).toBe('1');
    button('Aprovar').click();
    while (s.step());
    fixture.detectChanges();
    expect(s.engine()!.instances[0].status).toBe('completed');
    expect(el().textContent).toContain('Instância concluída');
    for (const c of fixture.componentInstance.code) expect(SNIPPETS[c.id]).withContext(c.id).toBeDefined();
  });

  it('editor: adiciona, conecta, altera, desfaz e mantém o XML válido e exportável', async () => {
    const c = fixture.componentInstance;
    c.session.openBlank();
    c.setMode('edit');
    fixture.detectChanges();
    await until(() => c.editor() && el().querySelector('.bc-tall [data-element-id="Task"]'));
    const d = c.editor()!;
    const changed = async (action: () => unknown) => {
      const before = c.session.model().xml;
      action();
      await until(() => c.session.model().xml !== before);
    };
    const def = () => c.session.parsed().def!;
    let id = '';
    await changed(() => (id = d.append('service', 'Task')!));
    expect(def().nodes.get(id)!.type).toBe('service');
    expect(c.session.valid()).toBeFalse();
    await changed(() => d.setSim(id, { behavior: 'payment', minutes: '7' }));
    expect([def().nodes.get(id)!.behavior, def().nodes.get(id)!.minutes]).toEqual(['payment', 7]);
    await changed(() => d.rename(id, 'Pagar'));
    expect(d.connect(id, 'End')).toBeTrue();
    expect(d.connect('End', id)).toBeFalse();
    await changed(() => d.remove([...def().flows.values()].find((f) => f.source === 'Task' && f.target === 'End')!.id));
    await until(() => c.session.valid());
    expect(def().nodes.get(id)!.name).toBe('Pagar');
    let timer = '';
    await changed(() => (timer = d.append('timer', null)!));
    expect(def().nodes.get(timer)!.duration).toBe('PT1H');
    await changed(() => d.undo());
    if (def().nodes.has(timer)) await changed(() => d.undo());
    expect(def().nodes.has(timer)).toBeFalse();
    expect(c.history().redo).toBeTrue();
    expect(c.session.launch(1)).toBe(1);
    // A paleta oferece somente o subconjunto
    expect(el().querySelector('[data-action="create.data-store"]')).toBeNull();
    expect(el().querySelector('[data-action="create.parallel"]')).not.toBeNull();
  });

  it('importa, recusa, guarda o modelo editado, salva e restaura', async () => {
    const c = fixture.componentInstance;
    const pick = async (text: string) => {
      const field = { files: [new File([text], 'meu processo.bpmn')], value: 'x' };
      await c.importFile(field as unknown as HTMLInputElement);
      fixture.detectChanges();
    };
    await pick('<!DOCTYPE a><a/>');
    expect(el().querySelector('.lab-error')!.textContent).toContain('recusado');
    expect(c.scenario()!.id).toBe('credit');
    const xml = process([['S', 'start'], ['E', 'end']], [['S', 'E']]);
    await pick(xml);
    expect(c.session.model().name).toBe('meu processo');
    c.session.edit(xml.replace('name="S"', 'name="Outro"'));
    c.session.openScenario('support');
    c.session.restoreStash();
    expect(c.session.model().xml).toContain('Outro');
    expect(c.saveModel('  ')).toBeFalse();
    expect(c.saveModel('Meu')).toBeTrue();
    expect(localStorage.getItem('engPlayground:v1:workflow:models')).toContain('Meu');
    c.openSaved(c.saved()[0]);
    expect(c.session.model().name).toBe('Meu');
    c.removeSaved(c.saved()[0]);
    expect(localStorage.getItem('engPlayground:v1:workflow:models')).toBeNull();
  });

  it('demonstração: o documento da semente fixa é aprovado pelo gateway', () => {
    const s = fixture.componentInstance.session;
    s.openScenario('documents');
    s.launch(1);
    while (s.step());
    const engine = s.engine()!;
    expect(engine.instances[0].variables['complete']).toBeTrue();
    expect(engine.tasks.map((t) => t.node)).toEqual(['Review']);
    engine.completeTask(engine.tasks[0].id, true);
    while (s.step());
    expect(engine.instances[0].visited.has('EndOk')).toBeTrue();
  });

  it('reproduz, pausa, espera pessoas, cancela e troca de idioma', async () => {
    const c = fixture.componentInstance;
    c.session.speed.set(10);
    c.session.openScenario('onboarding');
    c.start();
    await until(() => c.stats()!.waiting);
    expect(c.session.playing()).toBeTrue();
    expect(el().textContent).toContain('Aguardando uma tarefa humana');
    c.session.cancelAll();
    await until(() => !c.session.playing());
    expect(c.stats()!.finished).toBeTrue();
    c.session.stop();
    useLang('en');
    fixture.detectChanges();
    expect(c.session.model().name).toBe('Employee onboarding');
    expect(el().textContent).toContain('Start an instance to see the tokens');
  });
});
