import { useEffect, useRef, useState } from "react";
import type MatterNS from "matter-js";
import { stack, stackGroups, type StackGroup } from "#/data/portfolio";
import { prefersReducedMotion } from "#/lib/scene-store";
import { SectionLabel } from "../ui/SectionLabel";
import { stackIcons } from "./stack-icons";

type Filter = StackGroup | "All";

// The logos start as a plain wrapped list (server render, reduced motion, no JS).
// When the box scrolls into view, matter-js takes over: the chips drop into the box,
// can be dragged and thrown with a mouse, and flicked with a tap on touch screens.
export function StackSection() {
  const box = useRef<HTMLDivElement>(null);
  const [physics, setPhysics] = useState(false);
  const [filter, setFilter] = useState<Filter>("All");
  const drop = useRef<() => void>(() => {});

  useEffect(() => {
    const el = box.current;
    if (!el || prefersReducedMotion()) return;
    let stop: (() => void) | undefined;
    let cancelled = false;

    const io = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const Matter = (await import("matter-js")).default;
        if (cancelled) return;
        setPhysics(true);
        requestAnimationFrame(() => {
          if (!cancelled) stop = startPhysics(Matter, el, drop);
        });
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      stop?.();
    };
  }, []);

  return (
    <section id="stack" className="relative scroll-mt-16 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <SectionLabel index={5}>Stack</SectionLabel>
            <h2
              data-reveal="scroll"
              className="font-display mt-6 text-[clamp(2.25rem,5vw,4.25rem)] leading-[0.95] text-ink"
            >
              What I build with
            </h2>
          </div>
          {physics && (
            <p className="font-mono text-sm text-muted">
              <span className="pointer-coarse:hidden">
                Drag and throw the logos.
              </span>
              <span className="pointer-fine:hidden">
                Tap a logo to flick it.
              </span>
            </p>
          )}
        </div>

        <div
          className="mt-10 flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Highlight a group"
        >
          {(["All", ...stackGroups] as Filter[]).map((g) => (
            <button
              key={g}
              type="button"
              aria-pressed={filter === g}
              onClick={() => setFilter(g)}
              className="inline-flex min-h-11 items-center rounded-xs border border-ink px-4 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-paper active:translate-y-px aria-pressed:bg-ink aria-pressed:text-paper"
            >
              {g}
            </button>
          ))}
          {physics && (
            <button
              type="button"
              onClick={() => drop.current()}
              className="ml-auto inline-flex min-h-11 items-center px-2 font-mono text-sm text-ink underline underline-offset-4 hover:text-signal"
            >
              Drop again
            </button>
          )}
        </div>

        {/* No fill: the 3D robot stays visible behind the box while the chips fly over it. */}
        <div
          ref={box}
          className={`relative mt-4 border border-ink ${
            physics
              ? "h-150 touch-pan-y overflow-hidden sm:h-150 lg:h-140"
              : "p-4 sm:p-6"
          }`}
        >
          <ul className={physics ? "absolute inset-0" : "flex flex-wrap gap-2"}>
            {stack.map((t) => {
              const icon = t.icon ? stackIcons[t.icon] : undefined;
              const dim = filter !== "All" && filter !== t.group;
              const picked = filter !== "All" && filter === t.group;
              const brand = icon ? `#${icon.hex}` : undefined;
              return (
                <li
                  key={t.name}
                  data-tile
                  style={brand ? { backgroundColor: brand, color: textOn(icon!.hex) } : undefined}
                  className={`flex h-10 select-none items-center gap-2 rounded-xs border border-ink px-3 text-sm font-semibold transition-[opacity,filter,outline-color] duration-300 sm:h-12 sm:px-4 sm:text-base ${
                    brand ? "" : "bg-paper text-ink"
                  } ${
                    physics
                      ? "absolute left-0 top-0 cursor-grab will-change-transform active:cursor-grabbing"
                      : ""
                  } ${dim ? "opacity-25 grayscale" : ""} ${
                    picked ? "outline-2 outline-offset-2 outline-signal" : "outline-transparent"
                  }`}
                >
                  {icon ? (
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 fill-current sm:h-5 sm:w-5"
                    >
                      <path d={icon.path} />
                    </svg>
                  ) : (
                    <span
                      aria-hidden="true"
                      className="voxel shrink-0 text-[0.9rem]"
                    />
                  )}
                  {t.name}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

// Picks white or near-black text for a brand-colored chip, whichever has more contrast.
function textOn(hex: string) {
  const ch = [0, 2, 4].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  const L = 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  return 1.05 / (L + 0.05) >= (L + 0.05) / 0.0556 ? "#ffffff" : "#111111";
}

function startPhysics(
  Matter: typeof MatterNS,
  el: HTMLElement,
  drop: { current: () => void },
) {
  const { Engine, Bodies, Body, Composite, Mouse, MouseConstraint, Events } =
    Matter;
  const engine = Engine.create({ enableSleeping: true });
  engine.gravity.y = 1.1;

  const tiles = Array.from(el.querySelectorAll<HTMLElement>("[data-tile]"));
  const sizes = tiles.map((t) => ({ w: t.offsetWidth, h: t.offsetHeight }));
  let W = el.clientWidth;
  let H = el.clientHeight;

  const spawn = (i: number) => ({
    x: sizes[i].w / 2 + Math.random() * Math.max(1, W - sizes[i].w),
    y: -sizes[i].h - Math.random() * H * 1.4,
  });

  const bodies = tiles.map((_, i) => {
    const p = spawn(i);
    return Bodies.rectangle(p.x, p.y, sizes[i].w, sizes[i].h, {
      restitution: 0.25,
      friction: 0.4,
      frictionAir: 0.012,
      chamfer: { radius: 2 },
      angle: (Math.random() - 0.5) * 0.6,
    });
  });
  Composite.add(engine.world, bodies);

  let walls: MatterNS.Body[] = [];
  const buildWalls = () => {
    Composite.remove(engine.world, walls);
    const t = 200;
    walls = [
      Bodies.rectangle(W / 2, H + t / 2, W + t * 2, t, { isStatic: true }),
      Bodies.rectangle(-t / 2, H / 2 - H, t, H * 4, { isStatic: true }),
      Bodies.rectangle(W + t / 2, H / 2 - H, t, H * 4, { isStatic: true }),
    ];
    Composite.add(engine.world, walls);
  };
  buildWalls();

  drop.current = () => {
    bodies.forEach((b, i) => {
      const p = spawn(i);
      Body.setPosition(b, p);
      Body.setVelocity(b, { x: 0, y: 0 });
      Body.setAngle(b, (Math.random() - 0.5) * 0.6);
      Matter.Sleeping.set(b, false);
    });
  };

  const cleanups: (() => void)[] = [];

  if (window.matchMedia("(pointer: fine)").matches) {
    const mouse = Mouse.create(el);
    // Matter listens for wheel events and cancels them; give the wheel back to the page.
    const m = mouse as unknown as { mousewheel: EventListener };
    ["mousewheel", "DOMMouseScroll", "wheel"].forEach((ev) =>
      el.removeEventListener(ev, m.mousewheel),
    );
    // Letting go outside the box must still drop the chip, or it stays stuck to the pointer.
    const m2 = mouse as unknown as { mouseup: EventListener };
    window.addEventListener("mouseup", m2.mouseup);
    cleanups.push(() => window.removeEventListener("mouseup", m2.mouseup));
    const mc = MouseConstraint.create(engine, {
      mouse,
      constraint: { stiffness: 0.18, damping: 0.1 },
    });
    Composite.add(engine.world, mc);
    Events.on(mc, "startdrag", () => el.classList.add("cursor-grabbing"));
    Events.on(mc, "enddrag", () => el.classList.remove("cursor-grabbing"));
  } else {
    tiles.forEach((t, i) => {
      const flick = () => {
        const b = bodies[i];
        Matter.Sleeping.set(b, false);
        Body.setVelocity(b, {
          x: (Math.random() - 0.5) * 14,
          y: -16 - Math.random() * 6,
        });
        Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.4);
      };
      t.addEventListener("pointerdown", flick);
      cleanups.push(() => t.removeEventListener("pointerdown", flick));
    });
  }

  let visible = true;
  const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting));
  io.observe(el);

  // The floor follows the box's real size. The box only takes its full height after React re-renders
  // for physics, which can land after this function runs; measuring once left the floor halfway up.
  const onResize = () => {
    if (el.clientWidth === W && el.clientHeight === H) return;
    W = el.clientWidth;
    H = el.clientHeight;
    buildWalls();
    bodies.forEach((b) => {
      if (b.position.x > W) Body.setPosition(b, { x: W - 40, y: b.position.y });
      Matter.Sleeping.set(b, false);
    });
  };
  const ro = new ResizeObserver(onResize);
  ro.observe(el);

  let frame = 0;
  const tick = () => {
    frame = requestAnimationFrame(tick);
    if (!visible) return;
    Engine.update(engine, 1000 / 60);
    for (let i = 0; i < tiles.length; i++) {
      const b = bodies[i];
      tiles[i].style.transform =
        `translate(${b.position.x - sizes[i].w / 2}px, ${b.position.y - sizes[i].h / 2}px) rotate(${b.angle}rad)`;
    }
  };
  tick();

  return () => {
    cancelAnimationFrame(frame);
    io.disconnect();
    ro.disconnect();
    cleanups.forEach((c) => c());
    Composite.clear(engine.world, false);
    Engine.clear(engine);
  };
}
