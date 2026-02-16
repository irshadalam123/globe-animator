import { geoJsonData } from "../../../shared/utils/geoJsonData";

/* Constants and Helpers defined outside to keep component clean */
const svgWidth = 2048;
const svgHeight = 1024;

const projectPoint = (lon: number, lat: number): [number, number] => {
  const x = ((lon + 180) / 360) * svgWidth;
  const y = ((90 - lat) / 180) * svgHeight;
  return [x, y];
};

const pathFromCoordinates = (coords: number[][]): string => {
  if (coords.length === 0) return "";
  const [x0, y0] = projectPoint(coords[0][0], coords[0][1]);
  let path = `M${x0},${y0}`;
  for (let i = 1; i < coords.length; i++) {
    const [x, y] = projectPoint(coords[i][0], coords[i][1]);
    path += `L${x},${y}`;
  }
  path += "Z";
  return path;
};

export const buildSvgFromGeoJson = (selectedCountryName?: string): string => {
  const paths: string[] = [];

  geoJsonData.features.forEach((feature: any) => {
    const geometry = feature.geometry;
    if (!geometry) return;
    const countryName = feature.properties?.name;
    const isSelected =
      selectedCountryName && countryName === selectedCountryName;
    const fillColor = isSelected ? "#3b82f6" : "none";
    const strokeColor = isSelected ? "#2563eb" : "#38bdf8";
    const strokeWidth = isSelected ? "2" : "1";

    if (geometry.type === "Polygon") {
      const coordinates = geometry.coordinates as number[][][];
      coordinates.forEach((ring: number[][]) => {
        const d = pathFromCoordinates(ring);
        if (d) {
          paths.push(
            `<path d="${d}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}" />`,
          );
        }
      });
    } else if (geometry.type === "MultiPolygon") {
      const coordinates = geometry.coordinates as number[][][][];
      coordinates.forEach((polygon: number[][][]) => {
        polygon.forEach((ring: number[][]) => {
          const d = pathFromCoordinates(ring);
          if (d) {
            paths.push(
              `<path d="${d}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}" />`,
            );
          }
        });
      });
    }
  });

  const svgContent = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${svgWidth}" height="${svgHeight}" viewBox="0 0 ${svgWidth} ${svgHeight}">
      <rect width="100%" height="100%" fill="none" />
      ${paths.join("\n")}
      </svg>
  `;

  return svgContent.trim();
};