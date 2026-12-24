import { useState } from "react";
import { profile } from "#/data/portfolio";
import { SectionLabel } from "../ui/SectionLabel";

export function ContactSection() {
  const [copy, setCopy] = useState<"idle" | "done" | "failed">("idle");

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopy("done");
    } catch {
      setCopy("failed");
    }
    window.setTimeout(() => setCopy("idle"), 2500);
  };

  return (
    <section
      id="contact"
      className="relative flex min-h-svh scroll-mt-16 flex-col justify-center py-24 sm:py-32"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <SectionLabel index={7}>Contact</SectionLabel>
        <h2
          data-reveal="scroll"
          className="font-display mt-6 max-w-[18ch] text-[clamp(2.25rem,5vw,4.25rem)] leading-[0.95] text-ink"
        >
          Open to fullstack roles and freelance builds.
        </h2>

        <a
          href={`mailto:${profile.email}`}
          className="font-display mt-14 block break-all text-[clamp(1.6rem,5.7vw,5.75rem)] leading-none text-signal decoration-4 underline-offset-[0.12em] hover:underline sm:break-normal"
        >
          {profile.email}
        </a>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
          <button
            type="button"
            onClick={copyEmail}
            className="inline-flex min-h-11 items-center rounded-xs border border-ink px-4 font-mono text-sm text-ink transition-colors hover:bg-ink hover:text-paper active:translate-y-px"
          >
            Copy email
          </button>
          <span role="status" className="font-mono text-sm text-muted">
            {copy === "done" && "Copied to clipboard."}
            {copy === "failed" &&
              "Could not copy. Select the address above instead."}
          </span>
        </div>

        <ul className="mt-16 grid gap-6 border-t border-ink pt-8 font-mono text-sm sm:grid-cols-3">
          <li>
            <span className="block text-muted">LinkedIn</span>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center text-base text-ink underline underline-offset-4 hover:text-signal"
            >
              in/abdullah-husairin
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
          <li>
            <span className="block text-muted">GitHub</span>
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center text-base text-ink underline underline-offset-4 hover:text-signal"
            >
              abdullahhusairin291
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
          <li>
            <span className="block text-muted">Phone</span>
            <a
              href={profile.phone.href}
              className="inline-flex min-h-11 items-center text-base text-ink underline underline-offset-4 hover:text-signal"
            >
              {profile.phone.label}
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
