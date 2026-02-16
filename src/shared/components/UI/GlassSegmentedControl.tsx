import React, { useState, useRef, useEffect } from "react";
import type { LucideIcon } from "lucide-react";

export interface SegmentedControlOption {
  value: string;
  label: string;
  icon?: LucideIcon;
}

interface GlassSegmentedControlProps {
  options: SegmentedControlOption[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export const GlassSegmentedControl: React.FC<GlassSegmentedControlProps> = ({
  options,
  value,
  onChange,
  className = "",
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const index = options.findIndex((o) => o.value === value);
    setActiveIndex(index !== -1 ? index : 0);
  }, [value, options]);

  useEffect(() => {
    const updateIndicator = () => {
      const currentItem = itemsRef.current[activeIndex];
      if (currentItem && containerRef.current) {
        setIndicatorStyle({
          left: currentItem.offsetLeft,
          width: currentItem.offsetWidth,
        });
      }
    };

    updateIndicator();
    // Update on resize
    window.addEventListener("resize", updateIndicator);
    return () => window.removeEventListener("resize", updateIndicator);
  }, [activeIndex]);

  return (
    <div
      ref={containerRef}
      className={`relative flex p-1 bg-white/10 backdrop-blur-md rounded-lg border border-white/20 select-none ${className}`}
    >
      {/* Sliding Active Indicator */}
      <div
        className="absolute top-1 bottom-1 bg-blue-600/80 backdrop-blur-md shadow-lg rounded-md transition-all duration-300 ease-out z-0"
        style={{
          left: indicatorStyle.left,
          width: indicatorStyle.width,
        }}
      />

      {options.map((option, index) => {
        const isActive = value === option.value;
        const Icon = option.icon;

        return (
          <button
            key={option.value}
            ref={(el) => {
              itemsRef.current[index] = el;
            }}
            onClick={() => onChange(option.value)}
            className={`
              relative z-10 flex-1 flex items-center justify-center gap-2 py-1.5 px-3 text-sm font-medium transition-colors duration-200 focus:outline-none
              ${isActive ? "text-white" : "text-white/60 hover:text-white/90"}
            `}
          >
            {Icon && <Icon className="w-4 h-4" />}
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
};
