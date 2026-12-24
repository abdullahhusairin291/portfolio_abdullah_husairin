import { useState } from "react";
import { accounts } from "#/data/portfolio";
import { SectionLabel } from "../ui/SectionLabel";

// Desktop: the accounts are a fanned hand of cards. Hovering or focusing one lifts it to the front
// and the rest spread away from it. Phones: a sideways swipe row of the same cards.
export function SocialSection() {
  const [active, setActive] = useState<number | null>(null);
  const n = accounts.length;

  const pose = (i: number) => {
    const o = i - (n - 1) / 2;
    if (active === null) {
      return { x: o * 200, y: Math.abs(o) * 22, r: o * 6, ry: o * -8, z: 0 };
    }
    const d = i - active;
    if (d === 0) return { x: o * 200, y: -40, r: 0, ry: 0, z: 80 };
    return {
      x: o * 200 + Math.sign(d) * 70,
      y: Math.abs(o) * 22 + 16,
      r: o * 7,
      ry: o * -10,
      z: -40,
    };
  };

  return (
    <section
      id="social"
      className="relative scroll-mt-16 overflow-hidden py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionLabel index={6}>Social</SectionLabel>
            <h2
              data-reveal="scroll"
              className="font-display mt-6 text-[clamp(2.25rem,5vw,4.25rem)] leading-[0.95] text-ink"
            >
              Accounts I've run
            </h2>
          </div>
          <p className="max-w-md text-lg leading-relaxed text-ink lg:col-span-4 lg:col-start-9 lg:self-end">
            Content planning, short-form video and weekly reports, next to the
            web work.
          </p>
        </div>

        <ul
          className="-mx-5 mt-14 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-6 sm:-mx-8 sm:px-8 lg:relative lg:mx-0 lg:mt-20 lg:block lg:h-135 lg:overflow-visible lg:px-0 lg:perspective-[1600px]"
          onPointerLeave={() => setActive(null)}
        >
          {accounts.map((a, i) => {
            const p = pose(i);
            return (
              <li
                key={a.title}
                className="w-[78%] shrink-0 snap-center sm:w-[46%] lg:absolute lg:left-1/2 lg:top-6 lg:-ml-42 lg:w-84 lg:transition-transform lg:duration-500 lg:ease-[cubic-bezier(.2,.8,.2,1)] lg:transform-[translate3d(var(--x),var(--y),var(--z))_rotate(var(--r))_rotateY(var(--ry))]"
                style={
                  {
                    "--x": `${p.x}px`,
                    "--y": `${p.y}px`,
                    "--z": `${p.z}px`,
                    "--r": `${p.r}deg`,
                    "--ry": `${p.ry}deg`,
                    zIndex:
                      active === i
                        ? 20
                        : 10 - Math.abs(Math.round(i - (n - 1) / 2)),
                  } as React.CSSProperties
                }
              >
                <a
                  href={a.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onPointerEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  className="group block border border-ink bg-paper"
                >
                  <div className="flex items-center justify-between border-b border-ink px-4 py-3 font-mono text-sm text-ink">
                    <span>{a.platform}</span>
                    <span className="text-muted">0{i + 1}</span>
                  </div>
                  <div className="overflow-hidden bg-line">
                    <img
                      src={a.image.src}
                      width={a.image.width}
                      height={a.image.height}
                      alt={`${a.title} ${a.platform} profile`}
                      loading="lazy"
                      decoding="async"
                      className="aspect-4/3 w-full object-cover object-top grayscale transition-[filter,scale] duration-500 ease-out group-hover:scale-[1.03] group-hover:grayscale-0 group-focus-visible:grayscale-0"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-xl font-semibold text-ink">{a.title}</p>
                    <p className="mt-1 text-base text-muted">{a.role}</p>
                    <p className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-signal">
                      Open on {a.platform} <span aria-hidden="true">↗</span>
                      <span className="sr-only"> (opens in a new tab)</span>
                    </p>
                  </div>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
