interface ProgressRingProps {
  completed: number;
  total: number;
  allBloomed: boolean;
}

export function ProgressRing({ completed, total, allBloomed }: ProgressRingProps) {
  const size = 184;
  const strokeWidth = 9;
  const radius = (size - strokeWidth * 2 - 20) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = total > 0 ? Math.min(1, completed / total) : 0;
  const dashOffset = circumference * (1 - ratio);
  const center = size / 2;
  const percent = total > 0 ? Math.round(ratio * 100) : 0;

  return (
    <div className="relative flex w-full flex-col items-center justify-center">
      <div className="relative aspect-square w-[176px] max-w-full sm:w-[208px]">
        <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full" role="img" aria-label={`Today's progress: ${completed} of ${total} habits completed`}>
          <defs>
            <linearGradient id="ring-gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF0BC" />
              <stop offset="50%" stopColor="#D9AD46" />
              <stop offset="100%" stopColor="#A67C28" />
            </linearGradient>
            <radialGradient id="ring-inner-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#D9AD46" stopOpacity={allBloomed ? '0.2' : '0.08'} />
              <stop offset="100%" stopColor="#D9AD46" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Subtle geometric octagram frame behind the ring */}
          <rect
            x={center - 68}
            y={center - 68}
            width="136"
            height="136"
            rx="4"
            fill="none"
            stroke="#D9AD46"
            strokeOpacity={allBloomed ? '0.36' : '0.14'}
            strokeWidth="0.75"
          />
          <rect
            x={center - 68}
            y={center - 68}
            width="136"
            height="136"
            rx="4"
            fill="none"
            stroke="#D9AD46"
            strokeOpacity={allBloomed ? '0.36' : '0.14'}
            strokeWidth="0.75"
            transform={`rotate(45 ${center} ${center})`}
          />

          {/* Soft inner glow */}
          <circle cx={center} cy={center} r={radius - 4} fill="url(#ring-inner-glow)" />

          {/* Background track */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#243554"
            strokeWidth={strokeWidth}
          />

          {/* Thin ornamental inner hairline */}
          <circle
            cx={center}
            cy={center}
            r={radius - 11}
            fill="none"
            stroke="#D9AD46"
            strokeOpacity={allBloomed ? '0.45' : '0.18'}
            strokeWidth="0.75"
            strokeDasharray="2 5"
          />

          {/* Progress stroke */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="url(#ring-gold-grad)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform={`rotate(-90 ${center} ${center})`}
            className="transition-[stroke-dashoffset] duration-500 ease-out"
          />
        </svg>

        {/* Center figure */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-display text-5xl font-semibold leading-none tracking-tight text-[#F4ECE0] tabular-nums sm:text-[54px]">
            {completed}
            <span className="text-3xl font-medium text-[#B8A88C]">/{total}</span>
          </span>
          <span className="mt-2 text-xs font-medium tracking-wide text-[#D9AD46] tabular-nums">
            {total === 0 ? 'Add a habit' : allBloomed ? 'Garden in bloom' : `${percent}% today`}
          </span>
        </div>
      </div>
    </div>
  );
}
