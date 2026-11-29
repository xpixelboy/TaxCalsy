import {
  ASSESSMENT_YEAR,
  CESS_RATE,
  DEDUCTION_CAPS,
  EQUITY_LTCG_EXEMPTION,
  EQUITY_LTCG_RATE,
  EQUITY_STCG_RATE,
  FINANCIAL_YEAR,
  NEW_REGIME_MAX_SURCHARGE,
  NEW_REGIME_SLABS,
  OLD_REGIME_SLABS,
  OTHER_LTCG_RATE,
  REBATE_87A,
  STANDARD_DEDUCTION,
  SURCHARGE_BANDS,
  VDA_RATE,
  type Slab,
} from "./rules";
import type { Regime, RegimeResult, TaxComparison, TaxInput } from "./types";

const rupees = (value: number) => Math.round(value);
const cap = (value: number, limit: number) => Math.min(Math.max(value, 0), limit);

export function slabTax(income: number, slabs: Slab[]): number {
  let tax = 0;
  let lower = 0;
  for (const slab of slabs) {
    if (income <= lower) break;
    const upper = slab.upTo ?? Number.POSITIVE_INFINITY;
    tax += (Math.min(income, upper) - lower) * slab.rate;
    lower = upper;
  }
  return tax;
}

function surchargeRate(totalIncome: number, regime: Regime): number {
  let rate = 0;
  for (const band of SURCHARGE_BANDS) {
    if (totalIncome > band.above) {
      rate = band.rate;
    }
  }
  if (regime === "new") rate = Math.min(rate, NEW_REGIME_MAX_SURCHARGE);
  return rate;
}

function hraExemption(input: TaxInput): number {
  const { gross, basicDa, hraReceived, rentPaid, metro } = input.salary;
  if (!gross || !hraReceived || !rentPaid) return 0;
  return Math.max(
    0,
    Math.min(
      hraReceived,
      Math.max(0, rentPaid - 0.1 * basicDa),
      (metro ? 0.5 : 0.4) * basicDa,
    ),
  );
}

function chapterVia(input: TaxInput): number {
  const d = input.deductions;
  return (
    cap(d.s80c, DEDUCTION_CAPS.s80c) +
    cap(d.s80d, DEDUCTION_CAPS.s80d) +
    cap(d.s80ccd1b, DEDUCTION_CAPS.s80ccd1b) +
    cap(d.s80tta, DEDUCTION_CAPS.s80tta) +
    cap(d.s80e, Number.POSITIVE_INFINITY) +
    cap(d.homeLoanInterest, DEDUCTION_CAPS.homeLoanInterest) +
    cap(d.other, Number.POSITIVE_INFINITY)
  );
}

