export type AgeBand = "below60" | "60to80" | "above80";
export type Regime = "new" | "old";

export type TaxInput = {
  ageBand: AgeBand;
  salary: {
    gross: number;
    basicDa: number;
    hraReceived: number;
    rentPaid: number;
    metro: boolean;
    employerNps: number;
  };
  business: {
    grossReceipts: number;
    profit: number;
    presumptive: boolean;
  };
  otherIncome: {
    interest: number;
    dividend: number;
    other: number;
  };
  capitalGains: {
    equityStcg: number;
    equityLtcg: number;
    otherLtcg: number;
  };
  vda: {
    gains: number;
    tdsDeducted: number;
  };
  deductions: {
    s80c: number;
    s80d: number;
    s80ccd1b: number;
    s80tta: number;
    s80e: number;
    homeLoanInterest: number;
    other: number;
  };
  taxesPaid: {
    tds: number;
    advanceTax: number;
  };
};

export type RegimeResult = {
  regime: Regime;
  label: string;
  salaryIncome: number;
  hraExemption: number;
  standardDeduction: number;
  chapterVia: number;
  businessIncome: number;
  otherIncome: number;
  capitalGainsTaxable: number;
  vdaIncome: number;
  taxableIncome: number;
  slabTax: number;
  capitalGainsTax: number;
  vdaTax: number;
  rebate87a: number;
  surcharge: number;
  cess: number;
  totalTax: number;
  effectiveRate: number;
  balancePayable: number;
  notes: string[];
};

export type TaxComparison = {
  assessmentYear: string;
  financialYear: string;
  newRegime: RegimeResult;
  oldRegime: RegimeResult;
  recommended: Regime;
  savings: number;
};
