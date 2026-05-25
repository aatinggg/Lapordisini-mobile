import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Redirect, Stack, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { isAuthenticated } from '@/services/auth.service';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const segments = useSegments();

  // null = belum dicek, true = sudah login, false = belum login
  const [authState, setAuthState] = useState<boolean | null>(null);

  // Cek auth saat pertama mount
  useEffect(() => {
    isAuthenticated()
      .then((ok) => setAuthState(ok))
      .catch(() => setAuthState(false))
      .finally(() => SplashScreen.hideAsync().catch(() => {}));
  }, []);

  // Re-cek auth setiap kali segment berubah (misal setelah login/logout)
  useEffect(() => {
    if (authState === null) return; // masih loading awal, skip
    isAuthenticated()
      .then((ok) => setAuthState(ok))
      .catch(() => setAuthState(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [segments.join('/')]);

  // Tunggu sampai auth check pertama selesai
  if (authState === null) return null;

  const inAuthGroup = segments[0] === '(auth)';

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack>

      {/*
        Redirect deklaratif — tidak pakai router.replace di useEffect
        sehingga tidak memicu infinite loop.
        - Belum login & bukan di auth group → ke login
        - Sudah login & masih di auth group → ke tabs
      */}
      {!authState && !inAuthGroup && <Redirect href="/(auth)/login" />}
      {authState && inAuthGroup && <Redirect href="/(tabs)" />}

      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
