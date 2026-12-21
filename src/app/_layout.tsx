import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { configureNotifications } from '../lib/reminders';
import { GardenProvider, useGarden } from '../lib/store';
import { fonts, useTheme } from '../theme';

SplashScreen.preventAutoHideAsync().catch(() => {});
configureNotifications();

function Navigator() {
  const t = useTheme();
  const { ready } = useGarden();
  const [fontsLoaded, fontError] = useFonts({
    [fonts.display]: require('../../assets/fonts/Marcellus_400Regular.ttf'),
    [fonts.body]: require('../../assets/fonts/Jost_400Regular.ttf'),
    [fonts.medium]: require('../../assets/fonts/Jost_500Medium.ttf'),
    [fonts.semibold]: require('../../assets/fonts/Jost_600SemiBold.ttf'),
  });
  const show = ready && (fontsLoaded || !!fontError);

  useEffect(() => {
    if (show) SplashScreen.hideAsync().catch(() => {});
  }, [show]);

  if (!show) return null;

  return (
    <>
      <StatusBar style={t.dark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: t.bg },
          headerTintColor: t.ink,
          headerTitleStyle: { fontFamily: fonts.display, fontSize: 20 },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: t.bg },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false, title: 'Garden' }} />
        <Stack.Screen name="history/[id]" options={{ presentation: 'modal', title: 'History' }} />
        <Stack.Screen name="settings" options={{ presentation: 'modal', title: 'Settings' }} />
        <Stack.Screen name="dashboard" options={{ title: 'This month' }} />
        <Stack.Screen name="auth-callback" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <GardenProvider>
        <Navigator />
      </GardenProvider>
    </SafeAreaProvider>
  );
}
