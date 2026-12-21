import type { GardenState } from './garden';
import { mergeGarden, type RemoteHabit } from './merge';
import { supabase } from './supabase';

const COLUMNS = 'id,name,position,days,created_on,deleted,updated_at';

/** Pull the signed-in user's habits, merge with this device, and push whatever the cloud lacks. */
export async function syncWithCloud(local: GardenState): Promise<GardenState> {
  const { data, error } = await supabase.from('hg_habits').select(COLUMNS);
  if (error) throw new Error(error.message);
  const { state, push } = mergeGarden(local, (data ?? []) as RemoteHabit[]);
  if (push.length) {
    const { error: upErr } = await supabase.from('hg_habits').upsert(push, { onConflict: 'user_id,id' });
    if (upErr) throw new Error(upErr.message);
  }
  return state;
}
