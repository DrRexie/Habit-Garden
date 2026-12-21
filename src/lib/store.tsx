import type { Session } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { syncWithCloud } from './cloud';
import { dayKey, type DayKey } from './dates';
import * as G from './garden';
import { sameGarden } from './merge';
import { syncReminders } from './reminders';
import { loadState, saveState } from './storage';
import { supabase } from './supabase';

export type SyncStatus = 'off' | 'syncing' | 'synced' | 'error';

interface Store {
  ready: boolean;
  state: G.GardenState;
  today: DayKey;
  toggleToday(id: string): { ticked: boolean; bloomed: boolean };
  toggleDay(id: string, day: DayKey): void;
  add(name: string): boolean;
  rename(id: string, name: string): void;
  remove(id: string): () => void;
  move(id: string, delta: -1 | 1): void;
  setSettings(patch: Partial<G.Settings>): void;
  /** Signed-in Google account, if any. */
  session: Session | null;
  sync: { status: SyncStatus; at: number | null; error: string | null };
  syncNow(): void;
}

const Ctx = createContext<Store | null>(null);

/** Keeps "today" current across midnight and when the app returns from the background. */
function useToday(): DayKey {
  const [today, setToday] = useState(dayKey);
  useEffect(() => {
    const check = () => setToday((t) => (dayKey() === t ? t : dayKey()));
    const sub = AppState.addEventListener('change', (s) => s === 'active' && check());
    const timer = setInterval(check, 30_000);
    return () => {
      sub.remove();
      clearInterval(timer);
    };
  }, []);
  return today;
}

export function GardenProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<G.GardenState>(() => G.initialState());
  const [ready, setReady] = useState(false);
  const today = useToday();
  // Latest state for event handlers; updated together with every setState below.
  const ref = useRef(state);

  useEffect(() => {
    let alive = true;
    loadState().then((s) => {
      if (!alive) return;
      ref.current = s;
      setState(s);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  // Persist and keep reminders in step with every change (and each new day).
  useEffect(() => {
    if (!ready) return;
    saveState(state);
    const t = setTimeout(() => syncReminders(state), 600);
    return () => clearTimeout(t);
  }, [state, ready, today]);

  const commit = useCallback((next: G.GardenState) => {
    ref.current = next;
    setState(next);
  }, []);

  // ---------- Cloud sync (only while signed in) ----------
  const [session, setSession] = useState<Session | null>(null);
  const [sync, setSync] = useState<{ status: SyncStatus; at: number | null; error: string | null }>({ status: 'off', at: null, error: null });
  const syncing = useRef(false);
  const again = useRef(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const runSync = useCallback(async () => {
    if (!session) return;
    if (syncing.current) {
      again.current = true;
      return;
    }
    syncing.current = true;
    setSync((s) => ({ ...s, status: 'syncing' }));
    try {
      do {
        again.current = false;
        const before = ref.current;
        const merged = await syncWithCloud(before);
        // Apply the merge unless the user changed something meanwhile (then sync once more).
        if (ref.current === before) {
          if (!sameGarden(before, merged)) commit(merged);
        } else again.current = true;
      } while (again.current);
      setSync({ status: 'synced', at: Date.now(), error: null });
    } catch (e) {
      setSync((s) => ({ ...s, status: 'error', error: e instanceof Error ? e.message : 'Sync failed' }));
    } finally {
      syncing.current = false;
    }
  }, [session, commit]);

  // Sync on sign-in and whenever the app comes back to the foreground.
  useEffect(() => {
    if (!ready || !session) return;
    runSync();
    const sub = AppState.addEventListener('change', (st) => st === 'active' && runSync());
    return () => sub.remove();
  }, [ready, session, runSync]);

  // And shortly after each change.
  useEffect(() => {
    if (!ready || !session) return;
    const t = setTimeout(runSync, 1200);
    return () => clearTimeout(t);
  }, [state.habits, state.tombstones, ready, session, runSync]);

  const toggleToday = useCallback(
    (id: string) => {
      const before = ref.current;
      const wasAll = G.progress(before.habits, today).allDone;
      const next = G.toggleToday(before, id, today);
      commit(next);
      const habit = next.habits.find((h) => h.id === id);
      const ticked = !!habit && G.isDone(habit, today);
      return { ticked, bloomed: !wasAll && G.progress(next.habits, today).allDone };
    },
    [today, commit],
  );

  const value = useMemo<Store>(
    () => ({
      ready,
      state,
      today,
      toggleToday,
      toggleDay: (id, day) => commit(G.toggleDay(ref.current, id, day, today)),
      add: (name) => {
        const next = G.addHabit(ref.current, name, today);
        if (next === ref.current) return false;
        commit(next);
        return true;
      },
      rename: (id, name) => commit(G.renameHabit(ref.current, id, name)),
      remove: (id) => {
        const { state: next, removed } = G.removeHabit(ref.current, id);
        commit(next);
        return () => {
          if (removed) commit(G.restoreHabit(ref.current, removed.habit, removed.index));
        };
      },
      move: (id, delta) => commit(G.moveHabit(ref.current, id, delta)),
      setSettings: (patch) => commit(G.updateSettings(ref.current, patch)),
      session,
      sync: session ? sync : { status: 'off', at: null, error: null },
      syncNow: () => {
        runSync();
      },
    }),
    [ready, state, today, toggleToday, commit, session, sync, runSync],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useGarden(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useGarden must be used inside GardenProvider');
  return s;
}
