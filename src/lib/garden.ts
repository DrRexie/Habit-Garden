import { addDays, dayKey, isValidKey, type DayKey } from './dates';

export type Stage = 0 | 1 | 2 | 3;
export const STAGE_NAMES = ['Seed', 'Sprout', 'Bud', 'Flower'] as const;

export interface Habit {
  id: string;
  name: string;
  /** Days this habit was ticked, as local "YYYY-MM-DD" keys, oldest first, no duplicates. */
  days: DayKey[];
  createdAt: DayKey;
  /** Last change (ms since epoch) for syncing; 0 means an untouched starter habit. */
  updatedAt: number;
}

/** A removed habit, remembered so the removal also reaches your other devices. */
export interface Tombstone {
  id: string;
  at: number;
}

export interface Settings {
  reminderEnabled: boolean;
  reminderHour: number;
  reminderMinute: number;
  haptics: boolean;
  sounds: boolean;
}

export interface GardenState {
  version: 1;
  habits: Habit[];
  tombstones: Tombstone[];
  settings: Settings;
}

export const MAX_NAME = 60;
/** Keep about three years of history per habit. */
export const MAX_DAYS = 1100;

export const DEFAULT_HABITS = [
  'Talk to one customer',
  'Post on LinkedIn',
  'Review cash for 10 minutes',
  'One hour of deep work',
];

export const DEFAULT_SETTINGS: Settings = {
  reminderEnabled: false,
  reminderHour: 19,
  reminderMinute: 0,
  haptics: true,
  sounds: true,
};

