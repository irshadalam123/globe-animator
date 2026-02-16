import { useState, useRef, useCallback, useEffect } from "react";
import { GlassButton } from "../../../shared/components/UI/GlassButton";
import { Download } from "lucide-react";

/** Per-arc duration in ms (camera lead + arc animation). Must match globeScene.ts */
const PER_ARC_MS = 4850;
const END_BUFFER_MS = 2500;
const RECORD_FPS = 60;

/** Export dimensions: 4K base — e.g. 3840×2160 for 16:9. Quality presets scale from this. */
export const ASPECT_RATIO_OPTIONS = [
  { value: "16:9" as const, label: "16:9", width: 3840, height: 2160 },
  { value: "9:16" as const, label: "9:16", width: 2160, height: 3840 },
  { value: "1:1" as const, label: "1:1", width: 2160, height: 2160 },
  { value: "4:3" as const, label: "4:3", width: 2880, height: 2160 },
  { value: "3:4" as const, label: "3:4", width: 2160, height: 2880 },
] as const;

export type AspectRatioValue = (typeof ASPECT_RATIO_OPTIONS)[number]["value"];

/** Quality presets: scale factor applied to aspect-ratio dimensions, and bitrate in Mbps. */
export const QUALITY_OPTIONS = [
  { value: "4k" as const, label: "4K (2160p)", scale: 1, bitrateMbps: 45 },
  { value: "2k" as const, label: "2K (1440p)", scale: 2 / 3, bitrateMbps: 28 },
  { value: "1080p" as const, label: "1080p", scale: 0.5, bitrateMbps: 20 },
  { value: "720p" as const, label: "720p", scale: 1 / 3, bitrateMbps: 8 },
  { value: "480p" as const, label: "480p", scale: 1 / 4.5, bitrateMbps: 4 },
] as const;

export type QualityValue = (typeof QUALITY_OPTIONS)[number]["value"];

/** Video file extension / format. Browser support varies (e.g. WebM in Chrome, MP4 in Safari). MKV may fall back to WebM/MP4. */
export const VIDEO_EXTENSION_OPTIONS = [
  { value: "webm" as const, label: "WebM" },
  { value: "mp4" as const, label: "MP4" },
  { value: "mkv" as const, label: "MKV" },
] as const;

export type VideoExtensionValue =
  (typeof VIDEO_EXTENSION_OPTIONS)[number]["value"];

export interface ExportToVideoProps {
  /** Returns the globe canvas to record. */
  readonly getCanvas: () => HTMLCanvasElement | null;
  /** Currently selected country codes (used to compute duration and trigger replay). */
  readonly selectedCountries: readonly string[];
  /** Callback to replay the globe animation (e.g. updateCountryPins with selected countries). */
  readonly onReplayAnimation: () => void; /** Optional custom filename (without extension). */
  readonly filename?: string;
  /** Aspect ratio for exported video. If set, records to an offscreen canvas at this ratio. */
  readonly aspectRatio?: AspectRatioValue;
  /** Export resolution quality (4k, 2k, 1080p, 720p, 480p). */
  readonly quality?: QualityValue;
  /** Preferred video file extension (webm, mp4, or mkv). Fallback to supported codec if unavailable. */
  readonly videoExtension?: VideoExtensionValue;
  readonly disabled?: boolean;
  readonly className?: string;
  readonly style?: React.CSSProperties;
}
/** * Estimates total animation duration in ms based on number of arcs (n countries => n-1 arcs). */
function getEstimatedDurationMs(count: number): number {
  const arcs = Math.max(0, count - 1);
  return arcs * PER_ARC_MS + END_BUFFER_MS;
}

/** * Returns a supported MIME type, preferring the requested extension (webm, mp4, or mkv).
 * * MKV is rarely supported by MediaRecorder; we try it first then fall back to webm/mp4. */

function getPreferredMimeType(
  preferredExtension: VideoExtensionValue,
): string | null {
  const webmTypes = [
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm",
  ];
  const mp4Types = ["video/mp4"];
  const mkvTypes = ["video/x-matroska"];
  let order: string[];
  if (preferredExtension === "webm") {
    order = [...webmTypes, ...mp4Types];
  } else if (preferredExtension === "mp4") {
    order = [...mp4Types, ...webmTypes];
  } else {
    order = [...mkvTypes, ...webmTypes, ...mp4Types];
  }
  for (const type of order) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return null;
}

function getAspectRatioDimensions(
  value: AspectRatioValue,
  quality: QualityValue,
): {
  width: number;
  height: number;
  bitrateMbps: number;
} {
  const ratioOption = ASPECT_RATIO_OPTIONS.find((o) => o.value === value);
  const base = ratioOption
    ? { width: ratioOption.width, height: ratioOption.height }
    : { width: 3840, height: 2160 };
  const qualityOption = QUALITY_OPTIONS.find((o) => o.value === quality);
  const scale = qualityOption?.scale ?? 1;
  const bitrateMbps = qualityOption?.bitrateMbps ?? 45;
  return {
    width: Math.round(base.width * scale),
    height: Math.round(base.height * scale),
    bitrateMbps,
  };
}

