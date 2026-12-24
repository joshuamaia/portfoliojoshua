/**
 * Career & Salary Studio — regras tributárias brasileiras versionadas e cálculos determinísticos.
 *
 * Cada conjunto de regras traz vigência, data da última conferência e fontes oficiais. Para
 * atualizar: acrescente um objeto em TAX_RULES (não altere os anteriores) e os testes de limites
 * de faixa em br-tax.spec.ts. Os resultados são ESTIMATIVAS educacionais, não cálculo oficial de
 * folha de pagamento.
 */

export interface Bracket {
  /** limite superior da faixa (inclusive); Infinity na última */
  upTo: number;
  rate: number;
  /** parcela a deduzir (só IRRF) */
  deduction?: number;
}

export interface Source {
  title: string;
  url: string;
}

export interface TaxRules {
  id: string;
  label: string;
  /** vigência (AAAA-MM-DD) */
  validFrom: string;
  validTo: string;
  /** data em que os valores foram conferidos nas fontes */
  checkedAt: string;
  inss: { brackets: Bracket[]; ceiling: number; minimumWage: number };
  irrf: { brackets: Bracket[]; dependent: number; simplified: number };
  /** Redução mensal do IRPF (Lei 9.250/1995, art. 3º-A, incluído pela Lei 15.270/2025) */
  reduction: { fullUpTo: number; fullMax: number; partialUpTo: number; a: number; b: number } | null;
  sources: Source[];
  notes: string[];
}

const IRRF_2025_MAY: TaxRules['irrf'] = {
  brackets: [
    { upTo: 2428.8, rate: 0, deduction: 0 },
    { upTo: 2826.65, rate: 0.075, deduction: 182.16 },
    { upTo: 3751.05, rate: 0.15, deduction: 394.16 },
    { upTo: 4664.68, rate: 0.225, deduction: 675.49 },
    { upTo: Infinity, rate: 0.275, deduction: 908.73 },
  ],
  dependent: 189.59,
  simplified: 607.2,
};

