const countryCoordinates: Record<string, { lat: number; lng: number }> = {
  "United States of America": { lat: 39.8283, lng: -98.5795 },
  "United Kingdom": { lat: 55.3781, lng: -3.436 },
  France: { lat: 46.2276, lng: 2.2137 },
  Germany: { lat: 51.1657, lng: 10.4515 },
  Japan: { lat: 36.2048, lng: 138.2529 },
  China: { lat: 35.8617, lng: 104.1954 },
  India: { lat: 20.5937, lng: 78.9629 },
  Brazil: { lat: -14.235, lng: -51.9253 },
  Australia: { lat: -25.2744, lng: 133.7751 },
  Canada: { lat: 56.1304, lng: -106.3468 },
};

export function getCountryLatLng(
  country: string
): { lat: number; lng: number } | null {
  return countryCoordinates[country] || null;
}

