export function CoinArc() {
  const coins = [
    [26, 58, 0],
    [78, 27, 0.12],
    [120, 17, 0.24],
    [162, 27, 0.36],
    [214, 58, 0.48],
  ] as const;

  return (
    <svg className="coin-arc" viewBox="0 0 240 84" aria-hidden="true">
      <path
        d="M10 70 Q120 -14 230 70"
        fill="none"
        stroke="var(--gold-soft)"
        strokeWidth="1.5"
        strokeDasharray="3 6"
        strokeLinecap="round"
      />
      {coins.map(([x, y, delay], index) => (
        <g key={index} className="arc-coin" style={{ animationDelay: `${delay}s` }}>
          <circle cx={x} cy={y} r="10" fill="var(--gold-soft)" stroke="var(--gold)" strokeWidth="1" />
          <circle cx={x} cy={y} r="6.4" fill="#fff8e6" stroke="var(--gold)" strokeWidth="0.8" />
          <text
            x={x}
            y={y + 3.4}
            textAnchor="middle"
            fontSize="8"
            fontWeight="700"
            fill="var(--gold)"
            fontFamily="var(--font-display)"
          >
            ₹
          </text>
        </g>
      ))}
    </svg>
  );
}
