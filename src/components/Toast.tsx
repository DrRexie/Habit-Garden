import { useCallback, useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Pressable, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts, palette } from '../theme';

export interface ToastMsg {
  text: string;
  undo?: () => void;
}

/** A small bottom message with an optional Undo, shown for 5 seconds. */
export function useToast() {
  const [msg, setMsg] = useState<(ToastMsg & { id: number }) | null>(null);
  const show = useCallback((m: ToastMsg) => setMsg({ ...m, id: Date.now() }), []);
  const hide = useCallback(() => setMsg(null), []);
  return { msg, show, hide };
}

export function Toast({ msg, onHide }: { msg: (ToastMsg & { id: number }) | null; onHide(): void }) {
  const insets = useSafeAreaInsets();
  const [y] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!msg) return;
    AccessibilityInfo.announceForAccessibility(msg.text);
    y.setValue(0);
    Animated.spring(y, { toValue: 1, useNativeDriver: true, friction: 8 }).start();
    const t = setTimeout(() => {
      Animated.timing(y, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => onHide());
    }, 5000);
    return () => clearTimeout(t);
  }, [msg, y, onHide]);

  if (!msg) return null;
  return (
    <Animated.View
      accessibilityLiveRegion="polite"
      style={[
        styles.toast,
        { bottom: insets.bottom + 16, opacity: y, transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [60, 0] }) }] },
      ]}
    >
      <Text style={styles.text} numberOfLines={2}>
        {msg.text}
      </Text>
      {msg.undo && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Undo"
          onPress={() => {
            msg.undo?.();
            onHide();
          }}
          style={({ pressed }) => [styles.btn, pressed && { opacity: 0.7 }]}
        >
          <Text style={styles.btnText}>Undo</Text>
        </Pressable>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: { position: 'absolute', left: 16, right: 16, alignSelf: 'center', maxWidth: 480, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: palette.midnight, borderColor: 'rgba(201,160,63,0.55)', borderWidth: 1, borderRadius: 999, paddingVertical: 6, paddingLeft: 18, paddingRight: 6, minHeight: 52 },
  text: { flex: 1, color: '#F3E6C8', fontFamily: fonts.body, fontSize: 15 },
  btn: { backgroundColor: palette.gold, borderRadius: 999, paddingHorizontal: 16, minHeight: 40, justifyContent: 'center' },
  btnText: { color: '#101B3A', fontFamily: fonts.semibold, fontSize: 15 },
});
