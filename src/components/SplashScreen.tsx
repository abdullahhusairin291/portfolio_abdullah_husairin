import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { profile } from "#/data/portfolio";
import { frontView, heads } from "./scene/robots";
import { finishSplash, splashDone } from "#/lib/splash";
import { voice } from "#/lib/voice";

// The intro robot seen from the front, the same head the 3D scene builds next.
const FACE = frontView(heads[0]);
const COLS = FACE[0].length;

// The loading bar is a row of squares, like the robot it sits under.
const SEGMENTS = 20;

const SPACING = 28;

// Shown on each visit before the page. Behind the robot, a field of squares pulses outward
// from it in waves. The robot assembles from squares while a loading bar of squares and a percentage
// count to 100, its eyes light up and blink, then a Start button appears. Pressing it plays a short
// power-up beep and slides the screen away while the 3D cubes fly in. Browsers only allow sound after a click, tap or key press, so that press is also
// what lets the robot speak its first line out loud.
// It only renders when the init script in __root marked <html> with `splash`
// (scripts on, no reduced-motion preference), so it never hides the page without JavaScript.
export function SplashScreen() {
  const root = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLCanvasElement>(null);
  const face = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const start = useRef<HTMLButtonElement>(null);
  const [gone, setGone] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = root.current;
    const canvas = field.current;
    if (!el || !canvas || splashDone()) {
      setGone(true);
      return;
    }
    // Tells the init script's failsafe that the app is running, so it leaves the splash waiting for Start.
    window.__splashAlive = true;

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
    let booted = false;
    let tl: gsap.core.Timeline | undefined;

    // Start shows once the boot animation has run and the fonts have loaded, so the page behind is final.
    const offer = () => {
      if (booted && fontsReady) setReady(true);
    };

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
      const segments = bar.current ? [...bar.current.children] : [];
      const progress = { v: 0 };
      let lit = -1;

      tl = gsap.timeline();
      tl.fromTo(cells, { scale: 0 }, { scale: 1, duration: 0.32, ease: "back.out(2.2)", stagger: { each: 0.004, from: "random" } }, 0);
      const build = tl.duration();
      tl.to(progress, {
        v: 100,
        duration: build + 0.3,
        ease: "power1.inOut",
        onUpdate: () => {
          if (count.current) count.current.textContent = String(Math.round(progress.v)).padStart(3, "0");
          // Light whole squares only, so the bar steps like a pixel display.
          const on = Math.floor((progress.v / 100) * SEGMENTS);
          if (on !== lit) {
            lit = on;
            segments.forEach((seg, i) => seg.classList.toggle("bg-ink", i < on));
          }
        },
      }, 0)
        .fromTo(wave, { strength: 0.35 }, { strength: 1, duration: build, ease: "power1.in" }, 0)
        .fromTo(lights, { opacity: 0 }, { opacity: 1, duration: 0.12, stagger: 0.03 }, build + 0.25)
        .to(lights, { scaleY: 0.15, duration: 0.07, yoyo: true, repeat: 1, ease: "power1.inOut" }, "+=0.25")
        // The timeline stops here until Start is pressed; the exit tween sits just after it.
        .add(() => {
          tl?.pause();
          booted = true;
          offer();
        }, "+=0.25")
        .addLabel("exit", "+=0.01")
        .to(el, { yPercent: -100, duration: 0.8, ease: "expo.inOut", onComplete: done }, "exit");
      // The robot hovers on its own tween, so it keeps moving while the timeline waits for Start.
      gsap.fromTo(face.current, { y: 0 }, { y: -6, duration: 0.5, yoyo: true, repeat: -1, ease: "sine.inOut", delay: build });
    }, el);

    const fontsLoaded = () => {
      if (fontsReady) return;
      fontsReady = true;
      offer();
    };
    document.fonts.ready.then(fontsLoaded);
    const failsafe = window.setTimeout(fontsLoaded, 2500);

    // The click (or Enter/Space on the focused button) is the user gesture that unlocks sound.
    const enter = () => {
      if (!tl || window.__splashDone) return;
      voice.powerUp();
      finishSplash();
      tl.play("exit");
    };
    const button = start.current;
    button?.addEventListener("click", enter);

    return () => {
      ctx.revert();
      cancelAnimationFrame(frame);
      window.clearTimeout(failsafe);
      button?.removeEventListener("click", enter);
    };
  }, []);

  // Keyboard users can press Enter right away; the button is the only control on screen.
  useEffect(() => {
    if (ready) start.current?.focus({ preventScroll: true });
  }, [ready]);

  if (gone) return null;

  return (
    <div
      ref={root}
      className="fixed inset-0 z-100 hidden flex-col overflow-hidden bg-paper px-5 py-6 text-ink sm:px-8 [html.splash_&]:flex"
    >
      <canvas ref={field} aria-hidden="true" className="absolute inset-0 h-full w-full" />

      <div className="relative flex flex-1 flex-col items-center justify-center gap-6 sm:gap-8">
        {/* A paper plate behind the robot keeps it clear of the pulsing field. */}
        <div aria-hidden="true" className="bg-paper p-4">
          <div
            ref={face}
            className="grid gap-0.5"
            style={{ gridTemplateColumns: `repeat(${COLS}, var(--c))`, ["--c" as string]: "clamp(7px, min(2.4vw, 2.1vh), 15px)" }}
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

        <div aria-hidden="true" className="w-64 bg-paper px-3 py-3 font-mono text-sm">
          <p className="flex justify-between text-ink">
            <span>Loading</span>
            <span>
              <span ref={count}>000</span>%
            </span>
          </p>
          <div ref={bar} className="mt-2 grid grid-cols-20 gap-0.5 border border-ink p-0.5">
            {Array.from({ length: SEGMENTS }, (_, i) => (
              <span key={i} className="aspect-square" />
            ))}
          </div>
        </div>

        {/* Reserves its space from the start, so the robot does not jump when it appears. */}
        <button
          ref={start}
          type="button"
          disabled={!ready}
          className={`inline-flex min-h-12 min-w-40 items-center justify-center rounded-xs bg-signal px-8 text-base font-semibold text-on-signal transition-[opacity,translate,background-color] duration-300 hover:bg-ink hover:text-paper active:translate-y-px ${
            ready ? "opacity-100" : "pointer-events-none translate-y-2 opacity-0"
          }`}
        >
          Start
        </button>
      </div>

      <div aria-hidden="true" className="relative flex items-end justify-between gap-4 font-mono text-sm">
        <span className="bg-paper text-ink">{profile.name}</span>
        <span className="bg-paper text-muted">Starts with sound</span>
      </div>
    </div>
  );
}
