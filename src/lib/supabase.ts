import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

/**
 * Supabase project for cloud sync. The URL and publishable key are public by design
 * (row-level security keeps each person's habits private), so they have safe defaults here
 * and can be overridden with EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_KEY.
 */
const URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://xkjkajxqnagdaxwyicfn.supabase.co';
const KEY = process.env.EXPO_PUBLIC_SUPABASE_KEY || 'sb_publishable_swWef0M5KHQgaiFJOzWOKw_tHCdXrN6';

const isServer = typeof window === 'undefined' && Platform.OS === 'web';

// Separate storage key so this app's sign-in never collides with other apps on the same site.
const storage = {
  getItem: (k: string) => (isServer ? Promise.resolve(null) : AsyncStorage.getItem(k)),
  setItem: (k: string, v: string) => (isServer ? Promise.resolve() : AsyncStorage.setItem(k, v)),
  removeItem: (k: string) => (isServer ? Promise.resolve() : AsyncStorage.removeItem(k)),
};

export const supabase: SupabaseClient = createClient(URL, KEY, {
  auth: {
    storage,
    storageKey: 'habit-garden-auth',
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    flowType: 'pkce',
  },
});

// Native apps can't see focus changes on their own: refresh tokens only while the app is open.
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
