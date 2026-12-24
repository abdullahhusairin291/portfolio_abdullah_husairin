import { profile } from "#/data/portfolio";

export function HeroSection() {
  return (
    <section
      id="top"
      className="relative flex min-h-svh flex-col justify-end pb-14 pt-28 sm:pb-20"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <p className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-sm text-muted">
          <span aria-hidden="true" className="voxel text-signal" />
          {profile.role}, since {profile.since}
        </p>

        <h1
          data-reveal="load"
          className="font-display max-w-[11ch] text-[clamp(3.25rem,10.5vw,9.5rem)] leading-[0.88] text-ink lg:max-w-[9ch]"
        >
          {profile.name}
        </h1>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <p className="max-w-xl text-lg leading-relaxed text-ink sm:text-xl lg:col-span-6">
            I build web apps from the screen down to the database, mostly in
            React, Next.js and Spring Boot. Computer Science, Cum Laude,
            Universitas Ibn Khaldun Bogor.
          </p>

          <div className="flex flex-wrap items-start gap-3 lg:col-span-6 lg:justify-end lg:self-end">
            <a
              href="#work"
              className="inline-flex min-h-12 items-center rounded-xs bg-signal px-6 text-base font-semibold text-on-signal transition-[transform,background-color] hover:bg-ink hover:text-paper active:translate-y-px"
            >
              See the work
            </a>
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex min-h-12 items-center rounded-xs border border-ink px-6 text-base font-semibold text-ink transition-colors hover:bg-ink hover:text-paper active:translate-y-px"
            >
              Email me
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
