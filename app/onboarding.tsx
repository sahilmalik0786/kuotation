import { FountainPenReveal } from "@/components/PenAnime";
import { router } from "expo-router";
import React, { useState } from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

const onboardingSteps = [
  {
    title: "Create Professional Quotes",
    description:
      "Build beautiful quotations in seconds. Manage your line items, taxes, and client details with ease.",
    icon: "document-text-outline" as any,
  },
  {
    title: "Manage Clients Easily",
    description:
      "Keep all your client information in one place. Add contacts from your phone and track their quote history.",
    icon: "people-outline" as any,
  },
  {
    title: "Ready to Get Started?",
    description:
      "Join thousands of professionals using Kuotation to grow their business.",
    icon: "rocket-outline" as any,
  },
];

export default function OnboardingScreen() {
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = () => {
    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      router.replace({ pathname: "/auth/login", params: { mode: "login" } });
    }
  };

  const step = onboardingSteps[currentStep];

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.content}>
        <FountainPenReveal />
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
