import React from "react";
import type { LucideIcon } from "lucide-react";

interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | "primary"
    | "secondary"
    | "danger"
    | "ghost"
    | "outline"
    | "success";
  size?: "sm" | "md" | "lg";
  icon?: LucideIcon;
  rightIcon?: LucideIcon;
  isActive?: boolean;
  fullWidth?: boolean;
}

export const GlassButton: React.FC<GlassButtonProps> = ({
  children,
  variant = "primary",
  size = "md",
  icon: Icon,
  rightIcon: RightIcon,
  isActive = false,
  fullWidth = false,
  className = "",
  disabled,
  ...props
}) => {
  const baseStyles =
    "relative flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-300 overflow-hidden backdrop-blur-sm border";

  const variants = {
    primary:
      "bg-blue-600/80 hover:bg-blue-500 text-white border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.5)]",
    secondary: "bg-white/10 hover:bg-white/20 text-white border-white/10",
    success:
      "bg-emerald-600/80 hover:bg-emerald-500 text-white border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.5)]",
    danger: "bg-red-500/80 hover:bg-red-400 text-white border-red-500/50",
    ghost:
      "bg-transparent hover:bg-white/5 text-gray-400 hover:text-white border-transparent",
    outline: "bg-transparent border-white/20 text-white hover:bg-white/5",
  };

  const activeStyles = isActive
    ? "bg-blue-600/90 text-white border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.5)]"
    : "";

  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-3 text-base",
  };

  const widthStyles = fullWidth ? "w-full" : "";
  const disabledStyles = disabled
    ? "opacity-50 cursor-not-allowed hover:bg-transparent"
    : "hover:-translate-y-0.5";

  return (
    <button
      className={`
        ${baseStyles}
        ${isActive ? activeStyles : variants[variant]}
        ${sizes[size]}
        ${widthStyles}
        ${disabledStyles}
        ${className}
      `}
      disabled={disabled}
      {...props}
    >
      {/* Glow effect for primary/active */}
      {(variant === "primary" || isActive) && (
        <div className="absolute inset-0 bg-blue-400/20 blur-md rounded-lg -z-10" />
      )}

      {Icon && <Icon className="w-4 h-4" />}
      <span className="relative z-10">{children}</span>
      {RightIcon && <RightIcon className="w-4 h-4" />}
    </button>
  );
};
