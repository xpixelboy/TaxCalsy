import Link from "next/link";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { calculations } from "@/db/schema";
import { Icon } from "@/components/icons";
import { inr } from "@/lib/format";
import DeleteCalculation from "@/components/delete-calculation";

export const metadata = { title: "Saved calculations — TaxCalsy" };
export const dynamic = "force-dynamic";

export default async function CalculationsPage() {
  const rows = await db
    .select()
    .from(calculations)
    .orderBy(desc(calculations.createdAt))
    .limit(50);

  return (
    <div className="container stack" style={{ gap: 22 }}>
      <header className="spread">
        <div>
          <h1 style={{ fontSize: 30 }}>Saved calculations</h1>
          <p className="muted" style={{ marginTop: 6 }}>
            Stored in the database — reopen, print or download any of them.
          </p>
        </div>
        <Link className="btn small" href="/calculator">
          New calculation <Icon name="arrow-right" size={15} />
        </Link>
      </header>

      {rows.length === 0 ? (
        <div className="card muted">
          Nothing saved yet. Run a calculation and it will appear here.
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflowX: "auto" }}>
          <table className="data">
            <thead>
              <tr>
                <th>Calculation</th>
                <th className="num">New regime</th>
                <th className="num">Old regime</th>
                <th>Better</th>
                <th>Saved on</th>
                <th className="num no-print">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <Link href={`/calculations/${row.id}`} style={{ fontWeight: 600 }}>
                      {row.label}
                    </Link>
                  </td>
                  <td className="num">{inr(row.newRegimeTax)}</td>
                  <td className="num">{inr(row.oldRegimeTax)}</td>
                  <td>
                    <span className="badge muted">{row.recommended === "old" ? "Old" : "New"}</span>
                  </td>
                  <td className="muted small">
                    {new Date(row.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className="num no-print">
                    <DeleteCalculation id={row.id} label={row.label} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
