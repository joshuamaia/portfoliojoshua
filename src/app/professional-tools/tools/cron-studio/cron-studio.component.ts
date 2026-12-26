import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { isOneOf, isString } from '../../../engineering-playground/shared/lab-storage.service';
import { I18nService } from '../../../i18n/i18n.service';
import { CronDialect, CronFieldName, WallTime, fromWallTime, isValidTimeZone, nextRuns, parseCron, timeZones, tzOffset, wallTime } from '../../core/cron';
import { explainCron } from '../../core/cron-explain';
import { ToolNotifier } from '../../shared/tool-notifier.service';
import { ToolPageComponent } from '../../shared/tool-page.component';
import { SelectValueDirective } from '../../shared/select-value.directive';
import { ToolPrefsService } from '../../shared/tool-prefs.service';
import { fill, toolPairs } from '../../shared/tool-text';
import { toolsText } from '../../tools-strings';
import { BuilderField, BuilderMode, buildExpression, defaultFields, limits } from './cron-builder';
import { CronExample, DOC, EXAMPLES, T } from './cron-studio.content';
import { NumberValueDirective } from '../../../shared/editor/number-value.directive';

const DIALECTS: CronDialect[] = ['unix', 'quartz', 'spring'];
const CALENDAR_LIMIT = 3000;

