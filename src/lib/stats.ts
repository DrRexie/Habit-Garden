import { dayKey, type DayKey } from './dates';
import type { Habit } from './garden';

export type DayMark = 'done' | 'missed' | 'future' | 'inactive';

export interface HabitMonth {
  id: string;
  name: string;
  done: number;
  possible: number;
  rate: number; // 0..1
  bestRun: number;
  marks: DayMark[]; // one per day of the month
}

export interface MonthStats {
  year: number;
  month: number; // 0-11
  days: DayKey[];
  elapsed: number; // days of this month up to today
  rate: number; // overall completion 0..1
  done: number;
  possible: number;
  perfectDays: number;
  bestRun: number; // longest run inside the month, any habit
  daily: { day: DayKey; done: number; possible: number }[];
  weekdays: { label: string; rate: number; possible: number }[]; // Monday first
  habits: HabitMonth[];
}

const WEEKDAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** A habit counts from the day it was created (or its first tick, if that is earlier). */
function startOf(h: Habit): DayKey {
  const first = h.days[0];
  return first && first < h.createdAt ? first : h.createdAt;
}

export function monthStats(habits: Habit[], year: number, month: number, today: DayKey): MonthStats {
  const count = new Date(year, month + 1, 0).getDate();
  const days = Array.from({ length: count }, (_, i) => dayKey(new Date(year, month, i + 1)));
  const elapsedDays = days.filter((d) => d <= today);

  const perHabit: HabitMonth[] = habits.map((h) => {
    const set = new Set(h.days);
    const start = startOf(h);
    let done = 0;
    let possible = 0;
    let run = 0;
    let bestRun = 0;
    const marks = days.map<DayMark>((d) => {
      if (d > today) return 'future';
      if (d < start) return 'inactive';
      possible++;
      if (set.has(d)) {
        done++;
        run++;
        bestRun = Math.max(bestRun, run);
        return 'done';
      }
      run = 0;
      return 'missed';
    });
    return { id: h.id, name: h.name, done, possible, rate: possible ? done / possible : 0, bestRun, marks };
  });

  const daily = elapsedDays.map((day) => {
    const i = days.indexOf(day);
    let done = 0;
    let possible = 0;
    for (const hm of perHabit) {
      if (hm.marks[i] === 'done') done++;
      if (hm.marks[i] === 'done' || hm.marks[i] === 'missed') possible++;
    }
    return { day, done, possible };
  });

  const wk = WEEKDAY.map((label) => ({ label, done: 0, possible: 0 }));
  for (const d of daily) {
    const [y, m, dd] = d.day.split('-').map(Number);
    const idx = (new Date(y, m - 1, dd).getDay() + 6) % 7;
    wk[idx].done += d.done;
    wk[idx].possible += d.possible;
  }

  const done = perHabit.reduce((n, h) => n + h.done, 0);
  const possible = perHabit.reduce((n, h) => n + h.possible, 0);
  return {
    year,
    month,
    days,
    elapsed: elapsedDays.length,
    rate: possible ? done / possible : 0,
    done,
    possible,
    perfectDays: daily.filter((d) => d.possible > 0 && d.done === d.possible).length,
    bestRun: perHabit.reduce((n, h) => Math.max(n, h.bestRun), 0),
    daily,
    weekdays: wk.map((w) => ({ label: w.label, possible: w.possible, rate: w.possible ? w.done / w.possible : 0 })),
    habits: perHabit,
  };
}

/** Earliest month that has any data, for the month picker. */
export function firstMonth(habits: Habit[], today: DayKey): { year: number; month: number } {
  const earliest = habits.reduce((min, h) => (startOf(h) < min ? startOf(h) : min), today);
  const [y, m] = earliest.split('-').map(Number);
  return { year: y, month: m - 1 };
}