export const TAX_RULES: TaxRules[] = [
  {
    id: '2026',
    label: '2026',
    validFrom: '2026-01-01',
    validTo: '2026-12-31',
    checkedAt: '2026-12-23',
    inss: {
      brackets: [
        { upTo: 1621.0, rate: 0.075 },
        { upTo: 2902.84, rate: 0.09 },
        { upTo: 4354.27, rate: 0.12 },
        { upTo: 8475.55, rate: 0.14 },
      ],
      ceiling: 8475.55,
      minimumWage: 1621.0,
    },
    irrf: IRRF_2025_MAY,
    reduction: { fullUpTo: 5000, fullMax: 312.89, partialUpTo: 7350, a: 978.62, b: 0.133145 },
    sources: [
      { title: 'Portaria Interministerial MPS/MF nº 13, de 9 de janeiro de 2026 (INSS — tabela de contribuição)', url: 'https://www.gov.br/inss/pt-br/direitos-e-deveres/inscricao-e-contribuicao/tabela-de-contribuicao-mensal' },
      { title: 'INSS — Com reajuste de 3,9%, teto do INSS chega a R$ 8.475,55 em 2026', url: 'https://www.gov.br/inss/pt-br/assuntos/com-reajuste-de-3-9-teto-do-inss-chega-a-r-8-475-55-em-2026' },
      { title: 'Lei nº 15.270, de 26 de novembro de 2025 (art. 3º-A da Lei 9.250/1995: redução do IRPF)', url: 'https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/L15270.htm' },
      { title: 'Secom — Nova tabela do IR: faixas, alíquotas e redução (fonte: Receita Federal)', url: 'https://www.gov.br/secom/pt-br/acompanhe-a-secom/noticias/2026/01/nova-tabela-do-ir-veja-faixas-e-aliquotas-e-saiba-mais-sobre-medida-que-isenta-o-pagamento-para-quem-ganha-ate-r-5-mil' },
      { title: 'Receita Federal — orientação para o cálculo da redução a partir de 1º/1/2026', url: 'https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2025/dezembro/receita-federal-orienta-fontes-pagadoras-e-contribuintes-a-calcular-a-reducao-do-imposto-de-renda-a-partir-de-1o-de-janeiro-de-2026' },
    ],
    notes: [
      'A tabela progressiva mensal do IRRF é a mesma vigente desde maio de 2025; a redução do art. 3º-A é aplicada sobre o imposto calculado por ela e limitada a ele.',
      'A lei usa "rendimentos tributáveis sujeitos à incidência mensal" sem dizer se são brutos ou após deduções; aqui se usa o rendimento tributável bruto, como nos exemplos da Receita Federal (interpretação).',
      'A redução também se aplica ao 13º salário (§ 3º do art. 3º-A).',
    ],
  },
  {
    id: '2025-mai',
    label: '2025 (maio a dezembro)',
    validFrom: '2025-05-01',
    validTo: '2025-12-31',
    checkedAt: '2026-12-23',
    inss: {
      brackets: [
        { upTo: 1518.0, rate: 0.075 },
        { upTo: 2793.88, rate: 0.09 },
        { upTo: 4190.83, rate: 0.12 },
        { upTo: 8157.41, rate: 0.14 },
      ],
      ceiling: 8157.41,
      minimumWage: 1518.0,
    },
    irrf: IRRF_2025_MAY,
    reduction: null,
    sources: [
      { title: 'INSS — Confira como ficaram as alíquotas de contribuição ao INSS (2025, Portaria Interministerial MPS/MF nº 6)', url: 'https://www.gov.br/inss/pt-br/noticias/confira-como-ficaram-as-aliquotas-de-contribuicao-ao-inss' },
      { title: 'Receita Federal — Tabelas do IRPF 2025 (Lei nº 15.191/2025)', url: 'https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2025' },
    ],
    notes: ['Sem a redução da Lei 15.270/2025, que só produz efeitos a partir de 1º de janeiro de 2026.'],
  },
  {
    id: '2025-jan',
    label: '2025 (janeiro a abril)',
    validFrom: '2025-01-01',
    validTo: '2025-04-30',
    checkedAt: '2026-12-23',
    inss: {
      brackets: [
        { upTo: 1518.0, rate: 0.075 },
        { upTo: 2793.88, rate: 0.09 },
        { upTo: 4190.83, rate: 0.12 },
        { upTo: 8157.41, rate: 0.14 },
      ],
      ceiling: 8157.41,
      minimumWage: 1518.0,
    },
    irrf: {
      brackets: [
        { upTo: 2259.2, rate: 0, deduction: 0 },
        { upTo: 2826.65, rate: 0.075, deduction: 169.44 },
        { upTo: 3751.05, rate: 0.15, deduction: 381.44 },
        { upTo: 4664.68, rate: 0.225, deduction: 662.77 },
        { upTo: Infinity, rate: 0.275, deduction: 896.0 },
      ],
      dependent: 189.59,
      simplified: 564.8,
    },
    reduction: null,
    sources: [
      { title: 'INSS — Confira como ficaram as alíquotas de contribuição ao INSS (2025, Portaria Interministerial MPS/MF nº 6)', url: 'https://www.gov.br/inss/pt-br/noticias/confira-como-ficaram-as-aliquotas-de-contribuicao-ao-inss' },
      { title: 'Receita Federal — Tabelas do IRPF 2025 (janeiro a abril: Lei nº 14.848/2024)', url: 'https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2025' },
    ],
    notes: [],
  },
];

export const rulesById = (id: string): TaxRules => TAX_RULES.find((r) => r.id === id) ?? TAX_RULES[0];

/** Arredondamento comercial a centavos, estável para valores como 1.005 */
export function round2(x: number): number {
  if (!Number.isFinite(x)) return x;
  // toPrecision corrige o erro binário (1621 × 0,075 = 121,57499…); meio centavo arredonda para longe do zero
  const cents = Number((Math.abs(x) * 100).toPrecision(12));
  return (Math.sign(x) * Math.round(cents)) / 100 || 0;
}

// ---------- INSS (empregado) ----------

/** Contribuição progressiva: cada alíquota incide só sobre a parte do salário dentro da faixa */
export function inssEmployee(base: number, r: TaxRules): number {
  const capped = Math.min(Math.max(0, base), r.inss.ceiling);
  let total = 0;
  let lower = 0;
  for (const b of r.inss.brackets) {
    if (capped <= lower) break;
    total += (Math.min(capped, b.upTo) - lower) * b.rate;
    lower = b.upTo;
  }
  return round2(total);
}

// ---------- IRRF ----------

