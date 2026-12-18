import { clearStoredPreferences } from '../../../testing/test-icons';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LAB_STORAGE_PREFIX } from '../../shared/lab-storage.service';
import { CATEGORIES, DIFFICULTIES, MODES } from './challenge.model';
import { CHALLENGE_TEXT } from './challenge.content';
import {
  AnswerRecord,
  BASE_POINTS,
  CATEGORY_MAX,
  CHALLENGES,
  EXPERT_SECONDS,
  QUIZ_SIZE,
  buildQuiz,
  challengeById,
  maxScore,
  rating,
  scoreAnswer,
  seededRng,
  shuffle,
  streakBonus,
  summarize,
} from './quiz.engine';
import { ACHIEVEMENTS, ChallengeStats, HISTORY_MAX, applyResult, emptyStats, isChallengeStats } from './quiz.stats';
import { SystemDesignComponent } from './system-design.component';
import { SNIPPETS } from './system-design.snippets';

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();

describe('System Design Challenge — conteúdo', () => {
  // Idioma e preferências salvos por outras suítes não podem vazar para cá
  beforeEach(() => clearStoredPreferences());

  it('tem 60 desafios: 20 por nível e 4 por categoria', () => {
    expect(CHALLENGES.length).toBe(60);
    for (const d of DIFFICULTIES) expect(CHALLENGES.filter((c) => c.difficulty === d).length).withContext(d).toBe(20);
    for (const cat of CATEGORIES) expect(CHALLENGES.filter((c) => c.category === cat).length).withContext(cat).toBe(4);
    expect(new Set(CHALLENGES.map((c) => c.id)).size).toBe(60);
  });

  it('cada desafio é completo nos dois idiomas, com 4 alternativas distintas e o porquê de cada erro', () => {
    for (const c of CHALLENGES) {
      for (const field of [c.title, c.context, c.question, c.explanation]) {
        expect(field.pt.trim().length).withContext(`${c.id} pt`).toBeGreaterThan(3);
        expect(field.en.trim().length).withContext(`${c.id} en`).toBeGreaterThan(3);
      }
      expect(c.options.length).toBe(4);
      expect(new Set(c.options.map((o) => norm(o.text.pt))).size).withContext(c.id).toBe(4);
      expect(new Set(c.options.map((o) => norm(o.text.en))).size).withContext(c.id).toBe(4);
      c.options.forEach((o, i) => {
        if (i === c.answer) expect(o.why).withContext(`${c.id}: a correta não leva "why"`).toBeUndefined();
        else {
          expect(o.why?.pt.length).withContext(`${c.id}[${i}] why pt`).toBeGreaterThan(5);
          expect(o.why?.en.length).withContext(`${c.id}[${i}] why en`).toBeGreaterThan(5);
        }
      });
    }
  });

  it('na tela, a posição da resposta correta é uniforme (as alternativas são embaralhadas)', () => {
    const counts = [0, 0, 0, 0];
    const rng = seededRng(77);
    for (let i = 0; i < 400; i++) for (const q of buildQuiz('quick', rng)) counts[q.order.indexOf(challengeById(q.id).answer)]++;
    for (const n of counts) expect(Math.abs(n - 1000)).toBeLessThan(120);
  });

  it('há cenários suficientes para o modo Arquitetura', () => {
    expect(CHALLENGES.filter((c) => c.scenario).length).toBeGreaterThanOrEqual(QUIZ_SIZE);
  });

  it('todos os textos de interface existem nos dois idiomas', () => {
    for (const lang of ['pt-BR', 'en'] as const) {
      const t = CHALLENGE_TEXT[lang];
      for (const m of MODES) expect(t.modes[m].name).toBeTruthy();
      for (const c of CATEGORIES) expect(t.categories[c]).toBeTruthy();
      for (const a of ACHIEVEMENTS) expect(t.achievements[a].desc).toBeTruthy();
    }
    expect(CHALLENGE_TEXT['pt-BR'].duration(83_000)).toBe('1 min 23 s');
    expect(CHALLENGE_TEXT.en.duration(9_400)).toBe('9 s');
  });
});

