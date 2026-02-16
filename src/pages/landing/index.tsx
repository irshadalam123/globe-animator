import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Components
import Header from "./components/Header";
import HeroSection from "./components/HeroSection";
import SocialProof from "./components/SocialProof";
import Features from "./components/Features";
import Testimonials from "./components/Testimonials";
import FAQ from "./components/FAQ";
import Footer from "./components/Footer";

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

const LandingPage: React.FC = () => {
  const mainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Section entrance animations
    const sections = gsap.utils.toArray<HTMLElement>("section");

    sections.forEach((section) => {
      gsap.fromTo(
        section.children,
        {
          y: 60,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: "power3.out",
          stagger: 0.2,
          scrollTrigger: {
            trigger: section,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        },
      );
    });

    // Custom background animation
    gsap.to(".bg-glow", {
      x: "random(-100, 100)",
      y: "random(-100, 100)",
      duration: 5,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
      stagger: 0.5,
    });

    return () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return (
    <div
      ref={mainRef}
      className="bg-slate-950 text-white selection:bg-blue-500/30 relative"
    >
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-100 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] bg-repeat"></div>
      <Header />

      <main>
        <HeroSection />

        <div className="relative">
          {/* Global Background Glows */}
          <div className="bg-glow absolute top-0 left-0 w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-[100px] pointer-events-none"></div>
          <div className="bg-glow absolute bottom-0 right-0 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[100px] pointer-events-none"></div>

          <SocialProof />
          <Features />
          <Testimonials />
          <FAQ />
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default LandingPage;
