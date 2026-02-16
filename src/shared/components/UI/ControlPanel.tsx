import React from "react";

interface ControlPanelProps {
  children: React.ReactNode;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({ children }) => {
  return (
    <div className={`bg-white border border-[#e5e7eb] rounded-lg p-4`}>
      {children}
    </div>
  );
};
