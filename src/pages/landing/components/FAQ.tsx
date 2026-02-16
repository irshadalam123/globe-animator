import React, { useState } from "react";
import { Plus, Minus } from "lucide-react";

export const FAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      question: "Is GlobeAnimator free to use?",
      answer:
        "Yes, GlobeAnimator offers a powerful free tier that allows you to create and preview animations. Premium features like high-resolution video export are available in our Pro plan.",
    },
    {
      question: "Which video formats are supported for export?",
      answer:
        "We support MP4 (H.264) and WebM formats with various resolution options up to 4K.",
    },
    {
      question: "Can I import my own GeoJSON data?",
      answer:
        "Absolutely. You can upload custom GeoJSON files to overlay data points, regions, or routes directly onto the 3D globe.",
    },
    {
      question: "Does it work on mobile browsers?",
      answer:
        "GlobeAnimator is optimized for both desktop and mobile browsers, though the export functionality is best used on desktop due to processing power requirements.",
    },
  ];

  return (
    <section id="faq" className="py-32 bg-slate-950">
      <div className="container mx-auto px-6 max-w-4xl">
        <div className="text-center mb-20">
          <h2 className="text-4xl font-bold text-white mb-4">
            Common Questions
          </h2>
          <p className="text-slate-400">
            Everything you need to know about the platform.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className="border border-white/10 rounded-2xl overflow-hidden bg-white/5 transition-all"
            >
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full p-6 flex items-center justify-between text-left group"
              >
                <span className="text-lg font-semibold text-white group-hover:text-blue-400 transition-colors">
                  {faq.question}
                </span>
                {openIndex === i ? (
                  <Minus className="w-5 h-5 text-blue-400" />
                ) : (
                  <Plus className="w-5 h-5 text-slate-500 group-hover:text-blue-400" />
                )}
              </button>

              <div
                className={`overflow-hidden transition-all duration-300 ${openIndex === i ? "max-h-48 opacity-100" : "max-h-0 opacity-0"}`}
              >
                <div className="p-6 pt-0 text-slate-400 leading-relaxed border-t border-white/5">
                  {faq.answer}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
