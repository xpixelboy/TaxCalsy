"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";

type CursorStyle = "arrow" | "cash";
type Theme = "light" | "dark";
type Effects = { glass: boolean; cursor: boolean; sound: boolean; cursorStyle: CursorStyle };

const STORAGE_KEY = "taxcalsy.effects.v1";
const THEME_KEY = "taxcalsy.theme";
const DEFAULTS: Effects = { glass: true, cursor: true, sound: true, cursorStyle: "arrow" };

const INTERACTIVE =
  "a, button, .chip, input, select, textarea, label, summary, [role='switch'], [role='button']";

function readStored(): Effects {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw) as Partial<Effects>;
    return {
      glass: typeof parsed.glass === "boolean" ? parsed.glass : DEFAULTS.glass,
      cursor: typeof parsed.cursor === "boolean" ? parsed.cursor : DEFAULTS.cursor,
      sound: typeof parsed.sound === "boolean" ? parsed.sound : DEFAULTS.sound,
      cursorStyle: parsed.cursorStyle === "cash" ? "cash" : "arrow",
    };
  } catch {
    return DEFAULTS;
  }
}

function CustomCursor({ enabled }: { enabled: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!enabled || !root) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const place = (event: PointerEvent) => {
      root.style.transform = `translate3d(${event.clientX - 2}px, ${event.clientY - 2}px, 0)`;
    };
    const onMove = (event: PointerEvent) => {
      place(event);
      root.classList.add("is-on");
    };
    const onDown = () => root.classList.add("is-down");
    const onUp = () => root.classList.remove("is-down");
    const onLeave = (event: PointerEvent) => {
      if (event.relatedTarget === null) root.classList.remove("is-on");
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("pointerout", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerout", onLeave);
      root.classList.remove("is-on", "is-down");
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div ref={rootRef} className="cursor" aria-hidden="true">
      <svg className="cursor-arrow" width="20" height="24" viewBox="0 0 20 24">
        <path
          d="M2 2 L2 19.6 L6.8 15.1 L9.6 21.4 L12.9 19.9 L10.1 13.8 L16.2 13.8 Z"
          fill="var(--ink)"
          stroke="var(--surface)"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function CashCursor() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const notes = Array.from(root.querySelectorAll<HTMLElement>(".cash-note"));
    if (!notes.length) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    let pointerX = window.innerWidth / 2;
    let pointerY = window.innerHeight / 2;
    let frame = 0;
    const nodes = notes.map(() => ({ x: pointerX, y: pointerY, vx: 0, vy: 0 }));

    // 60 fps cap: two 1/120 s physics substeps per painted frame.
    const STEP = 1 / 120;
    const MIN_FRAME = 1000 / 60 - 1;
    let last = performance.now();
    let carry = 0;
    let scale = 1;

    const advance = (dt: number) => {
      nodes.forEach((node, index) => {
        const target = index === 0 ? { x: pointerX, y: pointerY } : nodes[index - 1];
        // Near-critical springs: they arrive quickly and settle without overshooting,
        // so the notes never swing across the pointer or the field being clicked.
        const stiffness = index === 0 ? 2200 : 700;
        const damping = index === 0 ? 100 : 42;
        node.vx += ((target.x - node.x) * stiffness - node.vx * damping) * dt;
        node.vy += ((target.y - node.y) * stiffness - node.vy * damping) * dt;
        node.x += node.vx * dt;
        node.y += node.vy * dt;
      });
    };

    const paint = (now: number) => {
      frame = requestAnimationFrame(paint);
      if (now - last < MIN_FRAME) return;
      carry = Math.min(0.05, (now - last) / 1000);
      last = now;
      while (carry >= STEP) {
        advance(STEP);
        carry -= STEP;
      }

      const time = now / 1000;
      // No shadow and no trailing copies: one clean note. It leans a little into
      // the travel direction, sways gently at rest, and squashes when clicked.
      const target = root.classList.contains("is-down") ? 0.9 : 1;
      scale += (target - scale) * 0.22;
      nodes.forEach((node, index) => {
        const lean = Math.max(-9, Math.min(9, node.vx * 0.008 + node.vy * 0.005));
        const sway = Math.sin(time * 1.6 + index * 1.3) * 1.2;
        notes[index].style.transform =
          `translate3d(${node.x}px, ${node.y}px, 0) translate(-50%, -50%) rotate(${lean + sway}deg) scale(${scale.toFixed(3)})`;
      });
    };

    const onMove = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      root.classList.add("is-on");
      const inField =
        event.target instanceof Element && Boolean(event.target.closest("input, textarea, select"));
      root.classList.toggle("is-typing", inField);
      if (reduce.matches) {
        notes[0].style.transform =
          `translate3d(${pointerX}px, ${pointerY}px, 0) translate(-50%, -50%)`;
      }
    };
    const onDown = () => root.classList.add("is-down");
    const onUp = () => root.classList.remove("is-down");
    const onLeave = (event: PointerEvent) => {
      if (event.relatedTarget === null) root.classList.remove("is-on");
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("pointerout", onLeave);

    if (reduce.matches) {
      root.classList.add("is-still");
    } else {
      frame = requestAnimationFrame(paint);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerout", onLeave);
      root.classList.remove("is-on", "is-down", "is-typing");
    };
  }, []);

  return (
    <div ref={rootRef} className="cursor cursor-cash" aria-hidden="true">
      <span className="cash-note">
        <svg viewBox="0 0 30 20" role="presentation">
          <rect
            x="0.9"
            y="0.9"
            width="28.2"
            height="18.2"
            rx="3.4"
            fill="var(--accent)"
            stroke="var(--surface)"
            strokeWidth="1.4"
          />
          <rect
            x="3.4"
            y="3.4"
            width="23.2"
            height="13.2"
            rx="2"
            fill="none"
            stroke="var(--surface)"
            strokeOpacity="0.5"
            strokeWidth="1"
          />
          <text
            x="15"
            y="14.4"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="700"
            fill="var(--surface)"
            fontFamily="'Jost Variable', system-ui, sans-serif"
          >
            ₹
          </text>
        </svg>
      </span>
    </div>
  );
}

