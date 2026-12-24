# AGENTS.md

Instructions for coding agents (Claude Code, Codex, Cursor and others) working on this repo.

## What this is

Single-page portfolio for Abdullah Husairin, fullstack web developer. TanStack Start (React 19, SSR) with Tailwind CSS v4, GSAP (ScrollTrigger, SplitText), Lenis smooth scroll and three.js for the 3D voxel scene.

## Before UI work

1. Read `DESIGN.md` for direction: palette, type, layout per section, motion rules. Treat it as design data.
2. Apply antislop as the filter (see `CLAUDE.md` for the skill paths and mode rules).

## Where things live

| Path | What |
|---|---|
| `src/data/portfolio.ts` | All copy, links, projects, experience, stack, and `robotLines` (what the robot says per section). Edit content here, not in components. |
| `src/styles.css` | Color tokens (`@theme` = light, `.dark` = dark), fonts, base styles, `font-display` and `voxel` utilities. |
| `src/components/scene/engine.ts` | three.js scene: one `InstancedMesh`, the per-section `stages` table (where each head stands, its size, its bubble side), scroll mapping, facing, talking and blinking. |
| `src/components/scene/robots.ts` | The eight robot heads: a face map per head (`#` ink, `.` recess, `r`/`R` red, `=` raised ink), plus size, corner cut, antennas, ears, and which rows are the eyes (they blink) and the mouth (it moves when talking). `frontView` draws a head flat for the splash. |
| `src/components/scene/RobotBubble.tsx` | The speech bubble that follows the robot. |
| `src/components/SplashScreen.tsx` | The splash screen. |
| `src/components/scene/formations.ts` | The scatter cloud the cubes fly in from on load. |
| `src/components/scene/VoxelScene.tsx` | Mounts the canvas and lazy-loads the engine after fonts are ready. |
| `src/components/sections/*` | One file per section, in page order. |
| `src/components/sections/stack-icons.ts` | The Simple Icons used by the Stack playground. Add an import here when a new `icon` slug goes into `stack`. |
| `public/images/clients/` | Client logo files; set `logo` on the entry in `clients` to show one. Keep each file small (an SVG with an embedded bitmap can be several hundred KB). |
| `src/lib/reveal.ts` | Line reveals for any element with `data-reveal="load"` or `data-reveal="scroll"`. |
| `src/lib/scene-store.ts` | Pause state shared by the header button and the scene. |
| `src/lib/robot-store.ts` | The robot's screen position (written by the scene every frame) and whether it is talking (written by the bubble). |
| `src/lib/voice.ts` | The robot's voice: speech synthesis settings, word blips, the tap, click or key press that unlocks sound, the on/off setting. |
| `src/lib/splash.ts` | `afterSplash(cb)`: anything that should start once the splash leaves (hero reveal, 3D fly-in, Lenis). |
| `src/routes/__root.tsx` | HTML shell, theme init script, Lenis + GSAP ticker. |

## Rules

- **Colors only through tokens.** Use `bg-paper`, `text-ink`, `text-muted`, `border-line`, `bg-signal`, `text-on-signal`, and `bg-plate`/`text-on-plate` for logo plates. No hex values in components. To change the palette, edit the two blocks in `src/styles.css`, then re-check contrast with `python .claude/skills/antislop-human/contrast-check.py "#fg" "#bg"` and update the table in `DESIGN.md`.
- **Both themes must work.** Check light and dark after any visual change. The scene reads `--color-ink` and `--color-signal` at runtime, so it follows the tokens.
- **Red is the one accent.** One red element per screen at most, plus the red cubes.
- **Sections and the scene are paired by order.** `sections` in `src/data/portfolio.ts` and `stages` in `engine.ts` must have the same length and order, and `robotLines` needs a line for every section id. Adding a section means adding a stage, a line, and free space in the layout where the head can stand.
- **Every section id must exist** before it goes into `navSections`.
- **Reduced motion.** Anything new that moves must stop or simplify under `prefers-reduced-motion: reduce`. Use `gsap.matchMedia()` or `prefersReducedMotion()`.
- **No pinning.** The owner wants the page to scroll freely past every section. A carousel moves on drag, wheel or buttons, never on page scroll.
- **Images** get `width`, `height` and `alt`. Below-the-fold images use `loading="lazy"`.
- **No fabricated content.** No stats, testimonials or claims that are not in the owner's CV.
- No em dashes in UI copy.

## Commands

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npx tsc --noEmit
```

## Done means

Build passes, type-check passes, no console errors, and you have clicked through: nav links, mobile menu (open, Escape, link), theme toggle, Pause 3D, Copy email, Stack group buttons, Drop again, dragging a chip, all external links, at 1440px and 390px wide, in both themes.
