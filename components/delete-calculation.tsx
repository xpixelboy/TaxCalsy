"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";

export default function DeleteCalculation({ id, label }: { id: number; label: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function remove() {
    if (!window.confirm(`Delete “${label}”?`)) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/calculations/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Delete failed");
      router.refresh();
    } catch {
      window.alert("Could not delete this calculation. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      className="btn ghost small"
      onClick={() => void remove()}
      disabled={busy}
      aria-label={`Delete ${label}`}
    >
      <Icon name="trash" size={15} /> {busy ? "…" : "Delete"}
    </button>
  );
}