function useClickSound(enabled: boolean) {
  const audioRef = useRef<AudioContext | null>(null);
  const sequence = useRef(0);
  const last = useRef(0);

  const play = useCallback((context: AudioContext) => {
    const now = context.currentTime;
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const note = scale[sequence.current % scale.length];
    sequence.current += 1;

    const voice = context.createGain();
    const body = context.createOscillator();
    const air = context.createOscillator();
    const breath = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const vibrato = context.createOscillator();
    const vibratoDepth = context.createGain();
    const noise = context.createBuffer(1, Math.floor(context.sampleRate * 0.16), context.sampleRate);
    const channel = noise.getChannelData(0);

    for (let i = 0; i < channel.length; i += 1) {
      channel[i] = (Math.random() * 2 - 1) * (1 - i / channel.length) * 0.5;
    }
    breath.buffer = noise;

    body.type = "sine";
    body.frequency.setValueAtTime(note, now);
    air.type = "triangle";
    air.frequency.setValueAtTime(note * 2, now);

    vibrato.type = "sine";
    vibrato.frequency.value = 5.2;
    vibratoDepth.gain.value = 4;
    vibrato.connect(vibratoDepth);
    vibratoDepth.connect(body.detune);
    vibratoDepth.connect(air.detune);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2600, now);
    filter.Q.value = 0.4;

    voice.gain.setValueAtTime(0.0001, now);
    voice.gain.exponentialRampToValueAtTime(0.05, now + 0.018);
    voice.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);

    const breathGain = context.createGain();
    breathGain.gain.value = 0.012;

    body.connect(filter);
    air.connect(filter);
    breath.connect(breathGain);
    breathGain.connect(filter);
    filter.connect(voice);
    voice.connect(context.destination);

    body.start(now);
    air.start(now);
    breath.start(now);
    vibrato.start(now);
    body.stop(now + 0.21);
    air.stop(now + 0.21);
    vibrato.stop(now + 0.21);
  }, []);

  useEffect(() => {
    if (!enabled) {
      void audioRef.current?.close();
      audioRef.current = null;
      return;
    }

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element) || !target.closest(INTERACTIVE)) return;
      const now = performance.now();
      if (now - last.current < 110) return;
      last.current = now;

      if (!audioRef.current || audioRef.current.state === "closed") {
        const Ctor =
          window.AudioContext ??
          (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) return;
        audioRef.current = new Ctor();
      }
      const context = audioRef.current;
      if (context.state === "suspended") void context.resume();
      play(context);
    };

    document.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [enabled, play]);

  return null;
}

