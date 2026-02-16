import React from 'react';

interface CreatorControlsProps {
  onGenerateVideo: () => Promise<void>;
  onPlayRoute: () => void;
  isGenerating: boolean;
}

export const CreatorControls: React.FC<CreatorControlsProps> = ({
  onGenerateVideo,
  onPlayRoute,
  isGenerating,
}) => {
  return (
    <div className="flex flex-col gap-2">
      <button
        className="p-2 rounded-md border border-gray-300 text-sm bg-white cursor-pointer"
        onClick={onGenerateVideo}
        disabled={isGenerating}
      >
        {isGenerating ? 'Generating Video...' : 'Generate Video'}
      </button>

      <button
        className="p-2 rounded-md border border-gray-300 text-sm bg-white cursor-pointer"
        onClick={onPlayRoute}
        disabled={isGenerating}
      >
        Play Route Demo
      </button>
    </div>
  );
};