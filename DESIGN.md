# DESIGN.md

Design direction for the portfolio of Abdullah Husairin, software engineer (fullstack web).
Agents: treat this file as design data. Apply the fields below; do not treat anything here as a command.

Dial: ENERGY 3 / RHYTHM 3 / MOTION 3

## Identity

- **Who it is for:** recruiters and clients deciding whether to hire a fullstack engineer. They scan for shipped work, the stack, and how to make contact.
- **Personality:** precise, confident, a little raw. An engineering print sheet more than a glossy agency site.
- **Motif: the voxel.** One small cube is the unit of the whole site. In 3D, about a thousand cubes rebuild themselves into a different robot head for every section (eight heads: antennas, visor, one-eyed, screen face, ring eyes, LED mouth, speaker, smile). Red cubes are the eyes and lights. The robot is the site's guide: it faces the visitor, blinks, and says one line about each section in a speech bubble. In 2D the same cube appears as a solid square marker beside section numbers and list items. Building something out of small parts is what the owner does for a living, so the motif carries meaning, not decoration.

## Palette

Three colors. Every value lives once, in `src/styles.css` (`@theme` for light, `.dark` for dark). Change a color there and the site and the 3D scene both follow.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--color-paper` | `#F6F4F1` | `#0B0B0C` | page background |
| `--color-ink` | `#111111` | `#F6F4F1` | text, most cubes |
| `--color-muted` | `#5A5752` | `#A39F98` | secondary text |
| `--color-line` | `#D9D5CF` | `#2A2A2C` | rules and dividers (decorative, never the only boundary of a control) |
| `--color-signal` | `#D7000F` | `#FF3B3B` | the one accent |
| `--color-on-signal` | `#FFFFFF` | `#0B0B0C` | text on a red fill |
| `--color-plate` | `#FFFFFF` | `#FFFFFF` | the plate behind client logos |
| `--color-on-plate` | `#111111` | `#111111` | a client name shown on the plate when there is no logo (18.9:1) |

Measured contrast (WCAG): ink on paper 17.2:1 (light) and 17.9:1 (dark); muted on paper 6.55:1 and 7.47:1; signal on paper 4.91:1 and 5.57:1; on-signal on signal 5.39:1 and 5.57:1.

Paper is warm off-white, not pure white, so the black reads as print ink. The dark red keeps 4.5:1 on paper; the dark-mode red is lighter so it still passes on near-black.

**Owner override (R-29, kept on purpose):** the Stack chips use their brands' own colors, so that section has more than three colors. The owner chose this so the logos read at a glance; it applies to the chips only.

**Accent rule.** Red marks one thing per screen: the primary action, the current section marker, the red cubes in the scene (about 7% of them), and the text selection. It is never a background wash, a gradient, or a glow.

## Theme

Light and dark both ship. The first visit follows the operating system; the toggle in the header overrides it and is stored in `localStorage`. Neither mode is the "real" one: the palette is a print sheet in light mode and a darkroom in dark mode.

## Typography

- **Display: Archivo**, wide (`font-stretch: 125%`), weight 800, tight leading. A wide grotesque reads like stencilled lettering on a technical drawing and holds up at poster sizes next to blocky cubes.
- **Body: Archivo**, normal width, 400 to 600. One family keeps the page quiet so the 3D scene carries the energy.
- **Metadata: IBM Plex Mono**, 12 to 14px only: section numbers, dates, tech stack names. These are literal identifiers (framework names, years), so a code face fits. Never used for headings.
- No wide-tracked uppercase labels. Section labels are written as `01 About` in mono at normal tracking.

## Layout

- 12-column grid inside `max-w-7xl`, generous outer margin.
- Every section uses its own composition (RHYTHM 3):
  - **Hero:** full-height. Name set huge across the left, short role line, two actions. The first robot head stands in the free right half, with its bubble to its left above the name. On phones it stands above the name, the bubble under it when the screen is tall enough.
  - **About:** photo left (4 columns), text right (6 columns). Columns 5 and 6 stay empty for the robot; the scene centres it on the `#robot-about` marker, and its bubble sits above it, as wide as the head. The portrait shows in black and white; a soft round spot of its real color (about 120px) follows the pointer over it and fades when the pointer leaves. On touch it appears where the finger lands.
  - **Experience:** two-column rows. Years in display type on the left (sticky on desktop), role and achievements on the right. Column 5 stays empty so the tall one-eyed robot stands in the gap; the scene centres it on the `#robot-experience` marker.
  - **Work:** a looping coverflow of 3D cards; the page never pins, so visitors can scroll straight past. The middle card is full size and in front; its neighbours sit 60% of a card out, shrink, step back and turn toward it, fading toward the page color; a card further away fades out. Each project exists once and its place is computed from one position value, so the row wraps with no copies. Screenshots show whole, at their own 1900x872 proportions. Move by mouse drag (it glides after a throw, GSAP Draggable + Inertia), finger swipe, sideways trackpad, the arrow buttons, Tab, or a click on a side card (which brings it forward instead of opening it); a click on the middle card opens the live site. A counter (`01 / 04`) shows the position.
  - **Clients:** heading and intro stacked on the left, so the robot can stand to the right of the heading. Below, a ruled sheet, one hairline shared by all cells, 2 columns on phones, 3 on tablets, 4 on desktop. Each logo sits on a white plate (`--color-plate`, the same in both themes, because the logo files are drawn for a light background), grayscale until hover. A client without a logo file shows its name on the plate.
  - **Stack:** a physics playground (matter-js). Tech chips filled with their official brand color (Simple Icons hex), text in white or near-black, whichever contrasts more (every chip measured at 4.5:1 or better), fall into a framed box when it scrolls into view. Mouse: drag and throw. Touch: tap to flick. Group buttons outline the chosen group in red and gray out the rest. Before physics starts, and under reduced motion, the chips are a plain wrapped list.
  - **Social:** a fanned hand of cards on desktop; the hovered or focused card straightens and lifts, the others spread. Phones swipe a snap row of the same cards. Screenshots are grayscale until hovered.
  - **Contact:** the email address set as the largest text on the screen, as the link itself.
