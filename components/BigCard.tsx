import Icon from "@react-native-vector-icons/ionicons";
import React from "react";
import { Text, View } from "react-native";

interface BigCardProps {
  title: string;
  value: string;
  icon: string;
  variant?: "green" | "blue" | "amber" | "mint" | "default";
}

const iconMap: Record<string, string> = {
  cash: "cash-outline",
  document: "document-text-outline",
  "document-text": "document-text-outline",
  send: "send-outline",
};

type Variant = "green" | "blue" | "amber" | "mint" | "default";

const variantStyles: Record<
  Variant,
  { bg: string; border: string; text: string; iconColor: string }
> = {
  green: {
    bg: "bg-white",
    border: "border-green",
    text: "text-ink",
    iconColor: "#21ba4c",
  },
  blue: {
    bg: "bg-white",
    border: "border-button-blue",
    text: "text-ink",
    iconColor: "#82beff",
  },
  amber: {
    bg: "bg-white",
    border: "border-proof-gold",
    text: "text-ink",
    iconColor: "#d9a46b",
  },
  mint: {
    bg: "bg-white",
    border: "border-button-mint",
    text: "text-ink",
    iconColor: "#5bb89a",
  },
  default: {
    bg: "bg-white",
    border: "border-stone-shade",
    text: "text-ink",
    iconColor: "#221919",
  },
};

const BigCard = ({ title, value, icon, variant = "default" }: BigCardProps) => {
  const iconName = (iconMap[icon] || "cash-outline") as any;
  const resolvedVariant: Variant = variant || "default";
  const styles = variantStyles[resolvedVariant];

  return (
    // ${styles.bg} in view
    <View
      className={`flex-1 rounded-2xl p-5 justify-between border-l-4 border border-stone-shade shadow-xs shadow-action-ink`}
      // style={{ borderLeftWidth: 4, borderLeftColor: styles.iconColor }}
    >
      <View className="flex-row justify-between items-center">
        <Text className="text-eyebrow" style={{ color: styles.iconColor }}>
          {title}
        </Text>
        <Icon name={iconName} size={28} color={styles.iconColor} />
      </View>
      <View className="items-start">
        <Text className="text-stat" style={{ color: styles.iconColor }}>
          {value}
        </Text>
      </View>
    </View>
  );
};

export default BigCard;