export interface IrrfInput {
  /** rendimento tributável bruto do mês (base para a redução da Lei 15.270) */
  gross: number;
  inss: number;
  dependents: number;
  /** previdência privada dedutível, pensão alimentícia etc. */
  otherDeductions: number;
  /** permitir o desconto simplificado (o mais vantajoso é usado) */
  allowSimplified: boolean;
}

export interface IrrfResult {
  base: number;
  deductionKind: 'legal' | 'simplified';
  deductions: number;
  tableTax: number;
  reduction: number;
  tax: number;
  rate: number;
}

export function irrfTable(base: number, r: TaxRules): { tax: number; rate: number } {
  const b = r.irrf.brackets.find((x) => base <= x.upTo) ?? r.irrf.brackets[r.irrf.brackets.length - 1];
  return { tax: round2(Math.max(0, base * b.rate - (b.deduction ?? 0))), rate: b.rate };
}

/** Redução do art. 3º-A (2026+), limitada ao imposto da tabela */
export function irrfReduction(gross: number, tableTax: number, r: TaxRules): number {
  const red = r.reduction;
  if (!red || tableTax <= 0) return 0;
  let v: number;
  if (gross <= red.fullUpTo) v = red.fullMax;
  else if (gross <= red.partialUpTo) v = red.a - red.b * gross;
  else v = 0;
  return round2(Math.min(tableTax, Math.max(0, v)));
}

export function irrf(i: IrrfInput, r: TaxRules): IrrfResult {
  const legal = Math.max(0, i.inss) + Math.max(0, Math.floor(i.dependents)) * r.irrf.dependent + Math.max(0, i.otherDeductions);
  const simplified = Math.min(r.irrf.simplified, Math.max(0, i.gross));
  const useSimplified = i.allowSimplified && simplified > legal;
  const deductions = round2(useSimplified ? simplified : legal);
  const base = round2(Math.max(0, i.gross - deductions));
  const t = irrfTable(base, r);
  const reduction = irrfReduction(i.gross, t.tax, r);
  return { base, deductionKind: useSimplified ? 'simplified' : 'legal', deductions, tableTax: t.tax, reduction, tax: round2(t.tax - reduction), rate: t.rate };
}

// ---------- CLT ----------

export interface CltInput {
  salary: number;
  dependents: number;
  /** descontos em folha que não reduzem a base do IR (coparticipação, VT, empréstimo…) */
  otherDiscounts: number;
  /** benefícios pagos pela empresa (valores mensais) */
  mealVoucher: number;
  foodVoucher: number;
  healthPlan: number;
  /** contribuição do empregado à previdência privada (PGBL), dedutível na fonte */
  privatePension: number;
  /** contribuição da empresa à previdência privada (benefício indireto) */
  employerPension: number;
  otherBenefits: number;
  /** bônus anual bruto, pago junto com um salário (tributado no mês) */
  annualBonus: number;
  /** PLR anual LÍQUIDA informada manualmente (tabela exclusiva da PLR não incluída) */
  plrNet: number;
  /** horas contratuais por mês (CLT 44 h/semana = 220) */
  monthlyHours: number;
}

export interface CltMonth {
  gross: number;
  inss: number;
  irrf: IrrfResult;
  discounts: number;
  net: number;
}

export interface CltResult {
  month: CltMonth;
  vacation: CltMonth & { third: number };
  thirteenth: CltMonth;
  bonus: { gross: number; inss: number; irrf: number; net: number };
  fgtsMonthly: number;
  fgtsAnnual: number;
  benefitsMonthly: number;
  benefitsAnnual: number;
  /** recebido diretamente no ano (líquido) */
  annualNet: number;
  annualGross: number;
  /** líquido + FGTS + benefícios + PLR */
  annualTotal: number;
  /** média mensal do total anual */
  monthlyEquivalent: number;
  hourlyContract: number;
  hourlyEffective: number;
}

export const FGTS_RATE = 0.08;

function cltMonth(gross: number, c: CltInput, r: TaxRules, discounts: number, allowSimplified: boolean): CltMonth {
  const inss = inssEmployee(gross, r);
  const ir = irrf({ gross, inss, dependents: c.dependents, otherDeductions: c.privatePension, allowSimplified }, r);
  return { gross: round2(gross), inss, irrf: ir, discounts: round2(discounts), net: round2(gross - inss - ir.tax - discounts) };
}

