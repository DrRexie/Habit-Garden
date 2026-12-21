import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

import { supabase } from './supabase';

WebBrowser.maybeCompleteAuthSession();

/** Where Google sends you back after signing in: the site's /auth-callback page, or habitgarden://auth-callback in the app. */
export function authRedirectUrl(): string {
  if (Platform.OS === 'web') return `${window.location.origin}/auth-callback`;
  return Linking.createURL('auth-callback');
}

export type SignInResult = { ok: true } | { ok: false; cancelled?: boolean; message: string };

/**
 * Sign in with Google through Supabase (PKCE).
 * Web: the page goes to Google and comes back to /auth-callback, which finishes sign-in.
 * iOS/Android: an in-app browser sheet opens; when it returns we finish sign-in here.
 */
export async function signInWithGoogle(): Promise<SignInResult> {
  const redirectTo = authRedirectUrl();
  try {
    if (Platform.OS === 'web') {
      const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } });
      if (error) return { ok: false, message: error.message };
      return { ok: true }; // the browser is now leaving for Google
    }

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo, skipBrowserRedirect: true, queryParams: { prompt: 'select_account' } },
    });
    if (error || !data?.url) return { ok: false, message: error?.message ?? 'Could not start Google sign-in.' };

    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
    if (result.type !== 'success') return { ok: false, cancelled: true, message: 'Sign-in was cancelled.' };
    return finishSignIn(result.url);
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Sign-in failed. Please try again.' };
  }
}

/** Exchange the one-time code in a callback URL for a session. */
export async function finishSignIn(url: string): Promise<SignInResult> {
  const parsed = new globalThis.URL(url);
  const err = parsed.searchParams.get('error_description') ?? parsed.searchParams.get('error');
  if (err) return { ok: false, message: err };
  const code = parsed.searchParams.get('code');
  if (!code) return { ok: false, message: 'Google did not return a sign-in code.' };
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  return error ? { ok: false, message: error.message } : { ok: true };
}

export async function signOut() {
  await supabase.auth.signOut().catch(() => {});
}
