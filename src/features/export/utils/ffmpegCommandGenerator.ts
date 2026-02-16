export function generateFFmpegCommand(options: {
  fps: number;
  width: number;
  height: number;
  format: "mp4" | "webm";
}): string {
  const { fps, width, height, format } = options;

  if (format === "mp4") {
    return `ffmpeg -framerate ${fps} -i frame_%04d.png \\\n  -vf scale=${width}:${height} \\\n  -c:v libx264 -pix_fmt yuv420p output.mp4`;
  } else {
    return `ffmpeg -framerate ${fps} -i frame_%04d.png \\\n  -vf scale=${width}:${height} \\\n  -c:v libvpx-vp9 -b:v 0 -crf 30 output.webm`;
  }
}