/**
 * Ano típico de 12 meses: 11 salários + 1 mês de férias (salário + 1/3) + 13º.
 * O salário do mês de férias não é somado de novo (evita a dupla contagem).
 * 13º: tributação exclusiva na fonte, só com as deduções legais (INSS e dependentes).
 * Férias: calculadas separadamente do salário do mês, como na folha.
 */
export function calcClt(c: CltInput, r: TaxRules): CltResult {
  const s = Math.max(0, c.salary);
  const monthDiscounts = Math.max(0, c.otherDiscounts) + Math.max(0, c.privatePension);
  const month = cltMonth(s, c, r, monthDiscounts, true);
  const third = round2(s / 3);
  const vac = cltMonth(s + third, c, r, monthDiscounts, true);
  const thirteenth = cltMonth(s, { ...c, privatePension: 0 }, r, 0, false);
  // bônus: diferença de INSS e IR ao somá-lo ao salário de um mês
  const withBonus = cltMonth(s + Math.max(0, c.annualBonus), c, r, monthDiscounts, true);
  const bInss = round2(withBonus.inss - month.inss);
  const bIr = round2(withBonus.irrf.tax - month.irrf.tax);
  const bonus = { gross: round2(Math.max(0, c.annualBonus)), inss: bInss, irrf: bIr, net: round2(Math.max(0, c.annualBonus) - bInss - bIr) };
  const fgtsMonthly = round2(s * FGTS_RATE);
  const fgtsAnnual = round2((s * 12 + third + s + bonus.gross) * FGTS_RATE);
  const benefitsMonthly = round2(c.mealVoucher + c.foodVoucher + c.healthPlan + c.employerPension + c.otherBenefits);
  const benefitsAnnual = round2(benefitsMonthly * 12);
  const annualNet = round2(month.net * 11 + vac.net + thirteenth.net + bonus.net);
  const annualGross = round2(s * 12 + third + s + bonus.gross);
  const annualTotal = round2(annualNet + fgtsAnnual + benefitsAnnual + Math.max(0, c.plrNet));
  const hours = Math.max(1, c.monthlyHours);
  // horas efetivamente trabalhadas no ano: 11 meses (um é de férias)
  return {
    month,
    vacation: { ...vac, third },
    thirteenth,
    bonus,
    fgtsMonthly,
    fgtsAnnual,
    benefitsMonthly,
    benefitsAnnual,
    annualNet,
    annualGross,
    annualTotal,
    monthlyEquivalent: round2(annualTotal / 12),
    hourlyContract: round2(s / hours),
    hourlyEffective: round2(annualTotal / (hours * 11)),
  };
}

// ---------- PJ ----------

export type PjRegime = 'simples' | 'presumido' | 'mei' | 'outro';

export interface PjInput {
  monthlyRevenue: number;
  billedMonths: number;
  regime: PjRegime;
  /** alíquota efetiva sobre o faturamento, informada pelo usuário (0–100) */
  effectiveRate: number;
  proLabore: number;
  /** contribuição do sócio sobre o pró-labore (%), informada; limitada ao teto do INSS */
  proLaboreInssRate: number;
  /** contribuição patronal sobre o pró-labore (%), informada (depende do regime) */
  employerRate: number;
  dependents: number;
  accounting: number;
  healthPlan: number;
  expenses: number;
  otherCosts: number;
  /** reserva para férias e reserva financeira, em % do líquido */
  vacationReservePct: number;
  savingsReservePct: number;
  /** horas faturáveis por mês */
  monthlyHours: number;
}

export interface PjResult {
  revenue: number;
  taxes: number;
  proLaboreInss: number;
  proLaboreIrrf: number;
  employerContribution: number;
  expenses: number;
  /** receita − tributos − contribuições − despesas */
  net: number;
  vacationReserve: number;
  savingsReserve: number;
  /** líquido − reservas */
  available: number;
  monthlyAvailable: number;
  monthlyNet: number;
  hourly: number;
  hourlyNet: number;
}

const pct = (v: number) => Math.min(100, Math.max(0, v)) / 100;

