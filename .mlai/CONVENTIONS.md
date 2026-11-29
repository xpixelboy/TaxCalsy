# Conventions

## Guards (added after a mistake repeated)
- Report a test, build or fix as passing only after running it in the same task; quote the command and its result, and write "Not verified:" otherwise.

## Client preferences
- Persisted UI preferences (components/experience-controls.tsx) live in localStorage under `taxcalsy.effects.v1` and are mirrored to `document.documentElement.dataset.glass` / `dataset.cursor` so CSS can react without React.
- Apply stored preferences in `useLayoutEffect` (before paint) and gate the write-back effect on a `ready` state flag. Do not use a "first run" ref: React StrictMode re-runs effects in dev and the second passive run re-applied the defaults, overwriting saved preferences.
- React toggles are `role="switch"` buttons with `aria-checked`, an explicit `aria-label` and `aria-describedby` for the hint text.
- Fix overflow, clipped text, overlap and low contrast that the browser check reports before calling UI work done.
