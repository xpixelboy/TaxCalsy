import { NextResponse } from "next/server";
import { buildCsv, FORMATS, isFormatKind } from "@/lib/formats";

type RouteContext = { params: Promise<{ kind: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const { kind } = await params;
  if (!isFormatKind(kind)) {
    return NextResponse.json({ error: "Unknown format" }, { status: 400 });
  }

  const format = FORMATS.find((entry) => entry.kind === kind)!;

  return new NextResponse(buildCsv(kind), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${format.filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
