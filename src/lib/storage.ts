import AsyncStorage from '@react-native-async-storage/async-storage';

import { initialState, migrate, type GardenState } from './garden';

const KEY = 'habit-garden/state/v1';

/** Load saved progress from this device; first launch gets your four starting habits. */
export async function loadState(): Promise<GardenState> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) {
      const state = migrate(JSON.parse(raw));
      if (state) return state;
    }
  } catch (e) {
    console.warn('Habit Garden: could not read saved progress', e);
  }
  return initialState();
}

let pending: GardenState | null = null;
let writing = false;

/** Save progress; rapid changes are coalesced so only the latest state is written. */
export async function saveState(state: GardenState): Promise<void> {
  pending = state;
  if (writing) return;
  writing = true;
  try {
    while (pending) {
      const next = pending;
      pending = null;
      await AsyncStorage.setItem(KEY, JSON.stringify(next));
    }
  } catch (e) {
    console.warn('Habit Garden: could not save progress', e);
  } finally {
    writing = false;
  }
}
