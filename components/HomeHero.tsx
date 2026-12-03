import { useTheme } from "@/context/ThemeContext";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, {
  Defs,
  G,
  Line,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from "react-native-svg";

interface QuotationHeroProps {
  greeting?: string;
  username?: string;
  tagline?: string;
  onProfilePress?: () => void;
}

// Color values for light and dark modes (from global.css oklch values converted to hex)
const lightColors = {
  background: "#D8D8D8", // oklch(0.8452 0 0)
  foreground: "#3D3D3D", // oklch(0.2393 0 0)
  card: "#C1C1C1", // oklch(0.7572 0 0)
  muted: "#C8C8C8", // oklch(0.7826 0 0)
  mutedForeground: "#696969", // oklch(0.4091 0 0)
  primary: "#8B5CF6", // oklch(0.5016 0.1887 27.4816) - purple
  accent: "#6366F1", // oklch(0.588 0.0993 245.7394) - indigo/blue
};

const darkColors = {
  background: "#373737", // oklch(0.2178 0 0)
  foreground: "#E8E8E8", // oklch(0.9067 0 0)
  card: "#494949", // oklch(0.285 0 0)
  muted: "#434343", // oklch(0.2645 0 0)
  mutedForeground: "#B4B4B4", // oklch(0.7058 0 0)
  primary: "#A78BFA", // oklch(0.6083 0.209 27.0276) - light purple
  accent: "#A5B4FC", // oklch(0.7482 0.1235 244.7492) - light blue
};

function getColors(resolvedTheme: "light" | "dark") {
  return resolvedTheme === "dark" ? darkColors : lightColors;
}

export function QuotationHero({
  greeting = "Good Morning,",
  username = "Sahilmalikboy786",
  tagline = "Let's turn your ideas into professional quotations.",
  onProfilePress,
}: QuotationHeroProps) {
  const { resolvedTheme } = useTheme();
  const colors = getColors(resolvedTheme);

  return (
    <View className="relative overflow-hidden bg-background pb-8 mt-4">
      {/* Subtle right-side curved backdrop using muted color */}
      <View
        className="absolute -right-24 -top-12 h-105 w-[320px] rounded-tl-[220px] rounded-bl-[180px] bg-muted/50"
        pointerEvents="none"
      />

      <SafeAreaView edges={["top"]}>
        {/* Top App Bar */}
        <View className="flex-row items-center justify-between px-2 pb-1">
          <View className="flex-row items-center gap-3.5">
            {/* Squircle App Icon */}
            <View className="h-13.5 w-13.5 items-center justify-center rounded-[17px] bg-card shadow-md border-border">
              <AppDocumentIcon foregroundColor={colors.foreground} />
            </View>

            {/* Brand Title & Subtitle */}
            <View>
              <Text className="font-bold text-[24px] leading-tight tracking-tight text-foreground">
                Quotation
              </Text>
              <Text className="font-medium text-[13px] tracking-wide text-muted-foreground mt-0.5">
                Create · Manage · Grow
              </Text>
            </View>
          </View>

          {/* Profile Avatar Button */}
          <TouchableOpacity
            onPress={onProfilePress}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Open profile settings"
            className="h-[46px] w-[46px] items-center justify-center rounded-full bg-muted border-border shadow-sm"
          >
            <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
              <Path
                d="M12 12a4.2 4.2 0 1 0 0-8.4 4.2 4.2 0 0 0 0 8.4Z"
                fill={colors.mutedForeground}
              />
              <Path
                d="M4.5 20.2c0-3.4 3.36-5.7 7.5-5.7s7.5 2.3 7.5 5.7"
                fill={colors.mutedForeground}
              />
            </Svg>
          </TouchableOpacity>
        </View>

        {/* Hero Greeting + Right Illustration */}
        <View className="flex-row items-end justify-between px-4 ">
          <View className="flex-1 pr-2 pb-1">
            <Text className="font-quicksand-semibold text-[23px] text-foreground">
              {greeting}
            </Text>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              className="font-quicksand-bold text-[27px] tracking-tight text-foreground mt-0.5"
            >
              {username}
            </Text>
            <Text className="font-quicksand-medium text-[14.5px] text-muted-foreground mt-2.5 max-w-[205px]">
              {tagline}
            </Text>

            {/* Green Accent Underline */}
            <View className="mt-3">
              <Svg width={92} height={5} viewBox="0 0 92 5">
                <Defs>
                  <LinearGradient id="greenStroke" x1="0" y1="0" x2="1" y2="0">
                    <Stop offset="0" stopColor="#4CA86B" stopOpacity="0.95" />
                    <Stop offset="0.65" stopColor="#7DC796" stopOpacity="0.6" />
                    <Stop offset="1" stopColor="#7DC796" stopOpacity="0" />
                  </LinearGradient>
                </Defs>
                <Path
                  d="M2 2.5C24 1.6 58 1.8 90 2.6"
                  stroke="url(#greenStroke)"
                  strokeWidth={3}
                  strokeLinecap="round"
                />
              </Svg>
            </View>
          </View>

          {/* Organic Blob + Tilted Document & Pen Illustration */}
          <View className="w-[155px] h-[160px] items-center justify-center -mr-1">
            <DocumentPenIllustration colors={colors} />
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

function AppDocumentIcon({ foregroundColor }: { foregroundColor: string }) {
  return (
    <Svg width={30} height={30} viewBox="0 0 32 32" fill="none">
      {/* Main Document Outline */}
      <Path
        d="M8 5.5C8 4.67 8.67 4 9.5 4H17.5L23 9.5V25.5C23 26.33 22.33 27 21.5 27H9.5C8.67 27 8 26.33 8 25.5V5.5Z"
        stroke={foregroundColor}
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <Path
        d="M17 4.5V10H22.5"
        stroke={foregroundColor}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Line
        x1="11.5"
        y1="14"
        x2="18.5"
        y2="14"
        stroke={foregroundColor}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Line
        x1="11.5"
        y1="18"
        x2="18.5"
        y2="18"
        stroke={foregroundColor}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Line
        x1="11.5"
        y1="22"
        x2="15.5"
        y2="22"
        stroke={foregroundColor}
        strokeWidth={2}
        strokeLinecap="round"
      />
      {/* Bright Green Top-Right Plus */}
      <Path
        d="M24.5 2.5V8.5M21.5 5.5H27.5"
        stroke="#22C55E"
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      {/* Soft Mint Bottom-Right Sparkle */}
      <Path
        d="M22.5 22.5V26.5M20.5 24.5H24.5"
        stroke="#9FE0B4"
        strokeWidth={2.2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

interface DocumentPenIllustrationProps {
  colors: ReturnType<typeof getColors>;
}

function DocumentPenIllustration({ colors }: DocumentPenIllustrationProps) {
  return (
    <Svg width={155} height={160} viewBox="0 0 165 170" fill="none">
      {/* Soft Organic Blob - uses accent color */}
      <Path
        d="M86 14C122 8 152 38 155 78C158 118 134 156 92 162C50 168 12 138 9 98C6 58 50 20 86 14Z"
        fill="#E3EAE1"
      />
      {/* Shadow Card Behind Sheet */}
      <Rect
        x="38"
        y="38"
        width="88"
        height="108"
        rx="14"
        transform="rotate(-4 82 92)"
        fill={colors.muted}
        opacity="0.3"
      />
      {/* Tilted Document Sheet */}
      <G transform="rotate(-6 84 90)">
        <Path
          d="M42 44C42 36.27 48.27 30 56 30H108L128 50V124C128 131.73 121.73 138 114 138H56C48.27 138 42 131.73 42 124V44Z"
          fill={colors.card}
        />
        <Path
          d="M108 30V44C108 47.31 110.69 50 114 50H128"
          fill={colors.muted}
        />
        {/* Document Lines */}
        <Rect
          x="56"
          y="54"
          width="44"
          height="6"
          rx="3"
          fill={colors.muted}
          opacity="0.5"
        />
        <Rect
          x="56"
          y="68"
          width="54"
          height="5"
          rx="2.5"
          fill={colors.muted}
          opacity="0.5"
        />
        <Rect
          x="56"
          y="80"
          width="42"
          height="5"
          rx="2.5"
          fill={colors.muted}
          opacity="0.5"
        />
        <Rect
          x="56"
          y="92"
          width="32"
          height="5"
          rx="2.5"
          fill={colors.muted}
          opacity="0.5"
        />
        {/* Signature Line */}
        <Rect
          x="84"
          y="118"
          width="24"
          height="4.5"
          rx="2.25"
          fill={colors.muted}
          opacity="0.5"
        />
      </G>
      {/* 3 Radial Accent Ticks */}
      <Line
        x1="25"
        y1="30"
        x2="33"
        y2="38"
        stroke={colors.foreground}
        strokeWidth={3}
        strokeLinecap="round"
        opacity="0.5"
      />
      <Line
        x1="16"
        y1="45"
        x2="26"
        y2="48"
        stroke={colors.foreground}
        strokeWidth={3}
        strokeLinecap="round"
        opacity="0.5"
      />
      <Line
        x1="18"
        y1="62"
        x2="27"
        y2="60"
        stroke={colors.foreground}
        strokeWidth={3}
        strokeLinecap="round"
        opacity="0.5"
      />
      {/* Tilted Dark Stylus / Pen */}
      <G transform="translate(132, 48) rotate(28)">
        <Rect
          x="-6"
          y="0"
          width="12"
          height="64"
          rx="4"
          fill={colors.foreground}
        />
        <Rect x="-6" y="10" width="12" height="2.5" fill={colors.card} />
        <Path
          d="M6 8C9 8 10 10 10 14V30C10 31.5 9 32.5 7.5 32.5H6"
          stroke={colors.muted}
          strokeWidth={2.2}
          fill="none"
        />
        <Path
          d="M-6 64L0 80L6 64H-6Z"
          fill={colors.card}
          stroke={colors.foreground}
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
        <Path d="M-1.5 76L0 80L1.5 76H-1.5Z" fill={colors.foreground} />
      </G>
    </Svg>
  );
}
