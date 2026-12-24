// Shared state between the header's pause button and the 3D scene.

type Listener = (paused: boolean) => void;

let paused = false;
const listeners = new Set<Listener>();

export const sceneStore = {
  get paused() {
    return paused;
  },
  setPaused(next: boolean) {
    paused = next;
    listeners.forEach((l) => l(paused));
  },
  subscribe(l: Listener) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
};

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
