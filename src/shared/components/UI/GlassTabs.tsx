import React from "react";
import type { LucideIcon } from "lucide-react";

export interface TabItem {
  id: string;
  label: string;
  icon?: LucideIcon;
}

interface GlassTabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  className?: string;
}

export const GlassTabs: React.FC<GlassTabsProps> = ({
  tabs,
  activeTab,
  onChange,
  className = "",
}) => {
  return (
    <div className={`flex p-1 gap-1 bg-black/20 rounded-lg ${className}`}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const Icon = tab.icon;

        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all duration-300 relative overflow-hidden ${
              isActive
                ? "bg-blue-600 shadow-lg text-white"
                : "text-gray-400 hover:text-white hover:bg-white/5"
            }`}
          >
            {/* Active Indicator Glow */}
            {isActive && (
              <div className="absolute inset-0 bg-blue-400/20 blur-md rounded-md" />
            )}

            <div className="relative z-10 flex items-center gap-2">
              {Icon && <Icon className="w-4 h-4" />}
              {tab.label}
            </div>
          </button>
        );
      })}
    </div>
  );
};