@Component({
  selector: 'app-cron-studio',
  imports: [NumberValueDirective, SelectValueDirective, ToolPageComponent],
  templateUrl: './cron-studio.component.html',
  styleUrl: './cron-studio.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CronStudioComponent {
  readonly i18n = inject(I18nService);
  private readonly notifier = inject(ToolNotifier);
  private readonly prefs = inject(ToolPrefsService);
  readonly t = toolPairs(T);
  readonly c = toolsText();
  readonly doc = DOC;
  readonly examples = EXAMPLES;
  readonly dialects = DIALECTS;
  readonly zones = timeZones();
  readonly calendarLimit = CALENDAR_LIMIT;

  readonly dialect = signal<CronDialect>(this.prefs.readOption('cron-studio', 'dialect', isOneOf(DIALECTS), 'unix'));
  readonly tz = signal<string>(this.initialZone());
  readonly expr = signal('0 9 * * 1-5');
  readonly count = signal(10);
  readonly reference = signal<number>(Date.now());

  private initialZone(): string {
    const saved = this.prefs.readOption('cron-studio', 'tz', isString, '');
    if (saved && isValidTimeZone(saved)) return saved;
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    } catch {
      return 'UTC';
    }
  }

  readonly parsed = computed(() => parseCron(this.expr(), this.dialect()));
  readonly errors = computed(() => {
    const p = this.parsed();
    if (p.ok) return [];
    const t = this.t();
    return p.errors.map((e) => {
      const range = e.code === 'field-count' ? { min: e.min ?? '', max: e.max !== e.min ? (this.i18n.lang() === 'en' ? ` or ${e.max}` : ` ou ${e.max}`) : '' } : { min: e.min ?? '', max: e.max ?? '' };
      return `${t.fields[e.field]}: ${fill(t.errors[e.code], { token: e.token, ...range })}`;
    });
  });
  readonly explanation = computed(() => {
    const p = this.parsed();
    return p.ok ? explainCron(p.schedule, this.i18n.lang()) : '';
  });
  readonly search = computed(() => {
    const p = this.parsed();
    return p.ok ? nextRuns(p.schedule, this.reference(), Math.min(100, Math.max(1, this.count())), this.tz()) : null;
  });

  private fmt = computed(() => {
    const lang = this.i18n.lang();
    const tz = this.tz();
    return {
      local: new Intl.DateTimeFormat(lang, { timeZone: tz, weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', timeZoneName: 'short' }),
      month: new Intl.DateTimeFormat(lang, { timeZone: 'UTC', month: 'long', year: 'numeric' }),
      weekdays: Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(lang, { timeZone: 'UTC', weekday: 'short' }).format(new Date(Date.UTC(2023, 0, 1 + i)))),
    };
  });

  formatLocal(ms: number): string {
    return this.fmt().local.format(new Date(ms));
  }

  utc(ms: number): string {
    return new Date(ms).toISOString().replace('.000Z', 'Z');
  }

  wallLabel(w: WallTime): string {
    const p = (n: number) => String(n).padStart(2, '0');
    return `${w.year}-${p(w.month)}-${p(w.day)} ${p(w.hour)}:${p(w.minute)}${this.dialect() === 'unix' ? '' : ':' + p(w.second)}`;
  }

  skippedLabel(list: WallTime[]): string {
    return list.slice(0, 6).map((w) => this.wallLabel(w)).join(', ') + (list.length > 6 ? '…' : '');
  }

  /** Valor do campo datetime-local: a referência como hora de parede no fuso */
  readonly referenceInput = computed(() => {
    const w = wallTime(this.reference(), this.tz());
    const p = (n: number) => String(n).padStart(2, '0');
    return `${w.year}-${p(w.month)}-${p(w.day)}T${p(w.hour)}:${p(w.minute)}`;
  });

  setReference(raw: string): void {
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(raw);
    if (!m) return;
    const w = { year: +m[1], month: +m[2], day: +m[3], hour: +m[4], minute: +m[5], second: 0 };
    const r = fromWallTime(w, this.tz());
    // dentro de uma lacuna do horário de verão, usa o instante equivalente em UTC
    const guess = Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute);
    this.reference.set(r.kind === 'gap' ? guess - tzOffset(guess, this.tz()) : r.ms - 1);
    this.calendarOffset.set(0);
  }

  now(): void {
    this.reference.set(Date.now());
    this.calendarOffset.set(0);
  }

  setDialect(d: CronDialect): void {
    this.dialect.set(d);
    this.prefs.writeOption('cron-studio', 'dialect', d);
    this.fields.set(defaultFields(d));
  }

  setZone(tz: string): void {
    if (!isValidTimeZone(tz)) return;
    this.tz.set(tz);
    this.prefs.writeOption('cron-studio', 'tz', tz);
  }

  useExample(e: CronExample): void {
    if (e.dialect !== this.dialect()) this.setDialect(e.dialect);
    this.expr.set(e.expr);
  }

  copy(): void {
    void this.notifier.copy(this.expr());
  }

  // ----- Calendário -----
  readonly calendarOffset = signal(0);
  readonly calendar = computed(() => {
    const p = this.parsed();
    const tz = this.tz();
    const ref = wallTime(this.reference(), tz);
    const total = ref.year * 12 + (ref.month - 1) + this.calendarOffset();
    const year = Math.floor(total / 12);
    const month = (total % 12) + 1;
    const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
    const counts = new Array<number>(days + 1).fill(0);
    let truncated = false;
    if (p.ok) {
      const startRes = fromWallTime({ year, month, day: 1, hour: 0, minute: 0, second: 0 }, tz);
      const start = (startRes.kind === 'gap' ? Date.UTC(year, month - 1, 1) : startRes.ms) - 1;
      const endRes = fromWallTime({ year: month === 12 ? year + 1 : year, month: month === 12 ? 1 : month + 1, day: 1, hour: 0, minute: 0, second: 0 }, tz);
      const end = (endRes.kind === 'gap' ? Date.UTC(year, month, 1) : endRes.ms) - 1;
      const r = nextRuns(p.schedule, start, CALENDAR_LIMIT, tz, end);
      truncated = r.runs.length >= CALENDAR_LIMIT;
      for (const run of r.runs) if (run.wall.year === year && run.wall.month === month) counts[run.wall.day]++;
    }
    const cells: ({ day: number; count: number } | null)[] = [...Array<null>(first).fill(null), ...Array.from({ length: days }, (_, i) => ({ day: i + 1, count: counts[i + 1] }))];
    return { title: this.fmt().month.format(new Date(Date.UTC(year, month - 1, 1))), cells, truncated, weekdays: this.fmt().weekdays };
  });

  // ----- Comparação -----
  readonly compareOn = signal(false);
  readonly exprB = signal('0 9 * * MON-FRI');
  readonly comparison = computed(() => {
    if (!this.compareOn()) return null;
    const a = this.search();
    const pb = parseCron(this.exprB(), this.dialect());
    if (!pb.ok || !a) return { error: pb.ok ? null : pb.errors.map((e) => `${this.t().fields[e.field]}: ${fill(this.t().errors[e.code], { token: e.token, min: e.min ?? '', max: e.max ?? '' })}`).join(' · '), rows: [], summary: '' };
    const b = nextRuns(pb.schedule, this.reference(), a.runs.length || this.count(), this.tz());
    const n = Math.max(a.runs.length, b.runs.length);
    const setB = new Set(b.runs.map((r) => r.ms));
    const common = a.runs.filter((r) => setB.has(r.ms)).length;
    let pos = -1;
    for (let i = 0; i < n; i++) if (a.runs[i]?.ms !== b.runs[i]?.ms) {
      pos = i;
      break;
    }
    const t = this.t();
    const summary = pos < 0 ? fill(t.compareSame, { n }) : fill(t.compareDiff, { common, n, pos: pos + 1 });
    const rows = Array.from({ length: n }, (_, i) => ({ a: a.runs[i]?.ms ?? null, b: b.runs[i]?.ms ?? null }));
    return { error: null, rows, summary };
  });

  // ----- Construtor -----
  readonly fields = signal<BuilderField[]>(defaultFields(this.dialect()));
  readonly built = computed(() => buildExpression(this.fields(), this.dialect()));

  update(name: CronFieldName, patch: Partial<BuilderField>): void {
    this.fields.update((list) => list.map((f) => (f.name === name ? { ...f, ...patch } : f)));
  }

  modes(name: CronFieldName): BuilderMode[] {
    const d = this.dialect();
    const base: BuilderMode[] = ['any', 'step', 'list', 'range'];
    if (d !== 'unix' && (name === 'dayOfMonth' || name === 'dayOfWeek')) base.push('none');
    if (d !== 'unix' && name === 'dayOfMonth') base.push('last');
    return base;
  }

  modeLabel(m: BuilderMode): string {
    const t = this.t();
    return { any: t.modeAny, none: t.modeNone, step: t.modeStep, list: t.modeList, range: t.modeRange, last: t.modeLast }[m];
  }

  lim(name: CronFieldName) {
    return limits(name, this.dialect());
  }

  /** Valores marcáveis (chips) para meses e dias da semana */
  toggleValue(f: BuilderField, v: number): void {
    const lim = this.lim(f.name);
    const set = new Set(f.list.split(',').filter((x) => /^\d+$/.test(x)).map(Number).filter((n) => n >= lim.min && n <= lim.max));
    if (set.has(v)) set.delete(v);
    else set.add(v);
    this.update(f.name, { mode: 'list', list: [...set].sort((a, b) => a - b).join(',') });
  }

  hasValue(f: BuilderField, v: number): boolean {
    return f.mode === 'list' && f.list.split(',').includes(String(v));
  }

  chips(name: CronFieldName): { value: number; label: string }[] {
    const lang = this.i18n.lang();
    if (name === 'month') return Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: new Intl.DateTimeFormat(lang, { month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2023, i, 1))) }));
    if (name === 'dayOfWeek') {
      const quartz = this.dialect() === 'quartz';
      return this.fmt().weekdays.map((label, i) => ({ value: quartz ? i + 1 : i, label }));
    }
    return [];
  }

  applyBuilt(): void {
    this.expr.set(this.built());
  }

  num(e: Event): number {
    return Number((e.target as HTMLInputElement).value);
  }

  val(e: Event): string {
    return (e.target as HTMLInputElement).value;
  }

  checked(e: Event): boolean {
    return (e.target as HTMLInputElement).checked;
  }
}
