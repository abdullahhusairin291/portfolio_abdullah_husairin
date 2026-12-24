import { useEffect, useState } from "react";

type Theme = "light" | "dark";

const current = (): Theme =>
  document.documentElement.classList.contains("dark") ? "dark" : "light";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => setTheme(current()), []);

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(next);
    root.style.colorScheme = next;
    window.localStorage.setItem("theme", next);
    setTheme(next);
  };

  const next = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${next} theme`}
      className="inline-flex min-h-11 items-center gap-2 rounded-[2px] px-3 font-mono text-sm text-ink transition-colors hover:bg-ink hover:text-paper active:translate-y-px"
    >
      <span aria-hidden="true" className="relative inline-block h-3 w-3 border border-current">
        <span className="absolute inset-y-0 left-0 w-1/2 bg-current" />
      </span>
      {theme === "dark" ? "Dark" : "Light"}
    </button>
  );
}
