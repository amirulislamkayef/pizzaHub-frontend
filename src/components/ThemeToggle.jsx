"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem("pizzahub-theme");
    const prefersDark = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing React state with localStorage/DOM (external systems)
    setDark(prefersDark);
    document.documentElement.classList.toggle("dark", prefersDark);
  }, []);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("pizzahub-theme", next ? "dark" : "light");
  };
  return (
    <button type="button" onClick={toggle} aria-label="Toggle theme"
      className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-background text-foreground transition hover:bg-muted">
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  );
}
