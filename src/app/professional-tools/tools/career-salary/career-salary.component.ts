import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { isOneOf } from '../../../engineering-playground/shared/lab-storage.service';
import { I18nService } from '../../../i18n/i18n.service';
import {
  Bracket,
  CltInput,
  HourlyInput,
  PjInput,
  PjRegime,
  TAX_RULES,
  calcClt,
  calcHourly,
  calcPj,
  cltEquivalentToPj,
  pjEquivalentToClt,
  round2,
  rulesById,
} from '../../core/br-tax';
import { SelectValueDirective } from '../../shared/select-value.directive';
import { ToolNotifier } from '../../shared/tool-notifier.service';
import { ToolPageComponent } from '../../shared/tool-page.component';
import { ToolPrefsService } from '../../shared/tool-prefs.service';
import { fill, toolPairs } from '../../shared/tool-text';
import { CareerTab, DOC, T } from './career-salary.content';
import { NumberValueDirective } from '../../../shared/editor/number-value.directive';

type TextKey = keyof typeof T;
interface Field<K extends string> {
  key: K;
  label: TextKey;
  help?: TextKey;
  step?: number;
  max?: number;
  /** campo de porcentagem (0–100) */
  pct?: boolean;
}

/** Exemplo fictício exibido ao abrir (não é dado de nenhuma pessoa) */
const CLT_DEFAULT: CltInput = {
  salary: 8000,
  dependents: 0,
  otherDiscounts: 0,
  mealVoucher: 800,
  foodVoucher: 0,
  healthPlan: 400,
  privatePension: 0,
  employerPension: 0,
  otherBenefits: 0,
  annualBonus: 0,
  plrNet: 0,
  monthlyHours: 220,
};

const PJ_DEFAULT: PjInput = {
  monthlyRevenue: 12000,
  billedMonths: 12,
  regime: 'simples',
  effectiveRate: 6,
  proLabore: 1621,
  proLaboreInssRate: 11,
  employerRate: 0,
  dependents: 0,
  accounting: 300,
  healthPlan: 600,
  expenses: 150,
  otherCosts: 0,
  vacationReservePct: 8.33,
  savingsReservePct: 5,
  monthlyHours: 168,
};

const HOURLY_DEFAULT: HourlyInput = {
  desiredMonthly: 10000,
  hoursPerDay: 6,
  workDaysPerMonth: 20,
  monthlyCosts: 1000,
  taxRate: 6,
  safetyMargin: 10,
  unbilledMonths: 1,
};

const MONEY_MAX = 10_000_000;
const REGIMES: PjRegime[] = ['simples', 'presumido', 'mei', 'outro'];
const SCENARIO_STEPS = [-0.2, -0.1, 0, 0.1, 0.2, 0.3];

export interface CompareRow {
  key: 'direct' | 'deposits' | 'benefits' | 'taxes' | 'costs';
  label: TextKey;
  clt: number;
  pj: number;
}

/** geometria do gráfico de barras horizontais agrupadas */
const CH = { w: 640, label: 150, right: 96, bar: 14, gap: 2, group: 14, top: 4 };

