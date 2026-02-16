interface CameraDecisionContext {
  distanceKm?: number;
  countrySize?: 'small' | 'medium' | 'large';
  contentType?: 'news' | 'documentary' | 'cinematic';
}

export const chooseCameraPreset = (context: CameraDecisionContext): string => {
  const { distanceKm, countrySize, contentType } = context;

  // Decision priority: contentType > countrySize > distanceKm

  // Content type takes precedence
  if (contentType === 'cinematic') {
    return 'orbit-wide';
  }

  if (contentType === 'documentary') {
    return 'equatorial-pan';
  }

  if (contentType === 'news') {
    return 'orbit-close';
  }

  // Country size as secondary factor
  if (countrySize === 'large') {
    return 'orbit-wide';
  }

  if (countrySize === 'small') {
    return 'orbit-close';
  }

  if (countrySize === 'medium') {
    return 'pole-view';
  }

  // Distance as tertiary factor
  if (distanceKm !== undefined) {
    if (distanceKm > 10000) {
      return 'orbit-wide';
    }

    if (distanceKm > 2000) {
      return 'equatorial-pan';
    }

    if (distanceKm <= 2000) {
      return 'orbit-close';
    }
  }

  // Fallback to default preset
  return 'default';
};