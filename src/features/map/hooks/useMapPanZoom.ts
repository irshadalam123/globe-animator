import { useCallback, useRef } from 'react';

interface ViewOptions {
  duration?: number;
  easing?: 'linear' | 'easeInOut' | 'easeOut';
}

interface ViewState {
  x: number;
  y: number;
  scale: number;
}

const easeInOut = (t: number): number => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
const easeOut = (t: number): number => 1 - (1 - t) * (1 - t);
const linear = (t: number): number => t;

export const useMapPanZoom = () => {
  const animationRef = useRef<number | null>(null);
  const currentStateRef = useRef<ViewState>({ x: 0, y: 0, scale: 1 });
  const startStateRef = useRef<ViewState>({ x: 0, y: 0, scale: 1 });
  const startTimeRef = useRef<number>(0);
  const durationRef = useRef<number>(0);
  const easingRef = useRef<(t: number) => number>(linear);
  const onUpdateRef = useRef<(state: ViewState) => void>(() => {});

  const getEasingFunction = (easing: string): ((t: number) => number) => {
    switch (easing) {
      case 'easeInOut':
        return easeInOut;
      case 'easeOut':
        return easeOut;
      default:
        return linear;
    }
  };

  const animate = useCallback((currentTime: number) => {
    const elapsed = currentTime - startTimeRef.current;
    const progress = Math.min(elapsed / durationRef.current, 1);
    const easedProgress = easingRef.current(progress);

    const newState: ViewState = {
      x: startStateRef.current.x + (currentStateRef.current.x - startStateRef.current.x) * easedProgress,
      y: startStateRef.current.y + (currentStateRef.current.y - startStateRef.current.y) * easedProgress,
      scale: startStateRef.current.scale + (currentStateRef.current.scale - startStateRef.current.scale) * easedProgress,
    };

    onUpdateRef.current(newState);

    if (progress < 1) {
      animationRef.current = requestAnimationFrame(animate);
    } else {
      animationRef.current = null;
    }
  }, []);

  const setView = useCallback(
    (x: number, y: number, scale: number, options: ViewOptions = {}) => {
      const { duration = 600, easing = 'easeInOut' } = options;

      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
      }

      startStateRef.current = { ...currentStateRef.current };
      currentStateRef.current = { x, y, scale };
      startTimeRef.current = performance.now();
      durationRef.current = duration;
      easingRef.current = getEasingFunction(easing);

      animationRef.current = requestAnimationFrame(animate);
    },
    [animate]
  );

  const setOnUpdate = useCallback((callback: (state: ViewState) => void) => {
    onUpdateRef.current = callback;
  }, []);

  return { setView, setOnUpdate, getState: () => currentStateRef.current };
};