import type { Calculation } from "@/db/schema";
import { INCOME_TYPES, type IncomeTypeId } from "./checklists";
import type { TaxInput } from "./tax/types";

export type FormatKind =
  | "income-summary"
  | "vda-schedule"
  | "expense-sheet"
  | "document-checklist";

export const FORMATS: Array<{
  kind: FormatKind;
  title: string;
  description: string;
  filename: string;
}> = [
  {
    kind: "income-summary",
    title: "Income & tax summary",
    description: "Head-wise computation you can hand to a CA or attach to your working papers.",
    filename: "taxcalsy-income-summary.csv",
  },
  {
    kind: "vda-schedule",
    title: "Crypto (VDA) schedule",
    description: "Row-per-transfer sheet matching Schedule VDA in ITR-2/3, with the 1% TDS column.",
    filename: "taxcalsy-vda-schedule.csv",
  },
  {
    kind: "expense-sheet",
    title: "Business expense sheet",
    description: "Bill-level expense register for ITR-3 books, with a column for the scanned file name.",
    filename: "taxcalsy-expense-sheet.csv",
  },
  {
    kind: "document-checklist",
    title: "Document checklist",
    description: "Tick-list of every document for your income types, ready to share with a CA.",
    filename: "taxcalsy-document-checklist.csv",
  },
];

export function isFormatKind(value: string): value is FormatKind {
  return FORMATS.some((format) => format.kind === value);
}

function cell(value: string | number): string {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function toCsv(rows: Array<Array<string | number>>): string {
  return rows.map((row) => row.map(cell).join(",")).join("\n") + "\n";
}

export function incomeTypesFor(input: TaxInput): IncomeTypeId[] {
  const types: IncomeTypeId[] = [];
  if (input.salary.gross > 0) types.push("salary");
  if (input.business.profit > 0 || input.business.grossReceipts > 0) types.push("business");
  if (input.vda.gains > 0) types.push("crypto");
  if (input.capitalGains.equityStcg + input.capitalGains.equityLtcg + input.capitalGains.otherLtcg > 0) {
    types.push("capitalGains");
  }
  if (input.otherIncome.interest + input.otherIncome.dividend > 0) types.push("interest");
  return types.length > 0 ? types : ["salary"];
}

export function buildCsv(kind: FormatKind, calculation?: Calculation): string {
  const result = calculation?.result;
  const input = calculation?.inputs;
  const chosen = result
    ? result.recommended === "old"
      ? result.oldRegime
      : result.newRegime
    : null;

  switch (kind) {
    case "income-summary": {
      const rows: Array<Array<string | number>> = [
        ["TaxCalsy computation", calculation?.label ?? "Template"],
        ["Assessment year", result?.assessmentYear ?? "2026-27"],
        ["Financial year", result?.financialYear ?? "2025-26"],
        ["Regime shown", chosen?.label ?? ""],
        [],
        ["Head", "Amount (INR)"],
      ];
      if (input && chosen && result) {
        rows.push(
          ["Salary (gross)", input.salary.gross],
          ["Standard deduction / employer NPS", chosen.standardDeduction],
          ["HRA exemption", chosen.hraExemption],
          ["Business or professional income", chosen.businessIncome],
          ["Other income (interest, dividend)", chosen.otherIncome],
          ["Chapter VI-A deductions", chosen.chapterVia],
          ["Capital gains taxed at special rates", chosen.capitalGainsTaxable],
          ["Virtual digital asset gains", chosen.vdaIncome],
          ["Total income", chosen.taxableIncome],
          [],
          ["Slab tax", chosen.slabTax],
          ["Tax on capital gains", chosen.capitalGainsTax],
          ["Tax on VDA at 30% (s.115BBH)", chosen.vdaTax],
          ["Rebate u/s 87A", -chosen.rebate87a],
          ["Surcharge", chosen.surcharge],
          ["Health and education cess (4%)", chosen.cess],
          ["Total tax payable", chosen.totalTax],
          ["Tax already paid (TDS + advance)", input.taxesPaid.tds + input.taxesPaid.advanceTax + input.vda.tdsDeducted],
          ["Balance payable / (refund)", chosen.balancePayable],
          [],
          ["New regime total", result.newRegime.totalTax],
          ["Old regime total", result.oldRegime.totalTax],
          ["Recommended regime", result.recommended === "old" ? "Old" : "New"],
        );
      } else {
        rows.push(
          ["Salary (gross)", ""],
          ["Standard deduction", ""],
          ["Business or professional income", ""],
          ["Other income", ""],
          ["Deductions", ""],
          ["Total income", ""],
          ["Total tax payable", ""],
          ["Tax paid", ""],
          ["Balance payable / (refund)", ""],
        );
      }
      return toCsv(rows);
    }

    case "vda-schedule": {
      const headers = [
        "Date of acquisition",
        "Date of transfer",
        "Description of VDA",
        "Cost of acquisition (INR)",
        "Consideration received (INR)",
        "Gain (INR)",
        "TDS u/s 194S (INR)",
        "Wallet / exchange address",
        "Supporting file",
      ];
      const rows: Array<Array<string | number>> = [headers];
      if (input && input.vda.gains > 0) {
        rows.push([
          "",
          "",
          "Aggregate declared in TaxCalsy",
          "",
          "",
          input.vda.gains,
          input.vda.tdsDeducted,
          "",
          "",
        ]);
      } else {
        for (let i = 0; i < 5; i += 1) rows.push(["", "", "", "", "", "", "", "", ""]);
      }
      return toCsv(rows);
    }

    case "expense-sheet": {
      const rows: Array<Array<string | number>> = [
        ["Date", "Vendor", "Invoice no.", "Nature of expense", "Amount (INR)", "GST (INR)", "Payment mode", "Purpose", "Supporting file"],
      ];
      for (let i = 0; i < 8; i += 1) rows.push(["", "", "", "", "", "", "", "", ""]);
      return toCsv(rows);
    }

    case "document-checklist": {
      const types = input ? incomeTypesFor(input) : INCOME_TYPES.map((type) => type.id);
      const rows: Array<Array<string | number>> = [
        ["Income head", "Document", "Why it is needed", "Where to get it", "Status (received / pending)"],
      ];
      for (const type of INCOME_TYPES.filter((entry) => types.includes(entry.id))) {
        for (const document of type.documents) {
          rows.push([type.title, document.name, document.why, document.source, "pending"]);
        }
      }
      return toCsv(rows);
    }
  }
}
