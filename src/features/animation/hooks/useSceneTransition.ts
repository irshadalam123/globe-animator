import { useState, useCallback, useRef } from 'react';

export const useSceneTransition = () => {
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [opacity, setOpacity] = useState(1);
  const animationRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  const startTransition = useCallback((mode: '2d' | '3d') => {
    setIsTransitioning(true);

    if (animationRef.current !== null) {
      cancelAnimationFrame(animationRef.current);
    }

    startTimeRef.current = performance.now();
    const duration = 300;

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);

      setOpacity(1 - progress);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setOpacity(0);
        animationRef.current = null;
        setIsTransitioning(false);
      }
    };

    animationRef.current = requestAnimationFrame(animate);
  }, []);

  return { startTransition, isTransitioning, opacity };
};