import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { fonts, palette } from '../theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** Today's progress as a gold ring with "done/total" in the middle. */
export function ProgressRing({ done, total, size = 96, reduceMotion }: { done: number; total: number; size?: number; reduceMotion: boolean }) {
  const stroke = 9;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const ratio = total ? done / total : 0;
  const [anim] = useState(() => new Animated.Value(ratio));

  useEffect(() => {
    if (reduceMotion) anim.setValue(ratio);
    else Animated.timing(anim, { toValue: ratio, duration: 550, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [ratio, anim, reduceMotion]);

  const offset = anim.interpolate({ inputRange: [0, 1], outputRange: [circ, 0] });

  return (
    <View
      style={{ width: size, height: size }}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Today's progress"
      accessibilityValue={{ min: 0, max: total, now: done, text: `${done} of ${total} habits done` }}
    >
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.12)" strokeWidth={stroke} fill="none" />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={palette.gold}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${circ} ${circ}`}
          strokeDashoffset={offset}
        />
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.center]} pointerEvents="none">
        <Text style={styles.count} maxFontSizeMultiplier={1.3}>
          {done}/{total}
        </Text>
        <Text style={styles.label} maxFontSizeMultiplier={1.3}>
          today
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  count: { fontFamily: fonts.medium, fontSize: 22, color: '#F3E6C8' },
  label: { fontFamily: fonts.body, fontSize: 11, color: '#C8BFA6', marginTop: 1 },
});
