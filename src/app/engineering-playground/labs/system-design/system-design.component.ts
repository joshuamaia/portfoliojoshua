import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, Injector, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { isEditableTarget } from '../../../shared/editor/keyboard';
import { I18nService } from '../../../i18n/i18n.service';
import { CodeRef } from '../../shared/lab-code.component';
import { LabPageComponent } from '../../shared/lab-page.component';
import { LabStorageService } from '../../shared/lab-storage.service';
import { labText } from '../../shared/lab-text';
import { CATEGORIES, Category, Challenge, MODES, QuizMode } from './challenge.model';
import { CHALLENGE_GUIDE, CHALLENGE_TEXT } from './challenge.content';
import { AnswerRecord, BASE_POINTS, CHALLENGES, EXPERT_SECONDS, QuizQuestion, QuizResult, buildQuiz, challengeById, scoreAnswer, seededRng, summarize } from './quiz.engine';
import { ACHIEVEMENTS, AchievementId, ChallengeStats, applyResult, emptyStats, isChallengeStats } from './quiz.stats';
import { SNIPPETS } from './system-design.snippets';

const LAB = 'challenges';

type Screen = 'menu' | 'quiz' | 'result';

@Component({
  selector: 'app-system-design',
  imports: [LabPageComponent],
  templateUrl: './system-design.component.html',
  styleUrl: './system-design.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown)': 'onKey($event)' },
})
export class SystemDesignComponent {
  private readonly i18n = inject(I18nService);
  private readonly storage = inject(LabStorageService);
  private readonly injector = inject(Injector);

  readonly t = labText(CHALLENGE_TEXT);
  readonly guide = CHALLENGE_GUIDE;
  readonly snippets = SNIPPETS;
  readonly code: CodeRef[] = [
    { id: 'build-quiz', title: { pt: 'Montagem das partidas', en: 'Building a game' } },
    { id: 'scoring', title: { pt: 'Pontuação e sequência', en: 'Scoring and streaks' } },
    { id: 'achievements', title: { pt: 'Estatísticas e conquistas', en: 'Statistics and achievements' } },
    { id: 'quiz-flow', title: { pt: 'Fluxo da partida no componente', en: 'Game flow in the component' } },
  ];
  readonly modes = MODES;
  readonly categories = CATEGORIES;
  readonly achievementIds = ACHIEVEMENTS;
  readonly expertSeconds = EXPERT_SECONDS;
  readonly basePoints = BASE_POINTS;
  readonly challengeById = challengeById;

  // Menu
  readonly screen = signal<Screen>('menu');
  readonly mode = signal<QuizMode>('quick');
  readonly selected = signal<ReadonlySet<Category>>(new Set(CATEGORIES));
  readonly available = computed(() => CHALLENGES.filter((c) => this.selected().has(c.category)).length);
  readonly stats = signal<ChallengeStats>(this.storage.read(LAB, 'stats', isChallengeStats, emptyStats()));
  readonly confirmingReset = signal(false);
  readonly accuracy = computed(() => (this.stats().answered ? Math.round((this.stats().correct / this.stats().answered) * 100) : 0));

  // Partida
  readonly questions = signal<QuizQuestion[]>([]);
  readonly index = signal(0);
  readonly choice = signal<number | null>(null);
  readonly revealed = signal(false);
  readonly answers = signal<AnswerRecord[]>([]);
  readonly score = signal(0);
  readonly streak = signal(0);
  readonly remaining = signal(EXPERT_SECONDS);
  readonly current = computed(() => {
    const q = this.questions()[this.index()];
    return q ? { q, c: challengeById(q.id) } : null;
  });
  readonly lastAnswer = computed(() => (this.revealed() ? this.answers()[this.answers().length - 1] : null));
  readonly isLast = computed(() => this.index() === this.questions().length - 1);

  // Resultado
  readonly result = signal<QuizResult | null>(null);
  readonly unlocked = signal<AchievementId[]>([]);
  readonly newRecord = signal(false);
  readonly saveFailed = signal(false);

  private startedAt = 0;
  private questionStartedAt = 0;
  private deadline = 0;
  private timer: ReturnType<typeof setInterval> | undefined;

