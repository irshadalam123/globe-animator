import React from "react";

interface GlassInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  className?: string; // Allow custom class overrides
}

export const GlassInput: React.FC<GlassInputProps> = ({
  className = "",
  ...props
}) => {
  return (
    <input
      className={`w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50 focus:bg-white/10 transition-colors placeholder:text-gray-500 ${className}`}
      {...props}
    />
  );
};
