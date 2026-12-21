import { describe, expect, it } from '@jest/globals';

import { addDays, dayKey, isValidKey, monthGrid } from '../dates';
import {
  addHabit,
  bestStreak,
  currentStreak,
  initialState,
  migrate,
  moveHabit,
  progress,
  removeHabit,
  renameHabit,
  restoreHabit,
  stageOf,
  toggleDay,
  toggleToday,
  type Habit,
} from '../garden';

const T = '2026-12-21';
const habit = (days: string[]): Habit => ({ id: 'h', name: 'Test', days, createdAt: '2026-01-01', updatedAt: 1 });

describe('dates', () => {
  it('adds days across month and year ends', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29');
  });
  it('uses the local calendar date', () => {
    expect(dayKey(new Date(2026, 11, 21, 23, 59))).toBe('2026-12-21');
  });
  it('validates keys', () => {
    expect(isValidKey('2026-02-30')).toBe(false);
    expect(isValidKey('2026-2-3')).toBe(false);
    expect(isValidKey('2026-02-28')).toBe(true);
  });
  it('builds a Monday-first month grid', () => {
    const g = monthGrid(2026, 11); // December 2026 starts on a Tuesday
    expect(g[0][0]).toBeNull();
    expect(g[0][1]).toBe('2026-12-01');
    expect(g.flat().filter(Boolean)).toHaveLength(31);
    g.forEach((w) => expect(w).toHaveLength(7));
  });
});

describe('streaks and stages', () => {
  it('starts as a seed with no streak', () => {
    expect(currentStreak(habit([]), T)).toBe(0);
    expect(stageOf(habit([]), T)).toBe(0);
  });
  it('grows one stage per consecutive day and caps at flower', () => {
    expect(stageOf(habit([T]), T)).toBe(1);
    expect(stageOf(habit(['2026-12-20', T]), T)).toBe(2);
    expect(stageOf(habit(['2026-12-19', '2026-12-20', T]), T)).toBe(3);
    expect(stageOf(habit(['2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20', T]), T)).toBe(3);
  });
  it('keeps yesterday’s streak alive until today ends', () => {
    expect(currentStreak(habit(['2026-12-19', '2026-12-20']), T)).toBe(2);
  });
  it('resets after a full missed day', () => {
    expect(currentStreak(habit(['2026-12-18', '2026-12-19']), T)).toBe(0);
    expect(stageOf(habit(['2026-12-18', '2026-12-19']), T)).toBe(0);
  });
  it('finds the best streak', () => {
    expect(bestStreak(habit(['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-10', '2026-12-11']))).toBe(3);
    expect(bestStreak(habit([]))).toBe(0);
  });
});

describe('state transitions', () => {
  it('ticks and unticks today and reports progress', () => {
    let s = initialState(T);
    const id = s.habits[0].id;
    s = toggleToday(s, id, T);
    expect(progress(s.habits, T)).toEqual({ done: 1, total: 4, allDone: false });
    for (const h of s.habits.slice(1)) s = toggleToday(s, h.id, T);
    expect(progress(s.habits, T).allDone).toBe(true);
    s = toggleToday(s, id, T);
    expect(progress(s.habits, T).done).toBe(3);
  });
  it('edits past days but never the future', () => {
    let s = initialState(T);
    const id = s.habits[0].id;
    s = toggleDay(s, id, '2026-12-20', T);
    expect(s.habits[0].days).toEqual(['2026-12-20']);
    s = toggleDay(s, id, '2026-12-22', T);
    expect(s.habits[0].days).toEqual(['2026-12-20']);
  });
  it('adds, renames, reorders, removes and restores habits', () => {
    let s = initialState(T);
    s = addHabit(s, '  Read   20 pages ', T);
    expect(s.habits.at(-1)?.name).toBe('Read 20 pages');
    expect(addHabit(s, '   ', T).habits).toHaveLength(5);
    const id = s.habits[0].id;
    s = renameHabit(s, id, 'Call a customer');
    expect(s.habits[0].name).toBe('Call a customer');
    expect(renameHabit(s, id, '').habits[0].name).toBe('Call a customer');
    s = moveHabit(s, id, 1);
    expect(s.habits[1].id).toBe(id);
    const { state, removed } = removeHabit(s, id);
    expect(state.habits).toHaveLength(4);
    const back = restoreHabit(state, removed!.habit, removed!.index);
    expect(back.habits[1].id).toBe(id);
  });
});

describe('migrate', () => {
  it('reads the web app’s saved data', () => {
    const web = { habits: [{ id: 'a', name: 'Post on LinkedIn', days: ['2026-12-20', '2026-12-21', 'bad', '2026-12-21'] }], bloomed: '' };
    const s = migrate(web, T)!;
    expect(s.habits[0]).toEqual({ id: 'a', name: 'Post on LinkedIn', days: ['2026-12-20', '2026-12-21'], createdAt: '2026-12-20', updatedAt: 1 });
    expect(s.settings.haptics).toBe(true);
  });
  it('rejects junk and repairs bad settings', () => {
    expect(migrate(null)).toBeNull();
    expect(migrate({ habits: 'x' })).toBeNull();
    const s = migrate({ habits: [{ name: '' }, { id: 'x', name: 'Ok' }, { id: 'x', name: 'Dup' }], settings: { reminderHour: 99 } })!;
    expect(s.habits.map((h) => h.name)).toEqual(['Ok', 'Dup']);
    expect(new Set(s.habits.map((h) => h.id)).size).toBe(2);
    expect(s.settings.reminderHour).toBe(19);
  });
});
