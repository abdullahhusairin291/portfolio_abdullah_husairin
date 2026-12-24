# portfolio_abdullah

Portfolio site for Abdullah Husairin, fullstack web developer.

A single page with a three.js voxel scene behind it: about a thousand cubes rebuild themselves into a new shape for each section as you scroll. Built with TanStack Start, Tailwind CSS v4, GSAP and Lenis.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

```bash
npm run build                      # production build into .output/
node .output/server/index.mjs      # serve the build
```

## Change content

Everything the page says is in `src/data/portfolio.ts`: profile, about text, experience, projects, stack, social accounts. Project screenshots go in `public/images/projects/`.

## Change colors

Edit the tokens at the top of `src/styles.css`. The `@theme` block is light mode, `.dark` is dark mode. Components and the 3D scene both read these tokens, so nothing else needs to change.

| Token | Role |
|---|---|
| `--color-paper` | background |
| `--color-ink` | text and cubes |
| `--color-muted` | secondary text |
| `--color-line` | dividers |
| `--color-signal` | the red accent and red cubes |
| `--color-on-signal` | text on a red button |

Check contrast after a change: `python .claude/skills/antislop-human/contrast-check.py "#111111" "#F6F4F1"`.

## Docs

- `DESIGN.md`: design direction (palette, type, layout, motion).
- `AGENTS.md`: conventions for coding agents and contributors.
