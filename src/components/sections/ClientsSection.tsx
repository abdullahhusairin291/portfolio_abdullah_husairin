import { clients } from "#/data/portfolio";
import { SectionLabel } from "../ui/SectionLabel";

// A ruled sheet of logos: each cell holds the logo on a white plate, with the name and the work below it.
export function ClientsSection() {
  return (
    <section id="clients" className="relative scroll-mt-16 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Text keeps to the left: the 3D robot stands to the right of the heading on wide screens. */}
        <div className="max-w-2xl">
          <SectionLabel index={4}>Clients</SectionLabel>
          <h2 data-reveal="scroll" className="font-display mt-6 text-[clamp(2.25rem,5vw,4.25rem)] leading-[0.95] text-ink">
            Who I've built for
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-ink">
            Employers and clients from the last three years: restaurants, a motorcycle dealership, local brands and a community.
          </p>
        </div>

        <ul className="mt-14 grid grid-cols-2 border-l border-t border-ink sm:grid-cols-3 lg:grid-cols-4">
          {clients.map((c) => {
            const body = (
              <>
                <span className="flex h-28 items-center justify-center bg-plate p-3 sm:h-32">
                  {c.logo ? (
                    <img
                      src={c.logo}
                      alt=""
                      width={240}
                      height={120}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain grayscale transition-[filter,scale] duration-500 ease-out group-hover:scale-105 group-hover:grayscale-0"
                    />
                  ) : (
                    <span className="font-display text-center text-lg leading-tight text-on-plate sm:text-xl">{c.name}</span>
                  )}
                </span>
                <span className="mt-4 block text-center text-base font-semibold text-ink">{c.name}</span>
                <span className="mt-1 block text-center font-mono text-[13px] text-muted">{c.note}</span>
              </>
            );
            return (
              <li key={c.name} className="group border-b border-r border-ink bg-paper">
                {c.url ? (
                  <a href={c.url} target="_blank" rel="noopener noreferrer" className="flex h-full flex-col p-4 sm:p-5">
                    {body}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <div className="flex h-full flex-col p-4 sm:p-5">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
