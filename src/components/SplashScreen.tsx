import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { clients, profile, projects, stack } from "#/data/portfolio";
import { frontView, heads } from "./scene/robots";
import { finishSplash, splashDone } from "#/lib/splash";

// The intro robot seen from the front, the same head the 3D scene builds next.
const FACE = frontView(heads[0]);
const COLS = FACE[0].length;

// What the robot "loads" while booting. Real counts from the page's content.
const BOOT = [
  ["heads", String(heads.length)],
  ["projects", String(projects.length)],
  ["clients", String(clients.length)],
  ["tools", String(stack.length)],
];

const SPACING = 28;

// Shown on each visit before the page. Behind the robot, a field of squares pulses outward
// from it in waves. The robot assembles from squares, its eyes light up and blink, a short boot log
// counts what the page holds, then the screen slides away while the 3D cubes fly in.
// A click or any key enters at once; that first click is also what lets the robot speak.
// It only renders when the init script in __root marked <html> with `splash`
// (scripts on, no reduced-motion preference), so it never hides the page without JavaScript.
export function SplashScreen() {
  const root = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLCanvasElement>(null);
  const face = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const el = root.current;
    const canvas = field.current;
    if (!el || !canvas || splashDone()) {
      setGone(true);
      return;
    }

    // Background field: a grid of small squares; rings of light run out from the robot.
    const ctx2d = canvas.getContext("2d");
    const css = getComputedStyle(document.documentElement);
    const ink = css.getPropertyValue("--color-ink").trim() || "#111111";
    const red = css.getPropertyValue("--color-signal").trim() || "#d7000f";
    const wave = { strength: 0.35 };
    let frame = 0;
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (!ctx2d) return;
      const dpr = Math.min(window.devicePixelRatio, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx2d.clearRect(0, 0, w, h);
      const box = face.current?.getBoundingClientRect();
      const cx = box ? box.left + box.width / 2 : w / 2;
      const cy = box ? box.top + box.height / 2 : h / 2;
      const t = now / 1000;
      const ring = (t * 420) % 900;
      const ring2 = (t * 420 + 450) % 900;
      for (let x = SPACING / 2; x < w; x += SPACING)
        for (let y = SPACING / 2; y < h; y += SPACING) {
          const d = Math.hypot(x - cx, y - cy);
          const lit =
            Math.exp(-(((d - ring) / 46) ** 2)) * (1 - ring / 900) +
            Math.exp(-(((d - ring2) / 46) ** 2)) * (1 - ring2 / 900);
          const k = lit * wave.strength;
          const s = 2 + k * 8;
          const hash = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
          const accent = hash - Math.floor(hash) < 0.05 && k > 0.25;
          ctx2d.globalAlpha = 0.1 + k * 0.75;
          ctx2d.fillStyle = accent ? red : ink;
          ctx2d.fillRect(x - s / 2, y - s / 2, s, s);
        }
    };
    frame = requestAnimationFrame(draw);

    const html = document.documentElement;
    let fontsReady = false;
    let waiting = false;
    let tl: gsap.core.Timeline | undefined;

    const done = () => {
      cancelAnimationFrame(frame);
      html.classList.remove("splash");
      setGone(true);
    };

    // gsap.context records every starting state, so revert() restores them. React runs effects twice
    // in development; without this the second run would animate the squares from 0 to 0 and the robot would vanish.
    const ctx = gsap.context(() => {
      const cells = el.querySelectorAll<HTMLElement>("[data-cell]");
      const lights = el.querySelectorAll<HTMLElement>("[data-light]");
      const lines = el.querySelectorAll<HTMLElement>("[data-boot]");
      const progress = { v: 0 };

      tl = gsap.timeline();
      tl.fromTo(cells, { scale: 0 }, { scale: 1, duration: 0.32, ease: "back.out(2.2)", stagger: { each: 0.004, from: "random" } }, 0);
      const build = tl.duration();
      tl.to(progress, {
        v: 100,
        duration: build + 0.3,
        ease: "power1.inOut",
        onUpdate: () => {
          if (count.current) count.current.textContent = String(Math.round(progress.v)).padStart(3, "0");
        },
      }, 0)
        .fromTo(lines, { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.2, stagger: (build + 0.2) / lines.length }, 0.1)
        .fromTo(wave, { strength: 0.35 }, { strength: 1, duration: build, ease: "power1.in" }, 0)
        .fromTo(lights, { opacity: 0 }, { opacity: 1, duration: 0.12, stagger: 0.03 }, build + 0.25)
        .to(lights, { scaleY: 0.15, duration: 0.07, yoyo: true, repeat: 1, ease: "power1.inOut" }, "+=0.25")
        .fromTo(face.current, { y: 0 }, { y: -6, duration: 0.5, yoyo: true, repeat: -1, ease: "sine.inOut" }, build)
        .addLabel("exit", "+=0.25")
        .add(() => {
          if (!fontsReady) {
            waiting = true;
            tl?.pause();
          }
        }, "exit")
        .add(finishSplash, "exit")
        .to(el, { yPercent: -100, duration: 0.8, ease: "expo.inOut", onComplete: done }, "exit");
    }, el);

    const ready = () => {
      if (fontsReady) return;
      fontsReady = true;
      if (waiting) tl?.play();
    };
    document.fonts.ready.then(ready);
    const failsafe = window.setTimeout(ready, 2500);

    const skip = () => {
      if (!tl) return;
      fontsReady = true;
      finishSplash();
      if (tl.time() < tl.labels.exit) tl.seek("exit", false);
      tl.play();
    };
    window.addEventListener("keydown", skip, { once: true });
    el.addEventListener("pointerdown", skip, { once: true });

    return () => {
      ctx.revert();
      cancelAnimationFrame(frame);
      window.clearTimeout(failsafe);
      window.removeEventListener("keydown", skip);
      el.removeEventListener("pointerdown", skip);
    };
  }, []);

  if (gone) return null;

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="fixed inset-0 z-100 hidden cursor-pointer flex-col overflow-hidden bg-paper px-5 py-6 text-ink sm:px-8 [html.splash_&]:flex"
    >
      <canvas ref={field} className="absolute inset-0 h-full w-full" />

      <div className="relative flex flex-1 flex-col items-center justify-center gap-8">
        {/* A paper plate behind the robot keeps it clear of the pulsing field. */}
        <div className="bg-paper p-4">
          <div
            ref={face}
            className="grid gap-0.5"
            style={{ gridTemplateColumns: `repeat(${COLS}, var(--c))`, ["--c" as string]: "clamp(9px, 2.4vw, 15px)" }}
          >
            {FACE.flatMap((row, y) =>
              [...row].map((ch, x) =>
                ch === " " || ch === "." ? (
                  <span key={`${x}-${y}`} className="aspect-square w-(--c)" />
                ) : (
                  <span key={`${x}-${y}`} data-cell className="relative aspect-square w-(--c) bg-ink">
                    {ch === "r" && <span data-light className="absolute inset-0 bg-signal opacity-0" />}
                  </span>
                ),
              ),
            )}
          </div>
        </div>

        <div className="w-56 bg-paper px-4 py-3 font-mono text-sm">
          <p className="flex justify-between text-ink">
            <span>Booting</span>
            <span>
              <span ref={count}>000</span>%
            </span>
          </p>
          <ul className="mt-2 space-y-0.5 text-muted">
            {BOOT.map(([k, v]) => (
              <li key={k} data-boot className="invisible flex justify-between">
                <span>{k}</span>
                <span className="text-ink">{v}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="relative flex items-end justify-between gap-4 font-mono text-sm">
        <span className="bg-paper text-ink">{profile.name}</span>
        <span className="bg-paper text-muted">
          <span className="pointer-coarse:hidden">Click or press any key to enter, with sound</span>
          <span className="pointer-fine:hidden">Tap to enter, with sound</span>
        </span>
      </div>
    </div>
  );
}
