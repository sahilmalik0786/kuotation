import { AuthProvider, useAuth } from "@/context/AuthContext";
import "@/global.css";
import { SCREEN_ANIMATIONS } from "@/lib/animations";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import StatusBarSpacer from "@/components/StatusBarSpacer";

SplashScreen.preventAutoHideAsync();

const AppContent = () => {
  const { user, loading } = useAuth();

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  if (loading) {
    return null;
  }

  return (
    <Stack
      screenOptions={{
        statusBarStyle: "dark",
        statusBarBackgroundColor: "white",
        headerShown: false,

        // Smooth card-style transitions for auth flow
        animation: SCREEN_ANIMATIONS.card.animation,
        animationDuration: SCREEN_ANIMATIONS.card.animationDuration,
      }}
    >
      {user ? (
        <Stack.Screen name="(tabs)" options={{ animation: "none" }} />
      ) : (
        <Stack.Screen
          name="auth/login"
          options={{
            animation: SCREEN_ANIMATIONS.push.animation,
            animationDuration: SCREEN_ANIMATIONS.push.animationDuration,
          }}
        />
      )}
      {/* Push screens with iOS-style animation (same as client screen) */}

      <Stack.Screen
        name="newQuoteEdit"
        options={{
          animation: SCREEN_ANIMATIONS.push.animation,
          animationDuration: SCREEN_ANIMATIONS.push.animationDuration,
        }}
      />
      <Stack.Screen
        name="client/[id]"
        options={{
          animation: SCREEN_ANIMATIONS.push.animation,
          animationDuration: SCREEN_ANIMATIONS.push.animationDuration,
        }}
      />
      <Stack.Screen
        name="account"
        options={{
          animation: SCREEN_ANIMATIONS.push.animation,
          animationDuration: SCREEN_ANIMATIONS.push.animationDuration,
        }}
      />
    </Stack>
  );
};

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBarSpacer />
      <AppContent />
    </AuthProvider>
  );
}
