import type { GrowthStage, PlantSpecies } from '../types/habit';

interface PlantIllustrationProps {
  stage: GrowthStage;
  species: PlantSpecies;
  completedToday: boolean;
  allBloomed: boolean;
  uid: string;
}

function FlowerHead({ species, goldGrad, ivoryGrad }: { species: PlantSpecies; goldGrad: string; ivoryGrad: string }) {
  switch (species) {
    case 'lotus':
      return (
        <g>
          {/* Outer back petals */}
          <path d="M60 44 C46 32, 30 34, 28 48 C36 52, 49 52, 60 50 Z" fill={`url(#${goldGrad})`} opacity="0.82" />
          <path d="M60 44 C74 32, 90 34, 92 48 C84 52, 71 52, 60 50 Z" fill={`url(#${goldGrad})`} opacity="0.82" />
          {/* Mid petals */}
          <path d="M60 48 C42 36, 36 18, 49 14 C55 23, 58 35, 60 48 Z" fill={`url(#${ivoryGrad})`} />
          <path d="M60 48 C78 36, 84 18, 71 14 C65 23, 62 35, 60 48 Z" fill={`url(#${ivoryGrad})`} />
          {/* Center lotus petal */}
          <path d="M60 50 C48 36, 48 16, 60 6 C72 16, 72 36, 60 50 Z" fill={`url(#${goldGrad})`} />
          <path d="M60 47 C54 36, 54 22, 60 13 C66 22, 66 36, 60 47 Z" fill="#FFF7E4" opacity="0.65" />
          <circle cx="60" cy="44" r="4.2" fill="#F2CE74" stroke="#9F7624" strokeWidth="1" />
        </g>
      );
    case 'rose':
      return (
        <g>
          <path d="M60 10 C75 10, 86 22, 82 36 C78 48, 66 54, 60 54 C54 54, 42 48, 38 36 C34 22, 45 10, 60 10 Z" fill={`url(#${goldGrad})`} />
          <path d="M60 16 C70 16, 78 25, 74 35 C71 44, 64 47, 60 47 C56 47, 49 44, 46 35 C42 25, 50 16, 60 16 Z" fill={`url(#${ivoryGrad})`} opacity="0.92" />
          <path d="M60 22 C67 22, 71 29, 67 36 C64 41, 56 41, 53 36 C49 29, 53 22, 60 22 Z" fill={`url(#${goldGrad})`} />
          <path d="M55 31 C56 26, 64 26, 64 31 C64 35, 57 35, 57 31" fill="none" stroke="#FFF7E4" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    case 'star':
      return (
        <g>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
            <path
              key={angle}
              d="M60 32 L54 17 L60 5 L66 17 Z"
              transform={`rotate(${angle} 60 32)`}
              fill={i % 2 === 0 ? `url(#${goldGrad})` : `url(#${ivoryGrad})`}
            />
          ))}
          <circle cx="60" cy="32" r="7.5" fill="#9F7624" />
          <circle cx="60" cy="32" r="4.5" fill="#F2CE74" />
          <circle cx="60" cy="32" r="1.8" fill="#FFF7E4" />
        </g>
      );
    case 'iris':
      return (
        <g>
          {/* Drooping outer falls */}
          <path d="M60 36 C44 36, 30 44, 34 56 C44 58, 55 48, 60 40 Z" fill={`url(#${goldGrad})`} />
          <path d="M60 36 C76 36, 90 44, 86 56 C76 58, 65 48, 60 40 Z" fill={`url(#${goldGrad})`} />
          {/* Tall inner standards */}
          <path d="M60 38 C50 28, 44 12, 60 6 C76 12, 70 28, 60 38 Z" fill={`url(#${ivoryGrad})`} />
          <path d="M58 36 C46 30, 40 20, 47 13 C54 16, 57 26, 58 36 Z" fill={`url(#${goldGrad})`} opacity="0.88" />
          <path d="M62 36 C74 30, 80 20, 73 13 C66 16, 63 26, 62 36 Z" fill={`url(#${goldGrad})`} opacity="0.88" />
          <path d="M60 36 L60 15" stroke="#9F7624" strokeWidth="1" opacity="0.6" />
          <circle cx="60" cy="37" r="4" fill="#F2CE74" />
        </g>
      );
    case 'poppy':
      return (
        <g>
          <ellipse cx="46" cy="30" rx="16" ry="13" transform="rotate(-18 46 30)" fill={`url(#${goldGrad})`} opacity="0.9" />
          <ellipse cx="74" cy="30" rx="16" ry="13" transform="rotate(18 74 30)" fill={`url(#${goldGrad})`} opacity="0.9" />
          <ellipse cx="60" cy="21" rx="15" ry="12" fill={`url(#${ivoryGrad})`} />
          <ellipse cx="60" cy="37" rx="15" ry="10" fill={`url(#${ivoryGrad})`} opacity="0.92" />
          <circle cx="60" cy="31" r="7" fill="#0C1628" />
          <circle cx="60" cy="31" r="4.2" fill="none" stroke="#F2CE74" strokeWidth="1.2" strokeDasharray="2 2" />
          <circle cx="60" cy="31" r="1.8" fill="#F2CE74" />
        </g>
      );
    case 'palm':
      return (
        <g>
          {[-55, -28, 0, 28, 55].map((angle) => (
            <path
              key={angle}
              d="M60 40 C55 26, 56 12, 60 6 C64 12, 65 26, 60 40 Z"
              transform={`rotate(${angle} 60 40)`}
              fill={angle === 0 ? `url(#${ivoryGrad})` : `url(#${goldGrad})`}
            />
          ))}
          <circle cx="53" cy="37" r="3" fill="#F2CE74" />
          <circle cx="67" cy="37" r="3" fill="#F2CE74" />
          <circle cx="60" cy="39" r="3.6" fill="#FFF7E4" />
        </g>
      );
  }
}

