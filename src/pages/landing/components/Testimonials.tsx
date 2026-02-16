import React, { useEffect, useRef } from "react";
import gsap from "gsap";

const testimonials = [
  {
    name: "Alex Rivera",
    role: "Visual Journalist",
    text: "GlobeAnimator has completely transformed how we visualize global news stories. The 3D export feature is a game-changer.",
    avatar: "AR",
  },
  {
    name: "Sarah Chen",
    role: "Data Analyst",
    text: "Building interactive map stories used to take days. Now I can create a professional animation in minutes.",
    avatar: "SC",
  },
  {
    name: "Marcus Thorne",
    role: "Travel Vlogger",
    text: "The arcs look beautiful in my travel videos. It's the only tool that gives me this level of control over the aesthetic.",
    avatar: "MT",
  },
  {
    name: "Elena Rodriguez",
    role: "UX Designer",
    text: "Incredibly intuitive interface. The fluidity of the globe rotation and the quality of the textures are unmatched.",
    avatar: "ER",
  },
];

export const Testimonials: React.FC = () => {
  const cardsRef = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    cardsRef.current.forEach((card) => {
      if (!card) return;

      const onMouseMove = (e: MouseEvent) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = (y - centerY) / 8;
        const rotateY = (centerX - x) / 8;

        gsap.to(card, {
          rotateX,
          rotateY,
          duration: 0.4,
          ease: "power2.out",
        });
      };

      const onMouseLeave = () => {
        gsap.to(card, {
          rotateX: 0,
          rotateY: 0,
          duration: 0.5,
          ease: "power2.out",
        });
      };

      card.addEventListener("mousemove", onMouseMove);
      card.addEventListener("mouseleave", onMouseLeave);

      return () => {
        card.removeEventListener("mousemove", onMouseMove);
        card.removeEventListener("mouseleave", onMouseLeave);
      };
    });
  }, []);

  return (
    <section
      id="testimonials"
      className="py-32 bg-slate-950 relative overflow-hidden"
    >
      <div className="container mx-auto px-6 text-center mb-20">
        <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
          What People <span className="text-purple-400">Think</span>
        </h2>
        <p className="text-xl text-slate-400 max-w-2xl mx-auto">
          Join thousands of creators who are already using GlobeAnimator to tell
          their stories.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 container mx-auto px-6 perspective-1000">
        {testimonials.map((t, i) => (
          <div
            key={i}
            ref={(el) => {
              cardsRef.current[i] = el!;
            }}
            className="p-8 rounded-3xl bg-linear-to-br from-white/10 to-transparent border border-white/5 shadow-2xl relative overflow-hidden group transition-colors hover:border-white/20"
            style={{ transformStyle: "preserve-3d" }}
          >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <svg
                width="40"
                height="40"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="text-white"
              >
                <path d="M14.017 21L14.017 18C14.017 16.8954 14.9124 16 16.017 16H19.017C19.5693 16 20.017 15.5523 20.017 15V9C20.017 8.44772 19.5693 8 19.017 8H14.017C13.4647 8 13.017 8.44772 13.017 9V15C13.017 17.11 11.237 18.87 9.11701 19L8.017 19V21L9.017 21C12.3307 21 15.017 18.3137 15.017 15V9L15.017 21H14.017Z" />
              </svg>
            </div>

            <p className="text-slate-300 italic mb-8 relative z-10 leading-relaxed font-light">{`"${t.text}"`}</p>

            <div className="flex items-center gap-4 relative z-10 transition-transform duration-300 group-hover:translate-z-20">
              <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/20">
                {t.avatar}
              </div>
              <div>
                <h4 className="font-bold text-white">{t.name}</h4>
                <p className="text-sm text-slate-500">{t.role}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .perspective-1000 {
          perspective: 1000px;
        }
        .translate-z-20 {
          transform: translateZ(20px);
        }
      `}</style>
    </section>
  );
};

export default Testimonials;
