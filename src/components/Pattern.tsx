import { memo } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Circle, Defs, Path, Pattern as SvgPattern, Rect } from 'react-native-svg';

/** Eight-point star tiling, drawn once behind the whole screen. */
function PatternBase({ color, size = 64, id = 'tile' }: { color: string; size?: number; id?: string }) {
  return (
    <Svg style={StyleSheet.absoluteFill} pointerEvents="none" aria-hidden>
      <Defs>
        <SvgPattern id={id} width={size} height={size} patternUnits="userSpaceOnUse" viewBox="0 0 64 64">
          <Path d="M32 4l8 20 20 8-20 8-8 20-8-20-20-8 20-8z" fill="none" stroke={color} strokeWidth={1} />
          <Path d="M32 8L56 32 32 56 8 32z" fill="none" stroke={color} strokeWidth={1} />
          <Circle cx={32} cy={32} r={6} fill="none" stroke={color} strokeWidth={1} />
        </SvgPattern>
      </Defs>
      <Rect x={0} y={0} width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

export const Pattern = memo(PatternBase);
