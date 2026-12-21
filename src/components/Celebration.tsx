import { useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { fonts, palette } from '../theme';

const COLORS = [palette.goldLight, '#F3E6C8', palette.gold, '#2B3F7A'];
const COUNT = 40;

/** Small deterministic random generator, so petals are a pure function of the celebration number. */
function rng(seed: number) {
  let a = seed * 2654435761 + 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Falling gold and midnight petals plus a "Full bloom" card, for about three seconds. */
export function Celebration({ runKey, reduceMotion }: { runKey: number; reduceMotion: boolean }) {
  const { width, height } = useWindowDimensions();
  const [card] = useState(() => new Animated.Value(0));
  const [fall] = useState(() => new Animated.Value(0));

  const petals = useMemo(() => {
    const r = rng(runKey);
    return Array.from({ length: COUNT }, (_, i) => ({
      x: r() * width,
      dx: r() * 160 - 80,
      spin: r() * 720 - 360,
      delay: r() * 0.35,
      speed: 0.65 + r() * 0.35,
      size: 10 + r() * 8,
      color: COLORS[i % COLORS.length],
    }));
  }, [runKey, width]);

  useEffect(() => {
    if (!runKey) return;
    AccessibilityInfo.announceForAccessibility('Full bloom. Every habit done today.');
    card.setValue(0);
    fall.setValue(0);
    Animated.sequence([
      Animated.spring(card, { toValue: 1, friction: 6, tension: 90, useNativeDriver: true }),
      Animated.delay(2000),
      Animated.timing(card, { toValue: 2, duration: 350, useNativeDriver: true }),
    ]).start();
    if (!reduceMotion) {
      Animated.timing(fall, { toValue: 1, duration: 3400, easing: Easing.linear, useNativeDriver: true }).start();
    }
  }, [runKey, card, fall, reduceMotion]);

  if (!runKey) return null;

  const opacity = card.interpolate({ inputRange: [0, 1, 2], outputRange: [0, 1, 0] });
  const scale = card.interpolate({ inputRange: [0, 1, 2], outputRange: [0.85, 1, 0.96] });

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {!reduceMotion &&
        petals.map((p, i) => {
          const start = p.delay;
          const end = Math.min(1, start + p.speed);
          const progress = fall.interpolate({ inputRange: [0, start, end, 1], outputRange: [0, 0, 1, 1], extrapolate: 'clamp' });
          return (
            <Animated.View
              key={`${runKey}-${i}`}
              style={[
                styles.petal,
                {
                  left: p.x,
                  width: p.size,
                  height: p.size * 1.4,
                  backgroundColor: p.color,
                  opacity: progress.interpolate({ inputRange: [0, 0.05, 0.9, 1], outputRange: [0, 1, 1, 0] }),
                  transform: [
                    { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [-40, height + 40] }) },
                    { translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [0, p.dx] }) },
                    { rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${p.spin}deg`] }) },
                  ],
                },
              ]}
            />
          );
        })}
      <View style={styles.center}>
        <Animated.View style={[styles.card, { opacity, transform: [{ scale }] }]}>
          <Text style={styles.title}>Full bloom</Text>
          <Text style={styles.body}>Every habit done today. The whole garden is in flower.</Text>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  petal: { position: 'absolute', top: 0, borderTopLeftRadius: 12, borderBottomRightRadius: 12 },
  center: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  card: { backgroundColor: palette.midnight, borderColor: palette.gold, borderWidth: 1, borderRadius: 24, paddingVertical: 22, paddingHorizontal: 26, maxWidth: 340, alignItems: 'center' },
  title: { fontFamily: fonts.display, fontSize: 32, color: palette.goldLight },
  body: { fontFamily: fonts.body, fontSize: 15, color: '#D6CCB2', textAlign: 'center', marginTop: 8, lineHeight: 21 },
});
