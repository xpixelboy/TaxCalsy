import Link from "next/link";
import { Icon } from "@/components/icons";
import { RegimeDesk } from "@/components/regime-desk";
import { ReadinessBoard } from "@/components/readiness-board";
import { CoinArc } from "@/components/coin-arc";
import { DOCUMENT_RULES, INCOME_TYPES } from "@/lib/checklists";

const deskPoints = [
  "Regime delta with break-even deduction amount",
  "Readiness board for Form 16, AIS, bank and exchange data",
  "Exportable computation sheet in ITR-ready layout",
];

const sheetRows = [
  ["Income", "Salary, business, crypto, capital gains"],
  ["Deductions", "Chapter VI-A, HRA, standard deduction"],
  ["Tax", "Slab, capital gains, VDA, cess"],
  ["Paid", "TDS, advance tax, balance payable"],
];

export default function Home() {
  return (
    <div className="container">
      <section className="desk">
        <div className="desk-intro">
          <div className="desk-head">
            <span className="eyebrow">
              <Icon name="shield" size={14} /> Assessment Year 2026-27
            </span>
            <CoinArc />
          </div>
          <h1 className="desk-title">Both regimes, side by side, down to the rupee</h1>
          <p className="lede">
            Add your salary bracket and other income once — see tax under the old and new regime, the
            break-even deductions, and what is still missing from your document folder.
          </p>
          <div className="actions">
            <Link className="btn" href="/calculator">
              Compare my regimes <Icon name="arrow-right" size={17} />
            </Link>
            <Link className="btn secondary" href="/guide">
              What documents do I need?
            </Link>
          </div>
          <ul className="desk-points">
            {deskPoints.map((point) => (
              <li key={point}>
                <Icon name="check" size={15} />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
        <RegimeDesk />
      </section>

      <section className="section desk-lower">
        <ReadinessBoard />
        <div className="card sheet-card">
          <p className="desk-kicker">Computation sheet</p>
          <h3>Carry the numbers to your CA or the portal</h3>
          <p>
            Every figure the desk uses is reproduced in an ITR-ready sheet — print it, or export the
            same rows as CSV for your accountant.
          </p>
          <dl className="sheet-rows">
            {sheetRows.map(([term, description]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{description}</dd>
              </div>
            ))}
          </dl>
          <div className="sheet-actions">
            <Link className="btn secondary small" href="/formats">
              Open formats <Icon name="arrow-right" size={15} />
            </Link>
            <Link className="link-quiet" href="/calculations">
              Saved computations
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Start from your income type</h2>
          <p>Each guide lists the documents, the ITR form and the traps that trigger notices.</p>
        </div>
        <div className="grid cols-3">
          {INCOME_TYPES.map((type) => (
            <a className="card" href={`/guide/${type.id}`} key={type.id}>
              <span className="card-icon">
                <Icon name={type.icon} />
              </span>
              <h3>{type.title}</h3>
              <p>{type.tagline}</p>
              <span className="badge muted" style={{ marginTop: 12 }}>
                {type.forms[0]}
              </span>
            </a>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="grid cols-2">
          <div className="card">
            <h3>Keep the folder clean</h3>
            <p style={{ marginBottom: 12 }}>
              One folder per financial year, eight sub-folders, every file named the same way.
            </p>
            <pre className="pre">{`FY-2025-26/
  01-identity/        PAN, Aadhaar
  02-income/          Form 16, invoices
  03-business/        P&L, expense bills
  04-capital-gains/   Broker statements
  05-vda/             Exchange CSVs
  06-deductions/      80C, 80D proofs
  07-tax-paid/        26AS, AIS, challans
  08-filed/           ITR-V, computation`}</pre>
          </div>
          <div className="card">
            <h3>Five rules that save an audit</h3>
            <ul className="list-clean" style={{ marginTop: 12 }}>
              {DOCUMENT_RULES.map((rule) => (
                <li key={rule}>
                  <Icon name="check" size={16} />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
