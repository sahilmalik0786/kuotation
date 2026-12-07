import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  Line,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from "react-native-svg";

const PEN_WIDTH = 136;
const CAP_HEIGHT = 232;
const BARREL_HEIGHT = 358;
const NIB_HEIGHT = 114;
const UNCAP_THRESHOLD = 115; // px upward drag required
const VELOCITY_THRESHOLD = 650; // px/s upward flick speed
const FLY_TARGET_Y = -185;

const SPRING_CONFIG = {
  damping: 16,
  stiffness: 240,
  mass: 0.85,
};

interface FountainPenRevealProps {
  onUncapped?: () => void;
  onRecapped?: () => void;
}

export function FountainPenReveal({
  onUncapped,
  onRecapped,
}: FountainPenRevealProps) {
  const [isUncapped, setIsUncapped] = useState(false);

  // Negative translateY moves the cap upward
  const capTranslateY = useSharedValue(0);
  const startY = useSharedValue(0);
  const capOpacity = useSharedValue(1);
  const sealPopped = useSharedValue(false);

  const triggerHaptic = (style: "light" | "medium") => {
    Haptics.impactAsync(
      style === "medium"
        ? Haptics.ImpactFeedbackStyle.Medium
        : Haptics.ImpactFeedbackStyle.Light,
    ).catch(() => {});
  };

  const launchCapUp = () => {
    setIsUncapped(true);
    triggerHaptic("medium");
    onUncapped?.();

    capTranslateY.value = withSpring(FLY_TARGET_Y, SPRING_CONFIG);
    capOpacity.value = withTiming(0.94, { duration: 240 });
  };

  const snapCapClosed = () => {
    setIsUncapped(false);
    sealPopped.value = false;
    capOpacity.value = withTiming(1, { duration: 180 });
    capTranslateY.value = withSpring(0, SPRING_CONFIG, (finished) => {
      if (finished) {
        runOnJS(triggerHaptic)("light");
        if (onRecapped) runOnJS(onRecapped)();
      }
    });
  };

  const panGesture = Gesture.Pan()
    .onStart(() => {
      startY.value = capTranslateY.value;
    })
    .onUpdate((event) => {
      const rawY = startY.value + event.translationY;
      // Gentle magnetic seal resistance in first 24px
      if (rawY > 0) {
        capTranslateY.value = rawY * 0.2;
      } else if (rawY > -24 && startY.value > -10) {
        capTranslateY.value = rawY * 0.72;
      } else {
        capTranslateY.value = rawY;
        if (!sealPopped.value && rawY < -36) {
          sealPopped.value = true;
          runOnJS(triggerHaptic)("light");
        }
      }
    })
    .onEnd((event) => {
      const pulledUp = -capTranslateY.value;
      const isFlickUp = event.velocityY < -VELOCITY_THRESHOLD && pulledUp > 24;

      if (pulledUp >= UNCAP_THRESHOLD || isFlickUp) {
        runOnJS(launchCapUp)();
      } else {
        runOnJS(snapCapClosed)();
      }
    });

  const capAnimatedStyle = useAnimatedStyle(() => {
    const tiltDeg = interpolate(
      -capTranslateY.value,
      [0, 140, 420],
      [0, -4, -9],
      Extrapolation.CLAMP,
    );
    const scale = interpolate(
      -capTranslateY.value,
      [0, 420],
      [1, 0.92],
      Extrapolation.CLAMP,
    );

    return {
      opacity: capOpacity.value,
      transform: [
        { translateY: capTranslateY.value },
        { rotate: `${tiltDeg}deg` },
        { scale },
      ],
    };
  });

  // Clips the stationary nib above the barrel so it only uncovers as the cap lifts
  const nibRevealStyle = useAnimatedStyle(() => {
    const exposedHeight = interpolate(
      -capTranslateY.value,
      [0, NIB_HEIGHT],
      [0, NIB_HEIGHT],
      Extrapolation.CLAMP,
    );
    return {
      height: exposedHeight,
    };
  });

  return (
    <View style={styles.container}>
      <Text className="absolute top-10 text-accent text-3xl">
        {isUncapped ? "" : "Open the Cap"}
      </Text>

      <View style={styles.penAssembly}>
        {/* Layer 1: Stationary Barrel */}
        <View style={styles.barrelContainer}>
          <VectorBarrelSvg width={PEN_WIDTH} height={BARREL_HEIGHT} />
        </View>

        {/* Layer 2: Progressive Nib & Grip Reveal */}
        <Animated.View
          style={[styles.nibMask, nibRevealStyle]}
          pointerEvents="none"
        >
          <View style={styles.nibInner}>
            <FountainNibSvg width={78} height={NIB_HEIGHT} />
          </View>
        </Animated.View>

        {/* Layer 3: Interactive Cap */}
        <GestureDetector gesture={panGesture}>
          <Animated.View style={[styles.capContainer, capAnimatedStyle]}>
            <VectorCapSvg width={PEN_WIDTH} height={CAP_HEIGHT} />
          </Animated.View>
        </GestureDetector>
      </View>

      {isUncapped && (
        <Pressable onPress={snapCapClosed} style={styles.recapButton}>
          <Text style={styles.recapText}>Re-cap Pen</Text>
        </Pressable>
      )}
    </View>
  );
}

