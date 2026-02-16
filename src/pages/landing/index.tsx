import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { useNavigate } from "react-router-dom";

const LandingPage: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const tl = gsap.timeline();

    tl.fromTo(
      containerRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 1, ease: "power2.out" },
    )
      .fromTo(
        titleRef.current,
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: "back.out(1.7)" },
        "-=0.5",
      )
      .fromTo(
        subtitleRef.current,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: "power2.out" },
        "-=0.7",
      )
      .fromTo(
        buttonRef.current,
        { scale: 0.8, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.5, ease: "elastic.out(1, 0.5)" },
        "-=0.5",
      );
  }, []);

  const handleStart = () => {
    navigate("/globe-animation");
  };

  return (
    <div
      ref={containerRef}
      className="relative flex flex-col items-center justify-center min-h-screen overflow-hidden bg-slate-950 text-white"
    >
      {/* Background Graphic Effects */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600 rounded-full mix-blend-screen filter blur-[100px] opacity-20 animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600 rounded-full mix-blend-screen filter blur-[100px] opacity-20 animate-pulse delay-1000"></div>
        <div className="absolute top-[40%] left-[60%] w-[30%] h-[30%] bg-indigo-500 rounded-full mix-blend-screen filter blur-[80px] opacity-15"></div>
      </div>

      <div className="z-10 text-center px-4">
        <h1
          ref={titleRef}
          className="text-6xl md:text-8xl font-bold tracking-tight bg-clip-text text-transparent bg-linear-to-r from-blue-400 via-indigo-300 to-purple-400 drop-shadow-lg mb-6"
        >
          Globe Animator
        </h1>

        <p
          ref={subtitleRef}
          className="text-xl md:text-2xl text-slate-300 mb-12 max-w-2xl mx-auto font-light"
        >
          Explore the world in 3D. Visualize data, routes, and connections like
          never before.
        </p>

        <button
          ref={buttonRef}
          onClick={handleStart}
          className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-white transition-all duration-200 bg-blue-600 rounded-full hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600 focus:ring-offset-slate-900 overflow-hidden"
        >
          <span className="absolute inset-0 w-full h-full -mt-1 rounded-full opacity-30 bg-linear-to-t from-transparent via-transparent to-white/20"></span>
          <span className="relative flex items-center gap-2">
            Start Experience
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 transform transition-transform group-hover:translate-x-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 7l5 5m0 0l-5 5m5-5H6"
              />
            </svg>
          </span>
        </button>
      </div>

      <div className="absolute bottom-8 text-slate-500 text-sm">
        <p>© 2024 Globe Animator. All rights reserved.</p>
      </div>
    </div>
  );
};

export default LandingPage;