let counter = 0;
export function newId(): string {
  counter = (counter + 1) % 1e6;
  return `${Date.now().toString(36)}${counter.toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

export function cleanName(name: string): string {
  return name.replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);
}

export function initialState(today: DayKey = dayKey()): GardenState {
  return {
    version: 1,
    habits: DEFAULT_HABITS.map((name) => ({ id: newId(), name, days: [], createdAt: today, updatedAt: 0 })),
    tombstones: [],
    settings: { ...DEFAULT_SETTINGS },
  };
}

export const isDone = (h: Habit, today: DayKey) => h.days.includes(today);

/**
 * Current streak: consecutive ticked days ending today, or ending yesterday when today
 * isn't ticked yet (so a streak isn't broken until a whole day has been missed).
 */
export function currentStreak(h: Habit, today: DayKey): number {
  const set = new Set(h.days);
  let d = set.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (set.has(d)) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

/** Longest run of consecutive ticked days ever. */
export function bestStreak(h: Habit): number {
  const sorted = [...new Set(h.days)].sort();
  let best = 0;
  let run = 0;
  let prev: DayKey | null = null;
  for (const d of sorted) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

/** Each consecutive ticked day grows the plant one stage; missing a full day returns it to seed. */
export function stageOf(h: Habit, today: DayKey): Stage {
  return Math.min(3, currentStreak(h, today)) as Stage;
}

export function progress(habits: Habit[], today: DayKey) {
  const done = habits.filter((h) => isDone(h, today)).length;
  return { done, total: habits.length, allDone: habits.length > 0 && done === habits.length };
}

// ---------- State transitions (pure, so they can be tested and undone) ----------

export function toggleToday(state: GardenState, id: string, today: DayKey, now = Date.now()): GardenState {
  return {
    ...state,
    habits: state.habits.map((h) => {
      if (h.id !== id) return h;
      const days = isDone(h, today)
        ? h.days.filter((d) => d !== today)
        : [...h.days, today].sort().slice(-MAX_DAYS);
      return { ...h, days, updatedAt: now };
    }),
  };
}

/** Tick or untick any past day (from the history calendar). Future days are ignored. */
export function toggleDay(state: GardenState, id: string, day: DayKey, today: DayKey, now = Date.now()): GardenState {
  if (day > today) return state;
  return {
    ...state,
    habits: state.habits.map((h) => {
      if (h.id !== id) return h;
      const has = h.days.includes(day);
      const days = has ? h.days.filter((d) => d !== day) : [...h.days, day].sort().slice(-MAX_DAYS);
      return { ...h, days, updatedAt: now };
    }),
  };
}

export function addHabit(state: GardenState, name: string, today: DayKey, now = Date.now()): GardenState {
  const n = cleanName(name);
  if (!n) return state;
  return { ...state, habits: [...state.habits, { id: newId(), name: n, days: [], createdAt: today, updatedAt: now }] };
}

export function renameHabit(state: GardenState, id: string, name: string, now = Date.now()): GardenState {
  const n = cleanName(name);
  if (!n) return state;
  return { ...state, habits: state.habits.map((h) => (h.id === id && h.name !== n ? { ...h, name: n, updatedAt: now } : h)) };
}

export function removeHabit(state: GardenState, id: string, now = Date.now()) {
  const index = state.habits.findIndex((h) => h.id === id);
  if (index < 0) return { state, removed: null as null | { habit: Habit; index: number } };
  const habits = state.habits.slice();
  const [habit] = habits.splice(index, 1);
  const tombstones = [...state.tombstones.filter((t) => t.id !== id), { id, at: now }];
  return { state: { ...state, habits, tombstones }, removed: { habit, index } };
}

export function restoreHabit(state: GardenState, habit: Habit, index: number, now = Date.now()): GardenState {
  if (state.habits.some((h) => h.id === habit.id)) return state;
  const habits = state.habits.slice();
  habits.splice(Math.min(index, habits.length), 0, { ...habit, updatedAt: now });
  return { ...state, habits, tombstones: state.tombstones.filter((t) => t.id !== habit.id) };
}

export function moveHabit(state: GardenState, id: string, delta: -1 | 1, now = Date.now()): GardenState {
  const i = state.habits.findIndex((h) => h.id === id);
  const j = i + delta;
  if (i < 0 || j < 0 || j >= state.habits.length) return state;
  const habits = state.habits.slice();
  [habits[i], habits[j]] = [{ ...habits[j], updatedAt: now }, { ...habits[i], updatedAt: now }];
  return { ...state, habits };
}

export function updateSettings(state: GardenState, patch: Partial<Settings>): GardenState {
  return { ...state, settings: { ...state.settings, ...patch } };
}

/**
 * Accepts anything read from storage (including the web app's "habit-garden-v1" shape)
 * and returns a valid state, or null if nothing usable is there.
 */
export function migrate(raw: unknown, today: DayKey = dayKey()): GardenState | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (!Array.isArray(r.habits)) return null;
  const seen = new Set<string>();
  const habits: Habit[] = [];
  for (const item of r.habits) {
    if (!item || typeof item !== 'object') continue;
    const h = item as Record<string, unknown>;
    const name = typeof h.name === 'string' ? cleanName(h.name) : '';
    if (!name) continue;
    let id = typeof h.id === 'string' && h.id ? h.id : newId();
    if (seen.has(id)) id = newId();
    seen.add(id);
    const days = Array.isArray(h.days) ? [...new Set(h.days.filter(isValidKey))].sort().slice(-MAX_DAYS) : [];
    const createdAt = isValidKey(h.createdAt) ? h.createdAt : (days[0] ?? today);
    // Older saves have no timestamp: count real progress as changed long ago, untouched starters as 0.
    const updatedAt = typeof h.updatedAt === 'number' && h.updatedAt >= 0 ? h.updatedAt : days.length ? 1 : 0;
    habits.push({ id, name, days, createdAt, updatedAt });
  }
  const tombstones: Tombstone[] = Array.isArray(r.tombstones)
    ? r.tombstones.filter(
        (t): t is Tombstone => !!t && typeof (t as Tombstone).id === 'string' && typeof (t as Tombstone).at === 'number',
      )
    : [];
  const s = (r.settings && typeof r.settings === 'object' ? r.settings : {}) as Record<string, unknown>;
  const int = (v: unknown, lo: number, hi: number, d: number) =>
    typeof v === 'number' && Number.isInteger(v) && v >= lo && v <= hi ? v : d;
  const bool = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d);
  return {
    version: 1,
    habits,
    tombstones,
    settings: {
      reminderEnabled: bool(s.reminderEnabled, DEFAULT_SETTINGS.reminderEnabled),
      reminderHour: int(s.reminderHour, 0, 23, DEFAULT_SETTINGS.reminderHour),
      reminderMinute: int(s.reminderMinute, 0, 59, DEFAULT_SETTINGS.reminderMinute),
      haptics: bool(s.haptics, DEFAULT_SETTINGS.haptics),
      sounds: bool(s.sounds, DEFAULT_SETTINGS.sounds),
    },
  };
}
