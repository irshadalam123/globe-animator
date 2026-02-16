import React from "react";

interface ViewToggleProps {
  mode: "2d" | "3d";
  onChange: (mode: "2d" | "3d") => void;
}

export const ViewToggle: React.FC<ViewToggleProps> = ({ mode, onChange }) => {
  return (
    <div style={{ display: "flex", gap: "8px", padding: "12px" }}>
      <button
        className={`w-full p-2 rounded-md border border-gray-300 text-sm cursor-pointer ${
          mode === "2d" ? "bg-blue-900 text-white" : "bg-white text-gray-900"
        }`}
        onClick={() => onChange("2d")}
      >
        2D Map
      </button>
      <button
        className={`w-full p-2 rounded-md border border-gray-300 text-sm cursor-pointer ${
          mode === "3d" ? "bg-blue-900 text-white" : "bg-white text-gray-900"
        }`}
        onClick={() => onChange("3d")}
      >
        3D Globe
      </button>
    </div>
  );
};