@Component({
  selector: 'app-career-salary',
  imports: [NumberValueDirective, SelectValueDirective, ToolPageComponent],
  templateUrl: './career-salary.component.html',
  styleUrl: './career-salary.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CareerSalaryComponent {
  readonly i18n = inject(I18nService);
  private readonly prefs = inject(ToolPrefsService);
  private readonly notifier = inject(ToolNotifier);
  readonly t = toolPairs(T);
  readonly doc = DOC;
  readonly tabs: CareerTab[] = ['clt', 'pj', 'compare', 'hourly', 'rules'];
  readonly rulesList = TAX_RULES;
  readonly regimes = REGIMES;
  readonly ch = CH;
  readonly fill = fill;
  readonly finite = Number.isFinite;

  readonly cltFields: Field<keyof CltInput>[] = [
    { key: 'salary', label: 'salary', step: 100 },
    { key: 'dependents', label: 'dependents', step: 1, max: 20 },
    { key: 'otherDiscounts', label: 'otherDiscounts', help: 'otherDiscountsHelp', step: 10 },
    { key: 'privatePension', label: 'privatePension', step: 10 },
    { key: 'mealVoucher', label: 'mealVoucher', step: 10 },
    { key: 'foodVoucher', label: 'foodVoucher', step: 10 },
    { key: 'healthPlan', label: 'healthPlan', step: 10 },
    { key: 'employerPension', label: 'employerPension', step: 10 },
    { key: 'otherBenefits', label: 'otherBenefits', step: 10 },
    { key: 'annualBonus', label: 'annualBonus', step: 100 },
    { key: 'plrNet', label: 'plrNet', help: 'plrHelp', step: 100 },
    { key: 'monthlyHours', label: 'monthlyHours', step: 1, max: 744 },
  ];

  readonly pjFields: Field<Exclude<keyof PjInput, 'regime'>>[] = [
    { key: 'monthlyRevenue', label: 'monthlyRevenue', step: 100 },
    { key: 'billedMonths', label: 'billedMonths', step: 1, max: 12 },
    { key: 'effectiveRate', label: 'effectiveRate', help: 'regimeNote', step: 0.01, pct: true },
    { key: 'proLabore', label: 'proLabore', step: 100 },
    { key: 'proLaboreInssRate', label: 'proLaboreInssRate', help: 'proLaboreInssHelp', step: 0.01, pct: true },
    { key: 'employerRate', label: 'employerRate', help: 'employerRateHelp', step: 0.01, pct: true },
    { key: 'dependents', label: 'dependents', step: 1, max: 20 },
    { key: 'accounting', label: 'accounting', step: 10 },
    { key: 'healthPlan', label: 'pjHealth', step: 10 },
    { key: 'expenses', label: 'expenses', step: 10 },
    { key: 'otherCosts', label: 'otherCosts', step: 10 },
    { key: 'vacationReservePct', label: 'vacationReserve', step: 0.01, pct: true },
    { key: 'savingsReservePct', label: 'savingsReserve', step: 0.01, pct: true },
    { key: 'monthlyHours', label: 'billableHours', step: 1, max: 744 },
  ];

  readonly hourlyFields: Field<keyof HourlyInput>[] = [
    { key: 'desiredMonthly', label: 'desiredMonthly', step: 100 },
    { key: 'monthlyCosts', label: 'monthlyCosts', step: 10 },
    { key: 'taxRate', label: 'taxRate', step: 0.01, pct: true },
    { key: 'safetyMargin', label: 'safetyMargin', step: 1, pct: true },
    { key: 'hoursPerDay', label: 'hoursPerDay', step: 0.5, max: 24 },
    { key: 'workDaysPerMonth', label: 'workDays', step: 1, max: 31 },
    { key: 'unbilledMonths', label: 'unbilledMonths', step: 1, max: 12 },
  ];

  readonly tab = signal<CareerTab>('clt');
  /** só o ano das regras é lembrado; valores salariais nunca são salvos */
  readonly rulesId = signal(this.prefs.readOption('career-salary', 'year', isOneOf(TAX_RULES.map((r) => r.id)), TAX_RULES[0].id));
  readonly rules = computed(() => rulesById(this.rulesId()));

  readonly clt = signal<CltInput>({ ...CLT_DEFAULT });
  readonly pj = signal<PjInput>({ ...PJ_DEFAULT });
  readonly hourly = signal<HourlyInput>({ ...HOURLY_DEFAULT });

  readonly cltRes = computed(() => calcClt(this.clt(), this.rules()));
  readonly pjRes = computed(() => calcPj(this.pj(), this.rules()));
  readonly hourlyRes = computed(() => calcHourly(this.hourly()));

  readonly cltTaxes = computed(() => {
    const r = this.cltRes();
    return round2((r.month.inss + r.month.irrf.tax) * 11 + r.vacation.inss + r.vacation.irrf.tax + r.thirteenth.inss + r.thirteenth.irrf.tax + r.bonus.inss + r.bonus.irrf);
  });

  readonly rows = computed<CompareRow[]>(() => {
    const c = this.cltRes();
    const p = this.pjRes();
    const ci = this.clt();
    return [
      { key: 'direct', label: 'rowDirect', clt: round2(c.annualNet + Math.max(0, ci.plrNet)), pj: p.available },
      { key: 'deposits', label: 'rowDeposits', clt: c.fgtsAnnual, pj: round2(p.vacationReserve + p.savingsReserve) },
      { key: 'benefits', label: 'rowBenefits', clt: c.benefitsAnnual, pj: 0 },
      { key: 'taxes', label: 'rowTaxes', clt: this.cltTaxes(), pj: round2(p.taxes + p.proLaboreInss + p.proLaboreIrrf + p.employerContribution) },
      { key: 'costs', label: 'rowCosts', clt: round2((ci.otherDiscounts + ci.privatePension) * 12), pj: p.expenses },
    ];
  });

  readonly totals = computed(() => {
    const clt = this.cltRes().annualTotal;
    const pj = this.pjRes().net;
    const diff = round2(pj - clt);
    // diferenças abaixo de R$ 1 por ano são tratadas como empate (arredondamentos)
    const verdict: 'pj' | 'clt' | 'tie' = Math.abs(diff) < 1 ? 'tie' : diff > 0 ? 'pj' : 'clt';
    return { clt, pj, diff, verdict, pct: clt > 0 ? ((pj - clt) / clt) * 100 : null };
  });

  readonly equivalence = computed(() => ({
    pjForClt: pjEquivalentToClt(this.cltRes().annualTotal, this.pj(), this.rules()),
    cltForPj: cltEquivalentToPj(this.pjRes().net, this.clt(), this.rules()),
  }));

  readonly scenarios = computed(() => {
    const p = this.pj();
    const r = this.rules();
    const cltTotal = this.cltRes().annualTotal;
    return SCENARIO_STEPS.map((step) => {
      const revenue = round2(p.monthlyRevenue * (1 + step));
      const res = calcPj({ ...p, monthlyRevenue: revenue }, r);
      return { step, revenue, net: res.net, monthly: res.monthlyNet, diff: round2(res.net - cltTotal) };
    });
  });

  /** barras do gráfico: escala comum às duas séries, zero na linha de base */
  readonly chart = computed(() => {
    const rows = this.rows();
    const max = Math.max(1, ...rows.flatMap((r) => [r.clt, r.pj]));
    const plot = CH.w - CH.label - CH.right;
    const rowH = CH.bar * 2 + CH.gap + CH.group;
    const bars = rows.map((r, i) => {
      const y = CH.top + i * rowH;
      const mk = (v: number, dy: number) => {
        const w = (Math.max(0, v) / max) * plot;
        return { v, y: y + dy, w, path: barPath(CH.label, y + dy, w, CH.bar) };
      };
      return { row: r, y, clt: mk(r.clt, 0), pj: mk(r.pj, CH.bar + CH.gap) };
    });
    return { bars, height: CH.top + rows.length * rowH, ticks: [0, 0.5, 1].map((f) => ({ x: CH.label + f * plot, v: f * max })) };
  });

  readonly reductionText = computed(() => {
    const red = this.rules().reduction;
    if (!red) return null;
    return fill(this.i18n.t(T.reductionText), {
      a: this.money(red.fullUpTo),
      b: this.money(red.fullMax),
      c: this.money(red.partialUpTo),
      d: this.money(red.a),
      e: String(red.b).replace('.', this.i18n.lang() === 'pt-BR' ? ',' : '.'),
    });
  });

  // ---------- entrada ----------

  selectTab(t: CareerTab): void {
    this.tab.set(t);
  }

  onTabKey(e: KeyboardEvent): void {
    const i = this.tabs.indexOf(this.tab());
    const next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? this.tabs.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const t = this.tabs[(next + this.tabs.length) % this.tabs.length];
    this.tab.set(t);
    (document.getElementById('cs-tab-' + t) as HTMLElement | null)?.focus();
  }

  setRules(id: string): void {
    const r = rulesById(id);
    this.rulesId.set(r.id);
    this.prefs.writeOption('career-salary', 'year', r.id);
  }

  setClt(f: Field<keyof CltInput>, e: Event): void {
    const v = num(e, f);
    if (v === null) return;
    this.clt.update((c) => ({ ...c, [f.key]: v }));
  }

  setPj(f: Field<Exclude<keyof PjInput, 'regime'>>, e: Event): void {
    const v = num(e, f);
    if (v === null) return;
    this.pj.update((p) => ({ ...p, [f.key]: v }));
  }

  setRegime(e: Event): void {
    const v = (e.target as HTMLSelectElement).value as PjRegime;
    if (REGIMES.includes(v)) this.pj.update((p) => ({ ...p, regime: v }));
  }

  setHourly(f: Field<keyof HourlyInput>, e: Event): void {
    const v = num(e, f);
    if (v === null) return;
    this.hourly.update((h) => ({ ...h, [f.key]: v }));
  }

  /** usa o valor PJ equivalente como valor do contrato */
  applyPjEquivalent(): void {
    const v = this.equivalence().pjForClt;
    this.pj.update((p) => ({ ...p, monthlyRevenue: v }));
  }

  reset(): void {
    this.clt.set({ ...CLT_DEFAULT });
    this.pj.set({ ...PJ_DEFAULT });
    this.hourly.set({ ...HOURLY_DEFAULT });
    this.notifier.info(this.i18n.t(T.resetDone));
  }

  // ---------- formatação ----------

  private locale(): string {
    return this.i18n.lang() === 'pt-BR' ? 'pt-BR' : 'en-US';
  }

  money(v: number): string {
    if (!Number.isFinite(v)) return '—';
    return v.toLocaleString(this.locale(), { style: 'currency', currency: 'BRL' });
  }

  compact(v: number): string {
    return v.toLocaleString(this.locale(), { style: 'currency', currency: 'BRL', notation: 'compact', maximumFractionDigits: 1 });
  }

  pctText(v: number | null, digits = 1): string {
    if (v === null || !Number.isFinite(v)) return '—';
    const f = 10 ** digits;
    // sem "−0,0%": o que arredonda para zero aparece como zero
    const r = Math.round(v * f) / f || 0;
    const s = r.toLocaleString(this.locale(), { maximumFractionDigits: digits, minimumFractionDigits: digits });
    return (r > 0 ? '+' : '') + s + '%';
  }

  signedMoney(v: number): string {
    const r = round2(v) || 0;
    return (r > 0 ? '+' : '') + this.money(r);
  }

  rate(r: number): string {
    const p = Math.round(r * 10000) / 100;
    return this.pctText(p, Number.isInteger(p) ? 0 : 1).replace('+', '');
  }

  bracketRange(list: Bracket[], i: number): string {
    const b = list[i];
    if (b.upTo === Infinity) return fill(this.i18n.t(T.above), { v: this.money(list[i - 1]?.upTo ?? 0) });
    return fill(this.i18n.t(T.upTo), { v: this.money(b.upTo) });
  }

  value(o: object, key: string): number {
    return (o as Record<string, number>)[key];
  }

  // ---------- exportação opcional ----------

  private summary(): Record<string, unknown> {
    const r = this.rules();
    return {
      tool: 'Career & Salary Studio',
      disclaimer: this.i18n.t(T.disclaimer),
      rules: { id: r.id, label: r.label, validFrom: r.validFrom, validTo: r.validTo, checkedAt: r.checkedAt, sources: r.sources.map((s) => s.url) },
      clt: { input: this.clt(), result: this.cltRes() },
      pj: { input: this.pj(), result: this.pjRes() },
      comparison: { ...this.totals(), equivalence: this.equivalence() },
      hourly: { input: this.hourly(), result: this.hourlyRes() },
    };
  }

  exportJson(): void {
    this.notifier.download(JSON.stringify(this.summary(), null, 2), 'career-salary.json', 'application/json');
  }

  exportMd(): void {
    const t = this.t();
    const c = this.cltRes();
    const p = this.pjRes();
    const tot = this.totals();
    const r = this.rules();
    const lines = [
      '# Career & Salary Studio',
      '',
      `> ${t.disclaimer}`,
      '',
      `${t.rules} ${r.label} (${fill(t.rulesChecked, { date: r.checkedAt })})`,
      '',
      `## ${t.tabs.clt}`,
      '',
      `| ${t.item} | ${t.monthlyResult} |`,
      '|---|---:|',
      `| ${t.grossLbl} | ${this.money(c.month.gross)} |`,
      `| ${t.inss} | ${this.money(c.month.inss)} |`,
      `| ${t.irrf} | ${this.money(c.month.irrf.tax)} |`,
      `| ${t.netLbl} | ${this.money(c.month.net)} |`,
      '',
      `- ${t.direct}: ${this.money(c.annualNet)}`,
      `- ${t.fgts}: ${this.money(c.fgtsAnnual)}`,
      `- ${t.benefits}: ${this.money(c.benefitsAnnual)}`,
      `- ${t.total}: ${this.money(c.annualTotal)}`,
      '',
      `## ${t.tabs.pj}`,
      '',
      `- ${t.revenue}: ${this.money(p.revenue)}`,
      `- ${t.taxes}: ${this.money(p.taxes)}`,
      `- ${t.proLaboreInss}: ${this.money(p.proLaboreInss)}`,
      `- ${t.proLaboreIrrf}: ${this.money(p.proLaboreIrrf)}`,
      `- ${t.costs}: ${this.money(p.expenses)}`,
      `- ${t.pjNet}: ${this.money(p.net)}`,
      `- ${t.available}: ${this.money(p.available)}`,
      '',
      `## ${t.tabs.compare}`,
      '',
      `| ${t.item} | ${t.clt} | ${t.pj} |`,
      '|---|---:|---:|',
      ...this.rows().map((row) => `| ${t[row.label]} | ${this.money(row.clt)} | ${this.money(row.pj)} |`),
      `| ${t.rowTotal} | ${this.money(tot.clt)} | ${this.money(tot.pj)} |`,
      '',
      `- ${t.difference}: ${this.signedMoney(tot.diff)} (${this.pctText(tot.pct)})`,
      `- ${t.pjForClt}: ${this.money(this.equivalence().pjForClt)}`,
      `- ${t.cltForPj}: ${this.money(this.equivalence().cltForPj)}`,
      '',
      `## ${t.sources}`,
      '',
      ...r.sources.map((s) => `- [${s.title}](${s.url})`),
      '',
    ];
    this.notifier.download(lines.join('\n'), 'career-salary.md', 'text/markdown');
  }
}

function num(e: Event, f: Field<string>): number | null {
  const el = e.target as HTMLInputElement;
  // campo apagado durante a digitação: mantém o valor anterior (sem reescrever o campo com 0)
  if (el.value === '' && e.type === 'input') return null;
  const raw = el.valueAsNumber;
  const v = Number.isFinite(raw) ? raw : 0;
  const max = f.pct ? 100 : (f.max ?? MONEY_MAX);
  return Math.min(max, Math.max(0, v));
}

/** barra horizontal com a ponta de dados arredondada (4px) e a base reta na linha zero */
function barPath(x: number, y: number, w: number, h: number): string {
  if (w <= 0) return '';
  const r = Math.min(4, w, h / 2);
  return `M${x},${y}h${w - r}a${r},${r} 0 0 1 ${r},${r}v${h - 2 * r}a${r},${r} 0 0 1 ${-r},${r}h${-(w - r)}z`;
}
