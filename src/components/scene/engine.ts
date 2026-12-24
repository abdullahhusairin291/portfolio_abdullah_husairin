import {
  BoxGeometry,
  Color,
  DirectionalLight,
  DynamicDrawUsage,
  Euler,
  Group,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  PerspectiveCamera,
  Quaternion,
  Scene,
  Vector3,
  WebGLRenderer,
} from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { sections } from "#/data/portfolio";
import { sceneStore } from "#/lib/scene-store";
import { robotStore, type Side } from "#/lib/robot-store";
import { afterSplash } from "#/lib/splash";
import { scatter } from "./formations";
import { heads, robot, type Formation } from "./robots";

gsap.registerPlugin(ScrollTrigger);

// Where a section's head stands on wide screens. Sizes are CSS pixels at a 1216px content width
// and shrink with narrower content or a shorter window, so the head keeps to the space the layout leaves it.
type Stage = {
  formation: Formation;
  // Horizontal centre as a fraction of the content column (the max-w-7xl box).
  cx: number;
  // Id of an element whose horizontal centre replaces `cx`: a gap the section's grid leaves empty for the head.
  anchor?: string;
  // Vertical centre as a fraction of the window height.
  vy: number;
  // Longest side of the head, antenna and ears included.
  size: number;
  // Which side of the head the speech bubble goes.
  side: Side;
};

type Place = { x: number; y: number; scale: number; opacity: number; px: number; py: number; w: number; h: number; talk: boolean };

const CELL = 0.135;
const CAMERA_Z = 14;
const REF_CONTENT = 1216;
const REF_HEIGHT = 770;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function readColor(name: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return new Color(v || fallback);
}

