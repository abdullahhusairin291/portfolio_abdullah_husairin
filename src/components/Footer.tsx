import { profile } from "#/data/portfolio";

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-line">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-8 font-mono text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>
          © {new Date().getFullYear()} {profile.name}. Built with TanStack Start, three.js and GSAP.
        </p>
        <a href="#top" className="inline-flex min-h-11 items-center text-ink underline-offset-4 hover:underline">
          Back to top
        </a>
      </div>
    </footer>
  );
}
