import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { AboutSection } from "#/components/sections/AboutSection";
import { ClientsSection } from "#/components/sections/ClientsSection";
import { ContactSection } from "#/components/sections/ContactSection";
import { ExperienceSection } from "#/components/sections/ExperienceSection";
import { HeroSection } from "#/components/sections/HeroSection";
import { SocialSection } from "#/components/sections/SocialSection";
import { StackSection } from "#/components/sections/StackSection";
import { WorkSection } from "#/components/sections/WorkSection";
import { setupReveals } from "#/lib/reveal";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const main = useRef<HTMLElement>(null);

  // Section effects (the Work pin) run first, so reveal triggers below the pin get the right positions.
  useEffect(() => (main.current ? setupReveals(main.current) : undefined), []);

  return (
    <main id="main" ref={main} className="relative z-10">
      <HeroSection />
      <AboutSection />
      <ExperienceSection />
      <WorkSection />
      <ClientsSection />
      <StackSection />
      <SocialSection />
      <ContactSection />
    </main>
  );
}
