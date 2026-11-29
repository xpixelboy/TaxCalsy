import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { calculations } from "@/db/schema";
import { computeTax } from "@/lib/tax/engine";
import { calculateRequestSchema } from "@/lib/validation";

export async function GET() {
  const rows = await db
    .select({
      id: calculations.id,
      label: calculations.label,
      assessmentYear: calculations.assessmentYear,
      recommended: calculations.recommended,
      newRegimeTax: calculations.newRegimeTax,
      oldRegimeTax: calculations.oldRegimeTax,
      createdAt: calculations.createdAt,
    })
    .from(calculations)
    .orderBy(desc(calculations.createdAt));

  return NextResponse.json({ calculations: rows });
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = calculateRequestSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 422 },
    );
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
    .returning();

  return NextResponse.json({ calculation: saved }, { status: 201 });
}
