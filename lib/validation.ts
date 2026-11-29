import { z } from "zod";

const amount = z.coerce.number().min(0).max(10_000_000_000).default(0);

const salaryShape = {
  gross: amount,
  basicDa: amount,
  hraReceived: amount,
  rentPaid: amount,
  metro: z.boolean().default(false),
  employerNps: amount,
};

const businessShape = {
  grossReceipts: amount,
  profit: amount,
  presumptive: z.boolean().default(false),
};

const otherIncomeShape = { interest: amount, dividend: amount, other: amount };

const capitalGainsShape = {
  equityStcg: amount,
  equityLtcg: amount,
  otherLtcg: amount,
};

const vdaShape = { gains: amount, tdsDeducted: amount };

const deductionShape = {
  s80c: amount,
  s80d: amount,
  s80ccd1b: amount,
  s80tta: amount,
  s80e: amount,
  homeLoanInterest: amount,
  other: amount,
};

const taxesPaidShape = { tds: amount, advanceTax: amount };

export const taxInputSchema = z.object({
  ageBand: z.enum(["below60", "60to80", "above80"]).default("below60"),
  salary: z.object(salaryShape).default({
    gross: 0,
    basicDa: 0,
    hraReceived: 0,
    rentPaid: 0,
    metro: false,
    employerNps: 0,
  }),
  business: z.object(businessShape).default({
    grossReceipts: 0,
    profit: 0,
    presumptive: false,
  }),
  otherIncome: z.object(otherIncomeShape).default({ interest: 0, dividend: 0, other: 0 }),
  capitalGains: z.object(capitalGainsShape).default({
    equityStcg: 0,
    equityLtcg: 0,
    otherLtcg: 0,
  }),
  vda: z.object(vdaShape).default({ gains: 0, tdsDeducted: 0 }),
  deductions: z.object(deductionShape).default({
    s80c: 0,
    s80d: 0,
    s80ccd1b: 0,
    s80tta: 0,
    s80e: 0,
    homeLoanInterest: 0,
    other: 0,
  }),
  taxesPaid: z.object(taxesPaidShape).default({ tds: 0, advanceTax: 0 }),
});

export const calculateRequestSchema = z
  .object({
    label: z.string().trim().min(1).max(120).default("Untitled calculation"),
    input: taxInputSchema,
  })
  .refine(
    ({ input }) =>
      input.salary.gross +
        input.business.profit +
        input.otherIncome.interest +
        input.otherIncome.dividend +
        input.otherIncome.other +
        input.capitalGains.equityStcg +
        input.capitalGains.equityLtcg +
        input.capitalGains.otherLtcg +
        input.vda.gains >
      0,
    { message: "Add at least one income amount before calculating", path: ["input"] },
  );

export const idSchema = z.coerce.number().int().positive();

export type CalculateRequest = z.infer<typeof calculateRequestSchema>;
