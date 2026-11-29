import { tabs } from "@/constants/data";
import Icon from "@react-native-vector-icons/ionicons";
import React, { Suspense, lazy, useState } from "react";
import { Dimensions, StyleSheet, View, useColorScheme } from "react-native";
import Animated, {
    interpolate,
    useAnimatedStyle,
    useDerivedValue,
    useSharedValue,
    withSpring,
    withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import {
    SceneRendererProps,
    TabBarProps,
    TabView,
} from "react-native-tab-view";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const TOTAL_TABS = tabs.length;
const TAB_WIDTH = SCREEN_WIDTH / TOTAL_TABS;

// Map tab names to Ionicons names
const tabIconMap: Record<string, string> = {
  index: "home-outline",
  clients: "people-outline",
  newQuote: "add-circle-outline",
  settings: "settings-outline",
} as const;

// Screen components - lazy loaded for performance
const DashboardScreen = lazy(() =>
  import("@/app/(tabs)/index").then((m) => ({ default: m.default })),
);
const ClientsScreen = lazy(() =>
  import("@/app/(tabs)/clients").then((m) => ({ default: m.default })),
);
const NewQuoteScreen = lazy(() =>
  import("@/app/(tabs)/newQuote").then((m) => ({ default: m.default })),
);
const SettingsScreen = lazy(() =>
  import("@/app/(tabs)/settings").then((m) => ({ default: m.default })),
);

// Direct component map for TypeScript
const sceneComponents: Record<string, React.ComponentType<any>> = {
  index: DashboardScreen,
  clients: ClientsScreen,
  newQuote: NewQuoteScreen,
  settings: SettingsScreen,
};

export const AnimatedTabView = () => {
  const colorScheme = useColorScheme();

  const [index, setIndex] = useState(0);
  const [routes] = useState(
    tabs.map((tab) => ({ key: tab.name, title: tab.title })),
  );

  // Shared values
  const activeIndex = useSharedValue(0);
  const prevIndex = useSharedValue(0); // Tracks previous index for cross-fade
  const crossFadeProgress = useSharedValue(0); // Animates 0→1 when transitioning

  // Tab bar background colors
  const tabBarBackground = colorScheme === "dark" ? "#221919" : "#ededec";
  const inactiveIconColor = colorScheme === "dark" ? "#aeaea6" : "#221919";

  // Sync shared values with React state
  const derivedIndex = useDerivedValue(() => {
    activeIndex.value = index;
  }, [index]);

  // Trigger cross-fade animation on index change (runs on UI thread)
  const derivedFade = useDerivedValue(() => {
    if (prevIndex.value !== index) {
      // Start fade: old scene fades out (0→1)
      crossFadeProgress.value = withTiming(1, { duration: 200 }, () => {
        // Reset for next transition
        crossFadeProgress.value = withTiming(0, { duration: 0 });
      });
      prevIndex.value = index;
    }
  }, [index]);

  // Animated indicator style - matches CustomTab spring animation
  const animatedIndicatorStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateX: withSpring(activeIndex.value * TAB_WIDTH, {
            damping: 15,
            stiffness: 120,
          }),
        },
      ],
    };
  });

  // Cross-fade styles - one per scene, created at top level (hooks rules)
  const fadeStyles = routes.map((_, sceneIndex) =>
    useAnimatedStyle(() => {
      const isPreviousScene = sceneIndex === prevIndex.value;
      const opacity = isPreviousScene
        ? interpolate(crossFadeProgress.value, [1, 1], [1, 0], "clamp")
        : 1;
      return { opacity };
    }),
  );

  // Custom Tab Bar with animated bubble indicator
  const CustomTabBar = (props: TabBarProps<{ key: string; title: string }>) => {
    const { navigationState, jumpTo } = props;

    return (
      <View style={styles.tabBarContainer} className="bg-canvas ">
        <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
          <View
            style={[
              styles.tabBar,
              // { backgroundColor: tabBarBackground, shadowColor: tabBarShadow },
            ]}
            className="border-accent-foreground border-2 bg-canvas "
          >
            {/* Animated Indicator - Sliding bubble */}
            <Animated.View
              style={[
                styles.indicator,
                {
                  // backgroundColor: indicatorColor,
                  width: TAB_WIDTH,
                  height: 52,
                },
                animatedIndicatorStyle,
              ]}
              className={
                "border border-shell bg-linear-to-r from-charcoal via-muted-foreground  to-muted-inverse"
              }
            />

            {/* Tab Buttons */}
            {tabs.map((tab, i) => {
              const isFocused = navigationState.index === i;
              const iconName = tabIconMap[tab.name] as
                | "home-outline"
                | "people-outline"
                | "add-circle-outline"
                | "settings-outline";
              return (
                <View
                  key={tab.name}
                  style={[styles.tabButton, { width: TAB_WIDTH }]}
                  onTouchStart={() => {
                    // Use jumpTo from react-native-tab-view for proper navigation
                    jumpTo(tab.name);
                  }}
                >
                  <Icon
                    name={iconName}
                    size={28}
                    color={isFocused ? "#FFFFFF" : inactiveIconColor}
                  />
                </View>
              );
            })}
          </View>
        </SafeAreaView>
      </View>
    );
  };

  // Render scene with Suspense for lazy loading
  const renderScene = (
    props: SceneRendererProps & { route: { key: string } },
  ) => {
    const Scene = sceneComponents[props.route.key];
    if (!Scene) return null;

    // Find the scene index for cross-fade
    const sceneIndex = routes.findIndex((r) => r.key === props.route.key);

    return (
      <Animated.View style={[styles.sceneContainer, fadeStyles[sceneIndex]]}>
        <Suspense fallback={<View style={styles.loading} />}>
          <Scene />
        </Suspense>
      </Animated.View>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <TabView
        navigationState={{ index, routes }}
        renderScene={renderScene}
        renderTabBar={CustomTabBar}
        onIndexChange={setIndex}
        swipeEnabled={false}
        style={styles.tabView}
        tabBarPosition="bottom"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  tabView: {
    flex: 1,
  },
  sceneContainer: {
    flex: 1,
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  tabBarContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 100,
  },
  safeArea: {
    flex: 1,
  },
  tabBar: {
    flexDirection: "row",
    alignItems: "center",
    height: 72,
    // paddingTop: 8,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowOffset: { width: 0, height: -4 },
    // width: 80,
    shadowOpacity: 0.12,
    shadowRadius: 20,
    // elevation: 12,
  },
  indicator: {
    position: "absolute",
    top: 8,
    borderRadius: 25,
    // shadowColor: "#98bbf4",
    // shadowOffset: { width: 0, height: 4 },
    // shadowOpacity: 0.3,
    // shadowRadius: 12,
    // elevation: 8,
  },
  tabButton: {
    alignItems: "center",
    justifyContent: "center",
    height: 56,
  },
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default AnimatedTabView;
