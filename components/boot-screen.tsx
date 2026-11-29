"use client";

import { useEffect, useState } from "react";

const BOOT_KEY = "taxcalsy.booted";

function Scene() {
  return (
    <svg
      className="boot-scene"
      viewBox="0 0 300 118"
      role="presentation"
      shapeRendering="crispEdges"
    >
      <defs>
        <clipPath id="boot-bezel">
          <rect x="0" y="0" width="300" height="118" rx="58" />
        </clipPath>
      </defs>
      <g clipPath="url(#boot-bezel)">
        <rect width="300" height="86" fill="#b9dff2" />
        <rect y="0" width="300" height="30" fill="#cbe8f6" />
        <g fill="#fffdf7">
          <rect x="36" y="24" width="26" height="5" />
          <rect x="42" y="19" width="14" height="5" />
          <rect x="196" y="18" width="30" height="5" />
          <rect x="204" y="13" width="14" height="5" />
        </g>
        <circle cx="256" cy="26" r="9" fill="#f6e2a8" />
        <path d="M0 78 L44 56 L92 78 Z" fill="#9cc4a2" />
        <path d="M120 78 L176 50 L236 78 Z" fill="#8bb894" />
        <g fill="#8aa9bd">
          <rect x="164" y="48" width="18" height="38" />
          <rect x="186" y="56" width="14" height="30" />
          <rect x="204" y="44" width="22" height="42" />
          <rect x="230" y="58" width="16" height="28" />
        </g>
        <g fill="#dcecf3">
          <rect x="168" y="54" width="4" height="4" />
          <rect x="176" y="54" width="4" height="4" />
          <rect x="168" y="64" width="4" height="4" />
          <rect x="176" y="64" width="4" height="4" />
          <rect x="208" y="50" width="4" height="4" />
          <rect x="216" y="50" width="4" height="4" />
          <rect x="208" y="60" width="4" height="4" />
          <rect x="216" y="60" width="4" height="4" />
        </g>
        <rect y="86" width="300" height="32" fill="#d8c49b" />
        <rect y="86" width="300" height="3" fill="#c2ad83" />
        <rect y="104" width="300" height="14" fill="#c9b58c" />
        <g fill="#5b6b62">
          <rect x="26" y="40" width="4" height="46" />
          <rect x="26" y="40" width="62" height="4" />
          <rect x="26" y="52" width="34" height="3" />
          <rect x="84" y="40" width="3" height="12" />
          <rect x="40" y="44" width="2" height="14" />
          <rect x="58" y="44" width="2" height="14" />
        </g>
        <rect x="36" y="58" width="10" height="6" fill="#b98a3c" />
        <rect x="54" y="58" width="6" height="6" fill="#b98a3c" />
        <g>
          <rect x="96" y="74" width="26" height="6" fill="#d9d2c2" />
          <rect x="118" y="70" width="16" height="8" fill="#c05b4d" />
          <rect x="102" y="80" width="6" height="6" fill="#4b4f4a" />
          <rect x="114" y="80" width="6" height="6" fill="#4b4f4a" />
        </g>
        <g>
          <rect x="146" y="66" width="5" height="14" fill="#3f6f92" />
          <rect x="143" y="58" width="11" height="8" fill="#f0c9a4" />
          <rect x="143" y="54" width="11" height="4" fill="#3a3a34" />
          <rect x="151" y="66" width="3" height="9" fill="#3f6f92" />
        </g>
        <g>
          <rect x="196" y="68" width="5" height="12" fill="#7a5a3a" />
          <rect x="193" y="60" width="11" height="8" fill="#f0c9a4" />
          <rect x="193" y="56" width="11" height="4" fill="#e0b04e" />
        </g>
        <g className="boot-coin-group">
          <circle cx="74" cy="92" r="6" fill="#e2b755" stroke="#a8812f" strokeWidth="1" />
          <circle cx="74" cy="92" r="2" fill="#a8812f" />
        </g>
        <g className="boot-coin-group second">
          <circle cx="176" cy="92" r="6" fill="#e2b755" stroke="#a8812f" strokeWidth="1" />
          <circle cx="176" cy="92" r="2" fill="#a8812f" />
        </g>
        <g className="boot-coin-group third">
          <circle cx="240" cy="92" r="6" fill="#e2b755" stroke="#a8812f" strokeWidth="1" />
          <circle cx="240" cy="92" r="2" fill="#a8812f" />
        </g>
      </g>
    </svg>
  );
}

export function BootScreen() {
  const [phase, setPhase] = useState<"idle" | "run" | "done">("idle");
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const root = document.documentElement;
    const skip = () => {
      root.classList.add("booted");
      root.classList.remove("is-booting");
    };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) {
      skip();
      return;
    }
    // Once this document has shown the capsule, a route change must not replay it:
    // doing so re-hides .shell and leaves the next page blank. The mark lives on
    // <html>, so it survives a remount and a duplicated client module.
    if (root.dataset.boot === "1") {
      skip();
      return;
    }
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(BOOT_KEY) === "1";
    } catch {
      seen = false;
    }
    if (seen) {
      skip();
      return;
    }

    setPhase("run");
    root.classList.add("is-booting");
    // Stamped after the first frame, so StrictMode's double effect still runs it.
    const stamp = window.requestAnimationFrame(() => {
      root.dataset.boot = "1";
    });
    const finish = () => {
      root.classList.add("booted");
      root.classList.remove("is-booting");
      try {
        window.sessionStorage.setItem(BOOT_KEY, "1");
      } catch {
        /* private mode: show it again next load */
      }
    };
    const guard = window.setTimeout(finish, 3000);
    let value = 0;
    const tick = window.setInterval(() => {
      value = Math.min(100, value + 8 + Math.round(Math.random() * 9));
      setPct(value);
      if (value >= 100) {
        window.clearInterval(tick);
        window.setTimeout(() => {
          setPhase("done");
          finish();
        }, 260);
      }
    }, 110);

    return () => {
      window.cancelAnimationFrame(stamp);
      window.clearInterval(tick);
      window.clearTimeout(guard);
      document.documentElement.classList.remove("is-booting");
    };
  }, []);

  if (phase === "idle") return null;

  return (
    <div className={`boot ${phase === "done" ? "boot-out" : ""}`} aria-hidden="true">
      <div className="boot-capsule">
        <Scene />
        <span className="boot-sign">
          <span>{pct}%</span>
        </span>
      </div>
      <p className="boot-label">Preparing your filing desk…</p>
    </div>
  );
}