describe('System Design Challenge — motor', () => {
  // Idioma e preferências salvos por outras suítes não podem vazar para cá
  beforeEach(() => clearStoredPreferences());

  it('o gerador com semente é determinístico e o embaralhamento preserva os elementos', () => {
    const a = seededRng(42);
    const b = seededRng(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
    const items = Array.from({ length: 20 }, (_, i) => i);
    const out = shuffle(items, seededRng(7));
    expect(out.slice().sort((x, y) => x - y)).toEqual(items);
    expect(out).not.toEqual(items);
    expect(items[0]).toBe(0);
  });

  it('o embaralhamento é aproximadamente uniforme', () => {
    const rng = seededRng(123);
    const firsts = [0, 0, 0, 0];
    for (let i = 0; i < 8000; i++) firsts[shuffle([0, 1, 2, 3], rng)[0]]++;
    for (const n of firsts) expect(Math.abs(n - 2000)).toBeLessThan(200);
  });

  it('modo Rápido: 10 perguntas, 4 básicas, 4 intermediárias e 2 avançadas, sem repetição', () => {
    const q = buildQuiz('quick', seededRng(1));
    expect(q.length).toBe(QUIZ_SIZE);
    const diffs = q.map((x) => challengeById(x.id).difficulty);
    expect(diffs).toEqual(['basic', 'basic', 'basic', 'basic', 'intermediate', 'intermediate', 'intermediate', 'intermediate', 'advanced', 'advanced']);
    expect(new Set(q.map((x) => x.id)).size).toBe(QUIZ_SIZE);
    for (const x of q) expect(x.order.slice().sort()).toEqual([0, 1, 2, 3]);
  });

  it('modo Categoria respeita a seleção e o limite; sem categoria não há partida', () => {
    const q = buildQuiz('category', seededRng(2), ['java', 'security']);
    expect(q.length).toBe(8);
    for (const x of q) expect(['java', 'security']).toContain(challengeById(x.id).category);
    expect(buildQuiz('category', seededRng(2), [...CATEGORIES]).length).toBe(CATEGORY_MAX);
    expect(buildQuiz('category', seededRng(2), [])).toEqual([]);
  });

  it('modos Arquitetura e Especialista usam cenários e avançadas', () => {
    expect(buildQuiz('architecture', seededRng(3)).every((x) => challengeById(x.id).scenario)).toBeTrue();
    const expert = buildQuiz('expert', seededRng(4));
    expect(expert.length).toBe(QUIZ_SIZE);
    expect(expert.every((x) => challengeById(x.id).difficulty === 'advanced')).toBeTrue();
  });

  it('pontua por dificuldade e premia sequências, zerando no erro', () => {
    expect(streakBonus(1)).toBe(0);
    expect(streakBonus(2)).toBe(2);
    expect(streakBonus(50)).toBe(10);
    expect(scoreAnswer('basic', true, 0)).toEqual({ points: 10, streak: 1 });
    expect(scoreAnswer('advanced', true, 3)).toEqual({ points: 30 + 6, streak: 4 });
    expect(scoreAnswer('intermediate', false, 7)).toEqual({ points: 0, streak: 0 });
  });

  it('a pontuação máxima corresponde a acertar tudo em sequência', () => {
    const q = buildQuiz('expert', seededRng(9));
    let streak = 0;
    let total = 0;
    for (const x of q) {
      const r = scoreAnswer(challengeById(x.id).difficulty, true, streak);
      streak = r.streak;
      total += r.points;
    }
    expect(maxScore(q)).toBe(total);
    expect(maxScore([])).toBe(0);
  });

  it('classifica o desempenho pelas faixas de acerto', () => {
    expect(rating(100)).toBe('excellent');
    expect(rating(90)).toBe('excellent');
    expect(rating(89)).toBe('great');
    expect(rating(60)).toBe('good');
    expect(rating(40)).toBe('developing');
    expect(rating(0)).toBe('start');
  });

  it('resume a partida: acertos, maior sequência, categorias e sugestões de estudo', () => {
    const q = buildQuiz('category', seededRng(5), ['java', 'security']);
    const answers: AnswerRecord[] = q.map((x, i) => {
      const c = challengeById(x.id);
      const correct = !(c.category === 'security' && i % 2 === 0);
      return { id: c.id, chosen: correct ? c.answer : (c.answer + 1) % 4, correct, points: correct ? BASE_POINTS[c.difficulty] : 0, ms: 1000 };
    });
    const r = summarize('category', q, answers, 65_000);
    expect(r.total).toBe(8);
    expect(r.correct).toBe(answers.filter((a) => a.correct).length);
    expect(r.byCategory.java).toEqual({ answered: 4, correct: 4 });
    expect(r.byCategory.security!.answered).toBe(4);
    expect(r.study).toEqual(r.correct < 8 ? ['security'] : []);
    expect(r.percent).toBe(Math.round((r.correct / 8) * 100));
  });

  it('tempo esgotado conta como erro', () => {
    const q = buildQuiz('expert', seededRng(6)).slice(0, 1);
    const r = summarize('expert', q, [{ id: q[0].id, chosen: null, correct: false, points: 0, ms: EXPERT_SECONDS * 1000 }], 45_000);
    expect(r.correct).toBe(0);
    expect(r.rating).toBe('start');
  });
});

describe('System Design Challenge — estatísticas e conquistas', () => {
  // Idioma e preferências salvos por outras suítes não podem vazar para cá
  beforeEach(() => clearStoredPreferences());

  const perfect = (mode: 'quick' | 'expert' | 'architecture' = 'quick') => {
    const q = buildQuiz(mode, seededRng(11));
    let streak = 0;
    const answers = q.map((x) => {
      const c = challengeById(x.id);
      const s = scoreAnswer(c.difficulty, true, streak);
      streak = s.streak;
      return { id: c.id, chosen: c.answer, correct: true, points: s.points, ms: 500 };
    });
    return summarize(mode, q, answers, 30_000);
  };

  it('acumula partidas, recordes, categorias e histórico, sem mutar a entrada', () => {
    const before = emptyStats();
    const r = perfect();
    const { stats, unlocked, newRecord } = applyResult(before, r, new Date('2026-12-01T10:00:00Z'));
    expect(before).toEqual(emptyStats());
    expect(stats.games).toBe(1);
    expect(stats.answered).toBe(10);
    expect(stats.correct).toBe(10);
    expect(stats.records.quick).toBe(r.score);
    expect(stats.history[0]).toEqual({ date: '2026-12-01T10:00:00.000Z', mode: 'quick', score: r.score, correct: 10, total: 10, durationMs: 30_000 });
    expect(newRecord).toBeTrue();
    expect(unlocked).toEqual(['first-game', 'perfect', 'streak-5', 'streak-10']);
    expect(isChallengeStats(stats)).toBeTrue();

    const again = applyResult(stats, perfect(), new Date('2026-12-02T10:00:00Z'));
    expect(again.unlocked).toEqual([]);
    expect(again.newRecord).toBeFalse();
    expect(again.stats.achievements['first-game']).toBe('2026-12-01T10:00:00.000Z');
  });

  it('desbloqueia Especialista, Arquiteto, Generalista e Centena pelas regras', () => {
    let stats: ChallengeStats = emptyStats();
    const all = new Set<string>();
    for (const mode of ['expert', 'architecture'] as const) {
      const res = applyResult(stats, perfect(mode), new Date());
      stats = res.stats;
      res.unlocked.forEach((u) => all.add(u));
    }
    expect(all.has('expert')).toBeTrue();
    expect(all.has('architect')).toBeTrue();
    for (let i = 0; i < 20; i++) {
      const res = applyResult(stats, perfect('quick'), new Date());
      stats = res.stats;
      res.unlocked.forEach((u) => all.add(u));
    }
    expect(all.has('centurion')).toBeTrue();
    expect(stats.history.length).toBe(HISTORY_MAX);
  });

  it('rejeita dados salvos inválidos ou adulterados', () => {
    expect(isChallengeStats(emptyStats())).toBeTrue();
    expect(isChallengeStats(null)).toBeFalse();
    expect(isChallengeStats({ ...emptyStats(), games: -1 })).toBeFalse();
    expect(isChallengeStats({ ...emptyStats(), records: { hacker: 999 } })).toBeFalse();
    expect(isChallengeStats({ ...emptyStats(), categories: { java: { answered: 'x', correct: 0 } } })).toBeFalse();
    expect(isChallengeStats({ ...emptyStats(), achievements: { fake: 'x' } })).toBeFalse();
    expect(isChallengeStats({ ...emptyStats(), history: [{ date: 'x', mode: 'quick', score: 1.5, correct: 0, total: 0, durationMs: 0 }] })).toBeFalse();
  });
});

describe('System Design Challenge — componente', () => {
  // Idioma e preferências salvos por outras suítes não podem vazar para cá
  beforeEach(() => clearStoredPreferences());

  const key = `${LAB_STORAGE_PREFIX}:challenges:stats`;
  const clear = () => Object.keys(localStorage).filter((k) => k.startsWith(LAB_STORAGE_PREFIX)).forEach((k) => localStorage.removeItem(k));

  beforeEach(() => {
    clear();
    TestBed.configureTestingModule({ imports: [SystemDesignComponent], providers: [provideRouter([])] });
  });
  afterEach(clear);

  const create = () => {
    const fixture = TestBed.createComponent(SystemDesignComponent);
    fixture.detectChanges();
    return fixture;
  };

  /** Responde a pergunta atual (certa ou errada) e avança */
  const answer = (fixture: ReturnType<typeof create>, right: boolean) => {
    const c = fixture.componentInstance;
    const cur = c.current()!;
    const display = cur.q.order.indexOf(right ? cur.c.answer : (cur.c.answer + 1) % 4);
    const radios: NodeListOf<HTMLInputElement> = fixture.nativeElement.querySelectorAll('input[name="sd-answer"]');
    radios[display].click();
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('.sd-quiz .btn-primary-x') as HTMLButtonElement).click();
    fixture.detectChanges();
    return cur.c;
  };

  it('todos os trechos de código exibidos existem no fonte', () => {
    const c = create().componentInstance;
    for (const ref of c.code) expect(SNIPPETS[ref.id]).withContext(ref.id).toBeDefined();
  });

  it('joga uma partida completa, mostra explicação, resultado e salva estatísticas', () => {
    const fixture = create();
    const c = fixture.componentInstance;
    (fixture.nativeElement.querySelector('.lab-panel .btn-primary-x') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(c.screen()).toBe('quiz');
    for (let i = 0; i < QUIZ_SIZE; i++) {
      const ch = answer(fixture, i !== 3);
      const el: HTMLElement = fixture.nativeElement;
      expect(el.querySelector('.sd-explain')?.textContent).toContain(ch.explanation.pt);
      expect(el.querySelector('.sd-right')).not.toBeNull();
      if (i === 3) expect(el.querySelector('.sd-wrong')).not.toBeNull();
      (el.querySelector('.sd-quiz .btn-primary-x') as HTMLButtonElement).click();
      fixture.detectChanges();
    }
    expect(c.screen()).toBe('result');
    expect(c.result()!.correct).toBe(9);
    expect(fixture.nativeElement.querySelectorAll('.sd-review > li').length).toBe(QUIZ_SIZE);
    const saved = JSON.parse(localStorage.getItem(key)!);
    expect(isChallengeStats(saved)).toBeTrue();
    expect(saved.games).toBe(1);
    expect(c.unlocked()).toContain('first-game');
  });

  it('atalhos de teclado: 1–4 escolhem e Enter confirma e avança', () => {
    const fixture = create();
    const c = fixture.componentInstance;
    c.start();
    fixture.detectChanges();
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: '2', bubbles: true }));
    expect(c.choice()).toBe(1);
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(c.revealed()).toBeTrue();
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(c.index()).toBe(1);
    expect(c.revealed()).toBeFalse();
  });

  it('modo Especialista: o tempo esgotado conta como erro', () => {
    jasmine.clock().install();
    const now = spyOn(performance, 'now').and.returnValue(0);
    try {
      const fixture = create();
      const c = fixture.componentInstance;
      c.mode.set('expert');
      c.start();
      fixture.detectChanges();
      now.and.returnValue(EXPERT_SECONDS * 1000 + 1);
      jasmine.clock().tick(300);
      expect(c.revealed()).toBeTrue();
      expect(c.answers()[0]).toEqual(jasmine.objectContaining({ chosen: null, correct: false }));
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('.sd-feedback').textContent).toContain(CHALLENGE_TEXT['pt-BR'].timeout);
    } finally {
      jasmine.clock().uninstall();
    }
  });

  it('modo Categoria exige ao menos uma categoria', () => {
    const fixture = create();
    const c = fixture.componentInstance;
    c.mode.set('category');
    c.selectAll(false);
    fixture.detectChanges();
    expect((fixture.nativeElement.querySelector('.lab-panel .btn-primary-x') as HTMLButtonElement).disabled).toBeTrue();
    c.start();
    expect(c.screen()).toBe('menu');
    c.toggleCategory('solid');
    c.start();
    expect(c.questions().length).toBe(4);
  });

  it('abandonar volta ao menu sem salvar; zerar apaga as estatísticas', () => {
    const fixture = create();
    const c = fixture.componentInstance;
    c.start();
    c.quit();
    expect(c.screen()).toBe('menu');
    expect(localStorage.getItem(key)).toBeNull();
    localStorage.setItem(key, JSON.stringify(applyResult(emptyStats(), summarize('quick', [], [], 0), new Date()).stats));
    const again = create().componentInstance;
    expect(again.stats().games).toBe(1);
    again.resetStats();
    expect(again.stats().games).toBe(0);
    expect(localStorage.getItem(key)).toBeNull();
  });

  it('ignora estatísticas corrompidas', () => {
    localStorage.setItem(key, '{"games":"muitas"}');
    expect(create().componentInstance.stats()).toEqual(emptyStats());
  });
});
