import type { TimelinePreset } from "../presets/timelinePresets";

export async function runTimeline(
  preset: TimelinePreset,
  actions: {
    moveCamera: () => Promise<void>;
    drawRoute: () => Promise<void>;
    fadeGlow: () => Promise<void>;
    hold?: () => Promise<void>;
  }
): Promise<void> {
  await actions.moveCamera();
  
  const glowDelay = preset.cameraMoveDuration + preset.routeDrawDuration * 0.1;
  
  setTimeout(() => {
    actions.fadeGlow();
  }, glowDelay);
  
  await actions.drawRoute();
  
  if (actions.hold) {
    await actions.hold();
  } else {
    await new Promise((resolve) => {
      setTimeout(resolve, preset.holdAfterRouteMs);
    });
  }
}
