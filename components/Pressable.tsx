import React from 'react';
import { Pressable, PressableProps, StyleProp, ViewStyle, GestureResponderEvent } from 'react-native';
import { useSharedValue, useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';
import { SPRING_CONFIG } from '@/lib/animations';

interface AnimatedPressableProps extends Omit<PressableProps, 'style' | 'children'> {
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
  /** Scale factor when pressed (default: 0.97) */
  pressScale?: number;
  /** Spring config for press animation */
  springConfig?: typeof SPRING_CONFIG.gentle;
  /** Disable the press animation */
  disabled?: boolean;
}

/**
 * A Pressable wrapper with smooth spring-based press animations.
 * Provides consistent, polished touch feedback across the app.
 */
export const AnimatedPressable = ({
  style,
  children,
  pressScale = 0.97,
  springConfig = SPRING_CONFIG.gentle,
  disabled = false,
  onPress,
  onPressIn,
  onPressOut,
  ...props
}: AnimatedPressableProps) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = (event: GestureResponderEvent) => {
    if (!disabled) {
      scale.value = withSpring(pressScale, springConfig);
    }
    onPressIn?.(event);
  };

  const handlePressOut = (event: GestureResponderEvent) => {
    if (!disabled) {
      scale.value = withSpring(1, springConfig);
    }
    onPressOut?.(event);
  };

  const handlePress = (event: GestureResponderEvent) => {
    onPress?.(event);
  };

  return (
    <Pressable
      {...props}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={({ pressed }: any) => [
        style,
        animatedStyle,
        // Fallback for web/SSR
        pressed && !disabled ? { opacity: 0.8 } : {},
      ] as StyleProp<ViewStyle>}
    >
      {children}
    </Pressable>
  );
};

/**
 * Simple opacity-based pressable for subtle interactions
 */
export const OpacityPressable = ({
  style,
  children,
  activeOpacity = 0.7,
  disabled = false,
  onPress,
  ...props
}: Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
  activeOpacity?: number;
  disabled?: boolean;
}) => {
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Pressable
      {...props}
      onPress={onPress}
      onPressIn={() => {
        if (!disabled) opacity.value = withTiming(activeOpacity, { duration: 50 });
      }}
      onPressOut={() => {
        if (!disabled) opacity.value = withSpring(1, SPRING_CONFIG.gentle);
      }}
      style={({ pressed }: any) => [
        style,
        animatedStyle,
        pressed && !disabled ? { opacity: activeOpacity } : {},
      ] as StyleProp<ViewStyle>}
    >
      {children}
    </Pressable>
  );
};

/**
 * Card pressable with elevation change on press
 */
export const CardPressable = ({
  style,
  children,
  onPress,
  disabled = false,
  ...props
}: Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
  disabled?: boolean;
}) => {
  const scale = useSharedValue(1);
  const elevation = useSharedValue(2);
  const shadowOpacity = useSharedValue(0.05);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    elevation: elevation.value,
    shadowOpacity: shadowOpacity.value,
  }));

  return (
    <Pressable
      {...props}
      onPress={onPress}
      onPressIn={() => {
        if (!disabled) {
          scale.value = withSpring(0.98, SPRING_CONFIG.gentle);
          elevation.value = withSpring(8, SPRING_CONFIG.gentle);
          shadowOpacity.value = withSpring(0.15, SPRING_CONFIG.gentle);
        }
      }}
      onPressOut={() => {
        if (!disabled) {
          scale.value = withSpring(1, SPRING_CONFIG.gentle);
          elevation.value = withSpring(2, SPRING_CONFIG.gentle);
          shadowOpacity.value = withSpring(0.05, SPRING_CONFIG.gentle);
        }
      }}
      style={({ pressed }: any) => [
        style,
        animatedStyle,
        pressed && !disabled ? { opacity: 0.9 } : {},
      ] as StyleProp<ViewStyle>}
    >
      {children}
    </Pressable>
  );
};

export default AnimatedPressable;