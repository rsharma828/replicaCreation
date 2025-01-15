import React, { useState } from 'react';

type VideoCardProps = {
  videoUrl: string;
  name: string;
  onSelect: (selected: boolean) => void; // Callback to notify parent when video is selected/deselected
};

const VideoCard: React.FC<VideoCardProps> = ({ videoUrl, name, onSelect }) => {
  const [selected, setSelected] = useState(false);

  const handleSelect = () => {
    const newSelectedState = !selected;
    setSelected(newSelectedState);
    onSelect(newSelectedState);
  };

  return (
    <div className="flex flex-col bg-white rounded-lg shadow-md overflow-hidden w-full">
      {/* Video Section */}
      <div className="relative h-[180px]">
        <video
          src={videoUrl}
          controls
          muted
          height={100}
          width={200}
          className="absolute inset-0 w-full h-full object-cover"
          onError={(e) => console.error('Video playback error:', e)}
        >
          <source src={videoUrl} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      </div>

      {/* Name and Select Button Section */}
      <div className="p-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold truncate">{name}</h2>
        <button
          onClick={handleSelect}
          className={`p-2 rounded-full ${selected ? 'bg-green-500' : 'bg-gray-300'}`}
          aria-label="Select"
        >
          {selected ? (
            <span className="text-white">✓</span>
          ) : (
            <span className="text-gray-700">+</span>
          )}
        </button>
      </div>
    </div>
  );
};

export default VideoCard;
