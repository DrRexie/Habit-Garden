import type { GardenState, GrowthStage, Habit, PlantSpecies } from '../types/habit';

const STORAGE_KEY = 'drrexie_habit_garden_v1';

export function getTodayKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getOffsetDateKey(baseDateKey: string, deltaDays: number): string {
  const [y, m, d] = baseDateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return getTodayKey(dt);
}

export function formatDisplayDate(date: Date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function formatCompactDate(date: Date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function getGrowthStage(completedDates: string[]): GrowthStage {
  const count = new Set(completedDates).size;
  if (count <= 0) return 'seed';
  if (count === 1) return 'sprout';
  if (count === 2) return 'bud';
  return 'flower';
}

export function getStageIndex(stage: GrowthStage): number {
  switch (stage) {
    case 'seed':
      return 0;
    case 'sprout':
      return 1;
    case 'bud':
      return 2;
    case 'flower':
      return 3;
  }
}

export function computeStreak(completedDates: string[], todayKey: string): number {
  const uniqueDates = new Set(completedDates);
  if (uniqueDates.size === 0) return 0;

  let cursor = todayKey;
  if (!uniqueDates.has(cursor)) {
    const yesterday = getOffsetDateKey(todayKey, -1);
    if (!uniqueDates.has(yesterday)) {
      return 0;
    }
    cursor = yesterday;
  }

  let streak = 0;
  while (uniqueDates.has(cursor)) {
    streak += 1;
    cursor = getOffsetDateKey(cursor, -1);
  }
  return streak;
}

export function getGreeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function pickNextSpecies(existing: Habit[]): PlantSpecies {
  const order: PlantSpecies[] = ['lotus', 'rose', 'star', 'iris', 'poppy', 'palm'];
  const counts = new Map<PlantSpecies, number>();
  for (const s of order) counts.set(s, 0);
  for (const h of existing) {
    counts.set(h.species, (counts.get(h.species) ?? 0) + 1);
  }
  let best = order[0];
  let bestCount = Infinity;
  for (const s of order) {
    const c = counts.get(s) ?? 0;
    if (c < bestCount) {
      best = s;
      bestCount = c;
    }
  }
  return best;
}

function createInitialHabits(todayKey: string): Habit[] {
  return [
    {
      id: 'habit-customer',
      name: 'Talk to one customer',
      species: 'lotus',
      completedDates: [],
      createdAt: todayKey,
    },
    {
      id: 'habit-linkedin',
      name: 'Post on LinkedIn',
      species: 'rose',
      completedDates: [],
      createdAt: todayKey,
    },
    {
      id: 'habit-cash',
      name: 'Review cash for 10 minutes',
      species: 'star',
      completedDates: [],
      createdAt: todayKey,
    },
    {
      id: 'habit-deep-work',
      name: 'One hour of deep work',
      species: 'iris',
      completedDates: [],
      createdAt: todayKey,
    },
  ];
}

export function createDefaultState(): GardenState {
  const todayKey = getTodayKey();
  return {
    version: 1,
    ownerName: 'DrRexie',
    habits: createInitialHabits(todayKey),
    lastCelebratedDate: null,
  };
}

export function loadGardenState(): GardenState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<GardenState>;
    if (!parsed || !Array.isArray(parsed.habits)) {
      return createDefaultState();
    }

    const validSpecies = new Set<PlantSpecies>(['lotus', 'rose', 'star', 'iris', 'poppy', 'palm']);
    const todayKey = getTodayKey();

    const habits: Habit[] = parsed.habits
      .filter((item): item is Habit => Boolean(item && typeof item.id === 'string' && typeof item.name === 'string'))
      .map((item, idx) => {
        const species: PlantSpecies = validSpecies.has(item.species)
          ? item.species
          : (['lotus', 'rose', 'star', 'iris', 'poppy', 'palm'][idx % 6] as PlantSpecies);
        const completedDates = Array.isArray(item.completedDates)
          ? Array.from(new Set(item.completedDates.filter((d): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)))).sort()
          : [];
        return {
          id: item.id,
          name: item.name.trim(),
          species,
          completedDates,
          createdAt: typeof item.createdAt === 'string' ? item.createdAt : todayKey,
        };
      })
      .filter((h) => h.name.length > 0);

    return {
      version: 1,
      ownerName: 'DrRexie',
      habits,
      lastCelebratedDate: typeof parsed.lastCelebratedDate === 'string' ? parsed.lastCelebratedDate : null,
    };
  } catch {
    return createDefaultState();
  }
}

export function computeBestStreak(completedDates: string[]): number {
  const unique = Array.from(new Set(completedDates)).sort();
  if (unique.length === 0) return 0;
  let best = 1;
  let current = 1;
  for (let i = 1; i < unique.length; i += 1) {
    const expectedNext = getOffsetDateKey(unique[i - 1], 1);
    if (unique[i] === expectedNext) {
      current += 1;
      if (current > best) best = current;
    } else {
      current = 1;
    }
  }
  return best;
}

export function formatMonthLabel(year: number, monthIndex: number): string {
  return new Date(year, monthIndex, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

export function getMonthKeyPrefix(year: number, monthIndex: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
}

export function getMonthDaysCount(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function getMonthFirstWeekday(year: number, monthIndex: number): number {
  // Sunday = 0 ... Saturday = 6
  return new Date(year, monthIndex, 1).getDay();
}

export function buildDateKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function saveGardenState(state: GardenState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing errors gracefully.
  }
}

export function clearGardenState(): GardenState {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors gracefully.
  }
  return {
    version: 1,
    ownerName: 'DrRexie',
    habits: [],
    lastCelebratedDate: null,
  };
}

export function generateHabitId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `habit-${crypto.randomUUID()}`;
  }
  return `habit-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
