"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { computeTax } from "@/lib/tax/engine";
import type { TaxInput } from "@/lib/tax/types";
import { inr, pct } from "@/lib/format";

const SALARY_MIN = 500_000;
const SALARY_MAX = 50_000_000;
const RENT_MAX = 1_200_000;
const DEDUCTION_MAX = 400_000;

export function buildDeskInput(gross: number, rent: number, deductions: number): TaxInput {
  const basicDa = gross * 0.5;
  const s80c = Math.min(150_000, deductions);
  const s80d = Math.min(50_000, Math.max(0, deductions - 150_000));
  const homeLoanInterest = Math.min(200_000, Math.max(0, deductions - 200_000));

  return {
    ageBand: "below60",
    salary: {
      gross,
      basicDa,
      hraReceived: rent > 0 ? basicDa * 0.5 : 0,
      rentPaid: rent,
      metro: true,
      employerNps: 0,
    },
    business: { grossReceipts: 0, profit: 0, presumptive: false },
    otherIncome: { interest: 0, dividend: 0, other: 0 },
    capitalGains: { equityStcg: 0, equityLtcg: 0, otherLtcg: 0 },
    vda: { gains: 0, tdsDeducted: 0 },
    deductions: {
      s80c,
      s80d,
      s80ccd1b: 0,
      s80tta: 0,
      s80e: 0,
      homeLoanInterest,
      other: 0,
    },
    taxesPaid: { tds: 0, advanceTax: 0 },
  };
}

function breakEvenDeduction(gross: number, rent: number): number | null {
  const newTax = computeTax(buildDeskInput(gross, rent, 0)).newRegime.totalTax;
  for (let deductions = 0; deductions <= DEDUCTION_MAX; deductions += 5_000) {
    const oldTax = computeTax(buildDeskInput(gross, rent, deductions)).oldRegime.totalTax;
    if (oldTax <= newTax) return deductions;
  }
  return null;
}

function Slider({
  id,
  label,
  hint,
  value,
  min,
  max,
  step,
  onChange,
}: {
  id: string;
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="desk-control">
      <div className="desk-control-head">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id} className="desk-value">
          {inr(value)}
        </output>
      </div>
      <input
        id={id}
        className="range"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={inr(value)}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <p className="desk-hint">{hint}</p>
    </div>
  );
}

export function RegimeDesk() {
  const [gross, setGross] = useState(1_500_000);
  const [rent, setRent] = useState(0);
  const [deductions, setDeductions] = useState(150_000);

  const comparison = useMemo(
    () => computeTax(buildDeskInput(gross, rent, deductions)),
    [gross, rent, deductions],
  );
  const breakEven = useMemo(() => breakEvenDeduction(gross, rent), [gross, rent]);

  const winner = comparison.recommended === "new" ? "New regime" : "Old regime";
  const gapNeeded = breakEven === null ? null : Math.max(0, breakEven - deductions);

  return (
    <section className="card regime-desk" aria-label="Live regime comparison">
      <div className="desk-top">
        <div>
          <p className="desk-kicker">Regime desk</p>
          <h2>FY 2025-26 · AY 2026-27</h2>
        </div>
        <span className="desk-flag">
          <Icon name="sparkle" size={14} /> Live
        </span>
      </div>

      <div className="desk-controls">
        <Slider
          id="desk-salary"
          label="Annual salary (gross)"
          hint="Basic + DA is assumed at half of gross, as most structures do."
          value={gross}
          min={SALARY_MIN}
          max={SALARY_MAX}
          step={25_000}
          onChange={setGross}
        />
        <Slider
          id="desk-rent"
          label="Annual rent paid"
          hint="Drives the HRA exemption under the old regime only."
          value={rent}
          min={0}
          max={RENT_MAX}
          step={10_000}
          onChange={setRent}
        />
        <Slider
          id="desk-deductions"
          label="Deductions (80C, 80D, home loan)"
          hint="Applied within each section's cap, old regime only."
          value={deductions}
          min={0}
          max={DEDUCTION_MAX}
          step={5_000}
          onChange={setDeductions}
        />
      </div>

      <div className="desk-regimes">
        <div className={`desk-regime ${comparison.recommended === "new" ? "is-win" : ""}`}>
          <span className="desk-regime-label">New regime</span>
          <span className="desk-regime-tax">{inr(comparison.newRegime.totalTax)}</span>
          <span className="desk-regime-meta">
            Taxable {inr(comparison.newRegime.taxableIncome)} · {pct(comparison.newRegime.effectiveRate)}
          </span>
        </div>
        <div className={`desk-regime ${comparison.recommended === "old" ? "is-win" : ""}`}>
          <span className="desk-regime-label">Old regime</span>
          <span className="desk-regime-tax">{inr(comparison.oldRegime.totalTax)}</span>
          <span className="desk-regime-meta">
            Taxable {inr(comparison.oldRegime.taxableIncome)} · {pct(comparison.oldRegime.effectiveRate)}
          </span>
        </div>
      </div>

      <div className="desk-delta" aria-live="polite">
        <span className="desk-delta-main">
          {winner} wins by <strong>{inr(comparison.savings)}</strong>
        </span>
        <span className="desk-delta-sub">
          {gapNeeded === null
            ? "No break-even: the old regime stays behind even at the ₹4 lakh deduction cap."
            : gapNeeded === 0
              ? "You are already past the break-even point for the old regime."
              : `Old regime needs ${inr(breakEven ?? 0)} in deductions to match — ${inr(gapNeeded)} more than now.`}
        </span>
      </div>

      <div className="desk-foot">
        <Link className="btn small" href="/calculator" prefetch={false}>
          Open the full calculator <Icon name="arrow-right" size={16} />
        </Link>
        <span className="desk-note">Salary-only estimate. Business, crypto and capital gains live in the calculator.</span>
      </div>
    </section>
  );
}