function FountainNibSvg({ width, height }: { width: number; height: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 100 180" fill="none">
      <Defs>
        <LinearGradient id="nibGold" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0%" stopColor="#7A5816" />
          <Stop offset="25%" stopColor="#E6C775" />
          <Stop offset="50%" stopColor="#F5DFA0" />
          <Stop offset="75%" stopColor="#B88B2E" />
          <Stop offset="100%" stopColor="#654710" />
        </LinearGradient>
        <LinearGradient id="gripBlack" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0%" stopColor="#0C0C0E" />
          <Stop offset="30%" stopColor="#38383E" />
          <Stop offset="50%" stopColor="#1B1B1E" />
          <Stop offset="100%" stopColor="#070708" />
        </LinearGradient>
      </Defs>
      <Rect x="20" y="166" width="60" height="14" rx="2" fill="url(#nibGold)" />
      <Path
        d="M21 166 C22 142, 24 124, 27 104 L73 104 C76 124, 78 142, 79 166 Z"
        fill="url(#gripBlack)"
      />
      <Rect
        x="25.5"
        y="99"
        width="49"
        height="6"
        rx="1.5"
        fill="url(#nibGold)"
      />
      <Path d="M35 99 L38 66 L62 66 L65 99 Z" fill="#18181B" />
      <Path
        d="M50 4 C48 22, 36 48, 32 68 C31 77, 34 88, 36 99 L64 99 C66 88, 69 77, 68 68 C64 48, 52 22, 50 4 Z"
        fill="url(#nibGold)"
        stroke="#5E4310"
        strokeWidth="0.9"
      />
      <Line
        x1="50"
        y1="8"
        x2="50"
        y2="54"
        stroke="#2D2108"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <Circle
        cx="50"
        cy="56"
        r="3.4"
        fill="#18181B"
        stroke="#6B4D12"
        strokeWidth="0.8"
      />
      <Ellipse cx="50" cy="6.5" rx="2.1" ry="3.2" fill="#D5DBE4" />
    </Svg>
  );
}

