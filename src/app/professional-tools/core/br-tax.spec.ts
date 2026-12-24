import { CltInput, PjInput, TAX_RULES, calcClt, calcHourly, calcPj, cltEquivalentToPj, inssEmployee, irrf, irrfReduction, irrfTable, pjEquivalentToClt, round2, rulesById } from './br-tax';

const R26 = rulesById('2026');
const R25 = rulesById('2025-mai');
const R25A = rulesById('2025-jan');

const CLT: CltInput = { salary: 5000, dependents: 0, otherDiscounts: 0, mealVoucher: 0, foodVoucher: 0, healthPlan: 0, privatePension: 0, employerPension: 0, otherBenefits: 0, annualBonus: 0, plrNet: 0, monthlyHours: 220 };
const PJ: PjInput = { monthlyRevenue: 10000, billedMonths: 12, regime: 'simples', effectiveRate: 10, proLabore: 0, proLaboreInssRate: 11, employerRate: 0, dependents: 0, accounting: 0, healthPlan: 0, expenses: 0, otherCosts: 0, vacationReservePct: 0, savingsReservePct: 0, monthlyHours: 168 };

describe('Career & Salary — regras versionadas', () => {
  it('cada versão tem vigência, data de conferência, fontes oficiais e faixas ordenadas', () => {
    for (const r of TAX_RULES) {
      expect(r.sources.length).withContext(r.id).toBeGreaterThan(0);
      expect(r.sources.every((s) => /^https:\/\/www\.(gov\.br|planalto\.gov\.br)\//.test(s.url))).withContext(r.id).toBeTrue();
      expect(r.checkedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(r.validFrom <= r.validTo).toBeTrue();
      const ups = r.inss.brackets.map((b) => b.upTo);
      expect([...ups].sort((a, b) => a - b)).toEqual(ups);
      expect(ups.at(-1)).toBe(r.inss.ceiling);
      expect(r.irrf.brackets.at(-1)!.upTo).toBe(Infinity);
    }
  });
});

describe('Career & Salary — INSS', () => {
  it('2026: limites das faixas e teto (Portaria Interministerial MPS/MF nº 13/2026)', () => {
    expect(inssEmployee(1621.0, R26)).toBe(121.58);
    expect(inssEmployee(2902.84, R26)).toBe(236.94);
    expect(inssEmployee(4354.27, R26)).toBe(411.11);
    expect(inssEmployee(8475.55, R26)).toBe(988.09);
    expect(inssEmployee(20000, R26)).toBe(988.09);
    expect(inssEmployee(3000, R26)).toBe(248.6);
    expect(inssEmployee(0, R26)).toBe(0);
  });

  it('2025: teto de R$ 8.157,41', () => {
    expect(inssEmployee(1518, R25)).toBe(113.85);
    expect(inssEmployee(8157.41, R25)).toBe(951.63);
    expect(inssEmployee(9000, R25)).toBe(951.63);
  });
});

describe('Career & Salary — IRRF', () => {
  it('tabela progressiva: limites e continuidade entre faixas', () => {
    expect(irrfTable(2428.8, R26).tax).toBe(0);
    expect(irrfTable(2428.81, R26).tax).toBe(0);
    expect(irrfTable(2826.65, R26).tax).toBe(29.84);
    expect(irrfTable(2826.66, R26).tax).toBe(29.84);
    expect(irrfTable(3751.05, R26).tax).toBe(168.5);
    expect(irrfTable(4664.68, R26).tax).toBe(374.06);
    expect(irrfTable(4664.69, R26).tax).toBe(374.06);
    // janeiro a abril de 2025: isenção até R$ 2.259,20
    expect(irrfTable(2259.2, R25A).tax).toBe(0);
    expect(irrfTable(2428.8, R25A).tax).toBe(12.72);
  });

  it('reproduz os exemplos da Receita Federal para a redução de 2026', () => {
    // R$ 4.500,00 com desconto simplificado: imposto zerado
    const a = irrf({ gross: 4500, inss: 0, dependents: 0, otherDeductions: 0, allowSimplified: true }, R26);
    expect([a.base, a.tableTax, a.reduction, a.tax]).toEqual([3892.8, 200.39, 200.39, 0]);
    // R$ 6.000,00: 574,29 − (978,62 − 0,133145 × 6.000) = 394,54
    const b = irrf({ gross: 6000, inss: 0, dependents: 0, otherDeductions: 0, allowSimplified: true }, R26);
    expect([b.base, b.tableTax, b.reduction, b.tax]).toEqual([5392.8, 574.29, 179.75, 394.54]);
  });

  it('redução: até R$ 312,89 até R$ 5 mil, linear até R$ 7.350, nula acima e inexistente em 2025', () => {
    expect(irrfReduction(5000, 1000, R26)).toBe(312.89);
    expect(irrfReduction(5000.01, 1000, R26)).toBe(312.89);
    expect(irrfReduction(7350, 1000, R26)).toBe(0);
    expect(irrfReduction(7350.01, 1000, R26)).toBe(0);
    expect(irrfReduction(4000, 50, R26)).toBe(50);
    expect(irrfReduction(5000, 1000, R25)).toBe(0);
  });

  it('salário de R$ 5.000 em 2026 fica isento; em 2025, não', () => {
    const inss = inssEmployee(5000, R26);
    const r = irrf({ gross: 5000, inss, dependents: 0, otherDeductions: 0, allowSimplified: true }, R26);
    expect(inss).toBe(501.51);
    expect(r.deductionKind).toBe('simplified');
    expect([r.base, r.tableTax, r.tax]).toEqual([4392.8, 312.89, 0]);
    const r25 = irrf({ gross: 5000, inss: inssEmployee(5000, R25), dependents: 0, otherDeductions: 0, allowSimplified: true }, R25);
    expect(r25.tax).toBe(312.89);
  });

  it('usa as deduções legais quando superam o simplificado (dependentes e previdência)', () => {
    const r = irrf({ gross: 10000, inss: 988.09, dependents: 2, otherDeductions: 500, allowSimplified: true }, R26);
    expect(r.deductionKind).toBe('legal');
    expect(r.deductions).toBe(round2(988.09 + 2 * 189.59 + 500));
    expect(r.tax).toBe(round2(r.base * 0.275 - 908.73));
  });
});

describe('Career & Salary — CLT', () => {
  it('férias sem dupla contagem, 13º, FGTS e totais anuais', () => {
    const r = calcClt({ ...CLT, mealVoucher: 800, healthPlan: 400, plrNet: 3000 }, R26);
    expect(r.month.net).toBe(4498.49);
    expect(r.vacation.third).toBe(1666.67);
    expect(r.vacation.inss).toBe(734.85);
    expect(r.vacation.irrf.tax).toBe(631.53);
    expect(r.thirteenth.irrf.deductionKind).toBe('legal');
    expect(r.thirteenth.irrf.tax).toBe(23.78);
    expect(r.annualGross).toBe(round2(5000 * 13 + 1666.67));
    expect(r.annualNet).toBe(round2(r.month.net * 11 + r.vacation.net + r.thirteenth.net));
    expect(r.fgtsMonthly).toBe(400);
    expect(r.fgtsAnnual).toBe(round2((5000 * 13 + 1666.67) * 0.08));
    expect(r.benefitsAnnual).toBe(14400);
    expect(r.annualTotal).toBe(round2(r.annualNet + r.fgtsAnnual + 14400 + 3000));
    expect(r.hourlyContract).toBe(22.73);
  });

  it('bônus tributado no mês em que é pago e descontos em folha', () => {
    const r = calcClt({ ...CLT, annualBonus: 10000, otherDiscounts: 100 }, R26);
    expect(r.month.net).toBe(4398.49);
    expect(r.bonus.inss).toBe(round2(988.09 - 501.51));
    expect(r.bonus.net).toBeLessThan(10000);
    expect(r.bonus.net).toBeGreaterThan(6000);
  });
});

describe('Career & Salary — PJ, comparação e valor-hora', () => {
  it('não presume alíquota: usa a informada; pró-labore com INSS no teto e IRRF', () => {
    const r = calcPj({ ...PJ, effectiveRate: 0 }, R26);
    expect(r.taxes).toBe(0);
    const p = calcPj({ ...PJ, effectiveRate: 6, proLabore: 10000, accounting: 300, vacationReservePct: 10, savingsReservePct: 10 }, R26);
    expect(p.revenue).toBe(120000);
    expect(p.taxes).toBe(7200);
    expect(p.proLaboreInss).toBe(round2(round2(8475.55 * 0.11) * 12));
    expect(p.expenses).toBe(3600);
    expect(p.net).toBe(round2(120000 - 7200 - p.proLaboreInss - p.proLaboreIrrf - 3600));
    expect(p.available).toBe(round2(p.net * 0.8));
    expect(p.hourly).toBe(59.52);
    expect(calcPj({ ...PJ, billedMonths: 11 }, R26).revenue).toBe(110000);
  });

  it('equivalências CLT ↔ PJ fecham nos dois sentidos', () => {
    const clt = calcClt({ ...CLT, salary: 8000, mealVoucher: 1000 }, R26);
    const pjNeeded = pjEquivalentToClt(clt.annualTotal, PJ, R26);
    // arredondado para cima ao centavo: nunca abaixo do alvo, e no máximo um centavo mensal acima
    const pjGap = calcPj({ ...PJ, monthlyRevenue: pjNeeded }, R26).net - clt.annualTotal;
    expect(pjGap).toBeGreaterThanOrEqual(0);
    expect(pjGap).toBeLessThan(0.2);
    expect(calcPj({ ...PJ, monthlyRevenue: round2(pjNeeded - 0.01) }, R26).net).toBeLessThan(clt.annualTotal);
    const pj = calcPj(PJ, R26);
    const cltNeeded = cltEquivalentToPj(pj.net, CLT, R26);
    const cltGap = calcClt({ ...CLT, salary: cltNeeded }, R26).annualTotal - pj.net;
    expect(cltGap).toBeGreaterThanOrEqual(0);
    expect(cltGap).toBeLessThan(0.2);
  });

  it('valor-hora considera custos, tributos, margem e meses sem faturar', () => {
    const h = calcHourly({ desiredMonthly: 10000, hoursPerDay: 8, workDaysPerMonth: 20, monthlyCosts: 1000, taxRate: 10, safetyMargin: 20, unbilledMonths: 1 });
    expect(h.billableHours).toBe(1760);
    expect(h.annualNeeded).toBe(158400);
    expect(h.grossNeeded).toBe(176000);
    expect(h.hourly).toBe(100);
    expect(h.dailyRate).toBe(800);
    expect(calcHourly({ desiredMonthly: 1, hoursPerDay: 0, workDaysPerMonth: 20, monthlyCosts: 0, taxRate: 0, safetyMargin: 0, unbilledMonths: 0 }).hourly).toBe(Infinity);
  });

  it('arredondamento a centavos', () => {
    expect(round2(1.005)).toBe(1.01);
    expect(round2(121.575)).toBe(121.58);
    expect(round2(-1.005)).toBe(-1.01);
  });
});
