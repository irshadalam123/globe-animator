import React, { useState } from "react";
import {
  GlassDropdown,
  type DropdownOption,
} from "../../../shared/components/UI/GlassDropdown";
import { GlassButton } from "../../../shared/components/UI/GlassButton";
import { Plane, X } from "lucide-react";
import { getCountryOptions } from "../../../shared/utils/countryOptions";

const COUNTRIES = getCountryOptions();

interface RouteLocationSelectorProps {
  countries?: DropdownOption[];
  onApply: (locations: string[]) => void;
  onCancel: () => void;
}

export const RouteLocationSelector: React.FC<RouteLocationSelectorProps> = ({
  countries = COUNTRIES,
  onApply,
  onCancel,
}) => {
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);

  const handleApply = () => {
    onApply(selectedCountries);
  };

  const handleCancelLocal = () => {
    setSelectedCountries([]);
    onCancel();
  };

  return (
    <div className="space-y-4 animate-in slide-in-from-right-4 duration-300">
      <label className="text-xs text-gray-400 ml-1 block mb-1">
        Select Route Points
      </label>
      <GlassDropdown
        options={countries}
        value={selectedCountries}
        onChange={(val) => setSelectedCountries(val as string[])}
        placeholder="Select Countries..."
        isMulti
        inline
      />

      <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 text-xs text-blue-200">
        <p>
          Select multiple countries to create an animated travel route between
          them.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <GlassButton
          onClick={handleApply}
          variant="success"
          rightIcon={Plane}
          fullWidth
        >
          Start Travel Animation
        </GlassButton>
        {/* <GlassButton
          onClick={handleCancelLocal}
          variant="secondary"
          rightIcon={X}
          fullWidth
        >
          Cancel
        </GlassButton> */}
      </div>
    </div>
  );
};
