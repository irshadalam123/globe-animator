export interface TimelinePreset {
  cameraMoveDuration: number;
  routeDrawDuration: number;
  glowFadeInDuration: number;
  holdAfterRouteMs: number;
  fps: number;
}

export const TIMELINE_PRESETS: Record<string, TimelinePreset> = {
  quick: {
    cameraMoveDuration: 800,
    routeDrawDuration: 2000,
    glowFadeInDuration: 300,
    holdAfterRouteMs: 1500,
    fps: 30,
  },
  standard: {
    cameraMoveDuration: 1500,
    routeDrawDuration: 3000,
    glowFadeInDuration: 500,
    holdAfterRouteMs: 3000,
    fps: 30,
  },
  cinematic: {
    cameraMoveDuration: 2500,
    routeDrawDuration: 4000,
    glowFadeInDuration: 800,
    holdAfterRouteMs: 5000,
    fps: 30,
  },
};
