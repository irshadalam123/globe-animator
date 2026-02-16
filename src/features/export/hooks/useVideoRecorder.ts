import { useRef, useState, useCallback } from "react";

export function useVideoRecorder(canvas: HTMLCanvasElement | null) {
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const [isRecording, setIsRecording] = useState(false);

  const startRecording = useCallback(() => {
    if (!canvas) {
      console.error("Canvas is not available for recording");
      return;
    }

    try {
      const stream = canvas.captureStream(30);
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: "video/webm;codecs=vp9",
        videoBitsPerSecond: 2500000,
      });

      chunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.start();
      recorderRef.current = mediaRecorder;
      setIsRecording(true);
    } catch (error) {
      console.error("Failed to start recording:", error);
      setIsRecording(false);
    }
  }, [canvas]);

  const stopRecording = useCallback(async (): Promise<Blob | null> => {
    return new Promise((resolve) => {
      if (!recorderRef.current) {
        resolve(null);
        return;
      }

      const mediaRecorder = recorderRef.current;

      mediaRecorder.onstop = () => {
        const videoBlob = new Blob(chunksRef.current, {
          type: "video/webm",
        });
        chunksRef.current = [];
        recorderRef.current = null;
        setIsRecording(false);
        resolve(videoBlob);
      };

      mediaRecorder.stop();
    });
  }, []);

  return {
    startRecording,
    stopRecording,
    isRecording,
  };
}