  private readonly heading = viewChild<ElementRef<HTMLElement>>('qHeading');
  private readonly nextButton = viewChild<ElementRef<HTMLButtonElement>>('nextBtn');
  private readonly resultHeading = viewChild<ElementRef<HTMLElement>>('rHeading');

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stopTimer());
  }

  readonly tr = (l: { pt: string; en: string }) => this.i18n.t(l);
  formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString(this.i18n.lang(), { day: '2-digit', month: 'short', year: 'numeric' });
  }

  toggleCategory(c: Category): void {
    const next = new Set(this.selected());
    if (next.has(c)) next.delete(c);
    else next.add(c);
    this.selected.set(next);
  }
  selectAll(all: boolean): void {
    this.selected.set(new Set(all ? CATEGORIES : []));
  }

  // #region snippet:quiz-flow
  start(): void {
    const questions = buildQuiz(this.mode(), seededRng((Math.random() * 2 ** 32) >>> 0), [...this.selected()]);
    if (!questions.length) return;
    this.questions.set(questions);
    this.index.set(0);
    this.answers.set([]);
    this.score.set(0);
    this.streak.set(0);
    this.result.set(null);
    this.screen.set('quiz');
    this.startedAt = performance.now();
    this.beginQuestion();
  }

  private beginQuestion(): void {
    this.choice.set(null);
    this.revealed.set(false);
    this.questionStartedAt = performance.now();
    if (this.mode() === 'expert') this.startTimer();
    this.focus(() => this.heading());
  }

  confirm(): void {
    const cur = this.current();
    if (!cur || this.revealed() || this.choice() === null) return;
    this.reveal(cur.c, cur.q.order[this.choice()!]);
  }

  /** Registra a resposta (null = tempo esgotado) e mostra a correção */
  private reveal(c: Challenge, chosen: number | null): void {
    this.stopTimer();
    const correct = chosen === c.answer;
    const { points, streak } = scoreAnswer(c.difficulty, correct, this.streak());
    this.streak.set(streak);
    this.score.update((s) => s + points);
    this.answers.update((a) => [...a, { id: c.id, chosen, correct, points, ms: Math.round(performance.now() - this.questionStartedAt) }]);
    this.revealed.set(true);
    this.focus(() => this.nextButton());
  }

  next(): void {
    if (!this.revealed()) return;
    if (this.isLast()) return this.finish();
    this.index.update((i) => i + 1);
    this.beginQuestion();
  }

  private finish(): void {
    const result = summarize(this.mode(), this.questions(), this.answers(), performance.now() - this.startedAt);
    const { stats, unlocked, newRecord } = applyResult(this.stats(), result, new Date());
    this.stats.set(stats);
    this.saveFailed.set(!this.storage.write(LAB, 'stats', stats));
    this.result.set(result);
    this.unlocked.set(unlocked);
    this.newRecord.set(newRecord);
    this.screen.set('result');
    this.focus(() => this.resultHeading());
  }
  // #endregion

  quit(): void {
    this.stopTimer();
    this.screen.set('menu');
  }

  backToMenu(): void {
    this.screen.set('menu');
  }

  resetStats(): void {
    this.storage.remove(LAB, 'stats');
    this.stats.set(emptyStats());
    this.confirmingReset.set(false);
  }

  /** Teclas 1–4 escolhem; Enter confirma ou avança (exceto quando o foco está num botão, que já trata o Enter) */
  onKey(event: KeyboardEvent): void {
    if (this.screen() !== 'quiz' || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target as HTMLElement | null;
    if (isEditableTarget(target)) return;
    const n = Number(event.key);
    if (Number.isInteger(n) && n >= 1 && n <= 4 && !this.revealed()) {
      event.preventDefault();
      this.choice.set(n - 1);
    } else if (event.key === 'Enter' && !target?.closest('button, a, summary')) {
      event.preventDefault();
      if (this.revealed()) this.next();
      else this.confirm();
    }
  }

  private startTimer(): void {
    this.stopTimer();
    this.deadline = performance.now() + EXPERT_SECONDS * 1000;
    this.remaining.set(EXPERT_SECONDS);
    this.timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((this.deadline - performance.now()) / 1000));
      this.remaining.set(left);
      const cur = this.current();
      if (left === 0 && cur && !this.revealed()) this.reveal(cur.c, null);
    }, 250);
  }

  private stopTimer(): void {
    if (this.timer !== undefined) clearInterval(this.timer);
    this.timer = undefined;
  }

  private focus(target: () => ElementRef<HTMLElement> | undefined): void {
    afterNextRender(() => target()?.nativeElement.focus(), { injector: this.injector });
  }

  categoryPercent(c: Category): number | null {
    const s = this.stats().categories[c];
    return s && s.answered ? Math.round((s.correct / s.answered) * 100) : null;
  }
}
