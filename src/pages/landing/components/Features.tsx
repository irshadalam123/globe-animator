import React from "react";
import { Globe, Video, MousePointer2, Share2, Layers, Cpu } from "lucide-react";

export const Features: React.FC = () => {
  const features = [
    {
      icon: <Globe className="w-8 h-8 text-blue-400" />,
      title: "3D Earth Engine",
      description:
        "High-performance WebGL globe with custom texture support and smooth rotation.",
    },
    {
      icon: <Video className="w-8 h-8 text-purple-400" />,
      title: "Export to Video",
      description:
        "Record your animations and export them in high-quality video formats ready for sharing.",
    },
    {
      icon: <MousePointer2 className="w-8 h-8 text-emerald-400" />,
      title: "Interactive Arcs",
      description:
        "Draw and animate connections between cities with customizable arc heights and styles.",
    },
    {
      icon: <Layers className="w-8 h-8 text-orange-400" />,
      title: "Multi-Layer Overlays",
      description:
        "Add custom GeoJSON data, marker pins, and heatmaps to visualize complex datasets.",
    },
    {
      icon: <Cpu className="w-8 h-8 text-rose-400" />,
      title: "Hardware Optimized",
      description:
        "Optimized rendering pipeline that runs smoothly on both desktop and mobile devices.",
    },
    {
      icon: <Share2 className="w-8 h-8 text-cyan-400" />,
      title: "Instant Sharing",
      description:
        "Generate unique links to share your animated globe experiences with your team or clients.",
    },
  ];

  return (
    <section
      id="features"
      className="py-32 bg-slate-950 relative overflow-hidden"
    >
      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-4xl mb-24 mx-auto text-center">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-8 leading-tight">
            Built for Creators, <br />
            Designed for <span className="text-blue-500">Precision</span>.
          </h2>
          <p className="text-xl text-slate-400 leading-relaxed max-w-2xl mx-auto">
            Everything you need to create professional-grade 3D map animations
            in one intuitive interface.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, i) => (
            <div
              key={i}
              className="group p-8 rounded-3xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-blue-500/50 transition-all duration-300 transform hover:-translate-y-2"
            >
              <div className="mb-6 bg-slate-900 w-16 h-16 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                {feature.icon}
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">
                {feature.title}
              </h3>
              <p className="text-slate-400 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
