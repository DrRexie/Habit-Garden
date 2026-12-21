import { describe, expect, it } from '@jest/globals';

import type { Habit } from '../garden';
import { firstMonth, monthStats } from '../stats';

const h = (id: string, createdAt: string, days: string[]): Habit => ({ id, name: id, createdAt, days, updatedAt: 1 });

describe('monthStats', () => {
  const today = '2026-12-10';
  const habits = [
    h('a', '2026-11-01', ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-05', '2026-12-10']),
    h('b', '2026-12-06', ['2026-12-06', '2026-12-07']), // created mid-month
  ];
  const s = monthStats(habits, 2026, 11, today);

  it('counts only days that have happened and that a habit existed for', () => {
    expect(s.days).toHaveLength(31);
    expect(s.elapsed).toBe(10);
    expect(s.habits[0]).toMatchObject({ done: 5, possible: 10, bestRun: 3 });
    expect(s.habits[1]).toMatchObject({ done: 2, possible: 5, bestRun: 2 });
    expect(s.habits[1].marks.slice(0, 6)).toEqual(['inactive', 'inactive', 'inactive', 'inactive', 'inactive', 'done']);
    expect(s.habits[0].marks[10]).toBe('future');
  });

  it('computes overall rate, perfect days and best run', () => {
    expect(s.done).toBe(7);
    expect(s.possible).toBe(15);
    expect(s.rate).toBeCloseTo(7 / 15);
    // Perfect: Dec 1,2,3,5 (only "a" existed) — Dec 6/7 "a" missed, Dec 10 "b" missed.
    expect(s.perfectDays).toBe(4);
    expect(s.bestRun).toBe(3);
  });

  it('groups by weekday, Monday first', () => {
    expect(s.weekdays.map((w) => w.label)).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
    // Dec 1 2026 is a Tuesday and was done.
    expect(s.weekdays[1].possible).toBeGreaterThan(0);
  });

  it('handles a month in the future or with no habits', () => {
    expect(monthStats(habits, 2027, 0, today).possible).toBe(0);
    expect(monthStats([], 2026, 11, today).rate).toBe(0);
  });

  it('finds the first month with data', () => {
    expect(firstMonth(habits, today)).toEqual({ year: 2026, month: 10 });
    expect(firstMonth([], today)).toEqual({ year: 2026, month: 11 });
  });
});
