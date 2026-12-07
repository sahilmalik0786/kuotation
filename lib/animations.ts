import { Easing } from "react-native-reanimated";

/**
 * Animation presets for consistent, polished transitions across the app
 */

// Standard screen transition durations
export const DURATION = {
  fast: 200,
  normal: 300,
  slow: 400,
  modal: 350,
} as const;

// Professional easing curves
export const EASING = {
  // Material Design standard easing
  standard: Easing.out(Easing.cubic),
  // iOS-style spring
  spring: Easing.out(Easing.quad),
  // Snappy but smooth (using poly(4) for quart equivalent)
  snappy: Easing.out(Easing.poly(4)),
  // Gentle deceleration (using poly(5) for quint equivalent)
  gentle: Easing.out(Easing.poly(5)),
  // For modal enter/exit
  modalEnter: Easing.out(Easing.cubic),
  modalExit: Easing.in(Easing.cubic),
} as const;

// Screen animation presets for Expo Router
// Valid StackAnimationTypes: 'default', 'fade', 'fade_from_bottom', 'flip', 'simple_push',
// 'slide_from_bottom', 'slide_from_right', 'slide_from_left', 'ios_from_right', 'ios_from_left', 'none'
export const SCREEN_ANIMATIONS = {
  // Default push transition (slide from right on iOS)
  push: {
    animation: "ios_from_right" as const,
    animationDuration: DURATION.normal,
  },
  // Modal presentation (slide up from bottom)
  modal: {
    presentation: "modal" as const,
    animation: "slide_from_bottom" as const,
    animationDuration: DURATION.modal,
  },
  // Modal with fade
  modalFade: {
    presentation: "modal" as const,
    animation: "fade" as const,
    animationDuration: DURATION.modal,
  },
  // No animation (for instant switches)
  none: {
    animation: "none" as const,
  },
  // Card style (iOS-style push)
  card: {
    animation: "ios_from_right" as const,
    animationDuration: DURATION.normal,
  },
  // Simple push (lighter weight)
  simplePush: {
    animation: "simple_push" as const,
    animationDuration: DURATION.normal,
  },
  // Fade transition
  fade: {
    animation: "fade" as const,
    animationDuration: DURATION.fast,
  },
} as const;

// Shared element transition config
export const SHARED_TRANSITIONS = {
  // For floating action buttons → modal
  fabToModal: {
    duration: DURATION.modal,
    easing: EASING.modalEnter,
  },
  // For list items → detail screen
  listToDetail: {
    duration: DURATION.normal,
    easing: EASING.standard,
  },
  // For tab switches
  tabSwitch: {
    duration: DURATION.fast,
    easing: EASING.snappy,
  },
} as const;

// Reanimated spring configs for gesture-based animations
export const SPRING_CONFIG = {
  gentle: { damping: 20, stiffness: 150 },
  snappy: { damping: 15, stiffness: 200 },
  bouncy: { damping: 10, stiffness: 180 },
  smooth: { damping: 25, stiffness: 120 },
} as const;

// Layout animation config for FlatList/SectionList
export const LAYOUT_ANIMATION = {
  duration: DURATION.fast,
  create: {
    type: "spring" as const,
    damping: 15,
    stiffness: 150,
  },
  update: {
    type: "spring" as const,
    damping: 15,
    stiffness: 150,
  },
  delete: {
    type: "timing" as const,
    duration: DURATION.fast,
    easing: EASING.standard,
  },
} as const;
