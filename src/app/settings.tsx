import Constants from 'expo-constants';
import { useState, type ReactNode } from 'react';
import { ActivityIndicator, Linking, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { signInWithGoogle, signOut } from '../lib/auth';
import { confirmAction } from '../lib/confirm';
import { feedbackBloom } from '../lib/feedback';
import { requestReminderPermission } from '../lib/reminders';
import { useGarden } from '../lib/store';
import { fonts, palette, useTheme, type Theme } from '../theme';

function formatTime(h: number, m: number) {
  const d = new Date(2000, 0, 1, h, m);
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export default function SettingsScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { state, setSettings, session, sync, syncNow } = useGarden();
  const s = state.settings;
  const [notice, setNotice] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const onGoogle = async () => {
    setAuthError(null);
    setSigningIn(true);
    const r = await signInWithGoogle();
    // On the web the page leaves for Google, so only native returns here.
    if (Platform.OS !== 'web' || !r.ok) setSigningIn(false);
    if (!r.ok && !('cancelled' in r && r.cancelled)) setAuthError(r.message);
  };
  const onSignOut = () =>
    confirmAction('Sign out?', 'Your garden stays on this device. Sign in again any time to sync it.', 'Sign out', () => {
      signOut();
    });
  const email = session?.user.email ?? (session?.user.user_metadata?.email as string | undefined) ?? 'your Google account';
  const syncLine =
    sync.status === 'syncing'
      ? 'Syncing…'
      : sync.status === 'error'
        ? `Couldn’t sync: ${sync.error ?? 'offline'}. It will retry.`
        : sync.at
          ? `Synced ${new Date(sync.at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}`
          : 'Ready to sync';

  const toggleReminder = async (on: boolean) => {
    setNotice(null);
    if (!on) return setSettings({ reminderEnabled: false });
    const result = await requestReminderPermission();
    if (result === 'granted') setSettings({ reminderEnabled: true });
    else if (result === 'denied') setNotice('Notifications are turned off for Habit Garden. Turn them on in your phone’s Settings to get reminders.');
    else setNotice('Reminders work in the iPhone and Android app.');
  };

  const step = (minutes: number) => {
    const total = (((s.reminderHour * 60 + s.reminderMinute + minutes) % 1440) + 1440) % 1440;
    setSettings({ reminderHour: Math.floor(total / 60), reminderMinute: total % 60 });
  };

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 30 }]}>
      <Section title="Account" t={t}>
        {session ? (
          <>
            <View style={{ gap: 2 }}>
              <Text style={[styles.label, { color: t.ink }]} numberOfLines={1}>
                {email}
              </Text>
              <Text style={[styles.detail, { color: sync.status === 'error' ? palette.danger : t.muted }]} accessibilityLiveRegion="polite">
                {syncLine}
              </Text>
            </View>
            <View style={styles.btnRow}>
              <Pressable onPress={syncNow} accessibilityRole="button" style={({ pressed }) => [styles.outline, { borderColor: t.line, opacity: pressed ? 0.6 : 1 }]}>
                <Text style={[styles.outlineText, { color: t.ink }]}>Sync now</Text>
              </Pressable>
              <Pressable onPress={onSignOut} accessibilityRole="button" style={({ pressed }) => [styles.outline, { borderColor: t.line, opacity: pressed ? 0.6 : 1 }]}>
                <Text style={[styles.outlineText, { color: t.ink }]}>Sign out</Text>
              </Pressable>
            </View>
          </>
        ) : (
          <>
            <Text style={[styles.detail, { color: t.ink }]}>
              Sign in to back up your garden and see the same habits on your phone and the web.
            </Text>
            <Pressable
              onPress={onGoogle}
              disabled={signingIn}
              accessibilityRole="button"
              accessibilityLabel="Sign in with Google"
              style={({ pressed }) => [styles.google, { opacity: signingIn ? 0.7 : pressed ? 0.85 : 1 }]}
            >
              {signingIn ? <ActivityIndicator color="#1F1F1F" /> : <GoogleG />}
              <Text style={styles.googleText}>Sign in with Google</Text>
            </Pressable>
            {authError && <Text style={[styles.detail, { color: palette.danger }]}>{authError}</Text>}
          </>
        )}
      </Section>

      <Section title="Daily reminder" t={t}>
        <Row t={t} label="Remind me" detail="One gentle nudge a day. It skips itself once every habit is done.">
          <Switch
            value={s.reminderEnabled}
            onValueChange={toggleReminder}
            trackColor={{ true: palette.gold, false: t.line }}
            thumbColor={Platform.OS === 'android' ? (s.reminderEnabled ? palette.goldLight : '#f4f3f4') : undefined}
            accessibilityLabel="Daily reminder"
          />
        </Row>
        {notice && (
          <View style={styles.notice}>
            <Text style={[styles.detail, { color: t.ink }]}>{notice}</Text>
            {Platform.OS !== 'web' && (
              <Pressable onPress={() => Linking.openSettings()} accessibilityRole="button" style={styles.linkBtn}>
                <Text style={[styles.link, { color: t.accent }]}>Open Settings</Text>
              </Pressable>
            )}
          </View>
        )}
        {s.reminderEnabled && (
          <View style={styles.time}>
            <StepBtn t={t} label="Earlier by 15 minutes" text="−15" onPress={() => step(-15)} />
            <View style={{ alignItems: 'center', flex: 1 }}>
              <Text style={[styles.timeText, { color: t.ink }]} accessibilityLiveRegion="polite">
                {formatTime(s.reminderHour, s.reminderMinute)}
              </Text>
              <Text style={[styles.detail, { color: t.muted }]}>every day</Text>
            </View>
            <StepBtn t={t} label="Later by 15 minutes" text="+15" onPress={() => step(15)} />
          </View>
        )}
      </Section>

      <Section title="Feedback" t={t}>
        <Row t={t} label="Haptics" detail="A light tap on each tick, a stronger one on full bloom.">
          <Switch value={s.haptics} onValueChange={(v) => setSettings({ haptics: v })} trackColor={{ true: palette.gold, false: t.line }} accessibilityLabel="Haptics" />
        </Row>
        <View style={[styles.sep, { backgroundColor: t.line }]} />
        <Row t={t} label="Sounds" detail="A soft chime on each tick. Follows your silent switch.">
          <Switch value={s.sounds} onValueChange={(v) => setSettings({ sounds: v })} trackColor={{ true: palette.gold, false: t.line }} accessibilityLabel="Sounds" />
        </Row>
        <Pressable onPress={() => feedbackBloom({ ...s, sounds: true, haptics: true })} accessibilityRole="button" style={styles.linkBtn}>
          <Text style={[styles.link, { color: t.accent }]}>Preview the bloom chime</Text>
        </Pressable>
      </Section>

      <Section title="Privacy" t={t}>
        <Text style={[styles.detail, { color: t.ink }]}>
          No ads and no tracking. Without an account your habits stay only on this device. If you sign in with Google, your habit names and ticked days are stored in Habit Garden’s database so they can sync, and only you can read them. Signing in shares just your name and email address from Google.
        </Text>
      </Section>

      <Text style={[styles.version, { color: t.muted }]}>Habit Garden {Constants.expoConfig?.version ?? ''}</Text>
    </ScrollView>
  );
}

