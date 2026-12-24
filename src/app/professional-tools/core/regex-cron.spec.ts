import { compileRegex, groupLayout, regexWarnings, runRegex, segments } from './regex';
import { CronSchedule, fromWallTime, nextRuns, parseCron, wallTime } from './cron';
import { explainCron } from './cron-explain';
import { buildExpression, defaultFields } from '../tools/cron-studio/cron-builder';
import { WorkerTask, WorkerTaskError } from '../shared/worker-task';

describe('Professional Tools · Regex', () => {
  it('encontra correspondências com posições, grupos numerados e nomeados', () => {
    const r = runRegex('(?<ano>\\d{4})-(\\d{2})', 'g', 'em 2026-03 e 2027-11', null);
    expect(r.matches.length).toBe(2);
    expect(r.matches[0].start).toBe(3);
    expect(r.matches[0].end).toBe(10);
    expect(r.matches[1].groups[0]).toEqual({ index: 1, name: 'ano', value: '2027', start: 13, end: 17 });
    expect(r.matches[1].groups[1].name).toBeNull();
    expect(r.groupNames).toEqual(['ano']);
  });

  it('respeita flags: sem g só a primeira; i ignora caixa; m por linha', () => {
    expect(runRegex('a', '', 'aaa', null).matches.length).toBe(1);
    expect(runRegex('abc', 'gi', 'ABC abc', null).matches.length).toBe(2);
    expect(runRegex('^x', 'gm', 'x\nx\ny', null).matches.length).toBe(2);
    expect(runRegex('^x', 'g', 'x\nx', null).matches.length).toBe(1);
  });

  it('substitui com $1 e $<nome>', () => {
    expect(runRegex('(?<d>\\d{2})/(\\d{2})', 'g', '05/01 e 31/12', '$2-$<d>').replaced).toBe('01-05 e 12-31');
  });

  it('não entra em laço com correspondências vazias', () => {
    const r = runRegex('x*', 'g', 'ab', null);
    expect(r.matches.length).toBe(3);
  });

  it('identifica expressões inválidas e combinação u+v', () => {
    expect(compileRegex('(', 'g').ok).toBeFalse();
    expect(compileRegex('a', 'uv').ok).toBeFalse();
    expect(() => runRegex('[', 'g', 'x', null)).toThrow();
  });

  it('segmentos cobrem o texto inteiro', () => {
    const text = 'um 1 dois 22';
    const r = runRegex('\\d+', 'g', text, null);
    const segs = segments(text, r.matches);
    expect(segs.map((s) => s.text).join('')).toBe(text);
    expect(segs.filter((s) => s.match !== null).map((s) => s.text)).toEqual(['1', '22']);
  });

  it('mapa de grupos ignora escapes, classes e grupos não capturantes', () => {
    expect(groupLayout('(a)(?:b)(?<n>c)\\((?=d)[(]')).toEqual([null, 'n']);
  });

  it('heurística aponta padrões perigosos sem alarmar separadores literais', () => {
    expect(regexWarnings('^(a+)+$')).toContain('nested-quantifier');
    expect(regexWarnings('(\\w+\\s?)*')).toContain('nested-quantifier');
    expect(regexWarnings('(a|ab)*')).toContain('overlapping-alternation');
    expect(regexWarnings('.*foo.*')).toContain('adjacent-wildcards');
    expect(regexWarnings('(\\w)\\1')).toContain('backreference');
    expect(regexWarnings('[\\w.+-]+@[\\w-]+(?:\\.[\\w-]+)+')).toEqual([]);
    expect(regexWarnings('\\d{3}-\\d{4}')).toEqual([]);
  });
});

describe('Professional Tools · WorkerTask', () => {
  it('rejeita com timeout e encerra o worker quando ele não responde', async () => {
    let terminated = 0;
    const fake = { postMessage: () => {}, terminate: () => terminated++, onmessage: null, onerror: null } as unknown as Worker;
    const task = new WorkerTask<{ x: number }, { id: number }>(() => fake);
    await expectAsync(task.run({ x: 1 }, 20)).toBeRejectedWith(new WorkerTaskError('timeout'));
    expect(terminated).toBe(1);
    expect(task.busy).toBeFalse();
  });

  it('cancelar rejeita a tarefa pendente com "cancelled"', async () => {
    const fake = { postMessage: () => {}, terminate: () => {}, onmessage: null, onerror: null } as unknown as Worker;
    const task = new WorkerTask<{ x: number }, { id: number }>(() => fake);
    const p = task.run({ x: 1 }, 5000);
    task.cancel();
    await expectAsync(p).toBeRejectedWith(new WorkerTaskError('cancelled'));
  });

  it('entrega a resposta com o mesmo id', async () => {
    const fake = {
      terminate: () => {},
      onerror: null,
      onmessage: null as ((e: MessageEvent) => void) | null,
      postMessage(this: { onmessage: (e: MessageEvent) => void }, msg: { id: number }) {
        setTimeout(() => this.onmessage({ data: { id: msg.id, ok: true } } as MessageEvent));
      },
    };
    const task = new WorkerTask<{ x: number }, { id: number; ok: boolean }>(() => fake as unknown as Worker);
    expect((await task.run({ x: 1 }, 1000)).ok).toBeTrue();
  });

  it('executa a regex real em Web Worker e encerra o ReDoS no prazo', async () => {
    const task = new WorkerTask<object, { id: number; ok: boolean }>(() => new Worker(new URL('../tools/regex-studio/regex.worker', import.meta.url), { type: 'module' }));
    const ok = await task.run({ pattern: 'b', flags: 'g', text: 'abcb', replacement: null }, 5000);
    expect(ok.ok).toBeTrue();
    const t0 = performance.now();
    await expectAsync(task.run({ pattern: '^(a+)+$', flags: '', text: 'a'.repeat(40) + 'b', replacement: null }, 300)).toBeRejectedWith(new WorkerTaskError('timeout'));
    expect(performance.now() - t0).toBeLessThan(2000);
    task.dispose();
  });
});

