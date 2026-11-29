import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { calculations } from "@/db/schema";
import { buildCsv, FORMATS, isFormatKind } from "@/lib/formats";
import { idSchema } from "@/lib/validation";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: RouteContext) {
  const { id: rawId } = await params;
  const id = idSchema.safeParse(rawId);
  if (!id.success) {
    return NextResponse.json({ error: "Invalid calculation id" }, { status: 400 });
  }

  const kind = new URL(request.url).searchParams.get("kind") ?? "income-summary";
  if (!isFormatKind(kind)) {
    return NextResponse.json({ error: "Unknown format" }, { status: 400 });
  }

  const [row] = await db
    .select()
    .from(calculations)
    .where(eq(calculations.id, id.data))
    .limit(1);

  if (!row) {
    return NextResponse.json({ error: "Calculation not found" }, { status: 404 });
  }

  const format = FORMATS.find((entry) => entry.kind === kind);
  const fileName = `${format?.filename.replace(".csv", "")}-${row.id}.csv`;

  return new NextResponse(buildCsv(kind, row), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${fileName}"`,
      "Cache-Control": "no-store",
    },
  });
}
