import { useState, useCallback, useRef } from 'react';

type AnimationPhase = 'idle' | 'intro' | 'focus' | 'hold' | 'outro';

interface PhaseConfig {
  duration: number;
  nextPhase: AnimationPhase;
}

const PHASE_TIMINGS: Record<Exclude<AnimationPhase, 'idle'>, PhaseConfig> = {
  intro: { duration: 3000, nextPhase: 'focus' },
  focus: { duration: 4000, nextPhase: 'hold' },
  hold: { duration: 2000, nextPhase: 'outro' },
  outro: { duration: 3000, nextPhase: 'idle' },
};

export const useAutoTimeline = () => {
  const [currentPhase, setCurrentPhase] = useState<AnimationPhase>('idle');
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startTimeline = useCallback(() => {
    if (currentPhase !== 'idle') return;

    const transitionPhase = (phase: AnimationPhase) => {
      if (phase === 'idle') {
        setCurrentPhase('idle');
        return;
      }

      setCurrentPhase(phase);
      const config = PHASE_TIMINGS[phase];
      timeoutRef.current = setTimeout(
        () => transitionPhase(config.nextPhase),
        config.duration
      );
    };

    transitionPhase('intro');
  }, [currentPhase]);

  const stopTimeline = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setCurrentPhase('idle');
  }, []);

  return {
    startTimeline,
    stopTimeline,
    currentPhase,
  };
};