/** Google's "G" mark, as required on Sign in with Google buttons. */
function GoogleG() {
  return (
    <Svg width={18} height={18} viewBox="0 0 48 48" aria-hidden>
      <Path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <Path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <Path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <Path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </Svg>
  );
}

function Section({ title, t, children }: { title: string; t: Theme; children: ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={[styles.sectionTitle, { color: t.muted }]} accessibilityRole="header">
        {title}
      </Text>
      <View style={[styles.card, { backgroundColor: t.card, borderColor: t.line }]}>{children}</View>
    </View>
  );
}

function Row({ t, label, detail, children }: { t: Theme; label: string; detail: string; children: ReactNode }) {
  return (
    <View style={styles.row}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[styles.label, { color: t.ink }]}>{label}</Text>
        <Text style={[styles.detail, { color: t.muted }]}>{detail}</Text>
      </View>
      {children}
    </View>
  );
}

function StepBtn({ t, label, text, onPress }: { t: Theme; label: string; text: string; onPress(): void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [styles.step, { borderColor: t.line, opacity: pressed ? 0.6 : 1 }]}>
      <Text style={[styles.stepText, { color: t.ink }]}>{text}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, gap: 20, width: '100%', maxWidth: 560, alignSelf: 'center' },
  sectionTitle: { fontFamily: fonts.medium, fontSize: 13, marginLeft: 4 },
  card: { borderWidth: 1, borderRadius: 18, padding: 14, gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 },
  label: { fontFamily: fonts.semibold, fontSize: 16 },
  detail: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
  sep: { height: StyleSheet.hairlineWidth },
  notice: { gap: 4 },
  time: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 4 },
  timeText: { fontFamily: fonts.display, fontSize: 30 },
  step: { minWidth: 64, minHeight: 44, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontFamily: fonts.medium, fontSize: 16 },
  linkBtn: { minHeight: 44, justifyContent: 'center' },
  link: { fontFamily: fonts.semibold, fontSize: 15 },
  version: { fontFamily: fonts.body, fontSize: 12, textAlign: 'center' },
  btnRow: { flexDirection: 'row', gap: 10 },
  outline: { flex: 1, minHeight: 44, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  outlineText: { fontFamily: fonts.medium, fontSize: 15 },
  google: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, minHeight: 48, borderRadius: 999, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#747775' },
  googleText: { fontFamily: fonts.medium, fontSize: 15, color: '#1F1F1F' },
});
