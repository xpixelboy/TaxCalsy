import { Icon } from "@/components/icons";
import { FORMATS } from "@/lib/formats";

export const metadata = { title: "Filing formats — TaxCalsy" };

export default function FormatsPage() {
  return (
    <div className="container stack" style={{ gap: 26 }}>
      <header>
        <h1 style={{ fontSize: 30 }}>Filing formats</h1>
        <p className="muted" style={{ marginTop: 6, maxWidth: "62ch" }}>
          Blank sheets you can fill now, or take to a cyber café for printing. Open them in Excel, Google
          Sheets or LibreOffice — columns line up with the ITR schedules.
        </p>
      </header>

      <div className="grid cols-2">
        {FORMATS.map((format) => (
          <article className="card stack" key={format.kind}>
            <span className="card-icon">
              <Icon name="doc" />
            </span>
            <h3>{format.title}</h3>
            <p>{format.description}</p>
            <div className="row">
              <a className="btn small" href={`/api/formats/${format.kind}`}>
                <Icon name="download" size={15} /> Download CSV
              </a>
            </div>
          </article>
        ))}
      </div>

      <section className="card">
        <h3>How to use these</h3>
        <ul className="list-clean" style={{ marginTop: 10 }}>
          <li>
            <Icon name="check" size={16} />
            <span>Download once at the start of the year and keep filling the same file; export a fresh copy before filing.</span>
          </li>
          <li>
            <Icon name="check" size={16} />
            <span>For the VDA sheet, one row per transfer — the gain column is consideration minus cost, nothing else.</span>
          </li>
          <li>
            <Icon name="check" size={16} />
            <span>Keep the expense sheet and its scanned bills in the same folder; name each file in the “Supporting file” column.</span>
          </li>
          <li>
            <Icon name="check" size={16} />
            <span>Saved calculations produce filled versions of these sheets from the result page.</span>
          </li>
        </ul>
      </section>
    </div>
  );
}
