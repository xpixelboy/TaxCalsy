export type IconName =
  | "calculator"
  | "briefcase"
  | "building"
  | "coins"
  | "chart"
  | "home"
  | "percent"
  | "check"
  | "download"
  | "arrow-right"
  | "doc"
  | "shield"
  | "printer"
  | "trash"
  | "sparkle"
  | "sliders"
  | "cursor"
  | "sound"
  | "layers";

const paths: Record<IconName, string[]> = {
  calculator: ["M4 3h16v18H4z", "M8 7h8", "M8 11h2", "M14 11h2", "M8 15h2", "M14 15h2", "M8 19h8"],
  briefcase: ["M3 7h18v12H3z", "M9 7V5h6v2", "M3 12h18"],
  building: ["M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16", "M15 9h3a2 2 0 0 1 2 2v10", "M8 7h3", "M8 11h3", "M8 15h3", "M3 21h18"],
  coins: ["M9 6a6 3 0 1 0 0 6 6 3 0 1 0 0-6", "M3 9v6c0 1.7 2.7 3 6 3", "M15 9c3.3 0 6 1.3 6 3s-2.7 3-6 3-6-1.3-6-3", "M21 12v6c0 1.7-2.7 3-6 3"],
  chart: ["M4 20V4", "M4 20h16", "M8 16v-4", "M12 16V8", "M16 16v-6", "M20 16v-3"],
  home: ["M3 11l9-7 9 7", "M6 10v10h12V10", "M10 20v-6h4v6"],
  percent: ["M5 19L19 5", "M7 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4", "M17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4"],
  check: ["M20 6L9 17l-5-5"],
  download: ["M12 3v12", "M7 10l5 5 5-5", "M4 21h16"],
  "arrow-right": ["M5 12h14", "M13 6l6 6-6 6"],
  doc: ["M6 3h9l4 4v14H6z", "M14 3v5h5", "M9 13h7", "M9 17h5"],
  shield: ["M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z", "M9 12l2 2 4-4"],
  printer: ["M7 8V3h10v5", "M5 8h14v9h-3", "M7 14v7h10v-7", "M5 17H3V8"],
  trash: ["M4 7h16", "M10 11v6", "M14 11v6", "M6 7l1 13h10l1-13", "M9 7V4h6v3"],
  sparkle: ["M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z", "M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9z"],
  sliders: ["M3 8h7", "M14 8h7", "M3 16h11", "M18 16h3", "M10 5v6", "M14 13v6"],
  cursor: ["M6 3l12 6.5-5.2 1.4L10 17z"],
  sound: ["M4 10v4h3l4 3.2V6.8L7 10H4", "M15.5 9.2a4 4 0 0 1 0 5.6", "M18 6.8a7.5 7.5 0 0 1 0 10.4"],
  layers: ["M12 3l8.5 4.6L12 12.2 3.5 7.6z", "M3.5 12.4L12 17l8.5-4.6", "M3.5 16.8L12 21.4l8.5-4.6"],
};

export function Icon({
  name,
  size = 20,
  className,
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {paths[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
