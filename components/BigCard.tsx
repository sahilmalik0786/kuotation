import Icon from "@react-native-vector-icons/ionicons";
import React from "react";
import { Text, View } from "react-native";

interface BigCardProps {
  title: string;
  value: string;
  icon: string;
  classname: string;
  variant?: "blue" | "amber" | "mint" | "default";
}

const iconMap: Record<string, string> = {
  // cash: "cash-outline",
  document: "document-text-outline",
  "document-text": "document-text-outline",
  send: "send-outline",
};

type Variant = "blue" | "amber" | "mint" | "default";

const BigCard = ({
  title,
  value,
  icon,
  variant,
  classname = "default",
}: BigCardProps) => {
  const iconName = (iconMap[icon] || "cash-outline") as any;
  const resolvedVariant: Variant = variant || "default";

  return (
    <View
      className={`flex-1 rounded-2xl p-5 justify-between border-l-4 border border-border shadow-sm ${classname}`}
    >
      <View className="flex-row justify-between items-center">
        <Text className="text-eyebrow text-muted-foreground">{title}</Text>
        <Icon name={iconName} size={28} className="text-muted-foreground" />
      </View>
      <View className="items-start">
        <Text className="text-stat text-muted-foreground">{value}</Text>
      </View>
    </View>
  );
};

export default BigCard;