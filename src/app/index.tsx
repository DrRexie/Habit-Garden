import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Celebration } from '../components/Celebration';
import { Pattern } from '../components/Pattern';
import { PlantCard } from '../components/PlantCard';
import { ProgressRing } from '../components/ProgressRing';
import { Toast, useToast } from '../components/Toast';
import { confirmAction } from '../lib/confirm';
import { fromKey } from '../lib/dates';
import { feedbackBloom, feedbackTick, preloadSounds } from '../lib/feedback';
import { currentStreak, isDone, MAX_NAME, progress, stageOf, type Habit } from '../lib/garden';
import { useGarden } from '../lib/store';
import { useReduceMotion } from '../lib/useReduceMotion';
import { fonts, palette, useTheme } from '../theme';

const CHART = 'M4 20V10M10 20V4M16 20v-7M22 20H2';
const GEAR =
  'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z';

function greeting(d: Date) {
  const h = d.getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

export default function GardenScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const reduceMotion = useReduceMotion();
  const g = useGarden();
  const { state, today } = g;
  const [editing, setEditing] = useState(false);
  const [newName, setNewName] = useState('');
  const [bloomKey, setBloomKey] = useState(0);
  const toast = useToast();

  useEffect(() => preloadSounds(state.settings), [state.settings]);

  const { done, total, allDone } = progress(state.habits, today);
  const columns = width >= 700 ? 3 : 2;
  const contentWidth = Math.min(width, 760) - 32;
  const cardWidth = (contentWidth - 12 * (columns - 1)) / columns;
  const artHeight = Math.max(110, Math.min(160, cardWidth * 0.92));

  const onToggle = useCallback(
    (id: string) => {
      const r = g.toggleToday(id);
      feedbackTick(state.settings, r.ticked);
      if (r.bloomed) {
        setBloomKey((k) => k + 1);
        setTimeout(() => feedbackBloom(state.settings), 120);
      }
    },
    [g, state.settings],
  );

  const onRemove = useCallback(
    (h: Habit) => {
      confirmAction(`Remove “${h.name}”?`, 'Its plant and streak will be removed. You can undo right after.', 'Remove', () => {
        const undo = g.remove(h.id);
        toast.show({ text: `Removed “${h.name}”`, undo });
      });
    },
    [g, toast],
  );

  const plant = () => {
    const name = newName.trim();
    if (!name) return;
    if (g.add(name)) {
      setNewName('');
      toast.show({ text: `Planted “${name.slice(0, 40)}”` });
    }
  };

  const now = fromKey(today);
  const hint = editing
    ? 'Rename, reorder or remove habits, or plant a new one.'
    : allDone
      ? 'All done today. Enjoy the bloom.'
      : 'Tap a plant to tick it. Hold it for history.';

  return (
    <View style={[styles.root, { backgroundColor: t.bg }]}>
      <Pattern color={t.pattern} />
      <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 14, paddingBottom: insets.bottom + 90 }]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.inner}>
            {/* Header */}
            <View style={styles.header}>
              <Pattern color="rgba(201,160,63,0.16)" size={48} id="hdr" />
              <View style={styles.headerText}>
                <Text style={styles.hello} maxFontSizeMultiplier={1.3}>
                  {greeting(new Date())}, DrRexie
                </Text>
                <Text style={styles.title} accessibilityRole="header" maxFontSizeMultiplier={1.2}>
                  Habit Garden
                </Text>
                <Text style={styles.date} maxFontSizeMultiplier={1.3}>
                  {now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
                </Text>
              </View>
              <ProgressRing done={done} total={total} size={width < 360 ? 76 : 88} reduceMotion={reduceMotion} />
            </View>

            {/* Toolbar */}
            <View style={styles.bar}>
              <Text style={[styles.hint, { color: t.muted }]} maxFontSizeMultiplier={1.4}>
                {hint}
              </Text>
              <View style={styles.barBtns}>
                <Pressable
                  onPress={() => router.push('/dashboard')}
                  accessibilityRole="button"
                  accessibilityLabel="Monthly dashboard"
                  style={({ pressed }) => [styles.round, { borderColor: t.line, opacity: pressed ? 0.6 : 1 }]}
                >
                  <Svg width={20} height={20} viewBox="0 0 24 24">
                    <Path d={CHART} fill="none" stroke={t.ink} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
                  </Svg>
                </Pressable>
                <Pressable
                  onPress={() => router.push('/settings')}
                  accessibilityRole="button"
                  accessibilityLabel="Settings"
                  style={({ pressed }) => [styles.round, { borderColor: t.line, opacity: pressed ? 0.6 : 1 }]}
                >
                  <Svg width={20} height={20} viewBox="0 0 24 24">
                    <Path d={GEAR} fill="none" stroke={t.ink} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
                  </Svg>
                </Pressable>
                <Pressable
                  onPress={() => setEditing((e) => !e)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: editing }}
                  style={({ pressed }) => [
                    styles.pill,
                    { borderColor: editing ? palette.gold : t.line, backgroundColor: editing ? palette.gold : 'transparent', opacity: pressed ? 0.7 : 1 },
                  ]}
                >
                  <Text style={[styles.pillText, { color: editing ? '#101B3A' : t.ink }]}>{editing ? 'Done' : 'Edit'}</Text>
                </Pressable>
              </View>
            </View>

            {/* Garden */}
            {state.habits.length === 0 ? (
              <View style={[styles.empty, { borderColor: t.line }]}>
                <Text style={[styles.emptyText, { color: t.muted }]}>Your garden is empty. Tap Edit to plant a habit.</Text>
              </View>
            ) : (
              <View style={styles.grid}>
                {state.habits.map((h, i) => (
                  <View key={h.id} style={{ width: cardWidth }}>
                    <PlantCard
                      habit={h}
                      stage={stageOf(h, today)}
                      streak={currentStreak(h, today)}
                      done={isDone(h, today)}
                      editing={editing}
                      first={i === 0}
                      last={i === state.habits.length - 1}
                      theme={t}
                      artHeight={artHeight}
                      reduceMotion={reduceMotion}
                      bloomKey={bloomKey}
                      onToggle={onToggle}
                      onHistory={(id) => router.push({ pathname: '/history/[id]', params: { id } })}
                      onRename={g.rename}
                      onRemove={onRemove}
                      onMove={g.move}
                    />
                  </View>
                ))}
              </View>
            )}

            {/* Add habit */}
            {editing && (
              <View style={styles.add}>
                <TextInput
                  value={newName}
                  onChangeText={setNewName}
                  onSubmitEditing={plant}
                  placeholder="New habit, e.g. Read 20 pages"
                  placeholderTextColor={t.muted}
                  maxLength={MAX_NAME}
                  returnKeyType="done"
                  accessibilityLabel="New habit name"
                  style={[styles.addInput, { color: t.ink, backgroundColor: t.card, borderColor: t.line }]}
                />
                <Pressable
                  onPress={plant}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.solid, { backgroundColor: t.dark ? palette.gold : palette.midnight, opacity: pressed ? 0.8 : 1 }]}
                >
                  <Text style={[styles.solidText, { color: t.dark ? '#101B3A' : '#F3E6C8' }]}>Plant it</Text>
                </Pressable>
              </View>
            )}

            <Text style={[styles.foot, { color: t.muted }]} maxFontSizeMultiplier={1.4}>
              Each tick grows a plant one stage: seed, sprout, bud, flower. Miss a full day and it starts again from seed.{' '}
              {g.session ? `Synced to your Google account${g.sync.status === 'error' ? ' (waiting to retry)' : ''}.` : 'Saved on this device. Sign in with Google in Settings to back it up.'}
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Celebration runKey={bloomKey} reduceMotion={reduceMotion} />
      <Toast msg={toast.msg} onHide={toast.hide} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 16, alignItems: 'center' },
  inner: { width: '100%', maxWidth: 728 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: palette.midnight, borderRadius: 22, padding: 16, paddingLeft: 18, borderWidth: 1, borderColor: 'rgba(201,160,63,0.35)', overflow: 'hidden' },
  headerText: { flex: 1 },
  hello: { fontFamily: fonts.body, fontSize: 13, color: '#D9C08A', marginBottom: 2 },
  title: { fontFamily: fonts.display, fontSize: 30, lineHeight: 36, color: '#F3E6C8' },
  date: { fontFamily: fonts.body, fontSize: 14, color: '#C8BFA6', marginTop: 4 },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 20, marginBottom: 12, marginHorizontal: 2 },
  hint: { flex: 1, fontFamily: fonts.body, fontSize: 14 },
  barBtns: { flexDirection: 'row', gap: 8 },
  round: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  pill: { minHeight: 44, minWidth: 72, paddingHorizontal: 16, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  pillText: { fontFamily: fonts.medium, fontSize: 15 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  empty: { borderWidth: 1, borderStyle: 'dashed', borderRadius: 20, padding: 30 },
  emptyText: { fontFamily: fonts.body, fontSize: 15, textAlign: 'center' },
  add: { flexDirection: 'row', gap: 8, marginTop: 14 },
  addInput: { flex: 1, minHeight: 50, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, fontFamily: fonts.body, fontSize: 16 },
  solid: { minHeight: 50, paddingHorizontal: 18, borderRadius: 14, justifyContent: 'center' },
  solidText: { fontFamily: fonts.semibold, fontSize: 15 },
  foot: { fontFamily: fonts.body, fontSize: 13, textAlign: 'center', marginTop: 22, lineHeight: 19, paddingHorizontal: 8 },
});
