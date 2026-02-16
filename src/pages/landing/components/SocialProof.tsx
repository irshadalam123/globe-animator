import React from "react";

const logos = [
  "SpaceX",
  "NASA",
  "National Geographic",
  "Tesla",
  "Google Earth",
  "Mapbox",
  "Uber",
  "Airbnb",
];

export const SocialProof: React.FC = () => {
  return (
    <section className="py-20 bg-slate-950 overflow-hidden border-y border-white/5">
      <div className="container mx-auto px-6 mb-12 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-slate-500">
          Trusted by modern innovators
        </p>
      </div>

      <div className="flex gap-8 md:gap-12 whitespace-nowrap animate-marquee">
        {[...logos, ...logos].map((logo, i) => (
          <div
            key={i}
            className="text-2xl md:text-4xl font-black text-slate-800 hover:text-blue-500/50 transition-colors cursor-default select-none"
          >
            {logo}
          </div>
        ))}
      </div>

      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 40s linear infinite;
        }
        @media (max-width: 768px) {
          .animate-marquee {
            animation: marquee 25s linear infinite;
          }
        }
      `}</style>
    </section>
  );
};

export default SocialProof;
