export interface CameraPreset {
  name: string;
  duration: number;
  description: string;
  position: {
    x: number;
    y: number;
    z: number;
  };
  target: {
    x: number;
    y: number;
    z: number;
  };
  fov?: number;
}

export const CAMERA_PRESETS: Record<string, CameraPreset> = {
  'orbit-wide': {
    name: 'Orbit Wide',
    duration: 4000,
    description: 'Wide orbital view of the entire globe',
    position: { x: 0, y: 50, z: 80 },
    target: { x: 0, y: 0, z: 0 },
    fov: 45,
  },
  'orbit-close': {
    name: 'Orbit Close',
    duration: 3000,
    description: 'Close orbital view for focused regions',
    position: { x: 30, y: 30, z: 50 },
    target: { x: 0, y: 0, z: 0 },
    fov: 50,
  },
  'pole-view': {
    name: 'Pole View',
    duration: 3500,
    description: 'Top-down view from north pole',
    position: { x: 0, y: 100, z: 5 },
    target: { x: 0, y: 0, z: 0 },
    fov: 40,
  },
  'equatorial-pan': {
    name: 'Equatorial Pan',
    duration: 5000,
    description: 'Equatorial sweep across the globe',
    position: { x: 0, y: 0, z: 80 },
    target: { x: 0, y: 0, z: 0 },
    fov: 45,
  },
  'default': {
    name: 'Default',
    duration: 2000,
    description: 'Standard isometric view',
    position: { x: 40, y: 40, z: 60 },
    target: { x: 0, y: 0, z: 0 },
    fov: 45,
  },
};