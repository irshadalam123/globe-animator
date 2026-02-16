import React, { useState, useEffect } from "react";
import { MoveRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 px-6 py-4 flex items-center justify-between transition-all duration-300 ${isScrolled ? "backdrop-blur-lg bg-slate-950/80 border-b border-white/10" : "bg-transparent border-b border-transparent"}`}
    >
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
          <div className="w-4 h-4 border-2 border-white rounded-full"></div>
        </div>
        <span className="text-xl font-bold tracking-tight text-white">
          GlobeAnimator
        </span>
      </div>

      <nav className="hidden md:flex items-center gap-8">
        <a
          href="#hero"
          className="text-sm font-medium text-slate-300 hover:text-white transition-colors"
        >
          Home
        </a>
        <a
          href="#features"
          className="text-sm font-medium text-slate-300 hover:text-white transition-colors"
        >
          Features
        </a>
        <a
          href="#testimonials"
          className="text-sm font-medium text-slate-300 hover:text-white transition-colors"
        >
          Testimonials
        </a>
        <a
          href="#faq"
          className="text-sm font-medium text-slate-300 hover:text-white transition-colors"
        >
          FAQ
        </a>
      </nav>

      <button
        className="group flex items-center gap-2 bg-white text-slate-950 px-5 py-2 rounded-full text-sm font-semibold hover:bg-blue-50 transition-all active:scale-95 cursor-pointer"
        onClick={() => navigate("/globe-animation")}
      >
        Get Started
        <MoveRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
      </button>
    </header>
  );
};

export default Header;
