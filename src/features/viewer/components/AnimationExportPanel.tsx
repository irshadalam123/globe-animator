import React from "react";

interface AnimationExportPanelProps {
  preset: "quick" | "standard" | "cinematic";
  onPresetChange: (preset: "quick" | "standard" | "cinematic") => void;
  glowEnabled: boolean;
  onGlowToggle: (enabled: boolean) => void;
  onExportMP4: () => void;
  onCopyFFmpeg: () => void;
  isExporting: boolean;
  ffmpegCommand: string;
}

export const AnimationExportPanel: React.FC<AnimationExportPanelProps> = ({
  preset,
  onPresetChange,
  glowEnabled,
  onGlowToggle,
  onExportMP4,
  onCopyFFmpeg,
  isExporting,
  ffmpegCommand,
}) => {
  return (
    <div className="bg-gray-900 backdrop-blur-8px rounded-lg p-5 text-white shadow-lg">
      <div className="mb-5">
        <div className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">
          Animation Preset
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {(["quick", "standard", "cinematic"] as const).map((p) => (
            <label className="flex items-center cursor-pointer text-sm" key={p}>
              <input
                className="mr-2 cursor-pointer"
                type="radio"
                name="timeline-preset"
                value={p}
                checked={preset === p}
                onChange={() => onPresetChange(p)}
              />
              <span className="capitalize">{p}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="h-px bg-gray-800 mb-5" />

      <div className="mb-5">
        <div className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">
          Visual Enhancements
        </div>
        <label className="flex items-center cursor-pointer text-sm">
          <input
            className="mr-2 cursor-pointer"
            type="checkbox"
            checked={glowEnabled}
            onChange={(e) => onGlowToggle(e.target.checked)}
          />
          <span>Glow & Motion Blur</span>
        </label>
      </div>

      <div className="h-px bg-gray-800 mb-5" />

      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">
          Export
        </div>
        <div className="flex flex-col gap-2">
          <button
            onClick={onExportMP4}
            disabled={isExporting}
            className="w-full p-2 rounded-md border border-gray-300 text-sm bg-white cursor-pointer text-gray-900"
          >
            {isExporting ? "Exporting..." : "Export MP4"}
          </button>
          <button
            className="w-full p-2 rounded-md border border-gray-300 text-sm bg-white cursor-pointer text-gray-900"
            onClick={onCopyFFmpeg}
            disabled={!ffmpegCommand || isExporting}
          >
            Copy FFmpeg Command
          </button>
        </div>
      </div>
    </div>
  );
};
