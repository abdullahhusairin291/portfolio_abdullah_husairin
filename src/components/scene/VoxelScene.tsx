import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "#/lib/scene-store";

// Loads three.js after the page has painted, so text never waits on WebGL.
// Without WebGL the canvas stays empty and the page reads the same.
export function VoxelScene() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let dispose: (() => void) | undefined;
    let cancelled = false;

    (async () => {
      try {
        await document.fonts.ready;
        const { createScene } = await import("./engine");
        if (cancelled || !ref.current) return;
        dispose = createScene(ref.current, prefersReducedMotion());
      } catch (err) {
        console.warn("3D scene disabled:", err);
      }
    })();

    return () => {
      cancelled = true;
      dispose?.();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full transition-opacity duration-300"
      style={{ opacity: 0 }}
    />
  );
}
