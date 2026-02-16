import { useState, useRef, useCallback } from "react";
import { captureFrame } from "../utils/frameCapture";
import { exportMP4FromFrames } from "../utils/videoExporter";

export function useFrameExporter() {
  const [isExporting, setIsExporting] = useState(false);
  const [frameCount, setFrameCount] = useState(0);
  const [isEncoding, setIsEncoding] = useState(false);
  const animationFrameRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const frameIndexRef = useRef<number>(0);
  const totalFramesRef = useRef<number>(0);
  const elementRef = useRef<HTMLElement | null>(null);
  const fpsRef = useRef<number>(30);
  const capturedFramesRef = useRef<{ name: string; data: Uint8Array; width: number; height: number }[]>([]);

  const startExport = useCallback(
    (options: {
      element: HTMLElement;
      durationMs: number;
      fps: number;
    }) => {
      if (isExporting) {
        return;
      }

      elementRef.current = options.element;
      fpsRef.current = options.fps;
      const totalFrames = Math.ceil((options.durationMs / 1000) * options.fps);
      totalFramesRef.current = totalFrames;
      frameIndexRef.current = 0;
      setFrameCount(0);
      setIsExporting(true);
      startTimeRef.current = performance.now();

      const captureLoop = async (currentTime: number) => {
        const elapsed = currentTime - startTimeRef.current;
        const expectedFrame = Math.floor((elapsed / 1000) * options.fps);

        if (expectedFrame >= totalFrames) {
          animationFrameRef.current = null;
          
          if (capturedFramesRef.current.length > 0) {
            setIsExporting(false);
            setIsEncoding(true);
            
            try {
              const firstFrame = capturedFramesRef.current[0];
              await exportMP4FromFrames({
                frames: capturedFramesRef.current.map((f) => ({
                  name: f.name,
                  data: f.data,
                })),
                fps: options.fps,
                width: firstFrame.width,
                height: firstFrame.height,
              });
            } catch (error) {
              console.error("Failed to export MP4:", error);
              alert("Failed to export video. " + (error instanceof Error ? error.message : "Unknown error"));
            } finally {
              setIsEncoding(false);
              capturedFramesRef.current = [];
              frameIndexRef.current = 0;
            }
          } else {
            setIsExporting(false);
            frameIndexRef.current = 0;
          }
          return;
        }

        if (expectedFrame > frameIndexRef.current && frameIndexRef.current < totalFrames) {
          const currentFrameIndex = frameIndexRef.current + 1;
          frameIndexRef.current = currentFrameIndex;
          
          try {
            const frameData = await captureFrame(elementRef.current!, currentFrameIndex);
            capturedFramesRef.current.push(frameData);
            setFrameCount(currentFrameIndex);
          } catch (error) {
            console.error(`Failed to capture frame ${currentFrameIndex}:`, error);
          }
        }

        if (frameIndexRef.current < totalFrames) {
          animationFrameRef.current = requestAnimationFrame(captureLoop);
        } else {
          animationFrameRef.current = null;
          
          if (capturedFramesRef.current.length > 0) {
            setIsExporting(false);
            setIsEncoding(true);
            
            try {
              const firstFrame = capturedFramesRef.current[0];
              await exportMP4FromFrames({
                frames: capturedFramesRef.current.map((f) => ({
                  name: f.name,
                  data: f.data,
                })),
                fps: options.fps,
                width: firstFrame.width,
                height: firstFrame.height,
              });
            } catch (error) {
              console.error("Failed to export MP4:", error);
              alert("Failed to export video. " + (error instanceof Error ? error.message : "Unknown error"));
            } finally {
              setIsEncoding(false);
              capturedFramesRef.current = [];
              frameIndexRef.current = 0;
            }
          } else {
            setIsExporting(false);
            frameIndexRef.current = 0;
          }
        }
      };

      animationFrameRef.current = requestAnimationFrame(captureLoop);
    },
    [isExporting]
  );

  const stopExport = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    setIsExporting(false);
    frameIndexRef.current = 0;
  }, []);

  return {
    startExport,
    stopExport,
    isExporting: isExporting || isEncoding,
    isEncoding,
    frameCount,
  };
}
