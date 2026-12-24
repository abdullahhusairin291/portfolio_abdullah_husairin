import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { about, profile } from "#/data/portfolio";
import { prefersReducedMotion } from "#/lib/scene-store";
import { SectionLabel } from "../ui/SectionLabel";

const SPOT = 120;

export function AboutSection() {
  return (
    <section id="about" className="relative scroll-mt-16 py-24 sm:py-36">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-8">
        <figure className="relative self-start lg:col-span-4">
          <PhotoSpotlight />
          <span
            aria-hidden="true"
            className="absolute -bottom-3 -right-3 h-12 w-12 bg-signal"
          />
        </figure>

        {/* Columns 5 and 6 stay empty on wide screens: the 3D robot stands in this gap. */}
        <div
          id="robot-about"
          aria-hidden="true"
          className="hidden h-px lg:col-span-2 lg:col-start-5 lg:block"
        />

        <div className="lg:col-span-6 lg:col-start-7 lg:pt-10">
          <SectionLabel index={1}>About</SectionLabel>
          <h2
            data-reveal="scroll"
            className="font-display mt-6 text-[clamp(2.25rem,5vw,4.25rem)] leading-[0.95] text-ink"
          >
            From the interface down to the database.
          </h2>
          <div className="mt-10 space-y-5 text-lg leading-relaxed text-ink">
            {about.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 font-mono text-sm">
            <li>
              <a
                className="inline-flex min-h-11 items-center text-ink underline underline-offset-4 hover:text-signal"
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
            <li>
              <a
                className="inline-flex min-h-11 items-center text-ink underline underline-offset-4 hover:text-signal"
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

// The portrait stays black and white; a round spot of color follows the pointer over it.
// Two copies of the same file (one download): the color copy on top is masked to a circle at the pointer.
// On touch screens the spot appears where the finger lands and fades shortly after.
function PhotoSpotlight() {
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const reduced = prefersReducedMotion();
    const d = reduced ? 0 : 0.35;
    const toX = gsap.quickTo(el, "--x", { duration: d, ease: "power3.out", unit: "px" });
    const toY = gsap.quickTo(el, "--y", { duration: d, ease: "power3.out", unit: "px" });
    let fade = 0;

    const at = (e: PointerEvent, jump: boolean) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (jump) gsap.set(el, { "--x": `${x}px`, "--y": `${y}px` });
      else {
        toX(x);
        toY(y);
      }
    };
    const grow = () => gsap.to(el, { "--r": `${SPOT}px`, duration: reduced ? 0 : 0.45, ease: "power3.out", overwrite: "auto" });
    const shrink = () => gsap.to(el, { "--r": "0px", duration: reduced ? 0 : 0.5, ease: "power3.inOut", overwrite: "auto" });

    const enter = (e: PointerEvent) => {
      window.clearTimeout(fade);
      at(e, true);
      grow();
    };
    const move = (e: PointerEvent) => at(e, false);
    const leave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") shrink();
      else fade = window.setTimeout(shrink, 1200);
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") enter(e);
    };

    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointerup", leave);
    el.addEventListener("pointerdown", down);
    return () => {
      window.clearTimeout(fade);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointerup", leave);
      el.removeEventListener("pointerdown", down);
    };
  }, []);

  const mask = "radial-gradient(circle at var(--x) var(--y), #000 calc(var(--r) * 0.72), transparent var(--r))";

  return (
    <div
      ref={frame}
      className="relative aspect-4/5 overflow-hidden bg-line [--r:0px] [--x:50%] [--y:40%]"
    >
      <img
        src={profile.photo.src}
        width={profile.photo.width}
        height={profile.photo.height}
        alt="Abdullah Husairin in a dark suit and black tie"
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover grayscale"
      />
      <img
        src={profile.photo.src}
        width={profile.photo.width}
        height={profile.photo.height}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        style={{ maskImage: mask, WebkitMaskImage: mask }}
      />
    </div>
  );
}