/** * Draws source canvas onto target canvas, scaled to cover (cropping if needed). */
function drawCover(source: HTMLCanvasElement, target: HTMLCanvasElement): void {
  const ctx = target.getContext("2d");
  if (!ctx) return;
  const tw = target.width;
  const th = target.height;
  const sw = source.width;
  const sh = source.height;
  const scale = Math.max(tw / sw, th / sh);
  const dw = sw * scale;
  const dh = sh * scale;
  const dx = (tw - dw) / 2;
  const dy = (th - dh) / 2;
  ctx.drawImage(source, 0, 0, sw, sh, dx, dy, dw, dh);
}

export function ExportToVideo({
  getCanvas,
  selectedCountries,
  onReplayAnimation,
  filename = "globe-animation",
  aspectRatio,
  quality = "4k",
  videoExtension = "webm",
  disabled = false,
  className,
  style,
}: ExportToVideoProps) {
  const [status, setStatus] = useState<"idle" | "recording" | "encoding">(
    "idle",
  );
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startExport = useCallback(() => {
    setError(null);
    const canvas = getCanvas();
    if (!canvas) {
      setError("Globe canvas not ready. Try again in a moment.");
      return;
    }
    if (selectedCountries.length < 2) {
      setError("Select at least 2 countries to export the animation.");
      return;
    }

    const mimeType = getPreferredMimeType(videoExtension);
    if (!mimeType) {
      setError("Your browser does not support video recording.");
      return;
    }

    const durationMs = getEstimatedDurationMs(selectedCountries.length);
    let stream: MediaStream;
    let offscreen: HTMLCanvasElement | null = null;
    let bitrateMbps = 20;

    if (aspectRatio) {
      const {
        width,
        height,
        bitrateMbps: qBitrate,
      } = getAspectRatioDimensions(aspectRatio, quality);
      bitrateMbps = qBitrate;
      offscreen = document.createElement("canvas");
      offscreen.width = width;
      offscreen.height = height;
      const drawLoop = () => {
        const src = getCanvas();
        if (src && offscreen) drawCover(src, offscreen);
        rafRef.current = requestAnimationFrame(drawLoop);
      };
      rafRef.current = requestAnimationFrame(drawLoop);
      stream = offscreen.captureStream(RECORD_FPS);
    } else {
      stream = canvas.captureStream(RECORD_FPS);
    }

    const options: MediaRecorderOptions = {
      mimeType,
      videoBitsPerSecond: bitrateMbps * 1_000_000,
    };
    let mediaRecorder: MediaRecorder;

    try {
      mediaRecorder = new MediaRecorder(stream, options);
    } catch (err) {
      console.warn("MediaRecorder creation failed:", err);
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      setError("Failed to create recorder. Try a different browser.");
      return;
    }

    mediaRecorderRef.current = mediaRecorder;
    chunksRef.current = [];

    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    mediaRecorder.onstop = () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      setStatus("encoding");
      const blob = new Blob(chunksRef.current, { type: mimeType });
      let ext = "mp4";
      if (mimeType.includes("webm")) ext = "webm";
      else if (mimeType.includes("matroska")) ext = "mkv";
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${filename}.${ext}`;
      a.click();
      URL.revokeObjectURL(url);
      setStatus("idle");
      setProgress(0);
      mediaRecorderRef.current = null;
    };

    mediaRecorder.onerror = () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      setError("Recording failed.");
      setStatus("idle");
      setProgress(0);
      mediaRecorderRef.current = null;
    };

    // Trigger animation replay first
    onReplayAnimation();

    // Wait for animation to initialize before starting recording
    // This ensures frames are being rendered before capture begins
    setTimeout(() => {
      setStatus("recording");
      setProgress(0);
      mediaRecorder.start(100);
    }, 500);

    const startTime = Date.now();
    const progressInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      // Account for 500ms initialization delay in progress calculation
      setProgress(Math.min(100, (elapsed / (durationMs + 500)) * 100));
    }, 100);

    timeoutRef.current = setTimeout(() => {
      clearInterval(progressInterval);
      setProgress(100);
      if (mediaRecorderRef.current?.state === "recording") {
        mediaRecorderRef.current.stop();
      }
      timeoutRef.current = null;
    }, durationMs + 500); // Add 500ms initialization delay
  }, [
    getCanvas,
    selectedCountries,
    onReplayAnimation,
    filename,
    aspectRatio,
    quality,
    videoExtension,
  ]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      if (mediaRecorderRef.current?.state === "recording") {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const isDisabled =
    disabled || status !== "idle" || selectedCountries.length < 2;

  return (
    <div className={className} style={style}>
      <GlassButton
        variant="success"
        onClick={startExport}
        icon={Download}
        fullWidth
      >
        {status === "idle" && "Export to video"}
        {status === "recording" && `Recording… ${Math.round(progress)}%`}
        {status === "encoding" && "Saving…"}
      </GlassButton>
      {error && (
        <span style={{ marginLeft: 8, color: "#f87171", fontSize: 13 }}>
          {" "}
          {error}{" "}
        </span>
      )}{" "}
    </div>
  );
}

export default ExportToVideo;
