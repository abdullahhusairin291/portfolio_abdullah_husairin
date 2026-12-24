import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { prefersReducedMotion } from "./scene-store";
import { afterSplash, splashDone } from "./splash";

gsap.registerPlugin(ScrollTrigger, SplitText);

// Headings marked data-reveal slide up line by line from a mask.
// "load" runs as the splash screen leaves (hero); "scroll" runs when the heading enters the viewport.
export function setupReveals(scope: HTMLElement) {
  const root = document.documentElement;
  if (prefersReducedMotion()) {
    root.classList.add("reveal-done");
    return () => {};
  }

  const splits = Array.from(scope.querySelectorAll<HTMLElement>("[data-reveal]")).map((el) => {
    const onLoad = el.dataset.reveal === "load";
    return SplitText.create(el, {
      type: "lines",
      mask: "lines",
      autoSplit: true,
      onSplit(self) {
        gsap.set(el, { visibility: "visible" });
        const tween = gsap.from(self.lines, {
          yPercent: 110,
          duration: onLoad ? 1.1 : 0.9,
          stagger: 0.09,
          ease: "expo.out",
          // The splash takes about half a second to clear the hero.
          delay: onLoad ? 0.45 : 0,
          paused: onLoad && !splashDone(),
          scrollTrigger: onLoad ? undefined : { trigger: el, start: "top 88%", once: true },
        });
        if (onLoad && tween.paused()) afterSplash(() => tween.play());
        return tween;
      },
    });
  });
  root.classList.add("reveal-done");

  return () => splits.forEach((s) => s.revert());
}
