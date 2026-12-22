import { isValidKey } from './dates';
import { cleanName, type GardenState, type Habit, type Tombstone } from './garden';

/** A row of public.hg_habits, as Supabase returns it. */
export interface RemoteHabit {
  id: string;
  name: string;
  position: number;
  days: string[];
  created_on: string;
  deleted: boolean;
  updated_at: string;
}

/** What we send back: user_id is filled in by the database from the signed-in user. */
export type RemoteUpsert = Omit<RemoteHabit, never>;

const time = (iso: string) => {
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : 0;
};

const pristine = (h: Habit) => h.updatedAt === 0 && h.days.length === 0;

/**
 * Two-way merge between this device and the cloud. For each habit the most recent change wins
 * (an edit, a tick, or a removal), so the same garden appears on every device.
 *
 * Returns the merged local state and the rows the cloud is missing or has older versions of.
 */
export function mergeGarden(local: GardenState, remote: RemoteHabit[]): { state: GardenState; push: RemoteUpsert[] } {
  const remoteLive = remote.filter((r) => !r.deleted);
  // A fresh install starts with the four starter habits. If the cloud already has a garden,
  // use that instead of adding duplicates.
  const localHabits = remoteLive.length > 0 && local.habits.every(pristine) ? [] : local.habits;

  const lById = new Map(localHabits.map((h, i) => [h.id, { h, i }]));
  const tById = new Map(local.tombstones.map((t) => [t.id, t]));
  const rById = new Map(remote.map((r) => [r.id, r]));
  const ids = new Set([...lById.keys(), ...tById.keys(), ...rById.keys()]);

  const kept: { habit: Habit; order: number }[] = [];
  const tombstones: Tombstone[] = [];
  const push: RemoteUpsert[] = [];

  for (const id of ids) {
    const l = lById.get(id);
    const t = tById.get(id);
    const r = rById.get(id);
    const localAt = l ? l.h.updatedAt : t ? t.at : -1;
    const remoteAt = r ? time(r.updated_at) : -1;

    if (r && remoteAt > localAt) {
      // Cloud is newer.
      if (r.deleted) tombstones.push({ id, at: remoteAt });
      else {
        const name = cleanName(r.name);
        if (!name) continue;
        kept.push({
          order: r.position,
          habit: {
            id,
            name,
            days: [...new Set((r.days ?? []).filter(isValidKey))].sort(),
            createdAt: isValidKey(r.created_on) ? r.created_on : (r.days?.[0] ?? new Date().toISOString().slice(0, 10)),
            updatedAt: remoteAt,
          },
        });
      }
      continue;
    }

    // This device is newer (or the same).
    if (l) {
      kept.push({ habit: l.h, order: l.i });
      // Upload every habit the cloud lacks, untouched starters included, so a second device
      // gets the whole garden and not just the habits ticked so far.
      if (!r || localAt > remoteAt) push.push(toRow(l.h, l.i, false));
    } else if (t) {
      tombstones.push(t);
      // Tell the cloud only if it still has a live copy (a habit that never synced needs nothing).
      if (r && !r.deleted && t.at > remoteAt) push.push({ ...rowFromRemote(r), deleted: true, updated_at: new Date(t.at).toISOString() });
    }
  }

  kept.sort((a, b) => a.order - b.order || a.habit.name.localeCompare(b.habit.name));
  const habits = kept.map((k) => k.habit);
  // Keep positions in step with the order shown on this device.
  for (const row of push) if (!row.deleted) row.position = habits.findIndex((h) => h.id === row.id);

  return { state: { ...local, habits, tombstones }, push };
}

function toRow(h: Habit, position: number, deleted: boolean): RemoteUpsert {
  return {
    id: h.id,
    name: h.name,
    position,
    days: h.days,
    created_on: h.createdAt,
    deleted,
    updated_at: new Date(h.updatedAt || Date.now()).toISOString(),
  };
}

function rowFromRemote(r: RemoteHabit): RemoteUpsert {
  return { id: r.id, name: r.name, position: r.position, days: r.days, created_on: r.created_on, deleted: r.deleted, updated_at: r.updated_at };
}

/** True when two states would look the same on screen and in the cloud. */
export function sameGarden(a: GardenState, b: GardenState): boolean {
  return JSON.stringify([a.habits, a.tombstones]) === JSON.stringify([b.habits, b.tombstones]);
}
