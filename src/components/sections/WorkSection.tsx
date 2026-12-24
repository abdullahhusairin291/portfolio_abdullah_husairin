import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { projectImageSize, projects, type Project } from "#/data/portfolio";
import { prefersReducedMotion } from "#/lib/scene-store";
import { SectionLabel } from "../ui/SectionLabel";

gsap.registerPlugin(Draggable, InertiaPlugin);

const mod = (v: number, m: number) => ((v % m) + m) % m;
// Distance from the centre in cards, wrapped so the row has no ends: -n/2 up to n/2.
const wrap = (v: number, n: number) => mod(v + n / 2, n) - n / 2;

// A coverflow that loops. The card in the middle is full size and in front; the others step back,
// shrink, turn toward the middle and tuck in behind it. Each project exists once: its place is worked out
// from one position value, so the row wraps around without copies.
// Drag (it glides after a throw), swipe, sideways trackpad, the arrow buttons, or click a side card to bring it forward.
// The page itself keeps scrolling normally past this section.
export function WorkSection() {
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLOListElement>(null);
  const api = useRef<{ step: (dir: 1 | -1) => void }>({ step: () => {} });
  const [current, setCurrent] = useState(0);
  const n = projects.length;

  useEffect(() => {
    const vp = viewport.current;
    const tr = track.current;
    if (!vp || !tr) return;
    const reduced = prefersReducedMotion();
    const cards = Array.from(tr.querySelectorAll<HTMLElement>("li"));
    const shades = cards.map((c) =>
      c.querySelector<HTMLElement>("[data-shade]"),
    );
    const state = { x: 0 };
    let spacing = 1;
    let dragging = false;
    let dragged = false;
    let centre = 0;

    const measure = () => {
      const w = cards[0]?.offsetWidth ?? 400;
      spacing = w * (window.innerWidth >= 1024 ? 0.6 : 0.74);
    };

    const render = () => {
      const p = -state.x / spacing;
      centre = mod(Math.round(p), n);
      setCurrent(centre);
      cards.forEach((card, i) => {
        const o = wrap(i - p, n);
        const a = Math.abs(o);
        const side = Math.sign(o);
        // Neighbours sit 60% of a card out; anything further packs in tighter behind them.
        const x = side * (Math.min(a, 1) + Math.max(a - 1, 0) * 0.5) * spacing;
        const opacity = a <= 1.5 ? 1 : Math.max(0, 1 - (a - 1.5) * 2);
        gsap.set(card, {
          x,
          z: -Math.min(a, 2) * 170,
          rotateY: -Math.max(-1.5, Math.min(1.5, o)) * 22,
          scale: 1 - Math.min(a, 2) * 0.12,
          zIndex: Math.round(100 - a * 10),
          // Opacity only, not visibility: a card at the back must stay reachable with Tab.
          opacity,
          pointerEvents: opacity < 0.05 ? "none" : "auto",
        });
        if (shades[i]) shades[i].style.opacity = String(Math.min(a, 1.2) * 0.5);
      });
    };

    // A throw measured while the tab was in the background can come back as NaN; keep the last good position.
    const snapX = (v: number) =>
      Math.round((Number.isFinite(v) ? v : state.x) / spacing) * spacing;
    const follow = (v: number) => {
      if (!Number.isFinite(v)) return;
      state.x = v;
      render();
    };
    const proxy = document.createElement("div");
    let tween: gsap.core.Tween | null = null;

    const goTo = (x: number) => {
      tween?.kill();
      tween = gsap.to(state, {
        x,
        duration: reduced ? 0 : 0.75,
        ease: "power3.out",
        onUpdate: render,
        onComplete: () => {
          gsap.set(proxy, { x: state.x });
        },
      });
    };
    const goToIndex = (i: number) => {
      const p = Math.round(-state.x / spacing);
      goTo(-(p + wrap(i - p, n)) * spacing);
    };
    api.current.step = (dir) => goTo(snapX(state.x) - dir * spacing);

    const [drag] = Draggable.create(proxy, {
      type: "x",
      trigger: vp,
      inertia: !reduced,
      dragClickables: true,
      allowNativeTouchScrolling: true,
      minimumMovement: 6,
      snap: { x: (v: number) => snapX(v) },
      onPress() {
        tween?.kill();
        dragged = false;
        gsap.set(proxy, { x: state.x });
        this.update();
      },
      onDragStart() {
        dragging = true;
        dragged = true;
        vp.classList.add("cursor-grabbing");
      },
      onDrag() {
        follow(this.x);
      },
      onThrowUpdate() {
        follow(this.x);
      },
      onDragEnd() {
        dragging = false;
        vp.classList.remove("cursor-grabbing");
        if (reduced) goTo(snapX(state.x));
      },
    });
    // Draggable sets touch-action to "manipulation", which lets the browser claim sideways swipes.
    // pan-y keeps vertical page scrolling native and hands horizontal moves to the row.
    for (const el of [vp, tr, ...tr.querySelectorAll<HTMLElement>("*")])
      el.style.touchAction = "pan-y";

    // A finished drag must not also open a card. A click on a side card brings it forward instead of opening it.
    const onClick = (e: MouseEvent) => {
      if (dragged) {
        e.preventDefault();
        e.stopPropagation();
        dragged = false;
        return;
      }
      const li = (e.target as HTMLElement).closest("li");
      const i = li ? cards.indexOf(li) : -1;
      if (i >= 0 && i !== centre) {
        e.preventDefault();
        goToIndex(i);
      }
    };
    vp.addEventListener("click", onClick, true);

    // Trackpad or shift+wheel sideways moves the row; vertical wheel stays with the page.
    let wheelEnd = 0;
    const onWheel = (e: WheelEvent) => {
      const dx =
        Math.abs(e.deltaX) > Math.abs(e.deltaY)
          ? e.deltaX
          : e.shiftKey
            ? e.deltaY
            : 0;
      if (!dx) return;
      e.preventDefault();
      tween?.kill();
      state.x -= dx;
      render();
      window.clearTimeout(wheelEnd);
      wheelEnd = window.setTimeout(() => goTo(snapX(state.x)), 160);
    };
    vp.addEventListener("wheel", onWheel, { passive: false });

    // Tabbing to a card brings it to the middle.
    const onFocus = (e: FocusEvent) => {
      const li = (e.target as HTMLElement).closest("li");
      const i = li ? cards.indexOf(li) : -1;
      if (i >= 0 && i !== centre) goToIndex(i);
    };
    vp.addEventListener("focusin", onFocus);

    // The card in the middle tilts toward the cursor.
    const tiltOff: (() => void)[] = [];
    if (!reduced && window.matchMedia("(pointer: fine)").matches) {
      cards.forEach((li, i) => {
        const card = li.querySelector<HTMLElement>("[data-tilt]");
        if (!card) return;
        const rx = gsap.quickTo(card, "rotateX", {
          duration: 0.5,
          ease: "power3",
        });
        const ry = gsap.quickTo(card, "rotateY", {
          duration: 0.5,
          ease: "power3",
        });
        const move = (e: PointerEvent) => {
          if (dragging || i !== centre) return;
          const r = card.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - 0.5) * 12);
          rx(-((e.clientY - r.top) / r.height - 0.5) * 10);
        };
        const leave = () => {
          rx(0);
          ry(0);
        };
        card.addEventListener("pointermove", move);
        card.addEventListener("pointerleave", leave);
        tiltOff.push(() => {
          card.removeEventListener("pointermove", move);
          card.removeEventListener("pointerleave", leave);
        });
      });
    }

    const onResize = () => {
      const index = Math.round(state.x / (spacing || 1));
      measure();
      state.x = index * spacing;
      gsap.set(proxy, { x: state.x });
      render();
    };
    measure();
    render();
    window.addEventListener("resize", onResize);

    return () => {
      tween?.kill();
      drag.kill();
      vp.removeEventListener("click", onClick, true);
      vp.removeEventListener("wheel", onWheel);
      vp.removeEventListener("focusin", onFocus);
      window.removeEventListener("resize", onResize);
      window.clearTimeout(wheelEnd);
      tiltOff.forEach((f) => f());
    };
  }, [n]);

  return (
    <section
      id="work"
      className="relative scroll-mt-16 overflow-hidden py-24 sm:py-32"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <SectionLabel index={3}>Work</SectionLabel>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
          <h2
            data-reveal="scroll"
            className="font-display text-[clamp(2.25rem,5vw,4.25rem)] leading-[0.95] text-ink"
          >
            Selected work
          </h2>
          <div className="flex items-center gap-3">
            <p className="font-mono text-sm text-ink" aria-live="polite">
              {String(current + 1).padStart(2, "0")}
              <span className="text-muted">
                {" "}
                / {String(n).padStart(2, "0")}
              </span>
            </p>
            {/* The arrows point the way the row moves, which is what the buttons do. */}
            <button
              type="button"
              onClick={() => api.current.step(-1)}
              aria-controls="work-list"
              aria-label="Previous project"
              className="inline-flex h-12 w-12 items-center justify-center rounded-xs border border-ink text-lg text-ink transition-colors hover:bg-ink hover:text-paper active:translate-y-px"
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              onClick={() => api.current.step(1)}
              aria-controls="work-list"
              aria-label="Next project"
              className="inline-flex h-12 w-12 items-center justify-center rounded-xs border border-ink text-lg text-ink transition-colors hover:bg-ink hover:text-paper active:translate-y-px"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </div>

      <div
        ref={viewport}
        className="mt-12 cursor-grab touch-pan-y select-none py-8 perspective-[1600px]"
      >
        {/* All cards share one grid cell, so every card is as tall as the tallest one; transforms spread them out.
            In a 3D scene the list's own box sits in front of the cards pushed back, so only the cards take the pointer. */}
        <ol
          id="work-list"
          ref={track}
          aria-label="Projects"
          className="pointer-events-none grid justify-items-center transform-3d"
        >
          {projects.map((p, i) => (
            <Card key={p.title} project={p} index={i} />
          ))}
        </ol>
      </div>

      <p className="mx-auto mt-2 max-w-7xl px-5 text-center font-mono text-sm text-muted sm:px-8">
        <span className="pointer-coarse:hidden">
          Drag the cards or click one to bring it forward. It loops.
        </span>
        <span className="pointer-fine:hidden">
          Swipe the cards or tap one to bring it forward. It loops.
        </span>
      </p>
    </section>
  );
}

