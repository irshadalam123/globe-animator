import React from "react";
import {
  GlassDropdown,
  type DropdownOption,
} from "../../../shared/components/UI/GlassDropdown";
import { GlassInput } from "../../../shared/components/UI/GlassInput";
import { GlassSegmentedControl } from "../../../shared/components/UI/GlassSegmentedControl";
import { GlassButton } from "../../../shared/components/UI/GlassButton";
import { ChevronRight } from "lucide-react";

import { getCountryOptions } from "../../../shared/utils/countryOptions";

interface LocationSelectorProps {
  countries?: DropdownOption[];
  handleLocation: (
    location: string | { lat: number; lng: number },
    mode: "country" | "coordinates",
  ) => void;
}

export const LocationSelector: React.FC<LocationSelectorProps> = ({
  countries = getCountryOptions(),
  handleLocation,
}) => {
  const [mode, setMode] = React.useState<"country" | "coordinates">("country");
  const [country, setCountry] = React.useState<string>("");
  const [lat, setLat] = React.useState<string>("0");
  const [lng, setLng] = React.useState<string>("0");
  const handleCancelLocation = () => {
    setCountry("");
    setLat("0");
    setLng("0");
  };

  const handleApplyLocation = () => {
    if (mode === "country") {
      handleLocation(country, mode);
    } else {
      handleLocation({ lat: parseFloat(lat), lng: parseFloat(lng) }, mode);
    }
  };

  return (
    <div className="space-y-4 animate-in slide-in-from-left-4 duration-300">
      <GlassSegmentedControl
        options={[
          { value: "country", label: "Country" },
          { value: "coordinates", label: "Coordinates" },
        ]}
        value={mode}
        onChange={(val) => setMode(val as "country" | "coordinates")}
        className="w-full mb-4"
      />

      {mode === "country" ? (
        <GlassDropdown
          options={countries}
          value={country}
          onChange={(val) => setCountry(val as string)}
          placeholder="Select Country"
          inline
        />
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs text-gray-400 ml-1">Latitude</label>
            <GlassInput
              type="number"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              placeholder="0.00"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-gray-400 ml-1">Longitude</label>
            <GlassInput
              type="number"
              value={lng}
              onChange={(e) => setLng(e.target.value)}
              placeholder="0.00"
            />
          </div>
        </div>
      )}
      <GlassButton
        onClick={handleApplyLocation}
        variant="success"
        rightIcon={ChevronRight}
        fullWidth
      >
        Apply Location
      </GlassButton>
      {/* <GlassButton onClick={handleCancelLocation} variant="secondary" fullWidth>
        Cancel
      </GlassButton> */}
    </div>
  );
};