export function createScene(canvas: HTMLCanvasElement, reduced: boolean) {
  const wideQuery = window.matchMedia("(min-width: 1024px)");
  const count = wideQuery.matches ? 1000 : 560;

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, CAMERA_Z);

  scene.add(new HemisphereLight(0xffffff, 0x777777, 1.4));
  const key = new DirectionalLight(0xffffff, 2.6);
  key.position.set(5, 7, 9);
  scene.add(key);

  const outer = new Group();
  const inner = new Group();
  outer.add(inner);
  scene.add(outer);

  const geometry = new BoxGeometry(CELL * 0.86, CELL * 0.86, CELL * 0.86);
  const material = new MeshStandardMaterial({ roughness: 0.42, metalness: 0.08 });
  const mesh = new InstancedMesh(geometry, material, count);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  inner.add(mesh);

  // Per-cube randomness: travel delay, the direction it bows out while moving, and its tumble axis.
  const delay = new Float32Array(count);
  const bow = new Float32Array(count * 3);
  const axis: Vector3[] = [];
  for (let i = 0; i < count; i++) {
    const h = Math.sin(i * 12.9898) * 43758.5453;
    const r = h - Math.floor(h);
    delay[i] = r;
    const v = new Vector3(Math.sin(i * 1.7), Math.cos(i * 2.3), Math.sin(i * 3.1)).normalize();
    bow.set([v.x, v.y, v.z], i * 3);
    axis.push(new Vector3(Math.cos(i * 0.7), Math.sin(i * 1.3), Math.cos(i * 1.9)).normalize());
  }

  // Each head says which of its cubes are red (eyes, lights). A cube switches color halfway through its trip.
  let ink = readColor("--color-ink", "#111111");
  let signal = readColor("--color-signal", "#d7000f");
  const shown = new Int8Array(count).fill(-1);
  const paint = (i: number, red: number) => {
    if (shown[i] === red) return false;
    shown[i] = red;
    mesh.setColorAt(i, red ? signal : ink);
    return true;
  };
  const applyColors = () => {
    ink = readColor("--color-ink", "#111111");
    signal = readColor("--color-signal", "#d7000f");
    shown.fill(-1);
  };

  const origin = scatter(count);
  const head = (i: number) => robot(count, heads[i], CELL);
  // One robot head per section (see robots.ts), each standing in space its section leaves free.
  const stages: Stage[] = [
    { formation: head(0), cx: 0.84, vy: 0.42, size: 380, side: "left" },
    { formation: head(1), cx: 0.42, anchor: "robot-about", vy: 0.5, size: 230, side: "top" },
    { formation: head(2), cx: 0.37, anchor: "robot-experience", vy: 0.53, size: 330, side: "left" },
    { formation: head(3), cx: 0.67, vy: 0.25, size: 300, side: "right" },
    { formation: head(4), cx: 0.7, vy: 0.3, size: 250, side: "right" },
    { formation: head(5), cx: 0.69, vy: 0.3, size: 240, side: "right" },
    { formation: head(6), cx: 0.57, vy: 0.3, size: 230, side: "right" },
    { formation: head(7), cx: 0.885, vy: 0.31, size: 270, side: "left" },
  ];

  // Window and content-column metrics, refreshed on resize.
  const view = { vw: 1, vh: 1, cw: 1, left: 0, width: 1, perUnit: 1, heroText: 0 };
  const anchorX: (number | undefined)[] = stages.map(() => undefined);
  const measure = () => {
    view.vw = window.innerWidth;
    view.vh = window.innerHeight;
    view.cw = document.documentElement.clientWidth;
    const box = Math.min(view.cw, 1280);
    const pad = view.cw >= 640 ? 32 : 20;
    view.left = (view.cw - box) / 2 + pad;
    view.width = box - pad * 2;
    view.perUnit = view.vh / (2 * Math.tan((camera.fov * Math.PI) / 360) * CAMERA_Z);
    // Where the hero's text starts on the page: on phones the intro head must fit above it.
    const label = document.querySelector("#top p")?.getBoundingClientRect();
    view.heroText = label ? label.top + window.scrollY : view.vh;
    stages.forEach((st, i) => {
      const r = st.anchor ? document.getElementById(st.anchor)?.getBoundingClientRect() : undefined;
      anchorX[i] = r && r.width > 0 ? r.left + r.width / 2 : undefined;
    });
  };

  // Turns a stage into a position in the scene. Phones and tablets have no free column:
  // the intro head sits in the space above the name (with its bubble below it when there is room),
  // and later heads stay faint behind the text.
  const place = (i: number, wide: boolean): Place => {
    const st = stages[i];
    const b = st.formation.box;
    const bw = b.maxX - b.minX;
    const bh = b.maxY - b.minY;
    let px: number;
    let py: number;
    let size: number;
    let opacity = 1;
    let talk = true;
    const space = view.heroText - 88 - 16;
    if (wide) {
      size = st.size * Math.min(1, view.width / REF_CONTENT, view.vh / REF_HEIGHT);
      px = anchorX[i] ?? view.left + st.cx * view.width;
      py = st.vy * view.vh;
    } else if (i === 0 && space >= 120) {
      talk = space >= 300;
      size = Math.min(view.cw * 0.6, 280, talk ? space - 84 : space);
      px = view.cw / 2;
      py = 88 + size / 2;
    } else {
      talk = false;
      size = Math.min(view.cw * 0.7, 300);
      px = view.cw / 2;
      py = view.vh * 0.3;
      opacity = 0.2;
    }
    const scale = size / view.perUnit / Math.max(bw, bh);
    const mx = ((b.minX + b.maxX) / 2) * scale;
    const my = ((b.minY + b.maxY) / 2) * scale;
    return {
      x: (px - view.vw / 2) / view.perUnit - mx,
      y: (view.vh / 2 - py) / view.perUnit - my,
      scale,
      opacity,
      px,
      py,
      w: bw * scale * view.perUnit,
      h: bh * scale * view.perUnit,
      talk,
    };
  };

  const resize = () => {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    measure();
  };
  resize();
  window.addEventListener("resize", resize);

  // Scroll: each section after the first adds 0..1 as it enters, so `target` runs 0..stages-1.
  const progress = new Array(sections.length).fill(0);
  const triggers = sections.slice(1).map((s, idx) => {
    const el = document.getElementById(s.id);
    if (!el) return null;
    return ScrollTrigger.create({
      trigger: el,
      start: "top 85%",
      end: "top 20%",
      onUpdate: (self) => {
        progress[idx + 1] = self.progress;
      },
      onRefresh: (self) => {
        progress[idx + 1] = self.progress;
      },
    });
  });
  ScrollTrigger.addEventListener("refresh", measure);
  ScrollTrigger.sort();
  ScrollTrigger.refresh();

  // The fly-in waits for the splash screen to start leaving.
  const intro = { p: reduced ? 1 : 0 };
  const introTween = reduced ? null : gsap.to(intro, { p: 1, duration: 2.2, ease: "none", paused: true });
  const offSplash = afterSplash(() => introTween?.play());

  // The head looks toward the cursor while it moves, then turns back to face the visitor.
  const pointer = { x: 0, y: 0, at: -1e9 };
  const onPointer = (e: PointerEvent) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.at = performance.now();
  };
  window.addEventListener("pointermove", onPointer, { passive: true });

  const observer = new MutationObserver(applyColors);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

  const m = new Matrix4();
  const q = new Quaternion();
  const e = new Euler();
  const pos = new Vector3();
  const size = new Vector3(1, 1, 1);
  let fill = 1;
  const last = stages.length - 1;
  let smooth = 0;
  let clock = 0;
  let voice = 0;
  let nextBlink = 2.5;
  const lean = { x: 0, y: 0 };
  let frame = 0;

  const tick = () => {
    frame = requestAnimationFrame(tick);
    const paused = sceneStore.paused;
    const still = paused || reduced;
    const target = progress.reduce((a, b) => a + b, 0);
    smooth = reduced ? Math.round(target) : lerp(smooth, target, 0.09);

    const from = Math.min(Math.floor(smooth), last);
    const to = Math.min(from + 1, last);
    const t = smooth - from;
    const wide = wideQuery.matches;
    const A = place(from, wide);
    const B = place(to, wide);
    const gt = easeInOut(t);

    const px = lerp(A.px, B.px, gt);
    const py = lerp(A.py, B.py, gt);
    const bob = still ? 0 : Math.sin(clock * 1.6) * 0.035;
    outer.position.x = lerp(A.x, B.x, gt);
    outer.position.y = lerp(A.y, B.y, gt) + bob;
    outer.scale.setScalar(lerp(A.scale, B.scale, gt));
    canvas.style.opacity = String(lerp(A.opacity, B.opacity, gt));

    // Facing the camera from wherever the head stands, so its front is seen flat-on and not from the side.
    const wx = (px - view.vw / 2) / view.perUnit;
    const wy = (view.vh / 2 - py) / view.perUnit;
    const faceY = Math.atan2(-wx, CAMERA_Z);
    const faceX = Math.atan2(wy, CAMERA_Z);

    if (!still) {
      clock += 1 / 60;
      const active = performance.now() - pointer.at < 1800;
      const dx = active ? clamp((pointer.x - px) / (view.vw / 2), -1, 1) : 0;
      const dy = active ? clamp((pointer.y - py) / (view.vh / 2), -1, 1) : 0;
      lean.x = lerp(lean.x, dy * 0.28, 0.05);
      lean.y = lerp(lean.y, dx * 0.45, 0.05);
    }
    outer.rotation.x = faceX + lean.x;
    inner.rotation.y = faceY + lean.y;

    // Talking and blinking happen only once the head has fully formed.
    const near = Math.round(smooth);
    const settled = intro.p >= 1 && Math.abs(smooth - target) < 0.02 && Math.abs(smooth - near) < 0.02;
    voice = lerp(voice, settled && robotStore.talking && !still ? 1 : 0, 0.2);
    // With sound, the mouth opens on each spoken word and closes between words.
    robotStore.pulse *= 0.9;
    const loud = robotStore.speaking ? 0.25 + 0.75 * robotStore.pulse : 1;
    let blink = false;
    if (settled && !still) {
      if (clock > nextBlink) blink = clock < nextBlink + 0.13;
      if (clock > nextBlink + 0.13) nextBlink = clock + 2.5 + Math.random() * 3;
    }
    const cur = stages[near].formation;
    // A formed head closes up its gaps a little: seen flat-on, lined-up gaps would show the page through it.
    fill = lerp(fill, settled ? 1.08 : 1, 0.08);

    const fa = stages[from].formation.pos;
    const fb = stages[to].formation.pos;
    const ra = stages[from].formation.red;
    const rb = stages[to].formation.red;
    let recolored = false;
    for (let i = 0; i < count; i++) {
      const k = i * 3;
      const lt = easeInOut(clamp01((t - delay[i] * 0.4) / 0.6));
      const arc = Math.sin(Math.PI * lt) * 1.4;
      let x = fa[k] + (fb[k] - fa[k]) * lt + bow[k] * arc;
      let y = fa[k + 1] + (fb[k + 1] - fa[k + 1]) * lt + bow[k + 1] * arc;
      let z = fa[k + 2] + (fb[k + 2] - fa[k + 2]) * lt + bow[k + 2] * arc;

      let spin = Math.sin(Math.PI * lt) * Math.PI * 0.75;
      if (intro.p < 1) {
        const ip = easeOut(clamp01((intro.p - delay[i] * 0.45) / 0.55));
        x = origin[k] + (x - origin[k]) * ip;
        y = origin[k + 1] + (y - origin[k + 1]) * ip;
        z = origin[k + 2] + (z - origin[k + 2]) * ip;
        spin += (1 - ip) * Math.PI * 2;
      }

      let red = lt < 0.5 ? ra[i] : rb[i];
      const part = cur.part[i];
      // Mouth: each column pumps in and out like a level meter and lights up on the peaks.
      if (part === 1 && voice > 0.02) {
        const level = voice * loud * (0.5 + 0.5 * Math.sin(clock * 21 + x * 31 + Math.sin(clock * 7 + x * 13) * 2));
        z += level * CELL * 1.3;
        if (level > 0.5) red = 1;
      }

      if (paint(i, red)) recolored = true;
      pos.set(x, y, z);
      e.set(axis[i].x * spin, axis[i].y * spin, axis[i].z * spin);
      q.setFromEuler(e);
      // The back wall closes completely, so gaps that line up front to back show the head's inside, not the page.
      const f = part === 3 ? fill * (1 + (fill - 1) * 1.6) : fill;
      size.set(f, blink && part === 2 ? 0.15 : f, f);
      m.compose(pos, q, size);
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (recolored && mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    renderer.render(scene, camera);

    const P = near === from ? A : B;
    robotStore.publish({
      stage: near,
      settled,
      x: P.px - P.w / 2,
      y: P.py - P.h / 2,
      w: P.w,
      h: P.h,
      side: wide ? stages[near].side : "bottom",
      canTalk: P.talk,
    });
  };
  tick();

  return () => {
    cancelAnimationFrame(frame);
    introTween?.kill();
    offSplash();
    triggers.forEach((tr) => tr?.kill());
    ScrollTrigger.removeEventListener("refresh", measure);
    observer.disconnect();
    window.removeEventListener("resize", resize);
    window.removeEventListener("pointermove", onPointer);
    geometry.dispose();
    material.dispose();
    mesh.dispose();
    renderer.dispose();
  };
}
