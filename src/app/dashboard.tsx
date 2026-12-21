import { useMemo, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { fromKey } from '../lib/dates';
import { firstMonth, monthStats, type DayMark } from '../lib/stats';
import { useGarden } from '../lib/store';
import { fonts, palette, useTheme, type Theme } from '../theme';

const pct = (r: number) => `${Math.round(r * 100)}%`;

export default function DashboardScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { state, today } = useGarden();
  const now = fromKey(today);
  const [cursor, setCursor] = useState({ y: now.getFullYear(), m: now.getMonth() });

  const s = useMemo(() => monthStats(state.habits, cursor.y, cursor.m, today), [state.habits, cursor, today]);
  const prev = useMemo(() => {
    const d = new Date(cursor.y, cursor.m - 1, 1);
    return monthStats(state.habits, d.getFullYear(), d.getMonth(), today);
  }, [state.habits, cursor, today]);

  const first = firstMonth(state.habits, today);
  const canPrev = cursor.y > first.year || (cursor.y === first.year && cursor.m > first.month);
  const canNext = cursor.y < now.getFullYear() || (cursor.y === now.getFullYear() && cursor.m < now.getMonth());
  const shift = (n: number) =>
    setCursor(({ y, m }) => {
      const d = new Date(y, m + n, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });

  const monthLabel = new Date(cursor.y, cursor.m, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const delta = prev.possible ? Math.round((s.rate - prev.rate) * 100) : null;
  const ranked = [...s.habits].sort((a, b) => b.rate - a.rate);
  const strongest = s.weekdays.filter((w) => w.possible).sort((a, b) => b.rate - a.rate)[0];
  const headline = !s.possible
    ? 'No habits tracked this month yet.'
    : `${pct(s.rate)} of habits done${s.elapsed < s.days.length ? ' so far' : ''}${ranked[0] ? `, led by ${ranked[0].name}` : ''}.`;

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 30 }]}>
      {/* Month picker */}
      <View style={styles.head}>
        <NavBtn d="M15 6l-6 6 6 6" label="Previous month" disabled={!canPrev} onPress={() => shift(-1)} t={t} />
        <View style={{ alignItems: 'center', flex: 1 }}>
          <Text style={[styles.month, { color: t.ink }]} accessibilityRole="header">
            {monthLabel}
          </Text>
          <Text style={[styles.small, { color: t.muted }]}>{headline}</Text>
        </View>
        <NavBtn d="M9 6l6 6-6 6" label="Next month" disabled={!canNext} onPress={() => shift(1)} t={t} />
      </View>

      {/* Key figures */}
      <View style={styles.kpis}>
        <Kpi t={t} big value={pct(s.rate)} label="Completion" note={delta === null ? undefined : `${delta >= 0 ? '+' : ''}${delta} pts vs last month`} good={delta !== null && delta >= 0} />
        <Kpi t={t} value={String(s.perfectDays)} label="Perfect days" note={s.elapsed ? `of ${s.elapsed}` : undefined} />
        <Kpi t={t} value={String(s.done)} label="Ticks" note={s.possible ? `of ${s.possible}` : undefined} />
        <Kpi t={t} value={String(s.bestRun)} label="Best run" note="days in a row" />
      </View>

      {/* Daily completion */}
      <Card t={t} title="Every day this month">
        <View style={styles.bars} accessible accessibilityLabel={`Daily completion. ${s.perfectDays} perfect days.`}>
          {s.days.map((d, i) => {
            const day = s.daily[i];
            const ratio = day && day.possible ? day.done / day.possible : 0;
            const perfect = !!day && day.possible > 0 && day.done === day.possible;
            return (
              <View key={d} style={styles.barCol}>
                <View style={[styles.barTrack, { backgroundColor: day ? (t.dark ? '#1E2C55' : '#EADBB8') : 'transparent' }]}>
                  <View
                    style={{
                      height: `${Math.max(ratio * 100, day && day.done ? 6 : 0)}%`,
                      backgroundColor: perfect ? palette.gold : t.dark ? '#8C7640' : '#C9B27A',
                      borderRadius: 3,
                    }}
                  />
                </View>
                <Text style={[styles.barLabel, { color: t.muted }]}>{(i + 1) % 7 === 1 ? i + 1 : ''}</Text>
              </View>
            );
          })}
        </View>
        <View style={styles.legend}>
          <Swatch color={palette.gold} label="All habits done" t={t} />
          <Swatch color={t.dark ? '#8C7640' : '#C9B27A'} label="Some done" t={t} />
        </View>
      </Card>

      {/* By habit */}
      <Card t={t} title="By habit">
        {ranked.length === 0 && <Text style={[styles.small, { color: t.muted }]}>Plant a habit to see it here.</Text>}
        {ranked.map((h) => (
          <View key={h.id} style={styles.habit} accessible accessibilityLabel={`${h.name}: ${h.done} of ${h.possible} days, ${pct(h.rate)}`}>
            <View style={styles.habitTop}>
              <Text style={[styles.habitName, { color: t.ink }]} numberOfLines={1}>
                {h.name}
              </Text>
              <Text style={[styles.habitPct, { color: t.accent }]}>{h.possible ? pct(h.rate) : '—'}</Text>
            </View>
            <View style={styles.dots}>
              {h.marks.map((m, i) => (
                <View key={i} style={[styles.dot, dotStyle(m, t)]} />
              ))}
            </View>
            <Text style={[styles.small, { color: t.muted }]}>
              {h.done} of {h.possible} days · best run {h.bestRun}
            </Text>
          </View>
        ))}
      </Card>

      {/* By weekday */}
      <Card t={t} title={strongest ? `Strongest day: ${strongest.label}` : 'By weekday'}>
        {s.weekdays.map((w) => (
          <View key={w.label} style={styles.wkRow}>
            <Text style={[styles.wkLabel, { color: t.ink }]}>{w.label}</Text>
            <View style={[styles.wkTrack, { backgroundColor: t.dark ? '#1E2C55' : '#EADBB8' }]}>
              <View style={{ width: `${w.rate * 100}%`, height: '100%', backgroundColor: w === strongest ? palette.gold : t.dark ? '#8C7640' : '#C9B27A', borderRadius: 6 }} />
            </View>
            <Text style={[styles.wkPct, { color: t.muted }]}>{w.possible ? pct(w.rate) : '—'}</Text>
          </View>
        ))}
      </Card>
    </ScrollView>
  );
}

