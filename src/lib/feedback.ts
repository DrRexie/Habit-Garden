import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import type { Settings } from './garden';

/** Haptics and short sounds. Every call is best-effort: feedback must never break a tick. */
let tickPlayer: AudioPlayer | null = null;
let bloomPlayer: AudioPlayer | null = null;
let ready = false;

function init() {
  if (ready) return;
  ready = true;
  try {
    // Respect the silent switch and never interrupt the user's music or podcast.
    setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
    tickPlayer = createAudioPlayer(require('../../assets/sounds/tick.wav'));
    bloomPlayer = createAudioPlayer(require('../../assets/sounds/bloom.wav'));
    tickPlayer.volume = 0.5;
    bloomPlayer.volume = 0.7;
  } catch (e) {
    console.warn('Habit Garden: sounds unavailable', e);
  }
}

function play(p: AudioPlayer | null) {
  if (!p) return;
  try {
    p.seekTo(0).catch(() => {});
    p.play();
  } catch {}
}

const canBuzz = Platform.OS === 'ios' || Platform.OS === 'android';

export function feedbackTick(settings: Settings, ticked: boolean) {
  if (settings.sounds && ticked) {
    init();
    play(tickPlayer);
  }
  if (settings.haptics && canBuzz) {
    (ticked
      ? Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
      : Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    ).catch(() => {});
  }
}

export function feedbackBloom(settings: Settings) {
  if (settings.sounds) {
    init();
    play(bloomPlayer);
  }
  if (settings.haptics && canBuzz) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }
}

export function feedbackSelect(settings: Settings) {
  if (settings.haptics && canBuzz) Haptics.selectionAsync().catch(() => {});
}

/** Load sounds early so the first tick plays without delay. */
export function preloadSounds(settings: Settings) {
  if (settings.sounds) init();
}
