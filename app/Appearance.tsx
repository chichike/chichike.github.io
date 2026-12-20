"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check, Monitor, Sun, Moon } from "lucide-react";

const options = [
  ["system", "跟随系统", Monitor],
  ["light", "浅色", Sun],
  ["dark", "深色", Moon],
] as const;
export type Mode = (typeof options)[number][0];
const key = "chike-color-mode";
const colorQuery = "(prefers-color-scheme: dark)";
function getMode(): Mode {
  try {
    const v = localStorage.getItem(key);
    if (v === "dark" || v === "light") return v;
  } catch {}
  return "system";
}
function subscribe(listener: () => void) {
  const q = matchMedia(colorQuery);
  q.addEventListener("change", listener);
  return () => q.removeEventListener("change", listener);
}
export function useAppearance() {
  const [preference, set] = useState<Mode>("system");
  const darkSystem = useSyncExternalStore(
    subscribe,
    () => matchMedia(colorQuery).matches,
    () => false,
  );
  useEffect(() => {
    const sync = () => set(getMode());
    queueMicrotask(sync);
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const change = (next: Mode) => {
    set(next);
    try {
      localStorage.setItem(key, next);
    } catch {}
  };
  const dark = preference === "system" ? darkSystem : preference === "dark";
  useEffect(() => {
    const actual = getMode();
    if (preference === actual) {
      document.documentElement.dataset.theme =
        (actual === "system" ? matchMedia(colorQuery).matches : dark) ? "dark" : "light";
    }
  }, [dark, preference]);
  return {
    preference,
    change,
    dark,
  };
}
export function Appearance({
  preference,
  change,
}: {
  preference: Mode;
  change: (value: Mode) => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [, label, Icon] = options.find((o) => o[0] === preference)!;
  useEffect(() => {
    if (!open) return;
    function dismiss(e: Event) {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    window.addEventListener("pointerdown", dismiss);
    window.addEventListener("focusin", dismiss);
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("pointerdown", dismiss);
      window.removeEventListener("focusin", dismiss);
      window.removeEventListener("keydown", escape);
    };
  }, [open]);
  return (
    <div className="appearance" ref={root}>
      <button
        className="icon"
        ref={trigger}
        title={"外观 · " + label}
        aria-label={"切换外观，当前" + label}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Icon />
      </button>
      {open && (
        <div className="modes" role="group" aria-label="外观">
          {options.map(([key, text, Graphic]) => (
            <button
              key={key}
              aria-pressed={preference === key}
              onClick={() => {
                change(key);
                setOpen(false);
                trigger.current?.focus();
              }}
            >
              <Graphic />
              {text}
              {preference === key && <Check />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
