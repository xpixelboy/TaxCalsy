"use client";

import { useEffect } from "react";

const PANELS = ".card, .tile";

export function GlassReflection() {
  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)");
    let current: HTMLElement | null = null;
    let lastEvent: PointerEvent | null = null;
    let frame = 0;

    const paint = () => {
      frame = 0;
      if (!lastEvent) return;
      const target = lastEvent.target;
      if (!(target instanceof Element)) return;

      const panel = target.closest<HTMLElement>(PANELS);
      if (panel !== current) {
        current?.classList.remove("is-lit");
        current = panel;
        current?.classList.add("is-lit");
      }
      if (!current) return;

      const rect = current.getBoundingClientRect();
      current.style.setProperty("--mx", `${lastEvent.clientX - rect.left}px`);
      current.style.setProperty("--my", `${lastEvent.clientY - rect.top}px`);
    };

    const onMove = (event: PointerEvent) => {
      if (!fine.matches) return;
      lastEvent = event;
      if (!frame) frame = requestAnimationFrame(paint);
    };

    const onLeave = (event: PointerEvent) => {
      if (event.relatedTarget !== null) return;
      current?.classList.remove("is-lit");
      current = null;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerout", onLeave);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onLeave);
      current?.classList.remove("is-lit");
    };
  }, []);

  return null;
}
