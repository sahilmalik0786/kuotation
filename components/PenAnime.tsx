import * as Haptics from "expo-haptics";
import React, { useEffect, useState } from "react";
import { Dimensions, Pressable, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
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

const AnimatedPath = Animated.createAnimatedComponent(Path);
const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");

// Exact unified coordinate frame (eliminates cap/barrel overlap & ensures 1:1 nib-to-line alignment)
const PEN_WIDTH = 108;
const CAP_HEIGHT = 185;
const BARREL_HEIGHT = 285;
const NIB_HEIGHT = 92;
const NIB_WIDTH = 62;
const SHAFT_CENTER_X = 50.1; // Matches barrel centerline inside PEN_WIDTH
const NIB_LEFT = SHAFT_CENTER_X - NIB_WIDTH / 2;

const TOTAL_CAPPED_H = CAP_HEIGHT + BARREL_HEIGHT;
const TOTAL_UNCAPPED_H = NIB_HEIGHT + BARREL_HEIGHT;
const PEN_LEFT = (SCREEN_W - PEN_WIDTH) / 2;
const CAP_TOP = Math.round(Math.max(88, (SCREEN_H - TOTAL_CAPPED_H) * 0.44));
const BARREL_TOP = CAP_TOP + CAP_HEIGHT;
const UNCAPPED_TOP = BARREL_TOP - NIB_HEIGHT;

// Nib tip local offset from the center of uncappedPen View (used for exact rotation compensation)
const NIB_DX0 = SHAFT_CENTER_X - PEN_WIDTH / 2;
const NIB_DY0 = 3.4 - TOTAL_UNCAPPED_H / 2;
const REST_NIB_X = PEN_LEFT + SHAFT_CENTER_X;
const REST_NIB_Y = UNCAPPED_TOP + 3.4;

// Quotation stationery dimensions (1:1 SVG coordinate mapping)
const PAPER_W = Math.min(292, SCREEN_W - 40);
const PAPER_SCALE = PAPER_W / 292;
const PAPER_HEADER_H = 34;
const PAPER_SVG_H = Math.round(132 * PAPER_SCALE);
const PAPER_H = PAPER_HEADER_H + PAPER_SVG_H;
const PAPER_LEFT = (SCREEN_W - PAPER_W) / 2;
const PAPER_TOP = Math.round(Math.min(276, Math.max(228, SCREEN_H * 0.35)));

const WRITE_ANGLE_DEG = -148;
const WRITE_SCALE = 0.64;
const UNCAP_THRESHOLD = 115;
const VELOCITY_THRESHOLD = 650;

const SPRING_CONFIG = {
  damping: 16,
  stiffness: 240,
  mass: 0.85,
};

const LINE_1 =
  "M 32 62 C 38 48, 46 46, 48 59 C 50 67, 56 64, 62 54 C 66 47, 71 58, 76 61 C 82 64, 88 46, 94 46 C 98 46, 97 62, 104 62 C 110 62, 114 50, 120 53 C 125 56, 127 63, 134 60 C 142 56, 146 42, 152 44 C 156 46, 154 63, 162 62 C 169 61, 173 50, 180 53 C 186 56, 188 63, 196 59 C 204 55, 209 47, 215 52 C 221 57, 224 63, 232 58 C 238 54, 243 53, 248 57";
const LINE_2 =
  "M 32 100 C 37 86, 44 88, 47 99 C 50 106, 56 101, 61 92 C 66 84, 71 98, 78 100 C 84 102, 89 88, 95 92 C 100 96, 103 102, 110 98 C 118 93, 122 81, 128 84 C 133 87, 132 101, 140 100 C 148 99, 152 89, 159 93 C 165 97, 168 102, 176 97 C 183 92, 188 85, 195 91 C 201 97, 207 101, 215 96 C 220 93, 225 94, 229 97";
const LINE_3 =
  "M 32 138 C 40 124, 50 124, 53 136 C 56 144, 65 139, 71 131 C 76 125, 81 137, 88 138 C 96 139, 102 127, 109 131 C 115 135, 120 140, 129 135 C 137 130, 146 128, 156 133 C 164 137, 173 137, 182 132";

const L1_LEN = 295;
const L2_LEN = 252;
const L3_LEN = 175;

// Pre-sampled arc-length lookup tables so the nib tip stays locked onto the ink stroke
const L1_T = [
  0, 0.071, 0.143, 0.214, 0.286, 0.357, 0.429, 0.5, 0.571, 0.643, 0.714, 0.786,
  0.857, 0.929, 1,
];
const L1_X = [
  32, 46.1, 58.4, 73.1, 88.1, 99.2, 115.2, 133.1, 147.5, 157.1, 174.1, 192.5,
  210.9, 228.7, 248,
];
const L1_Y = [
  62, 52.8, 59.2, 58.5, 50.4, 57.9, 53.5, 60.3, 45.3, 59, 53.6, 60.1, 50.4,
  59.5, 57,
];

const L2_T = [
  0, 0.071, 0.143, 0.214, 0.286, 0.357, 0.429, 0.5, 0.571, 0.643, 0.714, 0.786,
  0.857, 0.929, 1,
];
const L2_X = [
  32, 43.9, 55.3, 67.7, 82.1, 96.5, 111.8, 124.3, 134.2, 149.3, 164.9, 180.7,
  196.3, 212.3, 229,
];
const L2_Y = [
  100, 92.3, 99.9, 91.2, 99.2, 93.3, 96.7, 84, 96.5, 95.1, 97.3, 93.3, 92.2,
  97.4, 97,
];

const L3_T = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];
const L3_X = [32, 44.8, 55.7, 70.3, 84.3, 100, 115.4, 131.8, 148.6, 165.2, 182];
const L3_Y = [
  138, 127.2, 139.5, 131.9, 136.5, 132.6, 135.3, 133.4, 130.5, 135.7, 132,
];

