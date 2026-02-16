export interface AnimationPreset {
  cameraDistance: number;
  rotationSpeed: number;
  animationDuration: number;
  easing: string;
}

export const cinematicPresets: Record<string, AnimationPreset> = {
  cinematic: {
    cameraDistance: 3.5,
    rotationSpeed: 0.0005,
    animationDuration: 3,
    easing: 'power2.inOut',
  },
  documentary: {
    cameraDistance: 2.8,
    rotationSpeed: 0.001,
    animationDuration: 2,
    easing: 'linear',
  },
  news: {
    cameraDistance: 2.5,
    rotationSpeed: 0.002,
    animationDuration: 1.5,
    easing: 'power1.inOut',
  },
};
