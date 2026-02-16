import { useState, useCallback } from 'react';
import { useAutoTimeline } from '../../animation/hooks/useAutoTimeline';
import { useVideoRecorder } from './useVideoRecorder';

export const useGenerateVideo = (canvas: HTMLCanvasElement | null) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const { startTimeline, stopTimeline, currentPhase } = useAutoTimeline();
  const { startRecording, stopRecording } = useVideoRecorder(canvas);

  const generateVideo = useCallback(async (): Promise<Blob | null> => {
    console.log('Generate video called', isGenerating);
    if (!canvas || isGenerating) {
      console.warn('Cannot generate video: invalid canvas or already generating', canvas, isGenerating);
      return null;
    }

    setIsGenerating(true);

    try {
      console.log('Generating video...', isGenerating);
      // Start recording before timeline
      startRecording();

      // Start animation timeline
      startTimeline();

      // Calculate total timeline duration
      const totalDuration = 3000 + 4000 + 2000 + 3000; // intro + focus + hold + outro

      // Wait for timeline to complete
      await new Promise((resolve) => {
        setTimeout(resolve, totalDuration);
      });

      // Stop recording and get blob
      const videoBlob = await stopRecording();

      setIsGenerating(false);
      return videoBlob;
    } catch (error) {
      console.error('Failed to generate video:', error);
      stopTimeline();
      setIsGenerating(false);
      return null;
    }
  }, [canvas, isGenerating, startRecording, startTimeline, stopRecording, stopTimeline]);

  return {
    generateVideo,
    isGenerating,
  };
};