import type { AgeBand, Regime } from "./types";

export const FINANCIAL_YEAR = "2025-26";
export const ASSESSMENT_YEAR = "2026-27";

export type Slab = { upTo: number | null; rate: number };

// Section 115BAC, as amended by the Finance Act 2025.
export const NEW_REGIME_SLABS: Slab[] = [
  { upTo: 400_000, rate: 0 },
  { upTo: 800_000, rate: 0.05 },
  { upTo: 1_200_000, rate: 0.1 },
  { upTo: 1_600_000, rate: 0.15 },
  { upTo: 2_000_000, rate: 0.2 },
  { upTo: 2_400_000, rate: 0.25 },
  { upTo: null, rate: 0.3 },
];

export const OLD_REGIME_SLABS: Record<AgeBand, Slab[]> = {
  below60: [
    { upTo: 250_000, rate: 0 },
    { upTo: 500_000, rate: 0.05 },
    { upTo: 1_000_000, rate: 0.2 },
    { upTo: null, rate: 0.3 },
  ],
  "60to80": [
    { upTo: 300_000, rate: 0 },
    { upTo: 500_000, rate: 0.05 },
    { upTo: 1_000_000, rate: 0.2 },
    { upTo: null, rate: 0.3 },
  ],
  above80: [
    { upTo: 500_000, rate: 0 },
    { upTo: 1_000_000, rate: 0.2 },
    { upTo: null, rate: 0.3 },
  ],
};

export const SURCHARGE_BANDS = [
  { above: 5_000_000, rate: 0.1 },
  { above: 10_000_000, rate: 0.15 },
  { above: 20_000_000, rate: 0.25 },
  { above: 50_000_000, rate: 0.37 },
];

export const NEW_REGIME_MAX_SURCHARGE = 0.25;

export const REBATE_87A: Record<Regime, { incomeLimit: number; max: number }> =
  {
    new: { incomeLimit: 1_200_000, max: 60_000 },
    old: { incomeLimit: 500_000, max: 12_500 },
  };

export const STANDARD_DEDUCTION = { new: 75_000, old: 50_000 };

export const VDA_RATE = 0.3; // s.115BBH
export const VDA_TDS_RATE = 0.01; // s.194S
export const EQUITY_STCG_RATE = 0.2; // s.111A, transfers on/after 23 Jul 2024
export const EQUITY_LTCG_RATE = 0.125; // s.112A
export const OTHER_LTCG_RATE = 0.125;
export const EQUITY_LTCG_EXEMPTION = 125_000;
export const CESS_RATE = 0.04;

export const DEDUCTION_CAPS = {
  s80c: 150_000,
  s80d: 100_000,
  s80ccd1b: 50_000,
  s80tta: 10_000,
  homeLoanInterest: 200_000,
};
