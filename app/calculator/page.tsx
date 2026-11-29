import { Icon } from "@/components/icons";
import JumpScroll from "@/components/jump-scroll";
import { calculateAction } from "./actions";

export const metadata = { title: "Tax calculator — TaxCalsy" };

function Money({
  name,
  label,
  hint,
  id,
}: {
  name: string;
  label: string;
  hint?: string;
  id?: string;
}) {
  const fieldId = id ?? name.replace(/_/g, "-");
  return (
    <div className="field">
      <label htmlFor={fieldId}>{label}</label>
      <input
        id={fieldId}
        name={name}
        type="number"
        inputMode="numeric"
        min={0}
        step={1000}
        placeholder="0"
        suppressHydrationWarning
      />
      {hint ? <span className="hint">{hint}</span> : null}
    </div>
  );
}

const SECTION_IDS: Record<string, string> = {
  "Salary / pension": "salary",
  "Business / freelance / prop firm": "business",
  "Crypto / VDA": "vda",
  "Capital gains": "capitalGains",
  "Interest / dividend": "otherIncome",
};

function Head({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div
      id={`section-${SECTION_IDS[title] ?? "other"}`}
      className="stack"
      style={{ borderTop: "1px solid var(--line)", paddingTop: 16, scrollMarginTop: 24 }}
    >
      <h4 style={{ fontSize: 15 }}>{title}</h4>
      {children}
    </div>
  );
}

export default async function CalculatorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="container stack" style={{ gap: 24 }}>
      <header>
        <h1 style={{ fontSize: 30 }}>Tax calculator</h1>
        <p className="muted" style={{ marginTop: 6, maxWidth: "62ch" }}>
          Fill what applies to you. TaxCalsy computes both regimes, applies the 87A rebate, surcharge
          marginal relief, the 4% cess and the flat 30% on crypto gains.
        </p>
      </header>

      {error ? (
        <p className="notice error" role="alert">
          Add at least one income amount before calculating — everything is at zero right now.
        </p>
      ) : null}

      <form action={calculateAction} className="stack" style={{ gap: 16 }}>
        <section className="card stack">
          <div className="step">
            <span className="step-num">1</span>
            <div>
              <h3>Who is filing</h3>
              <p className="small">A name for this calculation, and your age band for the old regime slabs.</p>
            </div>
          </div>
          <div className="fields">
            <div className="field">
              <label htmlFor="label">Calculation name</label>
              <input id="label" name="label" maxLength={120} defaultValue="My tax" suppressHydrationWarning />
            </div>
            <div className="field">
              <label htmlFor="ageBand">Age band</label>
              <select id="ageBand" name="ageBand" defaultValue="below60">
                <option value="below60">Below 60</option>
                <option value="60to80">60 to 80 (senior)</option>
                <option value="above80">Above 80 (super senior)</option>
              </select>
            </div>
          </div>
        </section>

        <section className="card stack">
          <div className="step">
            <span className="step-num">2</span>
            <div>
              <h3>Where your income comes from</h3>
              <p className="small">Every head is listed — fill the ones that apply and leave the rest at zero.</p>
            </div>
          </div>

          <div className="chip-row">
            {[
              { id: "salary", label: "Salary", icon: "briefcase" as const },
              { id: "business", label: "Business", icon: "building" as const },
              { id: "vda", label: "Crypto", icon: "coins" as const },
              { id: "capitalGains", label: "Capital gains", icon: "chart" as const },
              { id: "otherIncome", label: "Interest", icon: "percent" as const },
            ].map((chip) => (
              <button key={chip.id} type="button" className="chip" data-jump={`section-${chip.id}`}>
                <Icon name={chip.icon} size={15} /> {chip.label}
              </button>
            ))}
          </div>

          <Head title="Salary / pension">
            <div className="fields">
              <Money name="salary_gross" label="Gross salary (annual)" />
              <Money name="salary_basic" label="Basic + DA" hint="Used for HRA and NPS limits." />
              <Money name="salary_hra" label="HRA received" />
              <Money name="salary_rent" label="Annual rent paid" />
              <Money name="salary_nps" label="Employer NPS contribution" hint="Allowed in both regimes, s.80CCD(2)." />
            </div>
            <label className="row small" style={{ cursor: "pointer" }}>
              <input type="checkbox" name="salary_metro" /> I live in Delhi, Mumbai, Kolkata or Chennai (metro HRA)
            </label>
          </Head>

          <Head title="Business / freelance / prop firm">
            <div className="fields">
              <Money name="business_gross" label="Gross receipts / turnover" />
              <Money name="business_profit" label="Profit (receipts minus expenses)" hint="For prop-firm payouts, enter the net payout." />
            </div>
            <label className="row small" style={{ cursor: "pointer" }}>
              <input type="checkbox" name="business_presumptive" /> Filing presumptive under 44AD / 44ADA
            </label>
          </Head>

          <Head title="Crypto / VDA">
            <div className="fields">
              <Money name="vda_gains" label="Total crypto gains for the year" hint="Sale value minus cost. Losses cannot reduce other income." id="vda-gains" />
              <Money name="vda_tds" label="1% TDS already deducted (s.194S)" />
            </div>
            <p className="muted small">
              Flat 30% under section 115BBH: no basic exemption, no expenses except cost of acquisition.
            </p>
          </Head>

          <Head title="Capital gains">
            <div className="fields">
              <Money name="cg_stcg" label="Equity short-term gains" hint="Held 12 months or less: 20%." />
              <Money name="cg_ltcg" label="Equity long-term gains" hint="First ₹1.25 lakh exempt, then 12.5%." />
              <Money name="cg_other" label="Other long-term gains (property, gold)" hint="12.5% without indexation after 23 Jul 2024." />
            </div>
          </Head>

          <Head title="Interest / dividend">
            <div className="fields">
              <Money name="interest" label="Interest (savings, FD)" />
              <Money name="dividend" label="Dividend" />
              <Money name="other_income" label="Other income (rent, gifts)" />
            </div>
          </Head>
        </section>

        <section className="card stack">
          <div className="step">
            <span className="step-num">3</span>
            <div>
              <h3>Deductions (old regime only)</h3>
              <p className="small">The new regime ignores these, so leaving them blank is fine.</p>
            </div>
          </div>
          <div className="fields">
            <Money name="s80c" label="80C (PPF, ELSS, LIC, tuition)" hint="Capped at ₹1.5 lakh." />
            <Money name="s80d" label="80D health insurance" />
            <Money name="s80ccd1b" label="80CCD(1B) own NPS" hint="Extra ₹50,000." />
            <Money name="home_loan" label="Home loan interest, s.24(b)" hint="Up to ₹2 lakh." />
            <Money name="s80e" label="Education loan interest (80E)" />
            <Money name="s80tta" label="80TTA savings interest" hint="Up to ₹10,000." />
          </div>
        </section>

        <section className="card stack">
          <div className="step">
            <span className="step-num">4</span>
            <div>
              <h3>Tax already paid</h3>
              <p className="small">From 26AS — TDS by your employer or clients, and advance tax challans.</p>
            </div>
          </div>
          <div className="fields">
            <Money name="tds" label="TDS deducted" />
            <Money name="advance_tax" label="Advance tax paid" />
          </div>
        </section>

        <div className="row">
          <button className="btn" type="submit">
            Calculate tax <Icon name="arrow-right" size={17} />
          </button>
          <span className="muted small">Saved automatically — you land on the result, which you can print or export.</span>
        </div>
      </form>

      <JumpScroll />
    </div>
  );
}
