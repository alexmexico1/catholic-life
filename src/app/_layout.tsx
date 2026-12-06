import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';
import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import LoginScreen from './login';
import { getToken } from '../lib/catholic-api';
import { setAuthenticated, useAuthState } from '../lib/auth-session';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const authenticated = useAuthState();
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;
    getToken().then(token => {
      if (active) {
        setAuthenticated(Boolean(token));
        setCheckingSession(false);
      }
    }).catch(() => {
      if (active) {
        setAuthenticated(false);
        setCheckingSession(false);
      }
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!checkingSession) SplashScreen.hideAsync().catch(() => undefined);
  }, [checkingSession]);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      {checkingSession ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F7F1E9' }}>
          <ActivityIndicator size="large" color="#641D32" />
        </View>
      ) : authenticated ? (
        <><AnimatedSplashOverlay /><AppTabs /></>
      ) : (
        <LoginScreen />
      )}
    </ThemeProvider>
  );
}
