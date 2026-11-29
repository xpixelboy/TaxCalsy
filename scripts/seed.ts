import { db } from "../db";
import { calculations } from "../db/schema";
import { computeTax } from "../lib/tax/engine";
import { taxInputSchema } from "../lib/validation";

const samples = [
  {
    label: "Sample — salaried ₹12 lakh",
    input: {
      ageBand: "below60",
      salary: { gross: 1_200_000, basicDa: 600_000, hraReceived: 240_000, rentPaid: 0, metro: false, employerNps: 0 },
      taxesPaid: { tds: 0, advanceTax: 0 },
    },
  },
  {
    label: "Sample — freelancer ₹18 lakh + crypto gains",
    input: {
      ageBand: "below60",
      business: { grossReceipts: 1_800_000, profit: 1_080_000, presumptive: true },
      vda: { gains: 250_000, tdsDeducted: 2_500 },
      taxesPaid: { tds: 15_000, advanceTax: 0 },
    },
  },
];

async function main() {
  const existing = await db.select({ id: calculations.id }).from(calculations).limit(1);
  if (existing.length > 0) {
    console.log("Seed skipped: calculations table already has rows.");
    return;
  }

  for (const sample of samples) {
    const input = taxInputSchema.parse(sample.input);
    const result = computeTax(input);
    await db.insert(calculations).values({
      label: sample.label,
      assessmentYear: result.assessmentYear,
      recommended: result.recommended,
      newRegimeTax: result.newRegime.totalTax,
      oldRegimeTax: result.oldRegime.totalTax,
      inputs: input,
      result,
    });
    console.log(`Seeded: ${sample.label}`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
