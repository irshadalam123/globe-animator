// import { FFmpeg } from "@ffmpeg/ffmpeg";
// import { toBlobURL } from "@ffmpeg/util";
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { toBlobURL } from '@ffmpeg/util';

let ffmpegInstance: FFmpeg | null = null;
let isInitialized = false;

async function getFFmpeg(): Promise<FFmpeg> {
  if (ffmpegInstance && isInitialized) {
    return ffmpegInstance;
  }

  const ffmpeg = new FFmpeg();
  ffmpegInstance = ffmpeg;

  const baseURL = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm";

  try {
    await ffmpeg.load({
      coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, "text/javascript"),
      wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, "application/wasm"),
    });
    isInitialized = true;
    return ffmpeg;
  } catch (error) {
    console.error("Failed to load FFmpeg:", error);
    throw new Error("Failed to initialize FFmpeg.wasm");
  }
}

export async function exportMP4FromFrames(options: {
  frames: { name: string; data: Uint8Array }[];
  fps: number;
  width: number;
  height: number;
}): Promise<void> {
  const MAX_FRAMES = 300;
  
  if (options.frames.length === 0) {
    throw new Error("No frames to export");
  }

  if (options.frames.length > MAX_FRAMES) {
    throw new Error(`Too many frames (${options.frames.length}). Maximum is ${MAX_FRAMES}`);
  }

  const ffmpeg = await getFFmpeg();

  try {
    for (const frame of options.frames) {
      await ffmpeg.writeFile(frame.name, frame.data);
    }

    const outputFileName = "output.mp4";
    
    await ffmpeg.exec([
      "-framerate",
      options.fps.toString(),
      "-i",
      "frame_%04d.png",
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-y",
      outputFileName,
    ]);

    const data = await ffmpeg.readFile(outputFileName);
    const blob = new Blob([data], { type: "video/mp4" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "route-animation.mp4";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    for (const frame of options.frames) {
      await ffmpeg.deleteFile(frame.name);
    }
    await ffmpeg.deleteFile(outputFileName);
  } catch (error) {
    console.error("FFmpeg encoding error:", error);
    throw new Error("Failed to encode video. This may be due to memory limitations.");
  }
}
