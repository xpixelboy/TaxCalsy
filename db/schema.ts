import { integer, jsonb, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import type { TaxComparison, TaxInput } from "@/lib/tax/types";

export const calculations = pgTable("tax_calculations", {
  id: serial("id").primaryKey(),
  label: text("label").notNull(),
  assessmentYear: text("assessment_year").notNull(),
  recommended: text("recommended").notNull(),
  newRegimeTax: integer("new_regime_tax").notNull(),
  oldRegimeTax: integer("old_regime_tax").notNull(),
  inputs: jsonb("inputs").$type<TaxInput>().notNull(),
  result: jsonb("result").$type<TaxComparison>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Calculation = typeof calculations.$inferSelect;
