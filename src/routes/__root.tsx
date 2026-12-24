import { HeadContent, Scripts, createRootRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Footer from "../components/Footer";
import Header from "../components/Header";
import { RobotBubble } from "../components/scene/RobotBubble";
import { VoxelScene } from "../components/scene/VoxelScene";
import { SplashScreen } from "../components/SplashScreen";
import { afterSplash } from "#/lib/splash";
import { voice } from "#/lib/voice";
import { SITE_DESCRIPTION, SITE_TITLE } from "#/lib/site";
import appCss from "../styles.css?url";

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

// Runs before paint: picks the stored theme or the OS one, flags motion so the hero can wait for its reveal,
// and turns the splash screen on. The timeouts lift the splash and show the hero text even if the app script never runs.
const INIT_SCRIPT = `(function(){try{var d=document.documentElement;var s=localStorage.getItem('theme');var t=(s==='light'||s==='dark')?s:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');d.classList.remove('light','dark');d.classList.add(t);d.style.colorScheme=t;if(!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('motion','splash');setTimeout(function(){if(window.__splashAlive)return;d.classList.remove('splash');d.classList.add('reveal-done')},6000)}}catch(e){}})();`;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: SITE_TITLE },
      { name: "description", content: SITE_DESCRIPTION },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/jpeg", href: "/my_logo.jpg" },
    ],
  }),
  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  useEffect(() => voice.init(), []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 1.1,
      anchors: true,
      allowNestedScroll: true,
    });
    window.__lenis = lenis;
    // The page stays put behind the splash screen.
    lenis.stop();
    const offSplash = afterSplash(() => lenis.start());
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      offSplash();
      gsap.ticker.remove(raf);
      lenis.destroy();
      window.__lenis = undefined;
    };
  }, []);

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INIT_SCRIPT }} />
        <HeadContent />
      </head>
      <body className="font-sans text-ink antialiased">
        <a
          href="#main"
          className="sr-only z-60 bg-signal px-4 py-3 font-semibold text-on-signal focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <SplashScreen />
        <VoxelScene />
        <RobotBubble />
        <Header />
        {children}
        <Footer />
        <Scripts />
      </body>
    </html>
  );
}
