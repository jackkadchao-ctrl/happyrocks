import { useState } from 'react';
import { RockFaceId, RockFaceOverlay } from './RockFaceOverlay';

interface SpecimenImageProps {
  src: string;
  alt: string;
  title: string;
  className?: string;
  face?: RockFaceId;
  rockId?: string;
  isTrio?: boolean;
  compactFace?: boolean;
  modalFace?: boolean;
}

export function SpecimenImage({
  src,
  alt,
  title,
  className = '',
  face = 'none',
  rockId = '',
  isTrio = false,
  compactFace = false,
  modalFace = false,
}: SpecimenImageProps) {
  const [hasError, setHasError] = useState(false);
  const overlaySize = compactFace ? 'thumb' : modalFace ? 'modal' : 'card';

  if (hasError) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-gradient-to-br from-[#233820] to-[#142113] text-[#B8C7AE] p-6 select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          width="48"
          height="48"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className="mb-3 text-[#8DA082]"
        >
          <path
            d="M11 31.5C9.5 27.5 11.5 19.5 17 15.5C22.5 11.5 31 12 35.5 17C40 22 39 30.5 33.5 34C28 37.5 12.5 35.5 11 31.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            fill="#2D4529"
          />
          <path d="M18 24C21 22.5 25 23 28 25" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
        <span className="text-xs font-medium tracking-wide text-[#B8C7AE] text-center">{title}</span>
        <RockFaceOverlay face={face} rockId={rockId} isTrio={isTrio} size={overlaySize} />
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={className}
      />
      <RockFaceOverlay face={face} rockId={rockId} isTrio={isTrio} size={overlaySize} />
    </div>
  );
}
