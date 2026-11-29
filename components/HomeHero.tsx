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

export function QuotationHero({
  greeting = "Good Morning,",
  username = "Sahilmalikboy786",
  tagline = "Let's turn your ideas into professional quotations.",
  onProfilePress,
}: QuotationHeroProps) {
  return (
    <View className="relative overflow-hidden bg-canvas pb-8">
      {/* Subtle right-side warm beige curved backdrop */}
      <View
        className="absolute -right-24 -top-12 h-105 w-[320px] rounded-tl-[220px] rounded-bl-[180px] bg-[#EFEBE3]/85"
        pointerEvents="none"
      />

      <SafeAreaView edges={["top"]}>
        {/* Top App Bar */}
        <View className="flex-row items-center justify-between px-2 pb-1">
          <View className="flex-row items-center gap-3.5">
            {/* Squircle App Icon */}
            <View className="h-13.5 w-13.5 items-center justify-center rounded-[17px] bg-white shadow-md shadow-stone-900/10 border border-stone-200/60">
              <AppDocumentIcon />
            </View>

            {/* Brand Title & Subtitle */}
            <View>
              <Text className="font-bold text-[24px] leading-tight tracking-tight text-[#191917]">
                Quotation
              </Text>
              <Text className="font-medium text-[13px] tracking-wide text-[#6E6A63] mt-0.5">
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
            className="h-[46px] w-[46px] items-center justify-center rounded-full bg-[#F7F5F0] border border-stone-200/80 shadow-sm shadow-stone-900/10"
          >
            <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
              <Path
                d="M12 12a4.2 4.2 0 1 0 0-8.4 4.2 4.2 0 0 0 0 8.4Z"
                fill="#595650"
              />
              <Path
                d="M4.5 20.2c0-3.4 3.36-5.7 7.5-5.7s7.5 2.3 7.5 5.7"
                fill="#595650"
              />
            </Svg>
          </TouchableOpacity>
        </View>

        {/* Hero Greeting + Right Illustration */}
        <View className="flex-row items-end justify-between px-4 ">
          <View className="flex-1 pr-2 pb-1">
            <Text className="font-quicksand-semibold text-[23px]  text-[#1D1C19]">
              {greeting}
            </Text>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              className="font-quicksand-bold text-[27px]  tracking-tight text-[#141413] mt-0.5"
            >
              {username}
            </Text>
            <Text className="font-quicksand-medium text-[14.5px]  text-[#6B675F] mt-2.5 max-w-[205px]">
              {tagline}
            </Text>

            {/* Tapered Green Accent Underline */}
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

          {/* Sage Organic Blob + Tilted Document & Pen Illustration */}
          <View className="w-[155px] h-[160px] items-center justify-center -mr-1">
            <DocumentPenIllustration />
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

function AppDocumentIcon() {
  return (
    <Svg width={30} height={30} viewBox="0 0 32 32" fill="none">
      {/* Main Document Outline */}
      <Path
        d="M8 5.5C8 4.67 8.67 4 9.5 4H17.5L23 9.5V25.5C23 26.33 22.33 27 21.5 27H9.5C8.67 27 8 26.33 8 25.5V5.5Z"
        stroke="#1C1B18"
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <Path
        d="M17 4.5V10H22.5"
        stroke="#1C1B18"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Line
        x1="11.5"
        y1="14"
        x2="18.5"
        y2="14"
        stroke="#1C1B18"
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Line
        x1="11.5"
        y1="18"
        x2="18.5"
        y2="18"
        stroke="#1C1B18"
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Line
        x1="11.5"
        y1="22"
        x2="15.5"
        y2="22"
        stroke="#1C1B18"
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

function DocumentPenIllustration() {
  return (
    <Svg width={155} height={160} viewBox="0 0 165 170" fill="none">
      {/* Soft Sage Organic Blob */}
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
        fill="#CFC8BD"
        opacity="0.7"
      />
      {/* Tilted White Document Sheet */}
      <G transform="rotate(-6 84 90)">
        <Path
          d="M42 44C42 36.27 48.27 30 56 30H108L128 50V124C128 131.73 121.73 138 114 138H56C48.27 138 42 131.73 42 124V44Z"
          fill="#FBF9F5"
        />
        <Path d="M108 30V44C108 47.31 110.69 50 114 50H128" fill="#EAE5DC" />
        {/* Document Lines */}
        <Rect x="56" y="54" width="44" height="6" rx="3" fill="#CFCAC0" />
        <Rect x="56" y="68" width="54" height="5" rx="2.5" fill="#D9D4CB" />
        <Rect x="56" y="80" width="42" height="5" rx="2.5" fill="#D9D4CB" />
        <Rect x="56" y="92" width="32" height="5" rx="2.5" fill="#D9D4CB" />
        {/* Signature Line */}
        <Rect x="84" y="118" width="24" height="4.5" rx="2.25" fill="#D3CEC4" />
      </G>
      {/* 3 Radial Accent Ticks */}
      <Line
        x1="25"
        y1="30"
        x2="33"
        y2="38"
        stroke="#363430"
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Line
        x1="16"
        y1="45"
        x2="26"
        y2="48"
        stroke="#363430"
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Line
        x1="18"
        y1="62"
        x2="27"
        y2="60"
        stroke="#363430"
        strokeWidth={3}
        strokeLinecap="round"
      />
      {/* Tilted Dark Stylus / Pen */}
      <G transform="translate(132, 48) rotate(28)">
        <Rect x="-6" y="0" width="12" height="64" rx="4" fill="#2E2C29" />
        <Rect x="-6" y="10" width="12" height="2.5" fill="#FAF8F4" />
        <Path
          d="M6 8C9 8 10 10 10 14V30C10 31.5 9 32.5 7.5 32.5H6"
          stroke="#8C877E"
          strokeWidth={2.2}
          fill="none"
        />
        <Path
          d="M-6 64L0 80L6 64H-6Z"
          fill="#FAF8F4"
          stroke="#2E2C29"
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
        <Path d="M-1.5 76L0 80L1.5 76H-1.5Z" fill="#2E2C29" />
      </G>
    </Svg>
  );
}