export function calcPj(p: PjInput, r: TaxRules): PjResult {
  const months = Math.min(12, Math.max(0, p.billedMonths));
  const revenue = round2(Math.max(0, p.monthlyRevenue) * months);
  const taxes = round2(revenue * pct(p.effectiveRate));
  const pl = Math.max(0, p.proLabore);
  const plInssMonthly = round2(Math.min(pl, r.inss.ceiling) * pct(p.proLaboreInssRate));
  const plIr = irrf({ gross: pl, inss: plInssMonthly, dependents: p.dependents, otherDeductions: 0, allowSimplified: true }, r).tax;
  const proLaboreInss = round2(plInssMonthly * 12);
  const proLaboreIrrf = round2(plIr * 12);
  const employerContribution = round2(pl * 12 * pct(p.employerRate));
  const expenses = round2((p.accounting + p.healthPlan + p.expenses + p.otherCosts) * 12);
  const net = round2(revenue - taxes - proLaboreInss - proLaboreIrrf - employerContribution - expenses);
  const positive = Math.max(0, net);
  const vacationReserve = round2(positive * pct(p.vacationReservePct));
  const savingsReserve = round2(positive * pct(p.savingsReservePct));
  const available = round2(net - vacationReserve - savingsReserve);
  const hours = Math.max(1, p.monthlyHours);
  return {
    revenue,
    taxes,
    proLaboreInss,
    proLaboreIrrf,
    employerContribution,
    expenses,
    net,
    vacationReserve,
    savingsReserve,
    available,
    monthlyAvailable: round2(available / 12),
    monthlyNet: round2(net / 12),
    hourly: round2(Math.max(0, p.monthlyRevenue) / hours),
    hourlyNet: months ? round2(net / (hours * months)) : 0,
  };
}

// ---------- equivalências (busca binária; as funções são monótonas) ----------

function solve(f: (x: number) => number, target: number, hi: number): number {
  let lo = 0;
  let top = hi;
  // amplia o intervalo até cobrir o alvo
  for (let i = 0; i < 40 && f(top) < target; i++) top *= 2;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + top) / 2;
    if (f(mid) < target) lo = mid;
    else top = mid;
  }
  // arredonda para cima ao centavo: o valor encontrado nunca fica abaixo do alvo
  return Math.ceil(Number((top * 100).toPrecision(12))) / 100;
}

/** Faturamento mensal PJ cujo líquido anual (antes das reservas) iguala o total anual CLT */
export function pjEquivalentToClt(cltTotal: number, p: PjInput, r: TaxRules): number {
  return solve((x) => calcPj({ ...p, monthlyRevenue: x }, r).net, cltTotal, Math.max(1000, cltTotal / 6));
}

/** Salário CLT cujo total anual (líquido + FGTS + benefícios) iguala o líquido anual PJ */
export function cltEquivalentToPj(pjNet: number, c: CltInput, r: TaxRules): number {
  return solve((x) => calcClt({ ...c, salary: x }, r).annualTotal, pjNet, Math.max(1000, pjNet / 10));
}

// ---------- valor-hora ----------

export interface HourlyInput {
  /** remuneração líquida desejada por mês */
  desiredMonthly: number;
  hoursPerDay: number;
  workDaysPerMonth: number;
  /** custos operacionais mensais */
  monthlyCosts: number;
  /** tributos sobre o faturamento (%) */
  taxRate: number;
  /** margem de segurança (%) */
  safetyMargin: number;
  /** meses por ano sem faturamento (férias, intervalos entre projetos) */
  unbilledMonths: number;
}

export interface HourlyResult {
  billableHours: number;
  annualNeeded: number;
  grossNeeded: number;
  hourly: number;
  dailyRate: number;
  monthlyRevenueWhenBilling: number;
}

export function calcHourly(h: HourlyInput): HourlyResult {
  const billedMonths = Math.max(0, 12 - Math.max(0, h.unbilledMonths));
  const billableHours = Math.max(0, h.hoursPerDay) * Math.max(0, h.workDaysPerMonth) * billedMonths;
  const annualNeeded = (Math.max(0, h.desiredMonthly) + Math.max(0, h.monthlyCosts)) * 12 * (1 + pct(h.safetyMargin));
  const tax = pct(h.taxRate);
  const grossNeeded = tax >= 1 ? Infinity : annualNeeded / (1 - tax);
  const hourly = billableHours > 0 ? grossNeeded / billableHours : Infinity;
  return {
    billableHours,
    annualNeeded: round2(annualNeeded),
    grossNeeded: round2(grossNeeded),
    hourly: round2(hourly),
    dailyRate: round2(hourly * Math.max(0, h.hoursPerDay)),
    monthlyRevenueWhenBilling: billedMonths ? round2(grossNeeded / billedMonths) : 0,
  };
}
