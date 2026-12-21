import { useEffect, type CSSProperties } from 'react';

interface BloomCelebrationProps {
  onDismiss: () => void;
}

const PETALS: ReadonlyArray<{
  id: number;
  left: string;
  size: number;
  delay: string;
  dur: string;
  driftX: string;
  rot: string;
  color: string;
}> = [
  { id: 1, left: '6%', size: 12, delay: '0s', dur: '3.2s', driftX: '28px', rot: '240deg', color: '#F2CE74' },
  { id: 2, left: '14%', size: 9, delay: '0.35s', dur: '3.6s', driftX: '-22px', rot: '310deg', color: '#F4ECE0' },
  { id: 3, left: '23%', size: 14, delay: '0.15s', dur: '3.4s', driftX: '34px', rot: '200deg', color: '#D9AD46' },
  { id: 4, left: '32%', size: 10, delay: '0.5s', dur: '3.1s', driftX: '-18px', rot: '280deg', color: '#E6D7BE' },
  { id: 5, left: '41%', size: 13, delay: '0.2s', dur: '3.7s', driftX: '26px', rot: '340deg', color: '#F2CE74' },
  { id: 6, left: '50%', size: 11, delay: '0.4s', dur: '3.3s', driftX: '-30px', rot: '220deg', color: '#F4ECE0' },
  { id: 7, left: '59%', size: 14, delay: '0.1s', dur: '3.5s', driftX: '20px', rot: '300deg', color: '#D9AD46' },
  { id: 8, left: '68%', size: 9, delay: '0.45s', dur: '3.2s', driftX: '-24px', rot: '250deg', color: '#E6D7BE' },
  { id: 9, left: '77%', size: 13, delay: '0.25s', dur: '3.6s', driftX: '32px', rot: '320deg', color: '#F2CE74' },
  { id: 10, left: '86%', size: 10, delay: '0.55s', dur: '3.4s', driftX: '-26px', rot: '210deg', color: '#F4ECE0' },
  { id: 11, left: '93%', size: 12, delay: '0.05s', dur: '3.8s', driftX: '-16px', rot: '290deg', color: '#D9AD46' },
  { id: 12, left: '19%', size: 10, delay: '0.8s', dur: '3.3s', driftX: '18px', rot: '260deg', color: '#F2CE74' },
  { id: 13, left: '46%', size: 12, delay: '0.7s', dur: '3.5s', driftX: '30px', rot: '190deg', color: '#D9AD46' },
  { id: 14, left: '72%', size: 11, delay: '0.65s', dur: '3.4s', driftX: '-20px', rot: '310deg', color: '#F4ECE0' },
];

export function BloomCelebration({ onDismiss }: BloomCelebrationProps) {
  useEffect(() => {
    const timeout = window.setTimeout(onDismiss, 4800);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        onDismiss();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener('keydown', onKey);
    };
  }, [onDismiss]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-6"
      role="status"
      aria-live="polite"
      onClick={onDismiss}
    >
      {/* Soft twilight scrim */}
      <div className="pointer-events-none absolute inset-0 bg-[#08101F]/65 backdrop-blur-[2px]" />

      {/* Drifting golden geometric petals */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {PETALS.map((petal) => {
          const style: CSSProperties = {
            left: petal.left,
            top: '-24px',
            '--drift-x': petal.driftX,
            '--drift-rot': petal.rot,
            '--drift-dur': petal.dur,
            '--drift-delay': petal.delay,
          } as CSSProperties;
          return (
            <svg
              key={petal.id}
              width={petal.size}
              height={petal.size * 1.4}
              viewBox="0 0 12 18"
              style={style}
              className="animate-petal-drift absolute"
            >
              <path d="M6 0 C11 5, 11 12, 6 18 C1 12, 1 5, 6 0 Z" fill={petal.color} />
            </svg>
          );
        })}
      </div>

      {/* Expanding golden oasis ring */}
      <div
        className="animate-bloom-radiance pointer-events-none absolute h-72 w-72 rounded-full border border-[#F2CE74]/45"
        aria-hidden="true"
      />

      {/* Compact luxury celebration card */}
      <div
        className="animate-sheet-up relative w-full max-w-xs rounded-3xl border border-[#F2CE74]/55 bg-[#122038]/95 px-7 py-8 text-center shadow-[0_24px_80px_-20px_rgba(217,173,70,0.45)]"
        onClick={(e) => e.stopPropagation()}
      >
        <svg viewBox="0 0 96 96" className="mx-auto h-20 w-20" aria-hidden="true">
          <defs>
            <linearGradient id="celebrate-gold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF5D6" />
              <stop offset="55%" stopColor="#D9AD46" />
              <stop offset="100%" stopColor="#9F7624" />
            </linearGradient>
          </defs>
          <rect
            x="20"
            y="20"
            width="56"
            height="56"
            fill="none"
            stroke="#D9AD46"
            strokeOpacity="0.4"
            strokeWidth="0.9"
          />
          <rect
            x="20"
            y="20"
            width="56"
            height="56"
            fill="none"
            stroke="#D9AD46"
            strokeOpacity="0.4"
            strokeWidth="0.9"
            transform="rotate(45 48 48)"
          />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
            <path
              key={angle}
              d="M48 48 C42 36, 42 20, 48 10 C54 20, 54 36, 48 48 Z"
              transform={`rotate(${angle} 48 48)`}
              fill={i % 2 === 0 ? 'url(#celebrate-gold)' : '#F4ECE0'}
              opacity={i % 2 === 0 ? '0.96' : '0.8'}
            />
          ))}
          <circle cx="48" cy="48" r="8" fill="#0C1628" stroke="#F2CE74" strokeWidth="1.5" />
          <circle cx="48" cy="48" r="3" fill="#F2CE74" />
        </svg>

        <h2 className="mt-4 font-display text-3xl font-semibold text-[#F4ECE0]">
          Full bloom today
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#E6D7BE]">
          Every habit is complete, DrRexie. Your whole garden is blooming.
        </p>
        <button
          type="button"
          onClick={onDismiss}
          className="mt-6 h-11 w-full rounded-xl bg-[#D9AD46] px-5 text-sm font-semibold text-[#0C1628] transition-colors hover:bg-[#F2CE74] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2CE74]"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
