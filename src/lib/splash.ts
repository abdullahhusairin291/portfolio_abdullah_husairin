// The init script in __root adds `splash` to <html> when the splash will play.
// Everything that should start after it (hero reveal, the 3D fly-in, smooth scroll) waits through here.

declare global {
  interface Window {
    __splashDone?: boolean;
    // Set once the splash screen's script runs; the init script's failsafe then leaves it alone.
    __splashAlive?: boolean;
  }
}

export const splashDone = () =>
  typeof document === "undefined" ||
  window.__splashDone === true ||
  !document.documentElement.classList.contains("splash");

export function afterSplash(cb: () => void) {
  if (splashDone()) {
    cb();
    return () => {};
  }
  const run = () => cb();
  window.addEventListener("splash:done", run, { once: true });
  return () => window.removeEventListener("splash:done", run);
}

export function finishSplash() {
  if (window.__splashDone) return;
  window.__splashDone = true;
  window.dispatchEvent(new Event("splash:done"));
}