function dotStyle(m: DayMark, t: Theme) {
  if (m === 'done') return { backgroundColor: palette.gold };
  if (m === 'missed') return { backgroundColor: t.dark ? '#2A3A66' : '#E2D0A8' };
  if (m === 'future') return { borderWidth: 1, borderColor: t.line };
  return { opacity: 0 };
}

function Kpi({ t, value, label, note, big, good }: { t: Theme; value: string; label: string; note?: string; big?: boolean; good?: boolean }) {
  return (
    <View style={[styles.kpi, big && styles.kpiBig, { backgroundColor: big ? palette.midnight : t.card, borderColor: big ? 'rgba(201,160,63,0.4)' : t.line }]}>
      <Text style={[styles.kpiValue, { color: big ? palette.goldLight : t.ink, fontSize: big ? 40 : 28 }]}>{value}</Text>
      <Text style={[styles.kpiLabel, { color: big ? '#D6CCB2' : t.muted }]}>{label}</Text>
      {note && <Text style={[styles.kpiNote, { color: big ? (good ? palette.goldLight : '#E7A08F') : t.muted }]}>{note}</Text>}
    </View>
  );
}

function Card({ t, title, children }: { t: Theme; title: string; children: ReactNode }) {
  return (
    <View style={[styles.card, { backgroundColor: t.card, borderColor: t.line }]}>
      <Text style={[styles.cardTitle, { color: t.ink }]} accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

function Swatch({ color, label, t }: { color: string; label: string; t: Theme }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: color }} />
      <Text style={[styles.small, { color: t.muted }]}>{label}</Text>
    </View>
  );
}

function NavBtn({ d, label, disabled, onPress, t }: { d: string; label: string; disabled: boolean; onPress(): void; t: Theme }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [styles.nav, { borderColor: t.line, opacity: disabled ? 0.3 : pressed ? 0.6 : 1 }]}>
      <Svg width={18} height={18} viewBox="0 0 24 24">
        <Path d={d} fill="none" stroke={t.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, gap: 14, width: '100%', maxWidth: 640, alignSelf: 'center' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  month: { fontFamily: fonts.display, fontSize: 26 },
  small: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, textAlign: 'center' },
  nav: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  kpis: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  kpi: { flexGrow: 1, flexBasis: '30%', borderWidth: 1, borderRadius: 16, padding: 12, alignItems: 'center' },
  kpiBig: { flexBasis: '100%', paddingVertical: 16 },
  kpiValue: { fontFamily: fonts.display },
  kpiLabel: { fontFamily: fonts.medium, fontSize: 13 },
  kpiNote: { fontFamily: fonts.body, fontSize: 12, marginTop: 2 },
  card: { borderWidth: 1, borderRadius: 20, padding: 14, gap: 12 },
  cardTitle: { fontFamily: fonts.semibold, fontSize: 16 },
  bars: { flexDirection: 'row', alignItems: 'flex-end', height: 130, gap: 2 },
  barCol: { flex: 1, height: '100%', alignItems: 'center' },
  barTrack: { flex: 1, width: '100%', borderRadius: 3, justifyContent: 'flex-end', overflow: 'hidden' },
  barLabel: { fontFamily: fonts.body, fontSize: 10, height: 14, marginTop: 3 },
  legend: { flexDirection: 'row', gap: 16, justifyContent: 'center', flexWrap: 'wrap' },
  habit: { gap: 6, paddingVertical: 4 },
  habitTop: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  habitName: { flex: 1, fontFamily: fonts.semibold, fontSize: 15 },
  habitPct: { fontFamily: fonts.display, fontSize: 22 },
  dots: { flexDirection: 'row', flexWrap: 'wrap', gap: 3 },
  dot: { width: 8, height: 8, borderRadius: 2 },
  wkRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  wkLabel: { width: 36, fontFamily: fonts.medium, fontSize: 14 },
  wkTrack: { flex: 1, height: 12, borderRadius: 6, overflow: 'hidden' },
  wkPct: { width: 40, textAlign: 'right', fontFamily: fonts.body, fontSize: 13 },
});
