import React from 'react';

interface PresetSelectorProps {
  presets: Record<string, unknown>;
  activePreset?: string;
  onChange: (presetKey: string) => void;
}

export const PresetSelector: React.FC<PresetSelectorProps> = ({
  presets,
  activePreset,
  onChange,
}) => {
  const presetKeys = Object.keys(presets);

  return (
    <div style={{ padding: '12px' }}>
      <label
        style={{
          display: 'block',
          fontSize: '14px',
          fontWeight: '600',
          marginBottom: '8px',
          color: '#1f2937',
        }}
      >
        Animation Preset
      </label>
      <select
        value={activePreset || ''}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: '100%',
          padding: '8px',
          borderRadius: '4px',
          border: '1px solid #d1d5db',
          fontSize: '14px',
          backgroundColor: '#ffffff',
          cursor: 'pointer',
        }}
      >
        <option value="" disabled>
          Select a preset
        </option>
        {presetKeys.map((key) => (
          <option key={key} value={key}>
            {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}
          </option>
        ))}
      </select>
    </div>
  );
};