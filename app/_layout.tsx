import StatusBarSpacer from "@/components/StatusBarSpacer";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import "@/global.css";
import { SCREEN_ANIMATIONS } from "@/lib/animations";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

SplashScreen.preventAutoHideAsync();

const AppStack = () => {
  const { user, loading } = useAuth();

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  if (loading) {
    return <StatusBarSpacer />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {user ? (
        <Stack.Screen name="(tabs)" options={{ animation: "fade" }} />
      ) : (
        <Stack.Screen
          name="onboarding"
          options={{
            animation: "none",
            statusBarStyle: "dark",
          }}
        />
      )}
      <Stack.Screen
        name="auth/login"
        options={{
          animation: SCREEN_ANIMATIONS.push.animation,
          animationDuration: SCREEN_ANIMATIONS.push.animationDuration,
        }}
      />
      <Stack.Screen
        name="newQuoteEdit"
        options={{
          animation: SCREEN_ANIMATIONS.push.animation,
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

const RootContent = () => {
  useTheme(); // Subscribe to theme changes
  return (
    <GestureHandlerRootView>
      <View style={{ flex: 1, backgroundColor: "#ffffff" }}>
        <StatusBarSpacer />
        <AppStack />
      </View>
    </GestureHandlerRootView>
  );
};

export default function RootLayout() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <RootContent />
      </ThemeProvider>
    </AuthProvider>
  );
}
