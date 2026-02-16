import { useState, useEffect } from "react";
import { WorldMap2D } from "../../features/map/components/WorldMap2D";
import { ControlPanel } from "../../shared/components/UI/ControlPanel";
import { RouteLocationSelector } from "../../features/location/components/RouteLocationSelector";
import { LocationSelector } from "../../features/location/components/LocationSelector";
import { GlassButton } from "../../shared/components/UI/GlassButton";
import { ChevronRight } from "lucide-react";

const COUNTRIES = [
  { value: "United States of America", label: "United States" },
  { value: "United Kingdom", label: "United Kingdom" },
  { value: "France", label: "France" },
  { value: "Germany", label: "Germany" },
  { value: "Japan", label: "Japan" },
  { value: "China", label: "China" },
  { value: "India", label: "India" },
  { value: "Brazil", label: "Brazil" },
  { value: "Australia", label: "Australia" },
  { value: "Canada", label: "Canada" },
];

const MapAnimation = () => {
  const [routeLocations, setRouteLocations] = useState<string[]>([]);
  const [isRoutePlaying, setIsRoutePlaying] = useState<boolean>(false);
  const [timelinePreset, setTimelinePreset] = useState<string>("standard");
  const [glowEnabled, setGlowEnabled] = useState<boolean>(true);

  // Location Loop State
  const [locMode, setLocMode] = useState<"country" | "coordinates">("country");
  const [locSelectedCountry, setLocSelectedCountry] = useState("India");
  const [lat, setLat] = useState("0");
  const [lng, setLng] = useState("0");

  const [selectedLocation, setSelectedLocation] = useState<
    | {
        type: "country" | "coordinates";
        value: string | { lat: number; lng: number };
      }
    | undefined
  >(undefined);

  useEffect(() => {
    setSelectedLocation({
      type: "country",
      value: "India",
    });
  }, []);

  const handleApplyLocation = () => {
    if (locMode === "country") {
      setSelectedLocation({ type: "country", value: locSelectedCountry });
    } else {
      const latitude = parseFloat(lat);
      const longitude = parseFloat(lng);
      if (!isNaN(latitude) && !isNaN(longitude)) {
        setSelectedLocation({
          type: "coordinates",
          value: { lat: latitude, lng: longitude },
        });
      }
    }
  };

  const handleRouteChange = (locations: string[]) => {
    setRouteLocations(locations);
  };

  const renderControlPanel = () => {
    return (
      <ControlPanel>
        <RouteLocationSelector onChange={handleRouteChange} />
        <div className="space-y-2 mt-4">
          <h3 className="text-white text-sm font-medium">Focus Location</h3>
          <LocationSelector
            mode={locMode}
            setMode={setLocMode}
            country={locSelectedCountry}
            setCountry={setLocSelectedCountry}
            lat={lat}
            setLat={setLat}
            lng={lng}
            setLng={setLng}
            countries={COUNTRIES}
          />
          <GlassButton
            onClick={handleApplyLocation}
            variant="primary"
            rightIcon={ChevronRight}
            fullWidth
            size="sm"
          >
            Apply Location
          </GlassButton>
        </div>
      </ControlPanel>
    );
  };

  return (
    <div className="w-full h-full grid grid-cols-4 gap-4">
      <div className="col-span-1">{renderControlPanel()}</div>
      <div className="relative col-span-3 h-full">
        <WorldMap2D
          selectedCountry={selectedLocation?.value as string}
          routeStart={{ type: "country", value: routeLocations[0] }}
          routeEnd={{ type: "country", value: routeLocations[1] }}
          isRoutePlaying={isRoutePlaying}
          timelinePreset={timelinePreset}
          glowEnabled={glowEnabled}
        />
      </div>
    </div>
  );
};

export default MapAnimation;
