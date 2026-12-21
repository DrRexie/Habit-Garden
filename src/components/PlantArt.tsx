import { memo } from 'react';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

import type { Stage } from '../lib/garden';
import { palette } from '../theme';

const LEAF_L = (x: number, y: number) => `M${x} ${y}c-14-2-22-12-22-22 12 0 22 8 22 22z`;
const LEAF_R = (x: number, y: number) => `M${x} ${y}c14-2 22-12 22-22-12 0-22 8-22 22z`;
const PETAL = 'M60 46c-7-7-7-19 0-26 7 7 7 19 0 26z';

interface Props {
  stage: Stage;
  done: boolean;
  potColor: string;
  height: number;
}

/** A plant in a geometric gold-trimmed pot: seed, sprout, bud or flower. */
function PlantArtBase({ stage, done, potColor, height }: Props) {
  const width = (height * 120) / 156;
  return (
    <Svg width={width} height={height} viewBox="0 0 120 156" aria-hidden>
      {done && <Circle cx={60} cy={64} r={44} fill={palette.gold} opacity={0.14} />}

      {stage === 0 && (
        <G>
          <Ellipse cx={60} cy={108} rx={7} ry={5} fill="#8A6A35" />
          <Path d="M57 106q3-5 6 0" stroke="#B99556" strokeWidth={1.5} fill="none" />
        </G>
      )}

      {stage === 1 && (
        <G>
          <Path d="M60 112V86" stroke={palette.stem} strokeWidth={3.5} strokeLinecap="round" />
          <Path d={LEAF_L(60, 92)} fill={palette.leaf} />
          <Path d={LEAF_R(60, 92)} fill={palette.leafLight} />
        </G>
      )}

      {stage === 2 && (
        <G>
          <Path d="M60 112V58" stroke={palette.stem} strokeWidth={3.5} strokeLinecap="round" />
          <Path d={LEAF_L(60, 98)} fill={palette.leaf} />
          <Path d={LEAF_R(60, 84)} fill={palette.leafLight} />
          <Path d="M60 60c-9-6-9-20 0-28 9 8 9 22 0 28z" fill={palette.gold} />
          <Path d="M60 60c-4-6-4-16 0-22" stroke={palette.goldDeep} strokeWidth={1.5} fill="none" />
        </G>
      )}

      {stage === 3 && (
        <G>
          <Path d="M60 112V50" stroke={palette.stem} strokeWidth={3.5} strokeLinecap="round" />
          <Path d={LEAF_L(60, 100)} fill={palette.leaf} />
          <Path d={LEAF_R(60, 82)} fill={palette.leafLight} />
          {Array.from({ length: 8 }, (_, i) => (
            <Path key={i} d={PETAL} fill={i % 2 ? '#E9C46A' : palette.gold} transform={`rotate(${i * 45} 60 46)`} />
          ))}
          <Circle cx={60} cy={46} r={9} fill={palette.midnight} />
          <Path d="M60 40l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill={palette.goldLight} />
        </G>
      )}

      {/* Pot */}
      <Path d="M30 118h60l-7 34H37z" fill={potColor} />
      <Path d="M26 112h68v9H26z" fill={palette.gold} />
      <Path d="M42 130l6 8 6-8 6 8 6-8 6 8 6-8" fill="none" stroke={palette.gold} strokeWidth={2} strokeLinejoin="round" />
      <Ellipse cx={60} cy={113} rx={30} ry={4} fill={palette.soil} />
    </Svg>
  );
}

export const PlantArt = memo(PlantArtBase);
