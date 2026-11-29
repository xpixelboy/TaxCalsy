import { computeTax } from "../lib/tax/engine";
import type { TaxInput } from "../lib/tax/types";

const base = (): TaxInput => ({
  ageBand: "below60",
  salary: { gross: 0, basicDa: 0, hraReceived: 0, rentPaid: 0, metro: false, employerNps: 0 },
  business: { grossReceipts: 0, profit: 0, presumptive: false },
  otherIncome: { interest: 0, dividend: 0, other: 0 },
  capitalGains: { equityStcg: 0, equityLtcg: 0, otherLtcg: 0 },
  vda: { gains: 0, tdsDeducted: 0 },
  deductions: { s80c: 0, s80d: 0, s80ccd1b: 0, s80tta: 0, s80e: 0, homeLoanInterest: 0, other: 0 },
  taxesPaid: { tds: 0, advanceTax: 0 },
});

const salary = (gross: number): TaxInput => {
  const input = base();
  input.salary.gross = gross;
  input.salary.basicDa = gross * 0.5;
  return input;
};

const cases: Array<{ name: string; input: TaxInput; expected: number; regime: "new" | "old" }> = [
  { name: "₹12L salary, new regime (87A rebate)", input: salary(1_200_000), expected: 0, regime: "new" },
  { name: "₹12.75L salary, new regime (rebate at ceiling)", input: salary(1_275_000), expected: 0, regime: "new" },
  { name: "₹13L salary, new regime (marginal relief)", input: salary(1_300_000), expected: 26_000, regime: "new" },
  { name: "₹20L salary, new regime", input: salary(2_000_000), expected: 192_400, regime: "new" },
  { name: "₹50L salary, new regime (no surcharge yet)", input: salary(5_000_000), expected: 1_099_800, regime: "new" },
  { name: "₹20L salary, old regime, no deductions", input: salary(2_000_000), expected: 413_400, regime: "old" },
];

let failures = 0;
for (const testCase of cases) {
  const result = computeTax(testCase.input);
  const actual = testCase.regime === "new" ? result.newRegime.totalTax : result.oldRegime.totalTax;
  const ok = actual === testCase.expected;
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${testCase.name}: expected ₹${testCase.expected}, got ₹${actual}`);
}

const vda = base();
vda.vda.gains = 1_000_000;
vda.vda.tdsDeducted = 10_000;
const vdaResult = computeTax(vda);
const vdaOk = vdaResult.newRegime.vdaTax === 300_000 && vdaResult.newRegime.totalTax === 312_000;
if (!vdaOk) failures += 1;
console.log(`${vdaOk ? "PASS" : "FAIL"} ₹10L crypto gains at flat 30% + 4% cess: expected ₹312000, got ₹${vdaResult.newRegime.totalTax}`);

const hra = salary(1_500_000);
hra.salary.rentPaid = 300_000;
hra.salary.hraReceived = 300_000;
hra.salary.basicDa = 600_000;
hra.salary.metro = true;
hra.deductions.s80c = 150_000;
const hraResult = computeTax(hra);
const hraOk = hraResult.oldRegime.hraExemption === 240_000;
if (!hraOk) failures += 1;
console.log(`${hraOk ? "PASS" : "FAIL"} HRA exemption limited to rent minus 10% of basic: expected ₹240000, got ₹${hraResult.oldRegime.hraExemption}`);

const oldWins = salary(2_000_000);
oldWins.salary.basicDa = 1_000_000;
oldWins.salary.hraReceived = 400_000;
oldWins.salary.rentPaid = 600_000;
oldWins.salary.metro = true;
oldWins.deductions.s80c = 150_000;
oldWins.deductions.s80d = 25_000;
oldWins.deductions.homeLoanInterest = 200_000;
const oldWinsResult = computeTax(oldWins);
const oldWinsOk = oldWinsResult.recommended === "old" && oldWinsResult.oldRegime.totalTax === 171_600;
if (!oldWinsOk) failures += 1;
console.log(`${oldWinsOk ? "PASS" : "FAIL"} ₹20L salary with HRA + 80C + 80D + home loan: old regime wins at ₹171600, got ₹${oldWinsResult.oldRegime.totalTax} (recommended: ${oldWinsResult.recommended})`);

console.log(failures === 0 ? "\nAll tax checks passed." : `\n${failures} tax check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
