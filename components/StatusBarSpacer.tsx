import React from "react";
import { StatusBar, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const StatusBarSpacer = () => {
  const insets = useSafeAreaInsets();
  const statusBarHeight = StatusBar.currentHeight || 0;

  // Use the maximum of safe area top inset and status bar height
  const height = Math.max(insets.top, statusBarHeight);

  if (height === 0) return null;

  return (
    <View
      className="w-full bg-background"
      style={{
        height,
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 999,
      }}
    />
  );
};

export default StatusBarSpacer;
