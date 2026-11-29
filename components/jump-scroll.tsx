"use client";

import { useEffect } from "react";

export default function JumpScroll() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target as Element | null;
      const chip = target?.closest?.("[data-jump]");
      if (!chip) return;
      const id = chip.getAttribute("data-jump");
      if (!id) return;
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