interface OnboardingPenScreenProps {
  onLogin?: () => void;
  onSignup?: () => void;
}

export function OnboardingPenScreen({
  onLogin,
  onSignup,
}: OnboardingPenScreenProps) {
  const [phase, setPhase] = useState<
    "capped" | "flying" | "uncapped" | "complete"
  >("capped");

  // Cap gesture + timely jiggle shared values
  const capTranslateY = useSharedValue(0);
  const capRotate = useSharedValue(0);
  const capOpacity = useSharedValue(1);
  const startY = useSharedValue(0);
  const sealPopped = useSharedValue(false);

  // Uncapped pen flight & upside-down writing shared values
  const flightProgress = useSharedValue(0); // 0 = upright resting, 1 = flipped on paper Line 1 start
  const loopT = useSharedValue(0); // 0..1.0 write, 1.0..1.22 pause, 1.22..1.45 fade & glide to start

  // Paper & delayed welcome controls
  const paperOpacity = useSharedValue(0);
  const paperTranslateY = useSharedValue(18);
  const welcomeProgress = useSharedValue(0);

  const triggerHaptic = (style: "light" | "medium") => {
    Haptics.impactAsync(
      style === "medium"
        ? Haptics.ImpactFeedbackStyle.Medium
        : Haptics.ImpactFeedbackStyle.Light,
    ).catch(() => {});
  };

  // Timely periodic cap jiggle hint while capped
  useEffect(() => {
    if (phase !== "capped") return;

    capTranslateY.value = withRepeat(
      withSequence(
        withDelay(1800, withTiming(-13, { duration: 150 })),
        withTiming(0, { duration: 160 }),
        withTiming(-9, { duration: 130 }),
        withTiming(0, { duration: 160 }),
      ),
      -1,
      false,
    );
    capRotate.value = withRepeat(
      withSequence(
        withDelay(1800, withTiming(-2.4, { duration: 150 })),
        withTiming(2, { duration: 160 }),
        withTiming(-1.5, { duration: 130 }),
        withTiming(0, { duration: 160 }),
      ),
      -1,
      false,
    );
  }, [phase]);

  const flyPenUpsideDownToPaper = () => {
    paperOpacity.value = withTiming(1, { duration: 480 });
    paperTranslateY.value = withTiming(0, {
      duration: 480,
      easing: Easing.out(Easing.cubic),
    });

    flightProgress.value = withTiming(
      1,
      { duration: 880, easing: Easing.inOut(Easing.cubic) },
      (finished) => {
        if (finished) {
          // Single monotonic 0 -> 1.45 loop runs infinitely on the UI thread with zero drift or reverse playback
          loopT.value = 0;
          loopT.value = withRepeat(
            withTiming(1.45, { duration: 5200, easing: Easing.linear }),
            -1,
            false,
          );

          welcomeProgress.value = withDelay(
            3550,
            withTiming(
              1,
              { duration: 600, easing: Easing.out(Easing.cubic) },
              (done) => {
                if (done) runOnJS(setPhase)("complete");
              },
            ),
          );
        }
      },
    );
  };

  const launchCapOffScreen = () => {
    setPhase("flying");
    triggerHaptic("medium");
    capRotate.value = withTiming(-10, { duration: 420 });
    capTranslateY.value = withTiming(
      -520,
      { duration: 420, easing: Easing.out(Easing.cubic) },
      (finished) => {
        if (finished) {
          runOnJS(setPhase)("uncapped");
          runOnJS(flyPenUpsideDownToPaper)();
        }
      },
    );
    capOpacity.value = withTiming(0, { duration: 357 });
  };

  const panGesture = Gesture.Pan()
    .enabled(phase === "capped")
    .onStart(() => {
      startY.value = capTranslateY.value;
    })
    .onUpdate((event) => {
      const rawY = startY.value + event.translationY;
      capTranslateY.value = rawY > 0 ? rawY * 0.2 : rawY;
      capRotate.value = interpolate(
        -capTranslateY.value,
        [0, 140],
        [0, -5],
        Extrapolation.CLAMP,
      );

      if (!sealPopped.value && capTranslateY.value < -36) {
        sealPopped.value = true;
        runOnJS(triggerHaptic)("light");
      }
    })
    .onEnd((event) => {
      const pulledUp = -capTranslateY.value;
      const isFlickUp = event.velocityY < -VELOCITY_THRESHOLD && pulledUp > 20;

      if (pulledUp >= UNCAP_THRESHOLD || isFlickUp) {
        runOnJS(launchCapOffScreen)();
      } else {
        capRotate.value = withSpring(0, SPRING_CONFIG);
        capTranslateY.value = withSpring(0, SPRING_CONFIG);
      }
    });

  const capStyle = useAnimatedStyle(() => ({
    opacity: capOpacity.value,
    transform: [
      { translateY: capTranslateY.value },
      { rotate: `${capRotate.value}deg` },
    ],
  }));

  const nibMaskStyle = useAnimatedStyle(() => ({
    height: interpolate(
      -capTranslateY.value,
      [0, NIB_HEIGHT],
      [0, NIB_HEIGHT],
      Extrapolation.CLAMP,
    ),
  }));

  const uncappedPenStyle = useAnimatedStyle(() => {
    // 1. Compute exact SVG stroke coordinate (svgX, svgY) for current loopT progress
    const w = loopT.value;
    let svgX = 32;
    let svgY = 62;
    let hopArc = 0;
    let returnTilt = 0;

    if (w <= 0.36) {
      const p1 = interpolate(w, [0, 0.36], [0, 1], Extrapolation.CLAMP);
      svgX = interpolate(p1, L1_T, L1_X, Extrapolation.CLAMP);
      svgY = interpolate(p1, L1_T, L1_Y, Extrapolation.CLAMP);
    } else if (w <= 0.42) {
      const hp = interpolate(w, [0.36, 0.42], [0, 1], Extrapolation.CLAMP);
      svgX = interpolate(hp, [0, 1], [248, 32]);
      svgY = interpolate(hp, [0, 1], [57, 100]);
      hopArc = Math.sin(hp * Math.PI) * 10;
    } else if (w <= 0.74) {
      const p2 = interpolate(w, [0.42, 0.74], [0, 1], Extrapolation.CLAMP);
      svgX = interpolate(p2, L2_T, L2_X, Extrapolation.CLAMP);
      svgY = interpolate(p2, L2_T, L2_Y, Extrapolation.CLAMP);
    } else if (w <= 0.8) {
      const hp = interpolate(w, [0.74, 0.8], [0, 1], Extrapolation.CLAMP);
      svgX = interpolate(hp, [0, 1], [229, 32]);
      svgY = interpolate(hp, [0, 1], [97, 138]);
      hopArc = Math.sin(hp * Math.PI) * 10;
    } else if (w <= 1.0) {
      const p3 = interpolate(w, [0.8, 1.0], [0, 1], Extrapolation.CLAMP);
      svgX = interpolate(p3, L3_T, L3_X, Extrapolation.CLAMP);
      svgY = interpolate(p3, L3_T, L3_Y, Extrapolation.CLAMP);
    } else if (w <= 1.22) {
      // Calm pause at Line 3 end before fading ink and gliding smoothly back to Line 1 start
      svgX = 182;
      svgY = 132;
    } else {
      // Direct, smooth lifted arc from Line 3 end (182, 132) straight back to Line 1 start (32, 62)
      const rp = interpolate(w, [1.22, 1.45], [0, 1], Extrapolation.CLAMP);
      const easeRp = rp < 0.5 ? 2 * rp * rp : 1 - Math.pow(-2 * rp + 2, 2) / 2;
      svgX = interpolate(easeRp, [0, 1], [182, 32]);
      svgY = interpolate(easeRp, [0, 1], [132, 62]);
      hopArc = Math.sin(rp * Math.PI) * 18;
      returnTilt = Math.sin(rp * Math.PI) * 6;
    }

    // 2. Map SVG coordinate to screen coordinate on paperCard
    const paperNibX = PAPER_LEFT + svgX * PAPER_SCALE;
    const paperNibY =
      PAPER_TOP + PAPER_HEADER_H + (svgY - 24) * PAPER_SCALE - hopArc;

    // 3. Interpolate between resting upright nib tip and paper nib tip with graceful flight arc
    const fp = flightProgress.value;
    const flightArcY = -Math.sin(fp * Math.PI) * 52;
    const targetNibX = interpolate(fp, [0, 1], [REST_NIB_X, paperNibX]);
    const targetNibY =
      interpolate(fp, [0, 1], [REST_NIB_Y, paperNibY]) + flightArcY;

    const wristWiggle =
      fp > 0.98 && w < 1.0 ? Math.sin(w * Math.PI * 16) * 2.0 : 0;
    const deg =
      interpolate(fp, [0, 1], [0, WRITE_ANGLE_DEG]) + wristWiggle + returnTilt;
    const scale = interpolate(fp, [0, 1], [1, WRITE_SCALE]);

    // 4. Compensate for center-pivot rotation so the NIB TIP lands exactly on (targetNibX, targetNibY)
    const rad = (deg * Math.PI) / 180;
    const rx = scale * (NIB_DX0 * Math.cos(rad) - NIB_DY0 * Math.sin(rad));
    const ry = scale * (NIB_DX0 * Math.sin(rad) + NIB_DY0 * Math.cos(rad));

    const translateX = targetNibX - (PEN_LEFT + PEN_WIDTH / 2) - rx;
    const translateY = targetNibY - (UNCAPPED_TOP + TOTAL_UNCAPPED_H / 2) - ry;

    return {
      transform: [
        { translateX },
        { translateY },
        { rotate: `${deg}deg` },
        { scale },
      ],
    };
  });

  const paperStyle = useAnimatedStyle(() => ({
    opacity: paperOpacity.value,
    transform: [{ translateY: paperTranslateY.value }],
  }));

  const line1Props = useAnimatedProps(() => {
    const fade = interpolate(
      loopT.value,
      [1.2, 1.32],
      [1, 0],
      Extrapolation.CLAMP,
    );
    const prog =
      loopT.value > 1.36
        ? 0
        : interpolate(loopT.value, [0, 0.36], [0, 1], Extrapolation.CLAMP);
    return {
      strokeDashoffset: L1_LEN * (1 - prog),
      opacity: fade,
    };
  });
  const line2Props = useAnimatedProps(() => {
    const fade = interpolate(
      loopT.value,
      [1.2, 1.32],
      [1, 0],
      Extrapolation.CLAMP,
    );
    const prog =
      loopT.value > 1.36
        ? 0
        : interpolate(loopT.value, [0.42, 0.74], [0, 1], Extrapolation.CLAMP);
    return {
      strokeDashoffset: L2_LEN * (1 - prog),
      opacity: fade,
    };
  });
  const line3Props = useAnimatedProps(() => {
    const fade = interpolate(
      loopT.value,
      [1.2, 1.32],
      [1, 0],
      Extrapolation.CLAMP,
    );
    const prog =
      loopT.value > 1.36
        ? 0
        : interpolate(loopT.value, [0.8, 1.0], [0, 1], Extrapolation.CLAMP);
    return {
      strokeDashoffset: L3_LEN * (1 - prog),
      opacity: fade,
    };
  });

  const welcomeStyle = useAnimatedStyle(() => ({
    opacity: welcomeProgress.value,
    transform: [
      { translateY: interpolate(welcomeProgress.value, [0, 1], [24, 0]) },
    ],
  }));

  return (
    <View style={styles.container}>
      {phase === "capped" && (
        <Text style={styles.hint}>Slide cap up to begin</Text>
      )}

      {/* Quotation Stationery Sheet */}
      <Animated.View
        style={[styles.paperCard, paperStyle]}
        pointerEvents="none"
      >
        <View style={styles.paperHeader}>
          <Text style={styles.paperTitle}>&ldquo; Quotation</Text>
          <Text style={styles.paperNum}>No. 01</Text>
        </View>
        <Svg
          width={PAPER_W}
          height={PAPER_SVG_H}
          viewBox="0 24 292 132"
          fill="none"
        >
          <Line
            x1="24"
            y1="67"
            x2="268"
            y2="67"
            stroke="#EAE4D7"
            strokeWidth="1"
          />
          <Line
            x1="24"
            y1="105"
            x2="268"
            y2="105"
            stroke="#EAE4D7"
            strokeWidth="1"
          />
          <Line
            x1="24"
            y1="143"
            x2="268"
            y2="143"
            stroke="#EAE4D7"
            strokeWidth="1"
          />
          <AnimatedPath
            d={LINE_1}
            stroke="#191B26"
            strokeWidth={2.15}
            strokeLinecap="round"
            strokeDasharray={L1_LEN}
            animatedProps={line1Props}
          />
          <AnimatedPath
            d={LINE_2}
            stroke="#191B26"
            strokeWidth={2.15}
            strokeLinecap="round"
            strokeDasharray={L2_LEN}
            animatedProps={line2Props}
          />
          <AnimatedPath
            d={LINE_3}
            stroke="#191B26"
            strokeWidth={2.15}
            strokeLinecap="round"
            strokeDasharray={L3_LEN}
            animatedProps={line3Props}
          />
        </Svg>
      </Animated.View>

      {/* Uncapped Pen Assembly (Anchored at exact UNCAPPED_TOP; barrel stays stationary while nib uncovers) */}
      <Animated.View
        style={[styles.uncappedPen, uncappedPenStyle]}
        pointerEvents="none"
      >
        <Animated.View style={[styles.nibMask, nibMaskStyle]}>
          <View style={styles.nibInner}>
            <FountainNibSvg width={NIB_WIDTH} height={NIB_HEIGHT} />
          </View>
        </Animated.View>
        <View style={styles.barrelWrap}>
          <VectorBarrelSvg width={PEN_WIDTH} height={BARREL_HEIGHT} />
        </View>
      </Animated.View>

      {/* Draggable Cap (Anchored at exact CAP_TOP — stays mounted while flying off screen) */}
      {(phase === "capped" || phase === "flying") && (
        <GestureDetector gesture={panGesture}>
          <Animated.View style={[styles.capWrap, capStyle]}>
            <VectorCapSvg width={PEN_WIDTH} height={CAP_HEIGHT} />
          </Animated.View>
        </GestureDetector>
      )}

      {/* Welcome & Auth Actions (arrive after initial writing completes) */}
      <Animated.View
        style={[styles.welcomeContainer, welcomeStyle]}
        pointerEvents={phase === "complete" ? "auto" : "none"}
      >
        <Text style={styles.welcomeTitle}>Welcome to QuoteCraft</Text>
        <Text style={styles.welcomeSub}>
          Craft, refine, and share quotations effortlessly.
        </Text>
        <View style={styles.authRow}>
          <Pressable onPress={onLogin} style={styles.loginBtn}>
            <Text style={styles.loginText}>Log In</Text>
          </Pressable>
          <Pressable onPress={onSignup} style={styles.signupBtn}>
            <Text style={styles.signupText}>Sign Up</Text>
          </Pressable>
        </View>
      </Animated.View>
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
      <Rect x="35" y="231" width="60" height="9" rx="1" fill="#111113" />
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
    position: "relative",
    backgroundColor: "#FCFBF8",
  },
  hint: {
    position: "absolute",
    top: Math.max(48, CAP_TOP - 42),
    left: 0,
    right: 0,
    textAlign: "center",
    fontSize: 13,
    fontWeight: "500",
    color: "#757066",
  },
  paperCard: {
    position: "absolute",
    left: PAPER_LEFT,
    top: PAPER_TOP,
    width: PAPER_W,
    height: PAPER_H,
    borderRadius: 16,
    backgroundColor: "#FFFDF8",
    borderWidth: 1,
    borderColor: "#E5DFD2",
    overflow: "hidden",
    zIndex: 10,
  },
  paperHeader: {
    height: PAPER_HEADER_H,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#EFEAE0",
  },
  paperTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: "#5C574E",
  },
  paperNum: {
    fontSize: 11,
    color: "#8E887D",
  },
  uncappedPen: {
    position: "absolute",
    left: PEN_LEFT,
    top: UNCAPPED_TOP,
    width: PEN_WIDTH,
    height: TOTAL_UNCAPPED_H,
    zIndex: 15,
  },
  nibMask: {
    position: "absolute",
    bottom: BARREL_HEIGHT,
    left: NIB_LEFT,
    width: NIB_WIDTH,
    overflow: "hidden",
    justifyContent: "flex-end",
  },
  nibInner: {
    width: NIB_WIDTH,
    height: NIB_HEIGHT,
  },
  barrelWrap: {
    position: "absolute",
    top: NIB_HEIGHT,
    left: 0,
    width: PEN_WIDTH,
    height: BARREL_HEIGHT,
  },
  capWrap: {
    position: "absolute",
    left: PEN_LEFT,
    top: CAP_TOP,
    width: PEN_WIDTH,
    height: CAP_HEIGHT,
    zIndex: 20,
  },
  welcomeContainer: {
    position: "absolute",
    bottom: 44,
    left: 24,
    right: 24,
    alignItems: "center",
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: "600",
    color: "#171717",
    marginBottom: 6,
  },
  welcomeSub: {
    fontSize: 14,
    color: "#5E594F",
    textAlign: "center",
    marginBottom: 20,
  },
  authRow: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
  },
  loginBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#D8D3C6",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  loginText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#171717",
  },
  signupBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#171717",
    alignItems: "center",
    justifyContent: "center",
  },
  signupText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
