import Link from "next/link";
import { Icon } from "@/components/icons";
import { DOCUMENT_RULES, FOLDER_STRUCTURE, INCOME_TYPES } from "@/lib/checklists";

export const metadata = { title: "Document guides — TaxCalsy" };

export default function GuideIndex() {
  return (
    <div className="container stack" style={{ gap: 28 }}>
      <header>
        <h1 style={{ fontSize: 30 }}>Document guides</h1>
        <p className="muted" style={{ marginTop: 6, maxWidth: "62ch" }}>
          Pick your income head to see the documents to collect, the form to file and the traps that
          cause notices. Everything here is for FY 2025-26.
        </p>
      </header>

      <div className="grid cols-3">
        {INCOME_TYPES.map((type) => (
          <Link className="card" href={`/guide/${type.id}`} key={type.id} prefetch={false}>
            <span className="card-icon">
              <Icon name={type.icon} />
            </span>
            <h3>{type.title}</h3>
            <p>{type.tagline}</p>
            <p className="small" style={{ marginTop: 10 }}>
              {type.documents.length} documents · {type.forms[0]}
            </p>
          </Link>
        ))}
      </div>

      <section className="grid cols-2">
        <div className="card">
          <h3>Folder structure that stays clean</h3>
          <p style={{ marginBottom: 12 }}>Create this once per financial year and drop every file into it.</p>
          <pre className="pre">{FOLDER_STRUCTURE}</pre>
        </div>
        <div className="card">
          <h3>Document rules</h3>
          <ul className="list-clean" style={{ marginTop: 12 }}>
            {DOCUMENT_RULES.map((rule) => (
              <li key={rule}>
                <Icon name="check" size={16} />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
