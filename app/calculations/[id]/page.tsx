import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { calculations } from "@/db/schema";
import { Icon } from "@/components/icons";
import PrintButton from "@/components/print-button";
import ResultView from "@/components/result-view";
import { incomeTypesFor } from "@/lib/formats";
import { getIncomeType } from "@/lib/checklists";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return { title: `Calculation ${(await params).id} — TaxCalsy` };
}

export default async function CalculationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) notFound();

  const [row] = await db
    .select()
    .from(calculations)
    .where(eq(calculations.id, numericId))
    .limit(1);

  if (!row) notFound();

  const guides = incomeTypesFor(row.inputs)
    .map((typeId) => getIncomeType(typeId))
    .filter((type): type is NonNullable<typeof type> => Boolean(type));

  return (
    <div className="container stack" style={{ gap: 20 }}>
      <div className="spread no-print">
        <nav className="small muted" aria-label="Breadcrumb">
          <Link href="/calculations">Saved</Link> / {row.label}
        </nav>
        <div className="row">
          <PrintButton />
          <a className="btn ghost small" href={`/api/calculations/${row.id}/csv?kind=income-summary`}>
            <Icon name="download" size={15} /> Summary CSV
          </a>
        </div>
      </div>

      <ResultView data={{ id: row.id, label: row.label, result: row.result }} />

      <section className="card no-print">
        <h3 style={{ marginBottom: 10 }}>Documents for this income</h3>
        <div className="chip-row">
          {guides.map((guide) => (
            <Link className="chip" href={`/guide/${guide.id}`} key={guide.id}>
              <Icon name={guide.icon} size={15} /> {guide.title}
            </Link>
          ))}
        </div>
        <p className="muted small" style={{ marginTop: 12 }}>
          Each guide lists the proof to collect and the ITR form to file. Download the checklist CSV above
          and tick it as you gather documents.
        </p>
      </section>
    </div>
  );
}
