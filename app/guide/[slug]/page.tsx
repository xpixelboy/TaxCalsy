import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import { getIncomeType, INCOME_TYPES } from "@/lib/checklists";

export function generateStaticParams() {
  return INCOME_TYPES.map((type) => ({ slug: type.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const type = getIncomeType(slug);
  return { title: type ? `${type.title} — TaxCalsy` : "Guide — TaxCalsy" };
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const type = getIncomeType(slug);
  if (!type) notFound();

  return (
    <div className="container stack" style={{ gap: 22 }}>
      <nav className="small muted" aria-label="Breadcrumb">
        <Link href="/guide">Document guides</Link> / {type.title}
      </nav>

      <header className="stack">
        <span className="card-icon" style={{ marginBottom: 0 }}>
          <Icon name={type.icon} />
        </span>
        <h1 style={{ fontSize: 30 }}>{type.title}</h1>
        <p className="muted" style={{ maxWidth: "62ch" }}>{type.tagline}</p>
      </header>

      <div className="grid cols-2">
        <div className="card">
          <h3>Which form</h3>
          <ul className="list-clean" style={{ marginTop: 10 }}>
            {type.forms.map((form) => (
              <li key={form}>
                <Icon name="doc" size={16} />
                <span>{form}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card">
          <h3>How it is taxed</h3>
          <p style={{ marginTop: 8 }}>{type.treatment}</p>
          {type.gst ? <p style={{ marginTop: 10 }}><strong>GST:</strong> {type.gst}</p> : null}
        </div>
      </div>

      <section className="card">
        <h3 style={{ marginBottom: 12 }}>Documents to collect</h3>
        <table className="data">
          <thead>
            <tr>
              <th>Document</th>
              <th>Why it matters</th>
              <th>Where to get it</th>
            </tr>
          </thead>
          <tbody>
            {type.documents.map((document) => (
              <tr key={document.name}>
                <td><strong>{document.name}</strong></td>
                <td className="muted">{document.why}</td>
                <td className="muted">{document.source}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="grid cols-2">
        <section className="card">
          <h3 style={{ marginBottom: 10 }}>Order of work</h3>
          <ol className="list-clean" style={{ counterReset: "step" }}>
            {type.steps.map((step, index) => (
              <li key={step}>
                <span className="step-num">{index + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>
        <section className="card">
          <h3 style={{ marginBottom: 10 }}>Traps to avoid</h3>
          <ul className="list-clean">
            {type.pitfalls.map((pitfall) => (
              <li key={pitfall}>
                <Icon name="shield" size={16} />
                <span>{pitfall}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="row">
        <Link className="btn" href="/calculator">
          Calculate my tax <Icon name="arrow-right" size={16} />
        </Link>
        <a className="btn secondary" href="/api/formats/document-checklist">
          <Icon name="download" size={16} /> Download this checklist
        </a>
      </div>
    </div>
  );
}
