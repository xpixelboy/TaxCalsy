"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/icons";

const STORAGE_KEY = "taxcalsy.readiness.v1";

const ITEMS = [
  {
    id: "form16",
    label: "Form 16 from every employer",
    hint: "Part A and B, with salary matching the AIS figure",
  },
  {
    id: "ais",
    label: "AIS and Form 26AS",
    hint: "TDS credits, interest and high-value transactions",
  },
  {
    id: "bank",
    label: "Bank interest statement",
    hint: "Savings and FD interest, before 80TTA",
  },
  {
    id: "broker",
    label: "Broker capital gains statement",
    hint: "STCG, LTCG and charges, trade by trade",
  },
  {
    id: "exchange",
    label: "Exchange VDA CSV",
    hint: "Every trade, fee and the 1% TDS credit",
  },
] as const;

function readStored(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function ReadinessBoard() {
  const [checked, setChecked] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useLayoutEffect(() => {
    setChecked(readStored());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(checked));
    } catch {
      // private mode, nothing to persist
    }
  }, [checked, loaded]);

  const done = ITEMS.filter((item) => checked.includes(item.id)).length;
  const percent = Math.round((done / ITEMS.length) * 100);

  const toggle = (id: string) => {
    setChecked((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
    );
  };

  return (
    <section className="card readiness" aria-label="Document readiness">
      <div className="ready-top">
        <div>
          <p className="desk-kicker">Readiness board</p>
          <h3>
            {done} of {ITEMS.length} documents ready
          </h3>
        </div>
        <Link className="ready-link" href="/guide">
          Guides <Icon name="arrow-right" size={14} />
        </Link>
      </div>

      <div
        className="ready-bar"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={ITEMS.length}
        aria-valuenow={done}
        aria-label="Documents ready"
      >
        <span style={{ width: `${percent}%` }} />
      </div>

      <ul className="ready-list">
        {ITEMS.map((item) => {
          const isDone = checked.includes(item.id);
          return (
            <li key={item.id}>
              <label className={`ready-item ${isDone ? "is-done" : ""}`}>
                <input
                  type="checkbox"
                  checked={isDone}
                  onChange={() => toggle(item.id)}
                  aria-describedby={`ready-${item.id}-hint`}
                />
                <span className="ready-copy">
                  <span className="ready-label">{item.label}</span>
                  <span className="ready-hint" id={`ready-${item.id}-hint`}>
                    {item.hint}
                  </span>
                </span>
                <span className="ready-check" aria-hidden="true">
                  <Icon name="check" size={14} />
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
