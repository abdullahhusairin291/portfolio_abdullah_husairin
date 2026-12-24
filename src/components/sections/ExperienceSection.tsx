import { experiences } from "#/data/portfolio";
import { SectionLabel } from "../ui/SectionLabel";

export function ExperienceSection() {
  return (
    <section id="experience" className="relative scroll-mt-16 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionLabel index={2}>Experience</SectionLabel>
        <h2
          data-reveal="scroll"
          className="font-display mt-6 max-w-[14ch] text-[clamp(2.25rem,5vw,4.25rem)] leading-[0.95] text-ink"
        >
          Where I've shipped.
        </h2>

        {/* Column 5 stays empty on wide screens: the 3D robot is centred on this marker. */}
        <div aria-hidden="true" className="mt-16 hidden grid-cols-12 gap-8 lg:grid">
          <div id="robot-experience" className="col-start-5 h-px" />
        </div>
        <ol className="border-t border-ink max-lg:mt-16">
          {experiences.map((exp) => (
            <li key={exp.company} className="grid gap-6 border-b border-line py-12 lg:grid-cols-12 lg:gap-8 lg:py-16">
              <div className="lg:col-span-4">
                <div className="lg:sticky lg:top-28">
                  <p className="font-display text-[clamp(2.5rem,3.6vw,3.75rem)] leading-none text-ink">
                    {exp.start}
                    <span className="text-signal">/</span>
                    <span className="text-muted">{exp.end}</span>
                  </p>
                  <p className="mt-4 font-mono text-sm text-muted">{exp.company}</p>
                </div>
              </div>
              <div className="lg:col-span-7 lg:col-start-6">
                <h3 className="text-2xl font-semibold text-ink sm:text-3xl">{exp.position}</h3>
                {exp.note && <p className="mt-2 text-base text-muted">{exp.note}</p>}
                <ul className="mt-8 space-y-5">
                  {exp.achievements.map((a) => (
                    <li key={a.slice(0, 32)} className="flex gap-4 text-base leading-relaxed text-ink sm:text-lg">
                      <span aria-hidden="true" className="voxel mt-[0.55em] text-[0.7rem] text-ink" />
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