function computeRegime(input: TaxInput, regime: Regime): RegimeResult {
  const notes: string[] = [];
  const slabs = regime === "new" ? NEW_REGIME_SLABS : OLD_REGIME_SLABS[input.ageBand];
  const stdDeductionCap = regime === "new" ? STANDARD_DEDUCTION.new : STANDARD_DEDUCTION.old;

  const standardDeduction = Math.min(stdDeductionCap, Math.max(0, input.salary.gross));
  const hra = regime === "old" ? hraExemption(input) : 0;
  if (regime === "new" && hraExemption(input) > 0) {
    notes.push("HRA exemption is not available in the new regime.");
  }

  const employerNps = cap(
    input.salary.employerNps,
    regime === "new" ? 0.14 * input.salary.basicDa : 0.1 * input.salary.basicDa,
  );
  if (employerNps > 0) {
    notes.push("Employer NPS contribution (80CCD(2)) is allowed in both regimes.");
  }

  const salaryIncome = Math.max(
    0,
    input.salary.gross - standardDeduction - hra - employerNps,
  );

  const via = regime === "old" ? chapterVia(input) : 0;
  const businessIncome = Math.max(0, input.business.profit);
  const otherIncome =
    Math.max(0, input.otherIncome.interest) +
    Math.max(0, input.otherIncome.dividend) +
    Math.max(0, input.otherIncome.other);

  if (input.business.presumptive) {
    notes.push(
      "Business income treated as presumptive (44AD/44ADA): profit is declared directly, no expense sheet needed.",
    );
  }

  const normalIncome = Math.max(0, salaryIncome + businessIncome + otherIncome - via);

  const equityLtcgTaxable = Math.max(0, input.capitalGains.equityLtcg - EQUITY_LTCG_EXEMPTION);
  const equityStcgTax = Math.max(0, input.capitalGains.equityStcg) * EQUITY_STCG_RATE;
  const equityLtcgTax = equityLtcgTaxable * EQUITY_LTCG_RATE;
  const otherLtcgTaxable = Math.max(0, input.capitalGains.otherLtcg);
  const otherLtcgTax = otherLtcgTaxable * OTHER_LTCG_RATE;
  const capitalGainsTaxable =
    Math.max(0, input.capitalGains.equityStcg) + equityLtcgTaxable + otherLtcgTaxable;

  const vdaIncome = Math.max(0, input.vda.gains);
  const vdaTax = vdaIncome * VDA_RATE;
  if (vdaIncome > 0) {
    notes.push(
      "Virtual digital asset gains are taxed at a flat 30% (s.115BBH): no basic exemption, no expenses other than cost of acquisition, and losses cannot be set off or carried forward.",
    );
    if (input.vda.tdsDeducted > 0) {
      notes.push(
        `1% TDS under s.194S (${rupees(input.vda.tdsDeducted).toLocaleString("en-IN")}) is claimed as tax paid in your return.`,
      );
    }
  }

  const totalIncome =
    normalIncome + capitalGainsTaxable + vdaIncome;

  let slab = slabTax(normalIncome, slabs);
  let rebate = 0;
  const rebateRule = REBATE_87A[regime];

  if (totalIncome <= rebateRule.incomeLimit) {
    rebate = Math.min(slab, rebateRule.max);
    if (rebate > 0) {
      notes.push(
        `Section 87A rebate of ${rupees(rebate).toLocaleString("en-IN")} applied — no tax on normal income up to ₹${(rebateRule.incomeLimit / 100000).toFixed(2)} lakh.`,
      );
    }
  } else if (
    regime === "new" &&
    totalIncome > rebateRule.incomeLimit &&
    totalIncome <= rebateRule.incomeLimit + rebateRule.max
  ) {
    const excess = totalIncome - rebateRule.incomeLimit;
    if (slab > excess) {
      rebate = slab - excess;
      notes.push(
        "Marginal relief under s.87A applied: tax is limited to the income above ₹12 lakh, so crossing the threshold does not cost more than the extra income.",
      );
    }
  }

  slab -= rebate;

  const taxBeforeSurcharge = slab + equityStcgTax + equityLtcgTax + otherLtcgTax + vdaTax;
  const rate = surchargeRate(totalIncome, regime);
  let surcharge = taxBeforeSurcharge * rate;

  if (rate > 0) {
    const threshold = [...SURCHARGE_BANDS]
      .map((band) => band.above)
      .filter((value) => totalIncome > value)
      .pop() as number;
    const thresholdIncome = Math.min(totalIncome, threshold);
    const taxAtThreshold = slabTax(
      thresholdIncome - capitalGainsTaxable - vdaIncome,
      slabs,
    );
    const maxTax = taxAtThreshold + (totalIncome - threshold);
    if (taxBeforeSurcharge + surcharge > maxTax) {
      surcharge = Math.max(0, maxTax - taxBeforeSurcharge);
      notes.push("Surcharge marginal relief applied at the threshold.");
    }
    notes.push(
      `Surcharge at ${(rate * 100).toFixed(0)}% on income above ₹${(threshold / 100000).toFixed(0)} lakh.`,
    );
  }

  const cess = (slab + surcharge + equityStcgTax + equityLtcgTax + otherLtcgTax + vdaTax) * CESS_RATE;
  const totalTax = rupees(
    slab + surcharge + equityStcgTax + equityLtcgTax + otherLtcgTax + vdaTax + cess,
  );
  const taxesPaid = input.taxesPaid.tds + input.taxesPaid.advanceTax + input.vda.tdsDeducted;

  return {
    regime,
    label: regime === "new" ? "New regime (default)" : "Old regime (with deductions)",
    salaryIncome: rupees(salaryIncome),
    hraExemption: rupees(hra),
    standardDeduction: rupees(standardDeduction + employerNps),
    chapterVia: rupees(via),
    businessIncome: rupees(businessIncome),
    otherIncome: rupees(otherIncome),
    capitalGainsTaxable: rupees(capitalGainsTaxable),
    vdaIncome: rupees(vdaIncome),
    taxableIncome: rupees(totalIncome),
    slabTax: rupees(slab),
    capitalGainsTax: rupees(equityStcgTax + equityLtcgTax + otherLtcgTax),
    vdaTax: rupees(vdaTax),
    rebate87a: rupees(rebate),
    surcharge: rupees(surcharge),
    cess: rupees(cess),
    totalTax,
    effectiveRate: totalIncome > 0 ? totalTax / totalIncome : 0,
    balancePayable: rupees(totalTax - taxesPaid),
    notes,
  };
}

export function computeTax(input: TaxInput): TaxComparison {
  const newRegime = computeRegime(input, "new");
  const oldRegime = computeRegime(input, "old");
  const recommended: Regime =
    oldRegime.totalTax < newRegime.totalTax ? "old" : "new";

  return {
    assessmentYear: ASSESSMENT_YEAR,
    financialYear: FINANCIAL_YEAR,
    newRegime,
    oldRegime,
    recommended,
    savings: Math.abs(newRegime.totalTax - oldRegime.totalTax),
  };
}
