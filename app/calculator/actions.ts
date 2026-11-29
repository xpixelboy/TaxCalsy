"use server";

import { redirect } from "next/navigation";
import { db } from "@/db";
import { calculations } from "@/db/schema";
import { computeTax } from "@/lib/tax/engine";
import { calculateRequestSchema } from "@/lib/validation";

const num = (formData: FormData, key: string): number => {
  const value = formData.get(key);
  if (typeof value !== "string" || value.trim() === "") return 0;
  return Math.max(0, Number(value) || 0);
};

export async function calculateAction(formData: FormData) {
  const payload = {
    label: String(formData.get("label") ?? "").trim() || "My tax",
    input: {
      ageBand: String(formData.get("ageBand") ?? "below60"),
      salary: {
        gross: num(formData, "salary_gross"),
        basicDa: num(formData, "salary_basic"),
        hraReceived: num(formData, "salary_hra"),
        rentPaid: num(formData, "salary_rent"),
        metro: formData.get("salary_metro") === "on",
        employerNps: num(formData, "salary_nps"),
      },
      business: {
        grossReceipts: num(formData, "business_gross"),
        profit: num(formData, "business_profit"),
        presumptive: formData.get("business_presumptive") === "on",
      },
      otherIncome: {
        interest: num(formData, "interest"),
        dividend: num(formData, "dividend"),
        other: num(formData, "other_income"),
      },
      capitalGains: {
        equityStcg: num(formData, "cg_stcg"),
        equityLtcg: num(formData, "cg_ltcg"),
        otherLtcg: num(formData, "cg_other"),
      },
      vda: { gains: num(formData, "vda_gains"), tdsDeducted: num(formData, "vda_tds") },
      deductions: {
        s80c: num(formData, "s80c"),
        s80d: num(formData, "s80d"),
        s80ccd1b: num(formData, "s80ccd1b"),
        s80tta: num(formData, "s80tta"),
        s80e: num(formData, "s80e"),
        homeLoanInterest: num(formData, "home_loan"),
        other: 0,
      },
      taxesPaid: { tds: num(formData, "tds"), advanceTax: num(formData, "advance_tax") },
    },
  };

  const parsed = calculateRequestSchema.safeParse(payload);
  if (!parsed.success) {
    redirect("/calculator?error=empty");
  }

  const result = computeTax(parsed.data.input);
  const [saved] = await db
    .insert(calculations)
    .values({
      label: parsed.data.label,
      assessmentYear: result.assessmentYear,
      recommended: result.recommended,
      newRegimeTax: result.newRegime.totalTax,
      oldRegimeTax: result.oldRegime.totalTax,
      inputs: parsed.data.input,
      result,
    })
    .returning({ id: calculations.id });

  redirect(`/calculations/${saved.id}`);
}