function Card({ project: p, index }: { project: Project; index: number }) {
  return (
    <li className="pointer-events-auto w-[min(80vw,24rem)] [grid-area:1/1] transform-3d sm:w-md lg:w-136">
      <a
        href={p.url}
        target="_blank"
        rel="noopener noreferrer"
        data-tilt
        draggable={false}
        className="group relative flex h-full flex-col border border-ink bg-paper transform-3d"
      >
        {/* The whole screenshot, at its own proportions: nothing is cropped. */}
        <div className="overflow-hidden border-b border-ink bg-line">
          <img
            src={p.image}
            width={projectImageSize.width}
            height={projectImageSize.height}
            alt={`Screenshot of ${p.title}`}
            loading="lazy"
            decoding="async"
            draggable={false}
            style={{
              aspectRatio: `${projectImageSize.width} / ${projectImageSize.height}`,
            }}
            className="pointer-events-none w-full object-cover transition-[scale] duration-700 ease-out group-hover:scale-[1.03]"
          />
        </div>
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="text-xl font-semibold text-ink sm:text-2xl">
              {p.title}
            </h3>
            <span className="font-mono text-sm text-muted">
              {String(index + 1).padStart(2, "0")}
            </span>
          </div>
          <p className="mt-3 text-base leading-relaxed text-ink">
            {p.description}
          </p>
          <p className="mt-4 font-mono text-[13px] leading-relaxed text-muted">
            {p.tech.join(" / ")}
          </p>
          <span className="mt-auto inline-flex min-h-11 items-center gap-2 pt-4 text-base font-semibold text-signal">
            Open live site <span aria-hidden="true">↗</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </span>
        </div>
        <span
          aria-hidden="true"
          className="absolute -right-px -top-px h-4 w-4 bg-signal"
        />
        {/* Cards further from the middle fade toward the page color, so the front card reads first. */}
        <span
          data-shade
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-paper opacity-0"
        />
      </a>
    </li>
  );
}
