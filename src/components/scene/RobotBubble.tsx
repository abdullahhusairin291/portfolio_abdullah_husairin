import { useEffect, useRef, useState } from "react";
import { robotLines, sections } from "#/data/portfolio";
import { robotStore, type RobotPose } from "#/lib/robot-store";
import { prefersReducedMotion, sceneStore } from "#/lib/scene-store";
import { voice } from "#/lib/voice";

const TYPE_MS = 28;
// While the voice speaks, text types at about its pace, and each spoken word pulls the text up to it.
const SPOKEN_MS = 62;
const HOLD_MS = 4500;
const GAP = 10;
const HEADER = 64;

// The robot's speech bubble. It types the line for the section the robot is standing in and,
// once the visitor has clicked or pressed a key, says it out loud (see lib/voice.ts).
// It fades a few seconds after the line ends; pointing at the robot makes it say the line again.
// Decorative: the same information is in the page, so screen readers skip it.
// It sits on the scene's layer, behind the page, so anything that covers the robot covers its bubble too.
// The bubble only shows where the robot has space of its own: every section on wide screens, the intro on phones.
// Elsewhere on phones the faint robot still says its line, voice only, so the tour sounds the same everywhere.
export function RobotBubble() {
  const ref = useRef<HTMLDivElement>(null);
  const [line, setLine] = useState("");
  const [typed, setTyped] = useState(0);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = prefersReducedMotion();
    let stage = -1;
    let typer = 0;
    let hold = 0;
    let visible = false;
    let lastReplay = 0;
    let speakingNow = false;
    // Whether the current stage's line has been heard, so the unlock click does not repeat a spoken line.
    let voiced = false;

    const stop = () => {
      window.clearInterval(typer);
      window.clearTimeout(hold);
      robotStore.talking = false;
      robotStore.speaking = false;
      if (speakingNow) {
        speakingNow = false;
        voice.stop();
      }
    };
    const hide = () => {
      stop();
      visible = false;
      setShown(false);
    };
    // No room for a bubble: speak the line and move the mouth, nothing on screen.
    const sayAloud = (index: number) => {
      stop();
      const text = robotLines[sections[index].id];
      const end = () => {
        if (!speakingNow) return;
        speakingNow = false;
        window.clearTimeout(hold);
        robotStore.talking = false;
        robotStore.speaking = false;
      };
      const spoke = voice.speak(text, { onWord: () => (robotStore.pulse = 1), onEnd: end });
      voiced = spoke;
      if (!spoke) return;
      speakingNow = true;
      robotStore.talking = true;
      robotStore.speaking = true;
      hold = window.setTimeout(end, text.length * 120 + 2500);
    };
    const say = (index: number) => {
      if (!robotStore.pose?.canTalk) {
        if (visible) hide();
        sayAloud(index);
        return;
      }
      stop();
      const text = robotLines[sections[index].id];
      setLine(text);
      visible = true;
      setShown(true);

      let n = 0;
      let typingDone = false;
      let speechDone = true;
      const show = (to: number) => {
        n = Math.min(Math.max(n, to), text.length);
        setTyped(n);
      };
      // The bubble starts its fade only once both the typing and the voice have finished.
      const settle = () => {
        if (!typingDone || !speechDone) return;
        robotStore.talking = false;
        window.clearTimeout(hold);
        hold = window.setTimeout(hide, HOLD_MS);
      };
      const endSpeech = () => {
        if (speechDone) return;
        speechDone = true;
        speakingNow = false;
        robotStore.speaking = false;
        window.clearInterval(typer);
        typingDone = true;
        show(text.length);
        settle();
      };

      const spoke = voice.speak(text, {
        onWord: (end) => {
          robotStore.pulse = 1;
          show(end);
        },
        onEnd: endSpeech,
      });
      voiced = spoke;
      if (spoke) {
        speakingNow = true;
        speechDone = false;
        robotStore.speaking = true;
        // Some voices never report that they finished.
        hold = window.setTimeout(endSpeech, text.length * 120 + 2500);
      }

      robotStore.talking = true;
      setTyped(0);
      if (reduced) {
        show(text.length);
        typingDone = true;
        settle();
        return;
      }
      typer = window.setInterval(() => {
        show(n + 1);
        if (n >= text.length) {
          window.clearInterval(typer);
          typingDone = true;
          settle();
        }
      }, spoke ? SPOKEN_MS : TYPE_MS);
    };

    const position = (p: RobotPose) => {
      const vw = document.documentElement.clientWidth;
      // Above the head the bubble keeps to the head's width, so it fits the gap the head stands in.
      const narrow = p.side === "top" ? `${Math.round(Math.max(180, p.w + 24))}px` : "";
      if (el.style.maxWidth !== narrow) el.style.maxWidth = narrow;
      // Only the transform changes between frames, so reading the size does not force a new layout.
      const size = { w: el.offsetWidth, h: el.offsetHeight };
      let x: number;
      let y: number;
      // Beside the head, level with the antenna tips.
      if (p.side === "left") {
        x = p.x - GAP - size.w;
        y = p.y - 8;
      } else if (p.side === "right") {
        x = p.x + p.w + GAP;
        y = p.y - 8;
      } else if (p.side === "top") {
        x = p.x + p.w / 2 - size.w / 2;
        y = p.y - GAP - size.h;
      } else {
        x = p.x + p.w / 2 - size.w / 2;
        y = p.y + p.h + GAP + 4;
      }
      x = Math.max(16, Math.min(x, vw - 16 - size.w));
      y = Math.max(HEADER + 12, y);
      el.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
      el.dataset.side = p.side;
    };

    const onPose = (p: RobotPose) => {
      const ok = p.settled && !sceneStore.paused;
      if (!ok) {
        if (visible || stage !== -1) hide();
        stage = -1;
        return;
      }
      if (p.stage !== stage) {
        stage = p.stage;
        say(stage);
      }
      if (visible && !p.canTalk) hide();
      if (visible) position(p);
    };

    // Pointing at the robot replays its line.
    const onPointer = (e: PointerEvent) => {
      const p = robotStore.pose;
      if (!p || !p.canTalk || visible || stage < 0 || e.timeStamp - lastReplay < 1500) return;
      if (e.clientX >= p.x && e.clientX <= p.x + p.w && e.clientY >= p.y && e.clientY <= p.y + p.h) {
        lastReplay = e.timeStamp;
        say(stage);
      }
    };

    // The first click, tap or key press makes sound possible: say the current line again, out loud,
    // unless its bubble has already faded.
    const offUnlock = voice.onUnlock(() => {
      if (stage >= 0 && !voiced && (visible || !robotStore.pose?.canTalk)) say(stage);
    });
    const offPose = robotStore.subscribe(onPose);
    const offPause = sceneStore.subscribe((paused) => paused && hide());
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      offPose();
      offPause();
      offUnlock();
      stop();
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  const typing = typed < line.length;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`group pointer-events-none fixed left-0 top-0 z-0 w-max max-w-68 border border-ink bg-paper px-4 py-3 text-[15px] leading-snug text-ink transition-opacity duration-200 ${
        shown ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* The full line reserves the bubble's size, so it does not grow while the text types. */}
      <span className="grid">
        <span className="invisible [grid-area:1/1]">{line}</span>
        <span className="[grid-area:1/1]">
          {line.slice(0, typed)}
          {typing && <span className="ml-0.5 inline-block h-[0.9em] w-[0.45em] translate-y-[0.12em] bg-ink" />}
        </span>
      </span>
      {/* A two-step pixel tail pointing at the robot. */}
      <span className="absolute top-4 -right-2 h-1.5 w-1.5 bg-ink group-data-[side=left]:block hidden" />
      <span className="absolute top-5.5 -right-3.5 h-1.5 w-1.5 bg-ink group-data-[side=left]:block hidden" />
      <span className="absolute top-4 -left-2 h-1.5 w-1.5 bg-ink group-data-[side=right]:block hidden" />
      <span className="absolute top-5.5 -left-3.5 h-1.5 w-1.5 bg-ink group-data-[side=right]:block hidden" />
      <span className="absolute -bottom-2 left-1/2 h-1.5 w-1.5 bg-ink group-data-[side=top]:block hidden" />
      <span className="absolute -bottom-3.5 left-[calc(50%+6px)] h-1.5 w-1.5 bg-ink group-data-[side=top]:block hidden" />
      <span className="absolute -top-2 left-1/2 h-1.5 w-1.5 bg-ink group-data-[side=bottom]:block hidden" />
      <span className="absolute -top-3.5 left-[calc(50%+6px)] h-1.5 w-1.5 bg-ink group-data-[side=bottom]:block hidden" />
    </div>
  );
}
