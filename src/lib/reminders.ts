import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import { addDays, dayKey, fromKey } from './dates';
import { isDone, type GardenState } from './garden';

/**
 * Daily reminders are local notifications scheduled on the phone itself (no server, no push token).
 * Instead of one repeating alarm, we keep the next 14 reminders scheduled and reschedule whenever
 * the garden changes. That lets today's reminder name what's left, and skip itself once every
 * habit is done.
 */
const CHANNEL = 'daily-reminder';
const DAYS_AHEAD = 14;
const isNative = Platform.OS === 'ios' || Platform.OS === 'android';

export function configureNotifications() {
  if (!isNative) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

async function ensureChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: 'Daily reminder',
    description: 'One reminder a day to tend your habits',
    importance: AndroidImportance.DEFAULT,
  });
}

export type PermissionResult = 'granted' | 'denied' | 'unavailable';

/** Ask for permission only when the user turns reminders on. */
export async function requestReminderPermission(): Promise<PermissionResult> {
  if (!isNative) return 'unavailable';
  try {
    await ensureChannel();
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return 'granted';
    if (!current.canAskAgain) return 'denied';
    const asked = await Notifications.requestPermissionsAsync({
      ios: { allowAlert: true, allowSound: true, allowBadge: false },
    });
    return asked.granted ? 'granted' : 'denied';
  } catch {
    return 'unavailable';
  }
}

function bodyFor(state: GardenState, day: string, today: string): string {
  if (day !== today) {
    const n = state.habits.length;
    return n === 1 ? 'Your plant is waiting. Tick today’s habit to keep it growing.' : `Your ${n} plants are waiting. Tick today’s habits to keep them growing.`;
  }
  const left = state.habits.filter((h) => !isDone(h, today)).map((h) => h.name);
  if (left.length === 1) return `One habit left today: ${left[0]}.`;
  const list = left.slice(0, 3).join(', ') + (left.length > 3 ? ` and ${left.length - 3} more` : '');
  return `${left.length} habits left today: ${list}.`;
}

let queue: Promise<void> = Promise.resolve();

/** Cancel and re-create the upcoming reminders from the current garden. Safe to call often. */
export function syncReminders(state: GardenState, now: Date = new Date()): Promise<void> {
  if (!isNative) return Promise.resolve();
  queue = queue.then(async () => {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      const { reminderEnabled, reminderHour, reminderMinute } = state.settings;
      if (!reminderEnabled || state.habits.length === 0) return;
      const perm = await Notifications.getPermissionsAsync();
      if (!perm.granted) return;
      await ensureChannel();
      const today = dayKey(now);
      for (let i = 0; i < DAYS_AHEAD; i++) {
        const day = addDays(today, i);
        const when = fromKey(day);
        when.setHours(reminderHour, reminderMinute, 0, 0);
        if (when.getTime() <= now.getTime() + 30_000) continue; // already passed
        if (day === today && state.habits.every((h) => isDone(h, today))) continue; // all done: skip today
        await Notifications.scheduleNotificationAsync({
          content: { title: 'Tend your garden', body: bodyFor(state, day, today) },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: CHANNEL },
        });
      }
    } catch (e) {
      console.warn('Habit Garden: could not schedule reminders', e);
    }
  });
  return queue;
}