function VectorCapSvg({ width, height }: { width: number; height: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 140 240" fill="none">
      <Defs>
        <LinearGradient id="capBlack" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0%" stopColor="#121214" />
          <Stop offset="26%" stopColor="#3E3E44" />
          <Stop offset="45%" stopColor="#1A1A1E" />
          <Stop offset="100%" stopColor="#070709" />
        </LinearGradient>
        <LinearGradient id="capGold" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0%" stopColor="#7C5916" />
          <Stop offset="30%" stopColor="#F0D484" />
          <Stop offset="60%" stopColor="#C49635" />
          <Stop offset="100%" stopColor="#65460E" />
        </LinearGradient>
      </Defs>
      <Path d="M51 6 Q65 2 79 6 L81 12 L49 12 Z" fill="#141416" />
      <Path d="M48 11 L82 11 L84 19 L46 19 Z" fill="url(#capGold)" />
      <Path
        d="M46 19 C39 58, 35 120, 35 204 L95 204 C95 120, 91 58, 84 19 Z"
        fill="url(#capBlack)"
      />
      <Path
        d="M52 26 C46 70, 44 132, 44 198"
        stroke="#FFFFFF"
        strokeOpacity="0.22"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <Rect
        x="34.5"
        y="204"
        width="61"
        height="8"
        rx="1"
        fill="url(#capGold)"
      />
      <Rect x="34.5" y="212" width="61" height="5" fill="#141416" />
      <Rect
        x="34"
        y="217"
        width="62"
        height="14"
        rx="1.5"
        fill="url(#capGold)"
      />
      <Rect x="35" y="231" width="60" height="6" rx="1" fill="#111113" />
      <Path
        d="M84 23 C96 24, 108 32, 111 46 C114 78, 115 122, 114 166 C113 176, 109 184, 105 184 C101 184, 99 175, 100 165 C101 124, 101 80, 99 48 C98 39, 91 34, 85 33 Z"
        fill="url(#capGold)"
        stroke="#4D350A"
        strokeWidth="1.2"
      />
    </Svg>
  );
}

function VectorBarrelSvg({ width, height }: { width: number; height: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 140 370" fill="none">
      <Defs>
        <LinearGradient id="barBlack" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0%" stopColor="#121214" />
          <Stop offset="28%" stopColor="#3E3E44" />
          <Stop offset="48%" stopColor="#1A1A1D" />
          <Stop offset="100%" stopColor="#070708" />
        </LinearGradient>
        <LinearGradient id="barGold" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0%" stopColor="#7C5916" />
          <Stop offset="30%" stopColor="#F0D484" />
          <Stop offset="60%" stopColor="#C49635" />
          <Stop offset="100%" stopColor="#65460E" />
        </LinearGradient>
      </Defs>
      <Path
        d="M39 0 C38 115, 39 235, 44 334 L46 346 C48 360, 56 365, 65 365 C74 365, 82 360, 84 346 L86 334 C91 235, 92 115, 91 0 Z"
        fill="url(#barBlack)"
      />
      <Path
        d="M47 10 C46 115, 47 235, 51 334"
        stroke="#FFFFFF"
        strokeOpacity="0.2"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <Rect
        x="43.5"
        y="324"
        width="43"
        height="8"
        rx="1"
        fill="url(#barGold)"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#aff33e",
  },
  hint: {
    position: "absolute",
    top: 72,
    fontSize: 13,
    fontWeight: "500",
    color: "#fffff",
    letterSpacing: 0.4,
  },
  penAssembly: {
    width: PEN_WIDTH,
    height: CAP_HEIGHT + BARREL_HEIGHT,
    position: "relative",
  },
  barrelContainer: {
    position: "absolute",
    top: CAP_HEIGHT,
    left: 0,
    width: PEN_WIDTH,
    height: BARREL_HEIGHT,
  },
  nibMask: {
    position: "absolute",
    bottom: BARREL_HEIGHT,
    left: 26,
    width: 78,
    overflow: "hidden",
    justifyContent: "flex-end",
  },
  nibInner: {
    width: 78,
    height: NIB_HEIGHT,
  },
  capContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    width: PEN_WIDTH,
    height: CAP_HEIGHT,
    zIndex: 10,
  },
  recapButton: {
    position: "absolute",
    bottom: 48,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "#171717",
  },
  recapText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
});