function Switch({
  on,
  label,
  hint,
  icon,
  onToggle,
  buttonRef,
}: {
  on: boolean;
  label: string;
  hint: string;
  icon: "layers" | "cursor" | "sound";
  onToggle: () => void;
  buttonRef?: React.Ref<HTMLButtonElement>;
}) {
  const hintId = `fx-hint-${icon}`;
  return (
    <button
      ref={buttonRef}
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      aria-describedby={hintId}
      className="fx-row"
      onClick={onToggle}
    >
      <span className="fx-icon" aria-hidden="true">
        <Icon name={icon} size={17} />
      </span>
      <span className="fx-copy">
        <span className="fx-label">{label}</span>
        <span className="fx-hint" id={hintId}>
          {hint}
        </span>
      </span>
      <span className="fx-track" aria-hidden="true">
        <span className="fx-knob" />
      </span>
    </button>
  );
}

export function ExperienceControls() {
  const [effects, setEffects] = useState<Effects>(DEFAULTS);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const firstSwitchRef = useRef<HTMLButtonElement>(null);

  const apply = useCallback((value: Effects) => {
    const root = document.documentElement;
    root.dataset.glass = value.glass ? "on" : "off";
    root.dataset.cursor = value.cursor ? "on" : "off";
    root.dataset.cursorStyle = value.cursorStyle;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } catch {
      // private mode, nothing to persist
    }
  }, []);

  useLayoutEffect(() => {
    const stored = readStored();
    setEffects(stored);
    apply(stored);
    setReady(true);
  }, [apply]);

  useEffect(() => {
    if (!ready) return;
    apply(effects);
  }, [apply, ready, effects]);

  const [theme, setTheme] = useState<Theme>("light");
  const [themeReady, setThemeReady] = useState(false);

  useLayoutEffect(() => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    setThemeReady(true);
  }, []);

  useEffect(() => {
    if (!themeReady) return;
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // private mode, nothing to persist
    }
  }, [theme, themeReady]);

  useEffect(() => {
    if (!open) return;
    firstSwitchRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (panelRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      setOpen(false);
    };

    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  useClickSound(effects.sound);

  const toggle = (key: keyof Effects) => {
    setEffects((current) => ({ ...current, [key]: !current[key] }));
  };

  const enabledCount = Number(effects.glass) + Number(effects.cursor) + Number(effects.sound);

  return (
    <>
      {effects.cursor &&
        (effects.cursorStyle === "cash" ? <CashCursor /> : <CustomCursor enabled />)}
      <div className="effects">
        <button
          ref={triggerRef}
          type="button"
          className="effects-trigger"
          aria-expanded={open}
          aria-controls="effects-panel"
          aria-label={`Effects, ${enabledCount} of 3 on`}
          onClick={() => setOpen((value) => !value)}
        >
          <Icon name="sliders" size={18} />
          <span className="effects-trigger-label">Effects</span>
          <span className={`effects-dot ${enabledCount === 3 ? "is-full" : ""}`} aria-hidden="true" />
        </button>

        {open && (
          <div
            ref={panelRef}
            id="effects-panel"
            className="effects-panel"
            role="dialog"
            aria-label="Visual and sound effects"
          >
            <div className="effects-head">
              <p className="effects-title">Effects</p>
              <p className="effects-sub">Tune the room. Saved on this device.</p>
            </div>
            <div className="fx-theme">
              <span className="fx-theme-label">Theme</span>
              <div className="fx-choice fx-choice-inline" role="radiogroup" aria-label="Colour theme">
                {(["light", "dark"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={theme === option}
                    className="fx-choice-btn"
                    onClick={() => setTheme(option)}
                  >
                    {option === "light" ? "Light" : "Dark"}
                  </button>
                ))}
              </div>
            </div>
            <Switch
              buttonRef={firstSwitchRef}
              on={effects.glass}
              label="Liquid glass"
              hint="Frosted panes over the pixel field"
              icon="layers"
              onToggle={() => toggle("glass")}
            />
            <Switch
              on={effects.cursor}
              label="Custom cursor"
              hint="Arrow or rupee note, in place of the system cursor"
              icon="cursor"
              onToggle={() => toggle("cursor")}
            />
            <div className="fx-choice" role="radiogroup" aria-label="Cursor style">
              {(["arrow", "cash"] as const).map((style) => (
                <button
                  key={style}
                  type="button"
                  role="radio"
                  aria-checked={effects.cursorStyle === style}
                  className="fx-choice-btn"
                  disabled={!effects.cursor}
                  onClick={() =>
                    setEffects((current) => ({ ...current, cursorStyle: style }))
                  }
                >
                  {style === "arrow" ? "Arrow" : "Cash"}
                </button>
              ))}
            </div>
            <Switch
              on={effects.sound}
              label="Click sound"
              hint="Soft flute note on each press"
              icon="sound"
              onToggle={() => toggle("sound")}
            />
          </div>
        )}
      </div>
    </>
  );
}
