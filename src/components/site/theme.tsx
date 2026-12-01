"use client";

import { useEffect, useState } from "react";
import { MoonIcon, SunIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

type Theme = "system" | "light" | "dark";
const KEY = "theme";

/**
 * Runs before first paint (inlined in <head>) so a saved theme never flashes.
 * Without a saved choice the page follows the system setting through CSS alone.
 */
export const themeScript = `try{var t=localStorage.getItem("${KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

function read(): Theme {
  try {
    const t = localStorage.getItem(KEY);
    return t === "light" || t === "dark" ? t : "system";
  } catch {
    return "system";
  }
}

function apply(theme: Theme) {
  const root = document.documentElement;
  if (theme === "system") delete root.dataset.theme;
  else root.dataset.theme = theme;
  try {
    if (theme === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, theme);
  } catch {
    // Private mode or blocked storage: the choice simply lasts for this page view.
  }
}

function resolved(theme: Theme): "light" | "dark" {
  if (theme !== "system") return theme;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** Icon button that flips between light and dark. */
export function ThemeToggle({
  labels,
  className,
}: {
  labels: { toDark: string; toLight: string };
  className?: string;
}) {
  const [mode, setMode] = useState<"light" | "dark" | null>(null);
  useEffect(() => setMode(resolved(read())), []);
  const next = mode === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => {
        apply(next);
        setMode(next);
      }}
      aria-label={mode === "dark" ? labels.toLight : labels.toDark}
      className={cn(
        "grid size-11 place-items-center rounded-md text-current opacity-80 transition hover:bg-white/10 hover:opacity-100",
        className,
      )}
    >
      {mode === "dark" ? <SunIcon size={19} /> : <MoonIcon size={19} />}
    </button>
  );
}

/** Three-way choice for the footer: follow the system, or force light or dark. */
export function ThemeSelect({
  labels,
  id = "theme-select",
}: {
  labels: { label: string; system: string; light: string; dark: string };
  id?: string;
}) {
  const [theme, setTheme] = useState<Theme>("system");
  useEffect(() => setTheme(read()), []);
  return (
    <label htmlFor={id} className="inline-flex items-center gap-2 text-sm">
      <span>{labels.label}</span>
      <select
        id={id}
        value={theme}
        onChange={(e) => {
          const t = e.target.value as Theme;
          apply(t);
          setTheme(t);
        }}
        className="min-h-11 cursor-pointer rounded-md border border-on-deep-line bg-transparent px-2 text-on-deep"
      >
        <option value="system">{labels.system}</option>
        <option value="light">{labels.light}</option>
        <option value="dark">{labels.dark}</option>
      </select>
    </label>
  );
}
