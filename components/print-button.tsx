"use client";

import { Icon } from "@/components/icons";

export default function PrintButton() {
  return (
    <button type="button" className="btn secondary small no-print" onClick={() => window.print()}>
      <Icon name="printer" size={15} /> Print / save as PDF
    </button>
  );
}
