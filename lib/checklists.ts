export type IncomeTypeId =
  | "salary"
  | "business"
  | "crypto"
  | "capitalGains"
  | "rental"
  | "interest";

export type DocItem = {
  name: string;
  why: string;
  source: string;
};

export type IncomeType = {
  id: IncomeTypeId;
  title: string;
  tagline: string;
  icon: "briefcase" | "building" | "coins" | "chart" | "home" | "percent";
  forms: string[];
  treatment: string;
  documents: DocItem[];
  steps: string[];
  pitfalls: string[];
  gst?: string;
};

export const INCOME_TYPES: IncomeType[] = [
  {
    id: "salary",
    title: "Salary / pension",
    tagline: "Employed, or drawing a pension from an employer.",
    icon: "briefcase",
    forms: ["ITR-1 (income up to ₹50 lakh, one house, resident)", "ITR-2 (multiple houses, foreign assets, capital gains)"],
    treatment:
      "Taxed at slab rates. The new regime is the default, with a ₹75,000 standard deduction; the old regime allows ₹50,000, HRA, 80C, 80D and home loan interest.",
    documents: [
      { name: "Form 16 (Part A and Part B)", why: "Employer's TDS certificate; Part B shows salary breakup and deductions.", source: "HR or payroll, issued by 15 June after the year ends." },
      { name: "Form 26AS", why: "Government record of every TDS and tax payment against your PAN.", source: "https://www.incometax.gov.in → e-File → Income Tax Returns → View Form 26AS." },
      { name: "AIS / TIS", why: "Annual Information Statement lists interest, dividends, share sales, crypto TDS and more. Cross-check every line or a mismatch notice follows.", source: "https://www.incometax.gov.in → Services → AIS." },
      { name: "Salary slips for March", why: "Confirms gross, allowances and professional tax deducted.", source: "Payroll portal." },
      { name: "Rent receipts and landlord PAN", why: "Needed for HRA exemption in the old regime when rent exceeds ₹1 lakh a year.", source: "Signed monthly receipts plus the rental agreement." },
      { name: "80C proofs (PPF, ELSS, LIC, tuition)", why: "Old regime only; capped at ₹1.5 lakh.", source: "Bank, fund house or policy statements." },
      { name: "80D health insurance premium receipt", why: "Old regime only; ₹25,000 self, more with senior-citizen parents.", source: "Insurer certificate." },
      { name: "Home loan interest certificate", why: "Old regime: section 24(b), up to ₹2 lakh on a self-occupied house.", source: "Bank or housing finance company." },
    ],
    steps: [
      "Download Form 16, 26AS and AIS on the same day so the numbers you compare are from the same period.",
      "Match gross salary in Form 16 Part B with the AIS salary entry.",
      "If choosing the old regime, total your 80C, 80D, HRA and home loan proofs before you file.",
      "Pick the regime in the return itself — you can switch every year if you have no business income.",
    ],
    pitfalls: [
      "Reporting only the salary in Form 16 while ignoring the interest and dividend entries already sitting in AIS.",
      "Claiming HRA while also claiming 80GG (you cannot claim both).",
      "Assuming the new regime allows 80C — it does not, except employer NPS under 80CCD(2).",
    ],
  },
  {
    id: "business",
    title: "Business, freelance or prop-firm trading",
    tagline: "Consultants, freelancers, F&O and proprietary-firm payouts.",
    icon: "building",
    forms: ["ITR-3 (books of accounts)", "ITR-4 (presumptive 44AD / 44ADA)"],
    treatment:
      "Business or professional income is taxed at slab rates. Presumptive schemes let you declare 8% (6% on digital receipts) of turnover under 44AD, or 50% of receipts under 44ADA; otherwise you file a P&L and balance sheet.",
    documents: [
      { name: "Profit & loss statement and balance sheet", why: "The core of ITR-3; books are required under section 44AA once income exceeds ₹2.5 lakh or turnover exceeds ₹10 lakh.", source: "Your own books, Tally/Zoho Books, or a CA-prepared statement." },
      { name: "Sales invoices with GSTIN and place of supply", why: "Proves turnover and, for foreign clients, supports export treatment.", source: "Your billing tool; keep the PDF of each invoice." },
      { name: "Expense bills (rent, software, travel, internet, CA fees)", why: "Only expenses backed by a bill and a payment trail are allowed.", source: "Vendor invoices plus bank or card statements." },
      { name: "Bank statements for all business accounts", why: "Reconciles every receipt and payment; the first thing an officer asks for.", source: "Bank portal, full-year PDF." },
      { name: "Prop-firm agreement and payout statements", why: "Shows the nature of the payout as professional or business receipts, not gambling winnings.", source: "Platform dashboard and the signed trader agreement." },
      { name: "Foreign remittance advices / FIRC", why: "Documents money coming into India and its rupee conversion rate.", source: "Bank; ask for a Foreign Inward Remittance Certificate." },
      { name: "Form 16A TDS certificates", why: "Credit for TDS deducted by Indian clients under section 194J or 194C.", source: "TRACES → Downloads → Form 16A." },
      { name: "GST returns and payment challans", why: "Required if registered; turnover above ₹20 lakh for services generally triggers registration.", source: "GST portal." },
      { name: "Advance tax challans (quarterly)", why: "Avoids 234B/234C interest for underpayment during the year.", source: "Income tax portal → e-Pay Tax." },
    ],
    steps: [
      "Separate business money from personal money in a dedicated current account from day one.",
      "Record each foreign payout at the SBI TT buying rate on the date it was credited, and keep that rate screenshot.",
      "Decide presumptive versus books before the year closes — 44ADA needs receipts under ₹75 lakh with at least 95% digital.",
      "If you hold a foreign prop-firm account or wallet, disclose it in Schedule FA and keep the year-end balance evidence.",
    ],
    pitfalls: [
      "Treating prop-firm payouts as tax-free foreign income — a resident and ordinarily resident is taxed on global income.",
      "Mixing personal spends into the business account and then having no clean expense trail.",
      "Skipping GST registration while invoicing Indian clients above the threshold.",
    ],
    gst: "Services are generally 18%. Export of services is zero-rated, but you still need an LUT and a FIRC to prove receipt of convertible foreign exchange.",
  },
  {
    id: "crypto",
    title: "Crypto / virtual digital assets",
    tagline: "Coins, tokens, NFTs, staking and airdrops.",
    icon: "coins",
    forms: ["ITR-2 (no business income)", "ITR-3 (trading as business, or with other business income)"],
    treatment:
      "Section 115BBH taxes transfer gains at a flat 30% with no basic exemption. Only the cost of acquisition is deductible; losses cannot be set off or carried forward. The exchange deducts 1% TDS under section 194S, which you claim as tax paid.",
    documents: [
      { name: "Exchange trade history (CSV, full year)", why: "The backbone of the Schedule VDA table — every sale, its cost and its gain.", source: "Exchange → Reports → Transaction history; export both buy and sell legs." },
      { name: "Wallet address list with ownership proof", why: "Links on-chain transfers to you when funds move between wallets or exchanges.", source: "Export from each wallet; keep signing proof or screenshots." },
      { name: "Bank statements showing INR deposits and withdrawals", why: "Ties the exchange balances to money that actually entered your bank.", source: "Bank statement PDF." },
      { name: "26AS / AIS entries for section 194S TDS", why: "Confirms the 1% deducted by exchanges so you claim every rupee of credit.", source: "Income tax portal." },
      { name: "P2P and gift records", why: "Peer-to-peer buys and received gifts each need a date, counterparty and value.", source: "Your own records plus chat screenshots." },
      { name: "Airdrop, staking and mining logs", why: "Receipts are valued at fair market value on the day received and taxed when transferred.", source: "Exchange reward statements or wallet transaction logs." },
      { name: "Valuation basis note", why: "State the exchange rate source and the INR conversion used, so the officer can reproduce the number.", source: "One-page note attached to your working paper." },
    ],
    steps: [
      "Export every exchange account before the year ends; some platforms delete history after a few months.",
      "Build one row per transfer: date, asset, quantity, sale value, cost, gain, TDS.",
      "Do not net a loss on one coin against a profit on another — 115BBH forbids set-off.",
      "Keep the exchange's tax statement and your own sheet side by side; the difference is usually fees or TDS.",
    ],
    pitfalls: [
      "Adding trading fees or gas fees to the deductible cost — only the acquisition cost is allowed.",
      "Reporting a net loss and assuming it reduces salary or equity gains (it cannot).",
      "Forgetting TDS credit because the exchange deducted it on a different PAN or quarter.",
    ],
    gst: "Buying and selling your own crypto is not a GST supply. Running an exchange or earning brokerage is a service and attracts GST.",
  },
  {
    id: "capitalGains",
    title: "Capital gains (shares, mutual funds, property)",
    tagline: "Brokerage and property sales with the post-2024 rate changes.",
    icon: "chart",
    forms: ["ITR-2", "ITR-3 (with business income)"],
    treatment:
      "Listed equity: short-term (held 12 months or less) at 20%, long-term at 12.5% with the first ₹1.25 lakh of long-term gains exempt. Property held over 24 months is long-term at 12.5% without indexation for sales on or after 23 July 2024.",
    documents: [
      { name: "Broker capital gains statement (FY-wise)", why: "Gives scrip-wise buy and sell dates, cost and STT — the base for Schedule CG.", source: "Zerodha Console, Groww, Upstox or your broker's tax P&L." },
      { name: "Mutual fund Consolidated Account Statement", why: "Covers folios held across AMCs and the exit-load and cost details.", source: "CAMS or KFintech CAS, monthly email." },
      { name: "Property sale deed and purchase deed", why: "Establishes date of transfer, consideration and cost of acquisition.", source: "Sub-registrar records; keep scanned copies." },
      { name: "Stamp duty and registration receipts", why: "Forms part of the cost of acquisition.", source: "Registration office receipt." },
      { name: "Capital improvement bills", why: "Adds to cost for property; allowed only with bills.", source: "Contractor invoices, material bills." },
      { name: "Section 54 / 54F reinvestment proof", why: "Exemption when gains are reinvested in a house; needs the new deed and payment trail.", source: "New purchase deed and bank transfer records." },
    ],
    steps: [
      "Reconcile the broker statement with AIS — the AIS shows every sale as a credit even if you made a loss.",
      "Separate short-term and long-term rows; the rates and the exemption differ.",
      "Keep holding-period proof (contract notes) for anything near the 12- or 24-month line.",
    ],
    pitfalls: [
      "Using the old 15% short-term rate for sales after 23 July 2024.",
      "Claiming indexation on property sold on or after 23 July 2024 — it is gone, with limited grandfathering for pre-2023 purchases.",
      "Ignoring the ₹1.25 lakh exemption and paying 12.5% on the full long-term gain.",
    ],
  },
  {
    id: "rental",
    title: "Rental income",
    tagline: "Letting out a flat, shop, or a room.",
    icon: "home",
    forms: ["ITR-1 (one house, within limits)", "ITR-2 (multiple properties)"],
    treatment:
      "A flat 30% standard deduction applies to rent, plus municipal taxes actually paid and home loan interest. Rent received from a tenant who deducts TDS appears in 26AS under section 194I.",
    documents: [
      { name: "Rental agreement", why: "Shows rent, period and tenant identity.", source: "Signed agreement, renewed each year." },
      { name: "Rent receipts or bank credits", why: "Proves the rent actually received.", source: "Bank statement entries or signed receipts." },
      { name: "Municipal tax receipts", why: "Deductible from rent in the year paid.", source: "Municipal corporation portal receipt." },
      { name: "Home loan interest certificate", why: "Section 24(b), up to ₹2 lakh for the let-out property.", source: "Lender certificate." },
      { name: "26AS TDS entry (194I)", why: "Confirms the tenant's TDS credit.", source: "Income tax portal." },
    ],
    steps: [
      "Report rent for the whole year, including the deposit only if it was adjusted as rent.",
      "Claim municipal taxes in the year they were paid, not the year billed.",
      "Tick the correct property in the return so the 30% deduction and interest land in the right schedule.",
    ],
    pitfalls: [
      "Forgetting that rent from a second house is always taxable, even when vacant.",
      "Claiming the 30% deduction on the gross figure after already deducting municipal tax twice.",
    ],
  },
  {
    id: "interest",
    title: "Interest and dividend",
    tagline: "Savings, fixed deposits, bonds and equity dividends.",
    icon: "percent",
    forms: ["ITR-1 up to ₹50 lakh", "ITR-2 or ITR-3 otherwise"],
    treatment:
      "Interest is taxed at slab rates; interest from savings accounts gets 80TTA of ₹10,000 (₹50,000 for seniors under 80TTB) in the old regime only. Dividends are taxed at slab rates with 10% TDS above ₹5,000 per company.",
    documents: [
      { name: "Bank interest certificates (FD and savings)", why: "Banks report interest to the department; your return must match AIS.", source: "Bank portal → interest certificate for the FY." },
      { name: "Dividend statements / broker annual report", why: "Lists dividends and the TDS deducted on them.", source: "Broker or RTA statement." },
      { name: "26AS and AIS interest entries", why: "The cross-check that prevents a mismatch notice.", source: "Income tax portal." },
      { name: "Post office or bond interest certificates", why: "Interest on NSC, KVP and bonds is taxable on accrual.", source: "Post office passbook or certificate." },
    ],
    steps: [
      "Collect interest certificates for every bank account, including joint accounts where you are the first holder.",
      "Match the AIS interest total to your certificates before filing.",
      "Claim 80TTA only if you are filing under the old regime.",
    ],
    pitfalls: [
      "Assuming savings interest is tax-free — only ₹10,000 is exempt, and only in the old regime.",
      "Ignoring interest on the refund from last year, which is taxable.",
    ],
  },
];

export function getIncomeType(id: string): IncomeType | undefined {
  return INCOME_TYPES.find((type) => type.id === id);
}

export const FOLDER_STRUCTURE = `FY-2025-26/
  01-identity/        PAN, Aadhaar, passport, bank details
  02-income/          Form 16, salary slips, invoices, rent agreements
  03-business/        P&L, balance sheet, expense bills, prop-firm statements
  04-capital-gains/   Broker statements, CAS, property deeds
  05-vda/             Exchange CSVs, wallet list, TDS entries
  06-deductions/      80C, 80D, home loan, NPS proofs
  07-tax-paid/        26AS, AIS, challans, TDS certificates
  08-filed/           ITR-V, acknowledgement, computation, working notes`;

export const DOCUMENT_RULES = [
  "Name every file YYYY-MM-DD_source_document.pdf — dates sort, and the source tells you where it came from.",
  "Keep the original PDF, never a photo of a screen; e-verification portals reject blurry images.",
  "One working paper per head of income, with a column linking each figure to a file name.",
  "Store 26AS, AIS and the return together: that trio is what any notice will ask you to explain.",
  "Retain records for at least six years from the end of the assessment year.",
];