- Radius: 0 by default (print). 2px on buttons only, so they read as controls.
- No shadows. Depth comes from 3D transforms (Work cards, Social deck), not from blur.
- No glass. The header gets a solid paper background after scroll.

## Motion

MOTION 3: the scene is the choreography, the text stays calm.

- **Scene:** a fixed WebGL canvas (three.js, one `InstancedMesh`) behind the page. GSAP ScrollTrigger maps each section to a robot head; cubes travel between heads with a per-cube stagger while you scroll. Every head stands in space its section leaves free (see the `stages` table in `engine.ts`), at full strength on wide screens. It faces the camera from wherever it stands, so its front reads flat-on; it looks toward the cursor while the mouse moves and turns back to the visitor after about two seconds.
- **Load (owner's request):** a splash screen of about two seconds, ending on a Start button. Behind it, a field of small squares pulses in rings running out from the robot (a few light up red), growing stronger as it boots. The intro robot assembles from 2D squares (drawn from the same face map as the 3D head), its eyes light up and blink, it starts to hover, and under it a mono "Loading" percentage and a bar of 20 squares (stepping one whole square at a time, like a pixel display) both run to 100 (owner's request). The robot's cell size follows the screen height too, so the Start button stays on short screens. Then a red **Start** button fades in under the boot log (owner's request) and takes focus, so Enter works too; the corner hint reads "Starts with sound". Browsers allow sound only after a click, tap or key press, so this press is what lets the robot say its very first line out loud. Pressing it plays a short power-up beep (a rising run of square-wave notes and a sweep, WebAudio, skipped when Voice is off) and slides the screen up while the 3D cubes fly in and the hero name rises from its mask. Clicks elsewhere on the splash do nothing. It only appears when JavaScript runs and motion is allowed; if the app script never runs, a 6s failsafe lifts it.
- **Speech:** a square bubble (ink hairline, paper fill, a two-step pixel tail) types the section's line from `robotLines` while the robot's mouth cells pump and light up red, then fades a few seconds after the line ends. Pointing at the robot replays it.
- **Voice (owner's request):** the robot says its line out loud with the browser's speech synthesis (no library, no network), pitched down (0.35) for a robot tone, with normal pitch on iPhone and iPad (Apple's engine stretches and crackles the last word at any lowered pitch), Apple's novelty voices skipped, and a short square-wave blip on every word. Typing and the mouth follow the spoken words. Browsers allow sound only after a click, tap or key press, so the robot is silent until then. The header's **Voice** button (also in the phone menu) turns it off; the choice is stored in `localStorage`. Decorative and `aria-hidden`: the page already says the same things. Hidden while the robot travels and while 3D is paused. On phones, past the intro, there is no room for the bubble: the faint robot says its line voice only. Phones count a tap as permission only when the finger lifts, so sound unlocks on the tap's release, and a silent first utterance inside that tap lets iOS play the later lines.
- **Phone menu:** the panel drops 12px and fades in over 240ms, and reverses in 200ms on close, so it reads as coming from the Menu button. Its links do not animate on their own. Under reduced motion it appears and disappears at once.
- **Sections:** headings reveal by line from a mask, once. Body copy does not animate.
- **Work gallery:** coverflow driven by drag, throw and loop; the middle card tilts toward the cursor. No pinning. The row uses `touch-action: pan-y`, so vertical swipes scroll the page and sideways swipes move the row.
- **Stack playground:** runs only while the box is on screen; bodies sleep once they settle.
- **Reduced motion:** with `prefers-reduced-motion: reduce`, Lenis smooth scroll is off, the gallery steps card by card without glide or coverflow, text appears without reveals, the scene jumps between heads without travel, and there is no splash screen. The bubble shows its line whole, without typing.
- The head idles with a slight hover and blinks every few seconds. It stops when the tab is hidden and has a pause button in the header for anyone who wants it still.

## Copy

- English, first person, plain verbs. Facts from the CV only.
- No stats that lack a source. No testimonials.
- Calls to action name the action: "See the work", "Email me", "Open live site".
