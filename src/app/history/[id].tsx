import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { PlantArt } from '../../components/PlantArt';
import { fromKey, monthGrid } from '../../lib/dates';
import { feedbackSelect } from '../../lib/feedback';
import { bestStreak, currentStreak, isDone, STAGE_NAMES, stageOf } from '../../lib/garden';
import { useGarden } from '../../lib/store';
import { fonts, palette, useTheme } from '../../theme';

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function HistoryScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, today, toggleDay } = useGarden();
  const habit = state.habits.find((h) => h.id === id);
  const now = fromKey(today);
  const [cursor, setCursor] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const grid = useMemo(() => monthGrid(cursor.y, cursor.m), [cursor]);

  if (!habit) {
    return (
      <View style={[styles.center, { backgroundColor: t.bg }]}>
        <Text style={[styles.body, { color: t.muted }]}>This habit was removed.</Text>
        <Pressable onPress={() => router.back()} style={styles.link} accessibilityRole="button">
          <Text style={[styles.linkText, { color: t.accent }]}>Back to the garden</Text>
        </Pressable>
      </View>
    );
  }

  const set = new Set(habit.days);
  const stage = stageOf(habit, today);
  const monthTicks = grid.flat().filter((d) => d && set.has(d)).length;
  const created = fromKey(habit.createdAt);
  const canPrev = cursor.y > created.getFullYear() || (cursor.y === created.getFullYear() && cursor.m > created.getMonth()) || habit.days.some((d) => d < `${cursor.y}-${String(cursor.m + 1).padStart(2, '0')}-01`);
  const canNext = cursor.y < now.getFullYear() || (cursor.y === now.getFullYear() && cursor.m < now.getMonth());
  const shift = (n: number) =>
    setCursor(({ y, m }) => {
      const d = new Date(y, m + n, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });
  const monthLabel = new Date(cursor.y, cursor.m, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  const stats = [
    { label: 'Current streak', value: currentStreak(habit, today) },
    { label: 'Best streak', value: bestStreak(habit) },
    { label: 'Days ticked', value: habit.days.length },
  ];

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 30 }]}>
      <Stack.Screen options={{ title: habit.name }} />

      <View style={[styles.hero, { backgroundColor: t.card, borderColor: t.line }]}>
        <PlantArt stage={stage} done={isDone(habit, today)} potColor={t.pot} height={130} />
        <View style={styles.heroText}>
          <Text style={[styles.name, { color: t.ink }]} accessibilityRole="header">
            {habit.name}
          </Text>
          <Text style={[styles.body, { color: t.muted }]}>
            {STAGE_NAMES[stage]} today. {isDone(habit, today) ? 'Ticked for today.' : 'Not ticked yet today.'}
          </Text>
        </View>
      </View>

      <View style={styles.stats}>
        {stats.map((s) => (
          <View key={s.label} style={[styles.stat, { backgroundColor: t.card, borderColor: t.line }]}>
            <Text style={[styles.statValue, { color: t.accent }]}>{s.value}</Text>
            <Text style={[styles.statLabel, { color: t.muted }]}>{s.label}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.cal, { backgroundColor: t.card, borderColor: t.line }]}>
        <View style={styles.calHead}>
          <NavBtn d="M15 6l-6 6 6 6" label="Previous month" disabled={!canPrev} onPress={() => shift(-1)} color={t.ink} line={t.line} />
          <View style={{ alignItems: 'center' }}>
            <Text style={[styles.month, { color: t.ink }]}>{monthLabel}</Text>
            <Text style={[styles.small, { color: t.muted }]}>
              {monthTicks} {monthTicks === 1 ? 'day' : 'days'} ticked
            </Text>
          </View>
          <NavBtn d="M9 6l6 6-6 6" label="Next month" disabled={!canNext} onPress={() => shift(1)} color={t.ink} line={t.line} />
        </View>

        <View style={styles.row}>
          {WEEKDAYS.map((w, i) => (
            <Text key={i} style={[styles.wd, { color: t.muted }]}>
              {w}
            </Text>
          ))}
        </View>
        {grid.map((week, wi) => (
          <View key={wi} style={styles.row}>
            {week.map((d, di) => {
              if (!d) return <View key={di} style={styles.cell} />;
              const on = set.has(d);
              const future = d > today;
              const isToday = d === today;
              const day = Number(d.slice(8));
              return (
                <Pressable
                  key={d}
                  disabled={future}
                  onPress={() => {
                    toggleDay(habit.id, d);
                    feedbackSelect(state.settings);
                  }}
                  accessibilityRole="checkbox"
                  aria-checked={on}
                  aria-disabled={future}
                  accessibilityLabel={fromKey(d).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
                  style={styles.cell}
                >
                  <View
                    style={[
                      styles.dot,
                      on && { backgroundColor: palette.gold },
                      isToday && { borderWidth: 2, borderColor: on ? palette.goldDeep : palette.gold },
                      future && { opacity: 0.35 },
                    ]}
                  >
                    <Text style={[styles.dayNum, { color: on ? '#101B3A' : t.ink }]}>{day}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
        <Text style={[styles.small, { color: t.muted, textAlign: 'center', marginTop: 10 }]}>
          Tap a past day to fix a missed or mistaken tick.
        </Text>
      </View>
    </ScrollView>
  );
}

function NavBtn({ d, label, disabled, onPress, color, line }: { d: string; label: string; disabled: boolean; onPress(): void; color: string; line: string }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.nav, { borderColor: line, opacity: disabled ? 0.3 : pressed ? 0.6 : 1 }]}
    >
      <Svg width={18} height={18} viewBox="0 0 24 24">
        <Path d={d} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, gap: 12, width: '100%', maxWidth: 560, alignSelf: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 1, borderRadius: 20, padding: 14 },
  heroText: { flex: 1, gap: 6 },
  name: { fontFamily: fonts.display, fontSize: 26, lineHeight: 30 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 21 },
  stats: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, borderWidth: 1, borderRadius: 16, paddingVertical: 12, alignItems: 'center' },
  statValue: { fontFamily: fonts.display, fontSize: 30 },
  statLabel: { fontFamily: fonts.body, fontSize: 12, textAlign: 'center' },
  cal: { borderWidth: 1, borderRadius: 20, padding: 14 },
  calHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  month: { fontFamily: fonts.semibold, fontSize: 17 },
  small: { fontFamily: fonts.body, fontSize: 13 },
  nav: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row' },
  wd: { flex: 1, textAlign: 'center', fontFamily: fonts.medium, fontSize: 12, paddingVertical: 4 },
  cell: { flex: 1, aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  dot: { width: '82%', aspectRatio: 1, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  dayNum: { fontFamily: fonts.medium, fontSize: 14 },
  link: { marginTop: 12, minHeight: 44, justifyContent: 'center' },
  linkText: { fontFamily: fonts.semibold, fontSize: 15 },
});
