interface RecordingConfig {
  width: number;
  height: number;
  pixelRatio: number;
}

/**
 * Prepares canvas and scene for video recording
 * Locks resolution and optimizes rendering
 */
export const prepareForRecording = (canvas: HTMLCanvasElement): RecordingConfig => {
  const config: RecordingConfig = {
    width: canvas.width,
    height: canvas.height,
    pixelRatio: window.devicePixelRatio,
  };

  // Lock canvas resolution to prevent scaling during recording
  canvas.style.width = `${config.width}px`;
  canvas.style.height = `${config.height}px`;

  // Disable smooth scrolling to stabilize frame timing
  document.documentElement.style.scrollBehavior = 'auto';

  // Disable animations that might interfere with recording
  document.documentElement.style.animation = 'none';

  return config;
};

/**
 * Restores canvas and scene after video recording
 */
export const restoreAfterRecording = (canvas: HTMLCanvasElement, config: RecordingConfig): void => {
  // Restore canvas sizing
  canvas.style.width = '';
  canvas.style.height = '';

  // Restore scroll behavior
  document.documentElement.style.scrollBehavior = '';

  // Restore animations
  document.documentElement.style.animation = '';
};

/**
 * Gets optimal recording resolution based on canvas
 */
export const getOptimalRecordingResolution = (
  canvas: HTMLCanvasElement
): { width: number; height: number } => {
  return {
    width: canvas.width,
    height: canvas.height,
  };
};

/**
 * Validates canvas is ready for recording
 */
export const isCanvasReadyForRecording = (canvas: HTMLCanvasElement): boolean => {
  return !!(
    canvas &&
    canvas.width > 0 &&
    canvas.height > 0 &&
    canvas.getContext('webgl2', { preserveDrawingBuffer: true })
  );
};