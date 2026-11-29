import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { calculations } from "@/db/schema";
import { idSchema } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const { id: rawId } = await params;
  const id = idSchema.safeParse(rawId);
  if (!id.success) {
    return NextResponse.json({ error: "Invalid calculation id" }, { status: 400 });
  }

  const [row] = await db
    .select()
    .from(calculations)
    .where(eq(calculations.id, id.data))
    .limit(1);

  if (!row) {
    return NextResponse.json({ error: "Calculation not found" }, { status: 404 });
  }

  return NextResponse.json({ calculation: row });
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { id: rawId } = await params;
  const id = idSchema.safeParse(rawId);
  if (!id.success) {
    return NextResponse.json({ error: "Invalid calculation id" }, { status: 400 });
  }

  const [deleted] = await db
    .delete(calculations)
    .where(eq(calculations.id, id.data))
    .returning({ id: calculations.id });

  if (!deleted) {
    return NextResponse.json({ error: "Calculation not found" }, { status: 404 });
  }

  return new NextResponse(null, { status: 204 });
}
