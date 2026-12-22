import { describe, expect, it } from '@jest/globals';

import { initialState, removeHabit, type GardenState, type Habit } from '../garden';
import { mergeGarden, type RemoteHabit } from '../merge';

const habit = (id: string, updatedAt: number, days: string[] = []): Habit => ({ id, name: `H ${id}`, days, createdAt: '2026-12-01', updatedAt });
const state = (habits: Habit[], tombstones: GardenState['tombstones'] = []): GardenState => ({ ...initialState('2026-12-21'), habits, tombstones });
const row = (id: string, at: number, extra: Partial<RemoteHabit> = {}): RemoteHabit => ({
  id,
  name: `R ${id}`,
  position: 0,
  days: [],
  created_on: '2026-12-01',
  deleted: false,
  updated_at: new Date(at).toISOString(),
  ...extra,
});

describe('mergeGarden', () => {
  it('uploads everything on first sign-in', () => {
    const { state: s, push } = mergeGarden(state([habit('a', 10, ['2026-12-20']), habit('b', 20)]), []);
    expect(s.habits.map((h) => h.id)).toEqual(['a', 'b']);
    expect(push.map((p) => [p.id, p.position])).toEqual([
      ['a', 0],
      ['b', 1],
    ]);
  });

  it('uploads untouched starter habits along with ticked ones', () => {
    const { push } = mergeGarden(state([habit('a', 10, ['2026-12-20']), habit('b', 0), habit('c', 0)]), []);
    expect(push.map((p) => p.id).sort()).toEqual(['a', 'b', 'c']);
  });

  it('uploads starters the cloud is missing once it already holds part of this garden', () => {
    const local = state([habit('a', 10, ['2026-12-20']), habit('b', 0)]);
    const { state: s, push } = mergeGarden(local, [row('a', 10, { days: ['2026-12-20'], position: 0 })]);
    expect(s.habits.map((h) => h.id)).toEqual(['a', 'b']);
    expect(push.map((p) => p.id)).toEqual(['b']);
  });

  it('downloads the cloud garden onto a fresh install instead of duplicating starters', () => {
    const fresh = initialState('2026-12-21');
    const { state: s, push } = mergeGarden(fresh, [row('x', 1000, { days: ['2026-12-20'], position: 0 }), row('y', 1000, { position: 1 })]);
    expect(s.habits.map((h) => h.id)).toEqual(['x', 'y']);
    expect(s.habits[0].days).toEqual(['2026-12-20']);
    expect(push).toEqual([]);
  });

  it('keeps the newer side of each habit', () => {
    const local = state([habit('a', 5000, ['2026-12-21']), habit('b', 1000)]);
    const remote = [row('a', 3000, { days: [] }), row('b', 4000, { name: 'Renamed elsewhere' })];
    const { state: s, push } = mergeGarden(local, remote);
    expect(s.habits.find((h) => h.id === 'a')?.days).toEqual(['2026-12-21']);
    expect(s.habits.find((h) => h.id === 'b')?.name).toBe('Renamed elsewhere');
    expect(push.map((p) => p.id)).toEqual(['a']);
  });

  it('spreads removals both ways', () => {
    // Removed here after the cloud's last change: tell the cloud.
    const removedHere = removeHabit(state([habit('a', 1000)]), 'a', 9000).state;
    const one = mergeGarden(removedHere, [row('a', 2000)]);
    expect(one.state.habits).toEqual([]);
    expect(one.push).toEqual([expect.objectContaining({ id: 'a', deleted: true })]);

    // Removed on another device after our last change: remove it here.
    const two = mergeGarden(state([habit('b', 1000)]), [row('b', 5000, { deleted: true })]);
    expect(two.state.habits).toEqual([]);
    expect(two.state.tombstones).toEqual([{ id: 'b', at: 5000 }]);
    expect(two.push).toEqual([]);
  });

  it('is stable: merging again sends nothing', () => {
    const local = state([habit('a', 5000, ['2026-12-21'])]);
    const first = mergeGarden(local, []);
    const asRemote = first.push.map((p) => ({ ...p }));
    const second = mergeGarden(first.state, asRemote);
    expect(second.push).toEqual([]);
    expect(second.state.habits).toEqual(first.state.habits);
  });

  it('ignores bad rows from the cloud', () => {
    const { state: s } = mergeGarden(state([]), [row('z', 1000, { name: '   ', days: ['nope'] }), row('k', 1000, { days: ['2026-02-30', '2026-12-01'] })]);
    expect(s.habits.map((h) => [h.id, h.days])).toEqual([['k', ['2026-12-01']]]);
  });
});
