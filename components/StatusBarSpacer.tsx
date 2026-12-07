import { StatusBar } from "expo-status-bar";
import React from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const StatusBarSpacer = () => {
  const insets = useSafeAreaInsets();
  // const statusBarHeight = StatusBar.currentHeight || 0;

  // Use the maximum of safe area top inset and status bar height
  // const height = Math.max(insets.top, statusBarHeight);

  // if (height === 0) return null;

  return <StatusBar style="auto" />;
};

export default StatusBarSpacer;
