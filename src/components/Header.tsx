import { useEffect, useRef, useState } from "react";
import { navSections, profile, sections } from "#/data/portfolio";
import { sceneStore } from "#/lib/scene-store";
import { voice } from "#/lib/voice";
import ThemeToggle from "./ThemeToggle";

function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (window.__lenis) window.__lenis.scrollTo(el);
  else el.scrollIntoView();
  history.replaceState(null, "", `#${id}`);
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>("");
  const [paused, setPaused] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const [voiceOn, setVoiceOn] = useState(true);
  useEffect(() => sceneStore.subscribe(setPaused), []);
  useEffect(() => {
    setVoiceOn(voice.enabled);
    return voice.subscribe(setVoiceOn);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Marks the nav item for the section that crosses the middle of the viewport.
  // Hero and Social are watched too, so no nav item stays marked while they are on screen.
  useEffect(() => {
    const els = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => en.isIntersecting && setActive(en.target.id));
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const lenis = window.__lenis;
    lenis?.stop();
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("a")?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab" && panel.current) {
        const items = panel.current.querySelectorAll<HTMLElement>("a, button");
        const first = items[0];
        const lastItem = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          lastItem.focus();
        } else if (!e.shiftKey && document.activeElement === lastItem) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      lenis?.start();
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    menuButton.current?.focus();
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled
          ? "border-b border-line bg-paper"
          : "border-b border-transparent"
      }`}
    >
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8"
      >
        <a
          href="#top"
          className="inline-flex min-h-11 items-center gap-2 font-display text-base text-ink"
        >
          <span aria-hidden="true" className="voxel text-signal" />
          {profile.name}
        </a>

        <ul className="hidden items-center gap-1 lg:flex">
          {navSections.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={active === s.id ? "location" : undefined}
                className="group inline-flex min-h-11 items-center gap-2 px-3 text-sm text-muted transition-colors hover:text-ink aria-[current]:text-ink"
              >
                <span
                  aria-hidden="true"
                  className={`voxel text-signal transition-transform duration-300 ${
                    active === s.id
                      ? "scale-100"
                      : "scale-0 group-hover:scale-75"
                  }`}
                />
                {s.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => sceneStore.setPaused(!paused)}
            aria-pressed={paused}
            className="hidden min-h-11 items-center rounded-xs px-3 font-mono text-sm text-ink transition-colors hover:bg-ink hover:text-paper active:translate-y-px sm:inline-flex"
          >
            {paused ? "Play 3D" : "Pause 3D"}
          </button>
          <VoiceToggle on={voiceOn} className="hidden sm:inline-flex" />
          <ThemeToggle />
          <button
            ref={menuButton}
            type="button"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="inline-flex min-h-11 items-center rounded-xs px-3 font-mono text-sm text-ink transition-colors hover:bg-ink hover:text-paper lg:hidden"
          >
            Menu
          </button>
        </div>
      </nav>

      <div
        id="mobile-menu"
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        data-open={open}
        inert={!open}
        className="menu-panel fixed inset-0 z-50 flex flex-col bg-paper px-5 pb-10 sm:px-8 lg:hidden"
      >
        <div className="flex h-16 items-center justify-between">
          <span className="font-display text-base text-ink">
            {profile.name}
          </span>
          <button
            type="button"
            onClick={close}
            className="inline-flex min-h-11 items-center rounded-xs px-3 font-mono text-sm text-ink hover:bg-ink hover:text-paper"
          >
            Close
          </button>
        </div>
        <ul className="mt-8 flex flex-col">
          {navSections.map((s, i) => (
            <li key={s.id} className="border-b border-line">
              <a
                href={`#${s.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  setOpen(false);
                  requestAnimationFrame(() => scrollToSection(s.id));
                }}
                className="flex min-h-16 items-baseline gap-4 py-3 font-display text-4xl text-ink hover:text-signal"
              >
                <span className="font-mono text-sm font-normal text-muted">
                  0{i + 1}
                </span>
                {s.label}
              </a>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => sceneStore.setPaused(!paused)}
          aria-pressed={paused}
          className="mt-auto inline-flex min-h-11 items-center self-start font-mono text-sm text-ink underline underline-offset-4"
        >
          {paused ? "Play 3D" : "Pause 3D"}
        </button>
        <VoiceToggle on={voiceOn} className="mt-2 inline-flex self-start" />
      </div>
    </header>
  );
}

// The robot's voice. The square is filled while it is on.
function VoiceToggle({ on, className }: { on: boolean; className: string }) {
  return (
    <button
      type="button"
      onClick={() => voice.setEnabled(!on)}
      aria-pressed={on}
      className={`min-h-11 items-center gap-2 rounded-xs px-3 font-mono text-sm text-ink transition-colors hover:bg-ink hover:text-paper active:translate-y-px ${className}`}
    >
      <span aria-hidden="true" className={`h-2.5 w-2.5 border border-current ${on ? "bg-current" : ""}`} />
      Voice
    </button>
  );
}
