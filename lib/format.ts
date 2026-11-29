export const inr = (value: number): string =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(value));

export const pct = (value: number): string => `${(value * 100).toFixed(2)}%`;

export const lakh = (value: number): string =>
  value >= 10_000_000 ? `₹${(value / 10_000_000).toFixed(2)} crore` : `₹${(value / 100_000).toFixed(2)} lakh`;