describe('Professional Tools · Cron', () => {
  const runs = (expr: string, dialect: 'unix' | 'quartz' | 'spring', from: string, n: number, tz = 'UTC') => {
    const p = parseCron(expr, dialect);
    if (!p.ok) throw new Error(JSON.stringify(p.errors));
    return nextRuns(p.schedule, Date.parse(from), n, tz).runs.map((r) => new Date(r.ms).toISOString());
  };

  it('valida por dialeto', () => {
    expect(parseCron('*/5 * * * *', 'unix').ok).toBeTrue();
    expect(parseCron('0 */5 * * * *', 'unix').ok).toBeFalse();
    expect(parseCron('0 0 12 * * ?', 'quartz').ok).toBeTrue();
    expect(parseCron('0 0 12 * * *', 'quartz').ok).toBeFalse();
    expect(parseCron('0 0 12 ? * ?', 'quartz').ok).toBeFalse();
    expect(parseCron('0 0 12 L * *', 'spring').ok).toBeTrue();
    expect(parseCron('0 0 L * *', 'unix').ok).toBeFalse();
    expect(parseCron('60 * * * *', 'unix').ok).toBeFalse();
    expect(parseCron('*/0 * * * *', 'unix').ok).toBeFalse();
    expect(parseCron('@daily', 'unix').ok).toBeTrue();
    expect(parseCron('@daily', 'quartz').ok).toBeFalse();
    expect(parseCron('@reboot', 'unix').ok).toBeFalse();
    const err = parseCron('0 25 * * *', 'unix');
    expect(!err.ok && err.errors[0]).toEqual(jasmine.objectContaining({ field: 'hour', code: 'range' }));
  });

  it('próximas execuções: a cada 15 minutos e dias úteis', () => {
    expect(runs('*/15 * * * *', 'unix', '2026-01-01T00:07:00Z', 3)).toEqual(['2026-01-01T00:15:00.000Z', '2026-01-01T00:30:00.000Z', '2026-01-01T00:45:00.000Z']);
    // 2026-01-02 é sexta; próximo dia útil depois é segunda 05
    expect(runs('0 9 * * 1-5', 'unix', '2026-01-02T10:00:00Z', 2)).toEqual(['2026-01-05T09:00:00.000Z', '2026-01-06T09:00:00.000Z']);
  });

  it('Unix: dia do mês OU dia da semana; Spring: E', () => {
    // dia 13 ou sexta-feira em fevereiro de 2026 (sextas: 6, 13, 20, 27)
    expect(runs('0 0 13 * 5', 'unix', '2026-02-01T00:00:00Z', 4).map((s) => s.slice(8, 10))).toEqual(['06', '13', '20', '27']);
    // Spring exige as duas condições: sexta-feira 13
    expect(runs('0 0 0 13 * FRI', 'spring', '2026-01-01T00:00:00Z', 1)).toEqual(['2026-02-13T00:00:00.000Z']);
  });

  it('datas especiais: último dia, último dia útil, W, nL e n#k', () => {
    expect(runs('0 0 0 L * ?', 'quartz', '2026-02-01T00:00:00Z', 2)).toEqual(['2026-02-28T00:00:00.000Z', '2026-03-31T00:00:00.000Z']);
    expect(runs('0 0 0 L * ?', 'quartz', '2028-02-01T00:00:00Z', 1)).toEqual(['2028-02-29T00:00:00.000Z']);
    // 31/01/2026 é sábado → último dia útil é sexta 30
    expect(runs('0 0 0 LW * ?', 'quartz', '2026-01-01T00:00:00Z', 1)).toEqual(['2026-01-30T00:00:00.000Z']);
    // 1W em 01/08/2026 (sábado) → segunda 03 (não volta para julho)
    expect(runs('0 0 0 1W * ?', 'quartz', '2026-07-15T00:00:00Z', 1)).toEqual(['2026-08-03T00:00:00.000Z']);
    // última sexta de março de 2026 (Quartz 6 = sexta)
    expect(runs('0 0 0 ? * 6L', 'quartz', '2026-03-01T00:00:00Z', 1)).toEqual(['2026-03-27T00:00:00.000Z']);
    // terceira segunda de março de 2026
    expect(runs('0 0 0 * * MON#3', 'spring', '2026-03-01T00:00:00Z', 1)).toEqual(['2026-03-16T00:00:00.000Z']);
    expect(runs('0 0 0 L-2 * *', 'spring', '2026-04-01T00:00:00Z', 1)).toEqual(['2026-04-28T00:00:00.000Z']);
  });

  it('expressão que nunca ocorre termina no horizonte', () => {
    const p = parseCron('0 0 30 2 *', 'unix') as { ok: true; schedule: CronSchedule };
    const r = nextRuns(p.schedule, Date.parse('2026-01-01T00:00:00Z'), 3, 'UTC');
    expect(r.runs.length).toBe(0);
    expect(r.exhausted).toBeTrue();
  });

  it('ano no Quartz limita as execuções', () => {
    expect(runs('0 0 0 1 1 ? 2027', 'quartz', '2026-06-01T00:00:00Z', 3)).toEqual(['2027-01-01T00:00:00.000Z']);
  });

  it('fuso horário: 09:00 em São Paulo é 12:00 UTC', () => {
    expect(runs('0 9 * * *', 'unix', '2026-05-10T00:00:00Z', 1, 'America/Sao_Paulo')).toEqual(['2026-05-10T12:00:00.000Z']);
  });

  it('horário de verão: 02:30 inexistente é pulado; 01:30 repetido executa uma vez', () => {
    // EUA: 08/03/2026 o relógio pula de 02:00 para 03:00; 01/11/2026 volta de 02:00 para 01:00
    const p = parseCron('30 2 * * *', 'unix') as { ok: true; schedule: CronSchedule };
    const r = nextRuns(p.schedule, Date.parse('2026-03-07T12:00:00Z'), 2, 'America/New_York');
    expect(r.runs.map((x) => `${x.wall.month}-${x.wall.day}`)).toEqual(['3-9', '3-10']);
    expect(r.skipped.map((w) => `${w.month}-${w.day} ${w.hour}:${w.minute}`)).toEqual(['3-8 2:30']);
    const q = parseCron('30 1 * * *', 'unix') as { ok: true; schedule: CronSchedule };
    const fall = nextRuns(q.schedule, Date.parse('2026-10-31T12:00:00Z'), 2, 'America/New_York');
    expect(fall.runs[0].ambiguous).toBeTrue();
    expect(new Date(fall.runs[0].ms).toISOString()).toBe('2026-11-01T05:30:00.000Z');
    expect(new Date(fall.runs[1].ms).toISOString()).toBe('2026-11-02T06:30:00.000Z');
  });

  it('conversão hora de parede ↔ instante detecta lacunas', () => {
    expect(fromWallTime({ year: 2026, month: 3, day: 8, hour: 2, minute: 30, second: 0 }, 'America/New_York').kind).toBe('gap');
    const ok = fromWallTime({ year: 2026, month: 7, day: 1, hour: 12, minute: 0, second: 0 }, 'Europe/Lisbon');
    expect(ok.kind === 'ok' && new Date(ok.ms).toISOString()).toBe('2026-07-01T11:00:00.000Z');
    expect(wallTime(Date.parse('2026-07-01T11:00:00Z'), 'Europe/Lisbon').hour).toBe(12);
  });

  it('explica expressões em português e inglês', () => {
    const s = (e: string, d: 'unix' | 'quartz' | 'spring' = 'unix') => (parseCron(e, d) as { ok: true; schedule: CronSchedule }).schedule;
    expect(explainCron(s('0 9 * * 1-5'), 'pt-BR')).toBe('Às 09:00, de segunda a sexta-feira.');
    expect(explainCron(s('*/5 * * * *'), 'en')).toBe('Every 5 minutes, every day.');
    expect(explainCron(s('0 0 23 L * ?', 'quartz'), 'pt-BR')).toContain('último dia do mês');
    expect(explainCron(s('0 6 1 1,4,7,10 *'), 'pt-BR')).toContain('a cada 3 meses');
  });

  it('construtor visual gera expressões válidas por dialeto', () => {
    const unix = defaultFields('unix');
    unix[0] = { ...unix[0], mode: 'step', step: 10, start: 0 };
    unix[4] = { ...unix[4], mode: 'range', from: 1, to: 5 };
    expect(buildExpression(unix, 'unix')).toBe('*/10 * * * 1-5');
    const q = defaultFields('quartz');
    expect(buildExpression(q, 'quartz')).toBe('0 * * * * ?');
    expect(parseCron(buildExpression(q, 'quartz'), 'quartz').ok).toBeTrue();
    q[3] = { ...q[3], mode: 'last' };
    expect(buildExpression(q, 'quartz')).toBe('0 * * L * ?');
  });
});
