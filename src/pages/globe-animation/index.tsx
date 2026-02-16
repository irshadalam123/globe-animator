import { useEffect, useState, useRef } from "react";
import {
  GlobeScene,
  type GlobeSceneRef,
} from "../../features/globe/components/GlobeScene";
import { GlassTabs } from "../../shared/components/UI/GlassTabs";
import { LocationSelector } from "../../features/location/components/LocationSelector";
import {
  Play,
  MapPin,
  Plane,
  X,
  RotateCcw,
  ArrowDownToLine,
} from "lucide-react";

import { RouteLocationSelector } from "../../features/location/components/RouteLocationSelector";
import { ExportControls } from "../../features/export/components/ExportControls";
import { GlassButton } from "../../shared/components/UI/GlassButton";

const GlobeAnimation = () => {
  // Globe State
  const [routeLocations, setRouteLocations] = useState<string[]>([]);
  const [routeLocationsForExport, setRouteLocationsForExport] = useState<
    string[]
  >([]);
  const [selectedLocation, setSelectedLocation] = useState<
    | {
        type: "country" | "coordinates";
        value: string | { lat: number; lng: number };
      }
    | undefined
  >(undefined);

  // UI State
  const [startAnimationClick, setStartAnimationClick] = useState(false);
  const [downloadClick, setDownloadClick] = useState(false);
  const [activeTab, setActiveTab] = useState<"location" | "travel">("location");
  const globeRef = useRef<GlobeSceneRef>(null);
  const [globeRadius, setGlobeRadius] = useState<number>(1);

  useEffect(() => {
    // Initial selection
    setSelectedLocation({
      type: "country",
      value: "India",
    });
  }, []);

  const handleApplyLocation = (
    location: string | { lat: number; lng: number },
    mode: "country" | "coordinates",
  ) => {
    if (mode === "country") {
      setStartAnimationClick(false);
      setSelectedLocation({ type: "country", value: location });
    } else {
      const latitude = (location as { lat: number; lng: number }).lat;
      const longitude = (location as { lat: number; lng: number }).lng;
      if (!isNaN(latitude) && !isNaN(longitude)) {
        setStartAnimationClick(false);
        setSelectedLocation({
          type: "coordinates",
          value: { lat: latitude, lng: longitude },
        });
      }
    }
  };

  const handleSelectedCountries = (val: string[]) => {
    setRouteLocations(val);
    setRouteLocationsForExport(val);
    setStartAnimationClick(false);
  };

  const handleCancelLocal = () => {
    setRouteLocations([]);
    setStartAnimationClick(false);
  };

  const handleReplay = () => {
    // Trigger the globe animation replay
    if (globeRef.current && routeLocations.length > 0) {
      globeRef.current.updateCountryPins(routeLocations);
    }
  };

  const enableButton = () => {
    if (startAnimationClick || downloadClick) {
      return false;
    }
    return true;
  };

  return (
    <div className="w-full h-full relative overflow-hidden bg-[#020617]">
      {/* Full Screen Globe */}
      <div className="absolute inset-0 z-0">
        <GlobeScene
          routeLocations={routeLocations}
          selectedLocation={selectedLocation}
          ref={globeRef}
          globeRadius={globeRadius}
        />
      </div>

      {/* Floating Overlay UI */}
      <div
        className={`absolute top-8 left-1/2 -translate-x-1/2 z-10 transition-all duration-500 ease-spring w-[400px] max-h-[calc(100vh-128px)] overflow-y-auto`}
      >
        {enableButton() && (
          <button
            onClick={() => setStartAnimationClick(true)}
            className="group flex items-center gap-3 px-6 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-full shadow-lg transition-all hover:scale-105 hover:shadow-blue-500/20"
          >
            <div className="w-8 h-8 rounded-full bg-blue-500/80 flex items-center justify-center shadow-inner">
              <Play className="w-4 h-4 text-white fill-white ml-0.5" />
            </div>
            <span className="text-white font-medium tracking-wide">
              Start Animation
            </span>
          </button>
        )}
        {startAnimationClick && (
          <div className="bg-[#0f172a]/60 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-300 w-full">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/10 bg-white/5">
              <h2 className="text-white font-semibold text-lg flex items-center gap-2">
                <RotateCcw className="w-5 h-5 text-blue-400" />
                Animation Control
              </h2>
              <button
                onClick={() => setStartAnimationClick(false)}
                className="p-1.5 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tabs */}
            <GlassTabs
              tabs={[
                { id: "travel", label: "Travel", icon: Plane },
                { id: "location", label: "Location", icon: MapPin },
              ]}
              activeTab={activeTab}
              onChange={(id: string) =>
                setActiveTab(id as "location" | "travel")
              }
              className="m-4"
            />

            {/* Content */}
            <div className="p-4 pt-0 space-y-4">
              {activeTab === "location" ? (
                <div className="space-y-4 animate-in slide-in-from-left-4 duration-300">
                  <LocationSelector handleLocation={handleApplyLocation} />
                </div>
              ) : (
                <RouteLocationSelector
                  onApply={handleSelectedCountries}
                  onCancel={handleCancelLocal}
                />
              )}
              <GlassButton
                variant="secondary"
                onClick={() => {
                  setStartAnimationClick(false);
                  setDownloadClick(true);
                }}
                fullWidth
                icon={ArrowDownToLine}
              >
                Download
              </GlassButton>
            </div>
          </div>
        )}
        {downloadClick && (
          <div className="bg-[#0f172a]/60 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-300 w-full">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/10 bg-white/5">
              <h2 className="text-white font-semibold text-lg flex items-center gap-2">
                <RotateCcw className="w-5 h-5 text-blue-400" />
                Download Control
              </h2>
              <button
                onClick={() => setDownloadClick(false)}
                className="p-1.5 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <ExportControls
              globeRadius={globeRadius}
              setGlobeRadius={setGlobeRadius}
              getCanvas={() => globeRef.current?.getCanvas() || null}
              handleReplay={handleReplay}
              onCancelDownload={() => setDownloadClick(false)}
              routeLocations={routeLocations}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default GlobeAnimation;
