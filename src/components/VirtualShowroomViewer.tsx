'use client';

import React, { useState } from 'react';

const MATTERPORT_SHOWROOM_URL = 'https://my.matterport.com/show/?m=RQHf22peMLW&play=0';

interface VirtualShowroomViewerProps {
  title: string;
  loadingLabel: string;
  src?: string;
}

export default function VirtualShowroomViewer({
  title,
  loadingLabel,
  src = MATTERPORT_SHOWROOM_URL,
}: VirtualShowroomViewerProps) {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <div className="relative w-full h-full flex-1 bg-neutral-950">
      {isLoading && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-neutral-950 text-white/80 pointer-events-none">
          <div className="h-9 w-9 rounded-full border-2 border-white/20 border-t-white animate-spin" />
          <p className="text-sm tracking-wide">{loadingLabel}</p>
        </div>
      )}

      <iframe
        src={src}
        title={title}
        className="w-full h-full border-0 block"
        allow="autoplay; fullscreen; xr-spatial-tracking; vr; gyroscope; accelerometer"
        allowFullScreen
        loading="eager"
        onLoad={() => setIsLoading(false)}
      />
    </div>
  );
}