export function PlantIllustration({
  stage,
  species,
  completedToday,
  allBloomed,
  uid,
}: PlantIllustrationProps) {
  const goldGrad = `gold-${uid}`;
  const ivoryGrad = `ivory-${uid}`;
  const leafGrad = `leaf-${uid}`;
  const haloGrad = `halo-${uid}`;

  return (
    <svg
      viewBox="0 0 120 112"
      className="h-full w-full overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={goldGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F8DF95" />
          <stop offset="52%" stopColor="#D9AD46" />
          <stop offset="100%" stopColor="#9F7624" />
        </linearGradient>
        <linearGradient id={ivoryGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFF8EC" />
          <stop offset="100%" stopColor="#E1CCA5" />
        </linearGradient>
        <linearGradient id={leafGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9BC1B9" />
          <stop offset="100%" stopColor="#577E7A" />
        </linearGradient>
        <radialGradient id={haloGrad} cx="50%" cy="42%" r="48%">
          <stop offset="0%" stopColor="#F2CE74" stopOpacity={allBloomed ? '0.42' : completedToday ? '0.26' : '0.1'} />
          <stop offset="100%" stopColor="#F2CE74" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft ambient aura behind plant */}
      <circle cx="60" cy="48" r={allBloomed ? 46 : 38} fill={`url(#${haloGrad})`} />

      {/* Geometric star halo when garden is in full bloom */}
      {allBloomed && (
        <g opacity="0.5" stroke="#F2CE74" strokeWidth="0.7" fill="none">
          <path d="M60 4 L68 28 L92 36 L68 44 L60 68 L52 44 L28 36 L52 28 Z" />
        </g>
      )}

      {/* Quiet arched framing motif behind the specimen */}
      <path
        d="M20 92 L20 56 C20 28, 38 12, 60 12 C82 12, 100 28, 100 56 L100 92"
        fill="none"
        stroke="#D9AD46"
        strokeOpacity={completedToday ? '0.32' : '0.12'}
        strokeWidth="0.85"
      />

      {/* Sculpted soil mound / sand horizon */}
      <path
        d="M26 92 C36 82, 84 82, 94 92 Z"
        fill={completedToday ? '#2E2A22' : '#1E2A3C'}
        stroke="#D9AD46"
        strokeOpacity={completedToday ? '0.48' : '0.24'}
        strokeWidth="0.9"
      />
      <line
        x1="18"
        y1="92"
        x2="102"
        y2="92"
        stroke="#D9AD46"
        strokeOpacity={completedToday ? '0.52' : '0.25'}
        strokeWidth="1"
        strokeLinecap="round"
      />
      {/* Tiny geometric base diamond */}
      <path d="M60 95 L63 98 L60 101 L57 98 Z" fill="#D9AD46" opacity={completedToday ? '0.8' : '0.32'} />

      {/* Plant specimen by stage */}
      <g className={stage === 'flower' && allBloomed ? 'animate-gentle-sway' : undefined}>
        {stage === 'seed' && (
          <g>
            {/* Subtle resting arc hinting at growth */}
            <path
              d="M44 74 A18 18 0 0 1 76 74"
              fill="none"
              stroke="#D9AD46"
              strokeOpacity="0.32"
              strokeWidth="0.9"
              strokeDasharray="2.5 3.5"
            />
            {/* Golden teardrop seed nestled in sand */}
            <path
              d="M60 66 C66 72, 68 80, 60 85 C52 80, 54 72, 60 66 Z"
              fill={`url(#${goldGrad})`}
            />
            <path
              d="M60 70 C58 74, 58 78, 60 81"
              fill="none"
              stroke="#FFF8EC"
              strokeOpacity="0.6"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </g>
        )}

        {stage === 'sprout' && (
          <g>
            <path
              d="M60 87 C60 76, 59 68, 60 58"
              fill="none"
              stroke={`url(#${leafGrad})`}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            {/* Left young leaf */}
            <path
              d="M59 68 C46 66, 39 56, 42 47 C50 49, 58 57, 59 68 Z"
              fill={`url(#${leafGrad})`}
            />
            <path d="M58 66 C52 60, 48 56, 44 50" fill="none" stroke="#D9AD46" strokeOpacity="0.55" strokeWidth="0.8" />
            {/* Right young leaf */}
            <path
              d="M61 64 C73 61, 80 51, 77 42 C69 44, 62 52, 61 64 Z"
              fill={`url(#${leafGrad})`}
            />
            <path d="M62 62 C67 56, 71 51, 75 45" fill="none" stroke="#D9AD46" strokeOpacity="0.55" strokeWidth="0.8" />
            {/* Tiny golden growth tip */}
            <circle cx="60" cy="56" r="2.2" fill="#F2CE74" />
          </g>
        )}

        {stage === 'bud' && (
          <g>
            {/* Main stem */}
            <path
              d="M60 87 C60 72, 60 56, 60 44"
              fill="none"
              stroke={`url(#${leafGrad})`}
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Lower graceful leaves */}
            <path
              d="M59 73 C44 72, 34 62, 36 52 C47 53, 56 62, 59 73 Z"
              fill={`url(#${leafGrad})`}
            />
            <path
              d="M61 70 C76 68, 86 58, 84 48 C73 50, 64 59, 61 70 Z"
              fill={`url(#${leafGrad})`}
            />
            {/* Sepals cupping the bud */}
            <path d="M60 49 C50 47, 46 39, 49 32 C54 36, 58 42, 60 49 Z" fill="#6F9A93" />
            <path d="M60 49 C70 47, 74 39, 71 32 C66 36, 62 42, 60 49 Z" fill="#6F9A93" />
            {/* Closed golden-ivory bud */}
            <path
              d="M60 46 C49 41, 49 25, 60 17 C71 25, 71 41, 60 46 Z"
              fill={`url(#${goldGrad})`}
            />
            <path
              d="M60 42 C55 37, 55 27, 60 22 C65 27, 65 37, 60 42 Z"
              fill={`url(#${ivoryGrad})`}
              opacity="0.7"
            />
          </g>
        )}

        {stage === 'flower' && (
          <g>
            {/* Tall elegant stem */}
            <path
              d="M60 87 C60 72, 60 58, 60 42"
              fill="none"
              stroke={`url(#${leafGrad})`}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            {/* Symmetrical lower foliage */}
            <path
              d="M59 76 C42 75, 31 65, 34 54 C46 56, 55 64, 59 76 Z"
              fill={`url(#${leafGrad})`}
            />
            <path d="M57 74 C48 68, 42 63, 37 57" fill="none" stroke="#F2CE74" strokeOpacity="0.4" strokeWidth="0.8" />
            <path
              d="M61 74 C78 73, 89 63, 86 52 C74 54, 65 62, 61 74 Z"
              fill={`url(#${leafGrad})`}
            />
            <path d="M63 72 C72 66, 78 61, 83 55" fill="none" stroke="#F2CE74" strokeOpacity="0.4" strokeWidth="0.8" />
            {/* Species-unique desert flower */}
            <FlowerHead species={species} goldGrad={goldGrad} ivoryGrad={ivoryGrad} />
          </g>
        )}
      </g>
    </svg>
  );
}
