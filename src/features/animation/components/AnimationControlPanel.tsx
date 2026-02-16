import React from "react";

interface AnimationControlPanelProps {
  presets: Record<string, unknown>;
  onPresetChange: (presetKey: string) => void;
}

export function AnimationControlPanel({
  presets,
  onPresetChange,
}: AnimationControlPanelProps) {
  return (
    <div
      style={{
        padding: "16px",
        backgroundColor: "rgba(0, 0, 0, 0.7)",
        borderRadius: "8px",
        color: "#fff",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <h3 style={{ margin: "0 0 12px 0", fontSize: "14px" }}>
        Animation Presets
      </h3>
      <div
        style={{
          display: "flex",
          gap: "8px",
          flexWrap: "wrap",
        }}
      >
        {Object.keys(presets).map((presetKey) => (
          <button
            key={presetKey}
            onClick={() => onPresetChange(presetKey)}
            style={{
              padding: "8px 16px",
              backgroundColor: "#444",
              color: "#fff",
              border: "1px solid #666",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "12px",
              textTransform: "capitalize",
              transition: "background-color 0.2s",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                "#555";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                "#444";
            }}
          >
            {presetKey}
          </button>
        ))}
      </div>
    </div>
  );
}
