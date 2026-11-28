export type RockFaceId = 'none' | 'classic' | 'happy' | 'wink' | 'chill' | 'derp';

export interface RockFaceOption {
  id: Exclude<RockFaceId, 'none'>;
  label: string;
}

export const ROCK_FACE_OPTIONS: RockFaceOption[] = [
  { id: 'classic', label: 'Simple Smile' },
  { id: 'happy', label: 'Big Grin' },
  { id: 'wink', label: 'Wink' },
  { id: 'chill', label: 'Calm' },
  { id: 'derp', label: 'Goofy' },
];

interface FaceSvgProps {
  face: Exclude<RockFaceId, 'none'>;
  inkTone?: 'dark' | 'light';
  className?: string;
}

export function FaceGlyph({ face, inkTone = 'dark', className = 'w-16 h-16' }: FaceSvgProps) {
  const stroke = inkTone === 'light' ? '#F5F1E8' : '#181512';
  const halo = inkTone === 'light' ? 'rgba(18, 14, 10, 0.5)' : 'rgba(245, 241, 232, 0.42)';

  const renderPaths = (strokeColor: string, extraWidth = 0) => {
    const w = 3.2 + extraWidth;
    switch (face) {
      case 'classic':
        return (
          <>
            <circle cx="24" cy="24" r={3 + extraWidth * 0.4} fill={strokeColor} />
            <circle cx="48" cy="24" r={3 + extraWidth * 0.4} fill={strokeColor} />
            <path
              d="M21 38C25.5 45 46.5 45 51 38"
              stroke={strokeColor}
              strokeWidth={w}
              strokeLinecap="round"
              fill="none"
            />
          </>
        );
      case 'happy':
        return (
          <>
            <path
              d="M20 26C21.5 21 26.5 21 28 26"
              stroke={strokeColor}
              strokeWidth={w}
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M44 26C45.5 21 50.5 21 52 26"
              stroke={strokeColor}
              strokeWidth={w}
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M20 35C22 47 50 47 52 35Z"
              stroke={strokeColor}
              strokeWidth={w * 0.85}
              strokeLinejoin="round"
              fill="none"
            />
          </>
        );
      case 'wink':
        return (
          <>
            <circle cx="24" cy="24" r={3 + extraWidth * 0.4} fill={strokeColor} />
            <path
              d="M43 24.5C45.5 22 50.5 22 53 24.5"
              stroke={strokeColor}
              strokeWidth={w}
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M22 38C27 45 45 44 50 36"
              stroke={strokeColor}
              strokeWidth={w}
              strokeLinecap="round"
              fill="none"
            />
          </>
        );
      case 'chill':
        return (
          <>
            <line
              x1="19"
              y1="24"
              x2="29"
              y2="24"
              stroke={strokeColor}
              strokeWidth={w}
              strokeLinecap="round"
            />
            <line
              x1="43"
              y1="24"
              x2="53"
              y2="24"
              stroke={strokeColor}
              strokeWidth={w}
              strokeLinecap="round"
            />
            <path
              d="M25 38.5C31 41.5 41 41.5 47 38.5"
              stroke={strokeColor}
              strokeWidth={w}
              strokeLinecap="round"
              fill="none"
            />
          </>
        );
      case 'derp':
        return (
          <>
            <circle cx="23" cy="22" r={3.2 + extraWidth * 0.4} fill={strokeColor} />
            <circle cx="49" cy="26" r={2.6 + extraWidth * 0.4} fill={strokeColor} />
            <path
              d="M21 37C27 43 45 43 51 37"
              stroke={strokeColor}
              strokeWidth={w}
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M39 40.5V46C39 48.2 41 49.5 43 49.5C45 49.5 47 48.2 47 46V39.5"
              stroke={strokeColor}
              strokeWidth={w * 0.85}
              strokeLinecap="round"
              fill="none"
            />
          </>
        );
    }
  };

  return (
    <svg viewBox="0 0 72 60" fill="none" aria-hidden="true" className={className}>
      <g>{renderPaths(halo, 2.2)}</g>
      <g>{renderPaths(stroke, 0)}</g>
    </svg>
  );
}

interface RockFaceOverlayProps {
  face: RockFaceId;
  rockId?: string;
  isTrio?: boolean;
  compact?: boolean;
  size?: 'thumb' | 'card' | 'modal';
}

export function RockFaceOverlay({
  face,
  rockId = '',
  isTrio = false,
  compact = false,
  size,
}: RockFaceOverlayProps) {
  if (face === 'none') return null;

  const resolvedSize = size ?? (compact ? 'thumb' : 'card');
  const resolvedTrio = isTrio || rockId === 'field-trio-06';
  const useLightInk = rockId === 'yard-slate-03' || rockId === 'driveway-basalt-05';

  if (resolvedTrio) {
    const trioSizeClass =
      resolvedSize === 'thumb'
        ? 'w-5 h-4'
        : resolvedSize === 'modal'
          ? 'w-14 h-12 sm:w-16 sm:h-14'
          : 'w-11 h-9 sm:w-12 sm:h-10';

    return (
      <div className="absolute inset-0 pointer-events-none select-none">
        <div className="absolute left-[20%] top-[53%] -translate-x-1/2 -translate-y-1/2">
          <FaceGlyph face={face} inkTone="dark" className={trioSizeClass} />
        </div>
        <div className="absolute left-[50%] top-[50%] -translate-x-1/2 -translate-y-1/2">
          <FaceGlyph face={face} inkTone="light" className={trioSizeClass} />
        </div>
        <div className="absolute left-[80.5%] top-[52%] -translate-x-1/2 -translate-y-1/2">
          <FaceGlyph face={face} inkTone="light" className={trioSizeClass} />
        </div>
      </div>
    );
  }

  const glyphSizeClass =
    resolvedSize === 'thumb'
      ? 'w-8 h-7'
      : resolvedSize === 'modal'
        ? 'w-20 h-16 sm:w-24 sm:h-20'
        : 'w-16 h-14 sm:w-20 sm:h-16';

  return (
    <div className="absolute inset-0 pointer-events-none select-none flex items-center justify-center pt-[4%]">
      <FaceGlyph
        face={face}
        inkTone={useLightInk ? 'light' : 'dark'}
        className={glyphSizeClass}
      />
    </div>
  );
}
