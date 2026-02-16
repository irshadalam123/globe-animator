import React, { useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Float, PerspectiveCamera } from "@react-three/drei";
import gsap from "gsap";
import Globe from "../../../features/globe/components/Globe";
import earthImage from "../../../assets/images/Ultra-realistic_2D_satellite_view.png";

export const HeroSection: React.FC = () => {
  const navigate = useNavigate();
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subHeadlineRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tl = gsap.timeline();

    tl.fromTo(
      headlineRef.current,
      { y: 100, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, ease: "power4.out" },
    )
      .fromTo(
        subHeadlineRef.current,
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: "power3.out" },
        "-=0.6",
      )
      .fromTo(
        ctaRef.current,
        { scale: 0.8, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.8, ease: "back.out(1.7)" },
        "-=0.4",
      );
  }, []);

  return (
    <section
      id="hero"
      className="relative min-h-screen flex flex-col items-center justify-center pt-20 overflow-hidden bg-slate-950"
    >
      {/* Background Glow */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/20 rounded-full blur-[120px]"></div>
      </div>

      <div className="container mx-auto px-6 z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="text-left space-y-8">
          <h1
            ref={headlineRef}
            className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter text-white leading-none"
          >
            Animate The{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-400 to-purple-500">
              World
            </span>
          </h1>
          <p
            ref={subHeadlineRef}
            className="text-lg md:text-xl text-slate-400 max-w-lg leading-relaxed"
          >
            Create stunning 3D globe animations for your data, routes, and
            global connections. Simple, powerful, and export-ready.
          </p>
          <div ref={ctaRef} className="flex flex-wrap gap-4 pt-4">
            <button
              className="px-8 py-4 bg-blue-600 text-white rounded-full font-bold text-lg hover:bg-blue-500 hover:scale-105 active:scale-95 transition-all shadow-lg shadow-blue-500/20 cursor-pointer"
              onClick={() => navigate("/globe-animation")}
            >
              Start Creating Free
            </button>
            <button className="px-8 py-4 bg-white/5 text-white border border-white/10 rounded-full font-bold text-lg hover:bg-white/10 hover:border-white/30 hover:scale-105 active:scale-95 transition-all cursor-pointer">
              Watch Demo
            </button>
          </div>
        </div>

        <div className="relative h-[400px] md:h-[600px] w-full">
          <Canvas>
            <PerspectiveCamera makeDefault position={[0, 0, 5]} />
            <ambientLight intensity={0.5} />
            <spotLight
              position={[10, 10, 10]}
              angle={0.15}
              penumbra={1}
              intensity={1}
            />
            <pointLight position={[-10, -10, -10]} intensity={0.5} />

            <Float speed={1.5} rotationIntensity={0.5} floatIntensity={0.5}>
              <Globe radius={2} textureMap={earthImage} rotationSpeed={0.005} />
            </Float>

            <OrbitControls
              enableZoom={false}
              autoRotate
              autoRotateSpeed={0.5}
            />
          </Canvas>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce opacity-50">
        <span className="text-[10px] uppercase tracking-widest text-white">
          Scroll
        </span>
        <div className="w-px h-8 bg-linear-to-b from-white to-transparent"></div>
      </div>
    </section>
  );
};

export default HeroSection;
