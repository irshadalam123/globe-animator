import React, { useState } from "react";
import { GlassInput } from "../../../shared/components/UI/GlassInput";
import { GlassDropdown } from "../../../shared/components/UI/GlassDropdown";
import ExportToVideo, {
  ASPECT_RATIO_OPTIONS,
  QUALITY_OPTIONS,
  VIDEO_EXTENSION_OPTIONS,
} from "./ExportToVideo";
import { GlassButton } from "../../../shared/components/UI/GlassButton";

interface ExportControlsProps {
  globeRadius: number;
  setGlobeRadius: (radius: number) => void;
  getCanvas: () => HTMLCanvasElement | null;
  handleReplay: () => void;
  onCancelDownload: () => void;
  routeLocations: string[];
}

type AspectRatio = (typeof ASPECT_RATIO_OPTIONS)[number]["value"];
type Quality = (typeof QUALITY_OPTIONS)[number]["value"];
type VideoExtension = (typeof VIDEO_EXTENSION_OPTIONS)[number]["value"];

export const ExportControls: React.FC<ExportControlsProps> = ({
  globeRadius,
  setGlobeRadius,
  getCanvas,
  handleReplay,
  onCancelDownload,
  routeLocations,
}) => {
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("16:9");
  const [quality, setQuality] = useState<Quality>("2k");
  const [videoExtension, setVideoExtension] = useState<VideoExtension>("mp4");

  return (
    <div className="space-y-4 p-4 animate-in slide-in-from-left-4 duration-300">
      <div className="space-y-1">
        <label className="text-xs text-gray-400 ml-1">Globe Radius</label>
        <GlassInput
          type="number"
          value={globeRadius}
          onChange={(e) => setGlobeRadius(Number(e.target.value))}
          placeholder="0.00"
        />
      </div>

      <GlassDropdown
        options={ASPECT_RATIO_OPTIONS.map((option) => ({
          value: option.value,
          label: option.label,
        }))}
        value={aspectRatio}
        onChange={(val) => setAspectRatio(val as AspectRatio)}
        placeholder="Select Country"
        inline
      />
      <GlassDropdown
        options={QUALITY_OPTIONS.map((option) => ({
          value: option.value,
          label: option.label,
        }))}
        value={quality}
        onChange={(val) => setQuality(val as Quality)}
        placeholder="Select Country"
        inline
      />
      <GlassDropdown
        options={VIDEO_EXTENSION_OPTIONS.map((option) => ({
          value: option.value,
          label: option.label,
        }))}
        value={videoExtension}
        onChange={(val) => setVideoExtension(val as VideoExtension)}
        placeholder="Select Country"
        inline
      />

      <ExportToVideo
        getCanvas={getCanvas}
        selectedCountries={routeLocations}
        onReplayAnimation={() => {
          handleReplay();
        }}
        filename="globe-animation"
        aspectRatio={aspectRatio}
        quality={quality}
        videoExtension={videoExtension}
      />

      <GlassButton onClick={onCancelDownload} variant="secondary" fullWidth>
        Cancel
      </GlassButton>
    </div>
  );
};
