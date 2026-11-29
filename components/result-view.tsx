import { Icon } from "@/components/icons";
import { FORMATS } from "@/lib/formats";
import { inr, pct } from "@/lib/format";
import type { RegimeResult, TaxComparison } from "@/lib/tax/types";

export type ResultData = {
  id?: number;
  label: string;
  result: TaxComparison;
};

function rows(regime: RegimeResult) {
  return [
    ["Total income", regime.taxableIncome],
    ["Slab tax", regime.slabTax],
    ["Tax on capital gains", regime.capitalGainsTax],
    ["Tax on crypto at 30%", regime.vdaTax],
    ["Rebate u/s 87A", -regime.rebate87a],
    ["Surcharge", regime.surcharge],
    ["Cess (4%)", regime.cess],
  ] as const;
}

export default function ResultView({ data }: { data: ResultData }) {
  const { result } = data;
  const recommended = result.recommended === "old" ? result.oldRegime : result.newRegime;
  const other = result.recommended === "old" ? result.newRegime : result.oldRegime;

  return (
    <section className="stack" aria-live="polite">
      <div className="spread">
        <div>
          <h2 style={{ fontSize: 24 }}>{data.label}</h2>
          <p className="muted small">
            Assessment year {result.assessmentYear} · financial year {result.financialYear}
          </p>
        </div>
        <span className="badge">
          <Icon name="check" size={13} />
          {result.recommended === "old" ? "Old regime" : "New regime"} saves {inr(result.savings)}
        </span>
      </div>

      <div className="tiles">
        <div className="tile">
          <span className="label">New regime</span>
          <span className="value">{inr(result.newRegime.totalTax)}</span>
        </div>
        <div className="tile">
          <span className="label">Old regime</span>
          <span className="value">{inr(result.oldRegime.totalTax)}</span>
        </div>
        <div className="tile">
          <span className="label">Effective rate</span>
          <span className="value">{pct(other.effectiveRate)} → {pct(recommended.effectiveRate)}</span>
        </div>
        <div className="tile">
          <span className="label">Balance payable</span>
          <span className="value">{inr(recommended.balancePayable)}</span>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 10 }}>Working, head by head</h3>
        <table className="data">
          <thead>
            <tr>
              <th>Item</th>
              <th className="num">New regime</th>
              <th className="num">Old regime</th>
            </tr>
          </thead>
          <tbody>
            {rows(recommended).map(([label], index) => (
              <tr key={label}>
                <td>{label}</td>
                <td className="num">{inr(rows(result.newRegime)[index][1])}</td>
                <td className="num">{inr(rows(result.oldRegime)[index][1])}</td>
              </tr>
            ))}
            <tr className="total">
              <td>Total tax payable</td>
              <td className="num">{inr(result.newRegime.totalTax)}</td>
              <td className="num">{inr(result.oldRegime.totalTax)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {recommended.notes.length > 0 ? (
        <div className="card">
          <h3 style={{ marginBottom: 10 }}>Why the numbers look like this</h3>
          <ul className="list-clean">
            {recommended.notes.map((note) => (
              <li key={note}>
                <Icon name="sparkle" size={15} />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {data.id ? (
        <div className="card no-print">
          <div className="spread">
            <h3>Take it with you</h3>
            <a className="btn secondary small" href={`/calculations/${data.id}`}>
              Open saved view <Icon name="arrow-right" size={15} />
            </a>
          </div>
          <div className="chip-row" style={{ marginTop: 12 }}>
            {FORMATS.map((format) => (
              <a
                key={format.kind}
                className="chip"
                href={`/api/calculations/${data.id}/csv?kind=${format.kind}`}
              >
                <Icon name="download" size={15} /> {format.title}
              </a>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
