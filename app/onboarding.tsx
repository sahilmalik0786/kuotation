import { OnboardingPenScreen } from "@/components/PenAnime";
import { router } from "expo-router";
import React from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function OnboardingScreen() {
  const handleLogin = () => {
    return router.push({ pathname: "/auth/login", params: { mode: "login" } });
  };
  const handleSignup = () => {
    return router.push({ pathname: "/auth/login", params: { mode: "signup" } });
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.content}>
        <OnboardingPenScreen onLogin={handleLogin} onSignup={handleSignup} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#aff33e", // bg-primary - dark mode background
  },
  content: {
    flex: 1,
    justifyContent: "center",
    padding: 0,
  },
  buttons: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 10,
    justifyContent: "center",
  },
});
