import { memo, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { MAX_NAME, STAGE_NAMES, type Habit, type Stage } from '../lib/garden';
import { fonts, palette, type Theme } from '../theme';
import { PlantArt } from './PlantArt';

interface Props {
  habit: Habit;
  stage: Stage;
  streak: number;
  done: boolean;
  editing: boolean;
  first: boolean;
  last: boolean;
  theme: Theme;
  artHeight: number;
  reduceMotion: boolean;
  bloomKey: number;
  onToggle(id: string): void;
  onHistory(id: string): void;
  onRename(id: string, name: string): void;
  onRemove(habit: Habit): void;
  onMove(id: string, delta: -1 | 1): void;
}

const Flame = ({ color }: { color: string }) => (
  <Svg width={12} height={12} viewBox="0 0 24 24">
    <Path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z" fill={color} />
  </Svg>
);
const Tick = () => (
  <Svg width={15} height={15} viewBox="0 0 24 24">
    <Path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#101B3A" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);
const Icon = ({ d, color }: { d: string; color: string }) => (
  <Svg width={18} height={18} viewBox="0 0 24 24">
    <Path d={d} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);
const BIN = 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13';
const UP = 'M12 19V5M6 11l6-6 6 6';
const DOWN = 'M12 5v14M6 13l6 6 6-6';

function PlantCardBase(p: Props) {
  const { habit, stage, streak, done, editing, theme: t, reduceMotion } = p;
  const [scale] = useState(() => new Animated.Value(1));
  const [sway] = useState(() => new Animated.Value(0));
  const prevStage = useRef(stage);
  // null while not typing, so the field always shows the saved name otherwise.
  const [draft, setDraft] = useState<string | null>(null);

  // A little springy "grow" when the plant gains a stage or is ticked.
  useEffect(() => {
    if (!reduceMotion && done && stage >= prevStage.current) {
      scale.setValue(0.9);
      Animated.spring(scale, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }).start();
    }
    prevStage.current = stage;
  }, [stage, done, scale, reduceMotion]);

  // Whole-garden sway when everything blooms.
  useEffect(() => {
    if (!p.bloomKey || reduceMotion) return;
    sway.setValue(0);
    Animated.sequence(
      [1, -1, 1, -1, 0].map((v) => Animated.timing(sway, { toValue: v, duration: 260, useNativeDriver: true })),
    ).start();
  }, [p.bloomKey, sway, reduceMotion]);

  const rotate = sway.interpolate({ inputRange: [-1, 1], outputRange: ['-2deg', '2deg'] });
  const commitName = () => {
    if (draft !== null && draft.trim()) p.onRename(habit.id, draft);
    setDraft(null);
  };

  return (
    <Animated.View
      style={[
        styles.card,
        { backgroundColor: t.card, borderColor: done ? palette.gold : t.line, transform: [{ scale }, { rotate }] },
        done && styles.doneShadow,
      ]}
    >
      <Pressable
        onPress={() => p.onToggle(habit.id)}
        onLongPress={() => p.onHistory(habit.id)}
        delayLongPress={350}
        disabled={editing}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: done, disabled: editing }}
        accessibilityLabel={`${habit.name}. ${STAGE_NAMES[stage]}, ${streak} day streak`}
        accessibilityHint="Double tap to tick for today. Long press for history."
        style={({ pressed }) => [styles.tap, pressed && { opacity: 0.85 }]}
      >
        <View style={[styles.check, { borderColor: done ? palette.gold : t.line, backgroundColor: done ? palette.gold : t.card }]}>
          {done && <Tick />}
        </View>
        <View style={[styles.art, { height: p.artHeight }]}>
          <PlantArt stage={stage} done={done} potColor={t.pot} height={p.artHeight} />
        </View>
        <Text style={[styles.name, { color: t.ink }]} numberOfLines={2} maxFontSizeMultiplier={1.4}>
          {habit.name}
        </Text>
        <View style={styles.meta}>
          <Text style={[styles.stage, { color: t.muted }]} maxFontSizeMultiplier={1.4}>
            {STAGE_NAMES[stage]}
          </Text>
          <View style={styles.streak}>
            <Flame color={t.accent} />
            <Text style={[styles.streakText, { color: t.accent }]} maxFontSizeMultiplier={1.4}>
              {streak} {streak === 1 ? 'day' : 'days'}
            </Text>
          </View>
        </View>
      </Pressable>

      {editing && (
        <View style={styles.tools}>
          <TextInput
            value={draft ?? habit.name}
            onChangeText={setDraft}
            onFocus={() => setDraft(habit.name)}
            onBlur={commitName}
            onSubmitEditing={commitName}
            maxLength={MAX_NAME}
            returnKeyType="done"
            accessibilityLabel={`Rename ${habit.name}`}
            style={[styles.input, { color: t.ink, backgroundColor: t.input, borderColor: t.line }]}
            placeholderTextColor={t.muted}
          />
          <View style={styles.toolRow}>
            <IconButton label={`Move ${habit.name} earlier`} disabled={p.first} onPress={() => p.onMove(habit.id, -1)} t={t} d={UP} />
            <IconButton label={`Move ${habit.name} later`} disabled={p.last} onPress={() => p.onMove(habit.id, 1)} t={t} d={DOWN} />
            <IconButton label={`Remove ${habit.name}`} onPress={() => p.onRemove(habit)} t={t} d={BIN} danger />
          </View>
        </View>
      )}
    </Animated.View>
  );
}

function IconButton({ label, onPress, disabled, t, d, danger }: { label: string; onPress(): void; disabled?: boolean; t: Theme; d: string; danger?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      style={({ pressed }) => [styles.iconBtn, { borderColor: t.line, opacity: disabled ? 0.35 : pressed ? 0.6 : 1 }]}
    >
      <Icon d={d} color={danger ? palette.danger : t.muted} />
    </Pressable>
  );
}

export const PlantCard = memo(PlantCardBase);

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 20, padding: 10, paddingBottom: 12 },
  doneShadow: { shadowColor: palette.gold, shadowOpacity: 0.35, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 3 },
  tap: { alignItems: 'center', gap: 4, borderRadius: 14 },
  check: { position: 'absolute', top: 0, right: 0, width: 28, height: 28, borderRadius: 14, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  art: { alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' },
  name: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 19, textAlign: 'center', minHeight: 38, textAlignVertical: 'center' },
  meta: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap' },
  stage: { fontFamily: fonts.body, fontSize: 13 },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  streakText: { fontFamily: fonts.semibold, fontSize: 13 },
  tools: { marginTop: 10, gap: 8 },
  input: { minHeight: 44, borderRadius: 12, borderWidth: 1, paddingHorizontal: 10, fontFamily: fonts.body, fontSize: 16 },
  toolRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 6 },
  iconBtn: { flex: 1, minHeight: 44, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
