import { geoJsonData } from "./geoJsonData";

export interface CountryOption {
  value: string;
  label: string;
}

export const getCountryOptions = (): CountryOption[] => {
  const countries = geoJsonData.features.map((feature) => {
    const name = feature.properties.name;
    return {
      value: name,
      label: name,
    };
  });

  // Sort alphabetically
  return countries.sort((a, b) => a.label.localeCompare(b.label));
};
