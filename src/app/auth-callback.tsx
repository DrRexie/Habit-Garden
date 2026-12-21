import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { finishSignIn } from '../lib/auth';
import { supabase } from '../lib/supabase';
import { fonts, palette, useTheme } from '../theme';

/** Google sends you back here after signing in; finish the sign-in and return to the garden. */
export default function AuthCallback() {
  const t = useTheme();
  const params = useLocalSearchParams<{ code?: string; error?: string; error_description?: string }>();
  const [error, setError] = useState<string | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        if (params.error || params.error_description) return setError(params.error_description || params.error || 'Sign-in failed');
        if (!params.code) return setError('This sign-in link is missing its code. Please try again.');
        const url = Platform.OS === 'web' ? window.location.href : `habitgarden://auth-callback?code=${encodeURIComponent(params.code)}`;
        const r = await finishSignIn(url);
        // In the phone app the sign-in sheet may already have used this code; that's fine if we're signed in.
        if (!r.ok && !(await supabase.auth.getSession()).data.session) return setError(r.message);
      }
      if (Platform.OS === 'web') window.history.replaceState(null, '', '/');
      router.replace('/');
    })();
  }, [params.code, params.error, params.error_description]);

  return (
    <View style={[styles.root, { backgroundColor: t.bg }]}>
      {error ? (
        <>
          <Text style={[styles.title, { color: t.ink }]}>Sign-in didn’t finish</Text>
          <Text style={[styles.body, { color: t.muted }]}>{error}</Text>
          <Pressable onPress={() => router.replace('/settings')} style={styles.btn} accessibilityRole="button">
            <Text style={styles.btnText}>Back to settings</Text>
          </Pressable>
        </>
      ) : (
        <>
          <ActivityIndicator color={palette.gold} />
          <Text style={[styles.body, { color: t.muted }]}>Signing you in…</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  title: { fontFamily: fonts.display, fontSize: 26 },
  body: { fontFamily: fonts.body, fontSize: 15, textAlign: 'center', maxWidth: 360 },
  btn: { marginTop: 8, backgroundColor: palette.midnight, borderRadius: 14, paddingHorizontal: 18, minHeight: 48, justifyContent: 'center' },
  btnText: { color: '#F3E6C8', fontFamily: fonts.semibold, fontSize: 15 },
});
