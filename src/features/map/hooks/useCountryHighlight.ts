import { useMemo } from 'react';

interface CountryStyle {
  fill: string;
  stroke: string;
  strokeWidth: string;
  filter?: string;
}

export const useCountryHighlight = (selectedCountryCode?: string) => {
  const getCountryStyle = useMemo(
    () => (countryCode: string): CountryStyle => {
      const isSelected = selectedCountryCode === countryCode;

      return {
        fill: isSelected ? '#3b82f6' : '#e5e7eb',
        stroke: isSelected ? '#1e40af' : '#9ca3af',
        strokeWidth: isSelected ? '1.5' : '0.5',
        filter: isSelected ? 'drop-shadow(0 0 8px rgba(59, 130, 246, 0.6))' : undefined,
      };
    },
    [selectedCountryCode]
  );

  return { getCountryStyle };
};