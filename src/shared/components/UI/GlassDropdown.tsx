import React, { useState, useRef, useEffect, useMemo } from "react";
import { ChevronDown, Check } from "lucide-react";

export interface DropdownOption {
  value: string;
  label: string;
}

interface GlassDropdownProps {
  options: DropdownOption[];
  value: string | string[];
  onChange: (value: string | string[]) => void;
  placeholder?: string;
  isMulti?: boolean;
  className?: string;
  inline?: boolean;
  alwaysOpen?: boolean;
}

export const GlassDropdown: React.FC<GlassDropdownProps> = ({
  options,
  value,
  onChange,
  placeholder = "Select...",
  isMulti = false,
  className = "",
  inline = false,
  alwaysOpen = false,
}) => {
  const [isOpen, setIsOpen] = useState(alwaysOpen);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !alwaysOpen
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [alwaysOpen]);

  // Reset search when dropdown opens
  useEffect(() => {
    if (isOpen || alwaysOpen) {
      if (!alwaysOpen) setSearchTerm("");
      // Focus search input if valid
      if (options.length > 6) {
        setTimeout(() => {
          searchInputRef.current?.focus();
        }, 50);
      }
    }
  }, [isOpen, alwaysOpen, options.length]);

  const handleSelect = (optionValue: string) => {
    if (isMulti) {
      const currentValues = Array.isArray(value) ? value : [];
      const newValue = currentValues.includes(optionValue)
        ? currentValues.filter((v) => v !== optionValue)
        : [...currentValues, optionValue];
      onChange(newValue);
    } else {
      onChange(optionValue);
      if (!alwaysOpen) setIsOpen(false);
    }
  };

  const getDisplayValue = () => {
    if (isMulti) {
      const selected = Array.isArray(value) ? value : [];
      if (selected.length === 0) return placeholder;
      if (selected.length === 1) {
        const option = options.find((o) => o.value === selected[0]);
        return option ? option.label : selected[0];
      }
      return `${selected.length} selected`;
    } else {
      const selectedOption = options.find((o) => o.value === value);
      return selectedOption ? selectedOption.label : placeholder;
    }
  };

  const showSearch = options.length > 6;

  const filteredOptions = useMemo(() => {
    if (!showSearch || !searchTerm) return options;
    return options.filter((option) =>
      option.label.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [options, searchTerm, showSearch]);

  const isDropdownOpen = isOpen || alwaysOpen;

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        onClick={() => !alwaysOpen && setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between px-4 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg backdrop-blur-md transition-all duration-200 text-white text-sm group focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${alwaysOpen ? "cursor-default hover:bg-white/10" : ""}`}
      >
        <span className="truncate">{getDisplayValue()}</span>
        {!alwaysOpen && (
          <ChevronDown
            className={`w-4 h-4 ml-2 text-white/70 transition-transform duration-200 ${
              isDropdownOpen ? "rotate-180" : ""
            }`}
          />
        )}
      </button>

      {isDropdownOpen && (
        <div
          className={`${
            inline
              ? "relative mt-2 w-full animate-in slide-in-from-top-2 duration-200"
              : "absolute z-50 w-full mt-2"
          } overflow-hidden bg-[#0f172a]/90 backdrop-blur-xl border border-white/10 rounded-lg shadow-xl flex flex-col`}
        >
          {showSearch && (
            <div className="p-2 border-b border-white/10 sticky top-0 bg-[#0f172a]/95 z-10 backdrop-blur-xl">
              <input
                ref={searchInputRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search..."
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-1.5 text-sm text-white placeholder-white/30 focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          )}

          <div
            className={`p-1 overflow-y-auto custom-scrollbar ${
              showSearch ? "max-h-60" : inline ? "max-h-60" : ""
            }`}
          >
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => {
                const isSelected = isMulti
                  ? Array.isArray(value) && value.includes(option.value)
                  : value === option.value;

                return (
                  <div
                    key={option.value}
                    onClick={() => handleSelect(option.value)}
                    className={`flex items-center justify-between px-3 py-2 rounded-md cursor-pointer transition-colors text-sm ${
                      isSelected
                        ? "bg-blue-600/30 text-white"
                        : "text-gray-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <span className="truncate">{option.label}</span>
                    {isSelected && (
                      <Check className="w-3.5 h-3.5 text-blue-400" />
                    )}
                  </div>
                );
              })
            ) : (
              <div className="px-3 py-2 text-sm text-gray-500 text-center">
                No results found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
