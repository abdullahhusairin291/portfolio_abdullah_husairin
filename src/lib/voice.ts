// The robot's voice: the browser's own speech synthesis, pitched down, with a short electronic
// blip on every word. Browsers only allow sound after the visitor has clicked, tapped or pressed a key,
// so nothing speaks before that (the splash screen's Start button is that press). The header's Voice button
// turns it off, and the choice is remembered.

type Listener = (on: boolean) => void;
type Speech = { onWord?: (end: number) => void; onEnd?: () => void };

const KEY = "voice";
const RATE = 0.95;

// iPadOS reports itself as a Mac, so a Mac with a touch screen counts too.
const isApple = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

// Apple's speech engine stretches and crackles the last word whenever the pitch is lowered, so iPhone and iPad keep it normal.
const pitch = () => (isApple() ? 1 : 0.35);

// Effect voices that ship on Apple devices. They are hoarse or sing on purpose, so skip them.
const NOVELTY = /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Deranged|Good News|Hysterical|Jester|Organ|Pipe Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox)\b/i;
// Best first, so every device of a kind picks the same voice. Apple's Premium and Enhanced downloads beat the standard one.
const PREFERRED = ["Samantha", "Daniel", "Karen", "Moira", "Alex", "Microsoft Guy", "Microsoft David", "Microsoft Mark"];
const QUALITY = ["(Premium)", "(Enhanced)", ""];

function best(voices: SpeechSynthesisVoice[]) {
  for (const name of PREFERRED) {
    const matches = voices.filter((v) => v.name.startsWith(name));
    for (const q of QUALITY) {
      const hit = matches.find((v) => v.name.includes(q));
      if (hit) return hit;
    }
  }
  return undefined;
}

let enabled = true;
let unlocked = false;
let audio: AudioContext | null = null;
let chosen: SpeechSynthesisVoice | null = null;
const listeners = new Set<Listener>();
const unlockListeners = new Set<() => void>();

const supported = () => typeof window !== "undefined" && "speechSynthesis" in window;

// A clear English voice, preferring one installed on the device: those follow the pitch setting and report word timing.
function pickVoice() {
  const voices = window.speechSynthesis.getVoices();
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith("en") && !NOVELTY.test(v.name));
  const local = english.filter((v) => v.localService);
  chosen =
    best(local) ??
    local.find((v) => v.default) ??
    local[0] ??
    english[0] ??
    voices[0] ??
    null;
}

function blip(high = false) {
  if (!audio) return;
  const t = audio.currentTime;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = "square";
  osc.frequency.setValueAtTime(high ? 1180 : 420 + Math.random() * 520, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.035, t + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
  osc.connect(gain).connect(audio.destination);
  osc.start(t);
  osc.stop(t + 0.07);
}

// One square-wave note with a fast attack and decay; `to` slides the pitch while it plays.
function tone(at: number, freq: number, length: number, volume: number, to?: number) {
  if (!audio) return;
  const t = audio.currentTime + at;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = "square";
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + length);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(t);
  osc.stop(t + length + 0.02);
}

export const voice = {
  // The robot powering on: a rising run of beeps, then a short upward sweep. Played by the splash's Start button.
  powerUp() {
    if (!audio || !enabled) return;
    void audio.resume();
    [392, 523, 659, 784].forEach((f, i) => tone(i * 0.075, f, 0.07, 0.04));
    tone(0.32, 520, 0.28, 0.035, 1560);
    tone(0.62, 1568, 0.09, 0.03);
  },
  init() {
    if (!supported()) return;
    enabled = localStorage.getItem(KEY) !== "off";
    pickVoice();
    window.speechSynthesis.addEventListener("voiceschanged", pickVoice);
    // Phones count a touch as permission only when the finger lifts (pointerup, touchend, click),
    // not when it lands. iOS also wants the first utterance started inside that event: a silent one
    // here lets every later line play from timers.
    const events = ["pointerup", "touchend", "click", "keydown"] as const;
    const unlock = (e: Event) => {
      if (unlocked || !e.isTrusted) return;
      unlocked = true;
      events.forEach((name) => window.removeEventListener(name, unlock, true));
      try {
        audio = new AudioContext();
        void audio.resume();
      } catch {
        audio = null;
      }
      const primer = new SpeechSynthesisUtterance(" ");
      primer.volume = 0;
      window.speechSynthesis.speak(primer);
      unlockListeners.forEach((l) => l());
    };
    events.forEach((name) => window.addEventListener(name, unlock, true));
    listeners.forEach((l) => l(enabled));
  },
  get enabled() {
    return enabled;
  },
  get supported() {
    return supported();
  },
  // True when speaking will actually make a sound.
  get ready() {
    return supported() && enabled && unlocked;
  },
  setEnabled(on: boolean) {
    enabled = on;
    localStorage.setItem(KEY, on ? "on" : "off");
    if (!on) voice.stop();
    listeners.forEach((l) => l(on));
  },
  subscribe(l: Listener) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
  onUnlock(l: () => void) {
    unlockListeners.add(l);
    return () => {
      unlockListeners.delete(l);
    };
  },
  speak(text: string, { onWord, onEnd }: Speech = {}) {
    if (!voice.ready) return false;
    const synth = window.speechSynthesis;
    synth.cancel();
    // Chrome on Android leaves the synth paused after the tab was in the background.
    synth.resume();
    void audio?.resume();
    const u = new SpeechSynthesisUtterance(text);
    if (chosen) u.voice = chosen;
    u.lang = chosen?.lang ?? "en-US";
    u.pitch = pitch();
    u.rate = RATE;
    u.onstart = () => blip(true);
    u.onboundary = (e) => {
      if (e.name !== "word") return;
      blip();
      onWord?.(e.charIndex + (e.charLength || text.slice(e.charIndex).search(/\s|$/)));
    };
    u.onend = () => onEnd?.();
    u.onerror = () => onEnd?.();
    synth.speak(u);
    return true;
  },
  stop() {
    if (supported()) window.speechSynthesis.cancel();
  },
};
