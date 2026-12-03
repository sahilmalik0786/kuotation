import { formatCurrency, formatDateShort } from "@/utils/formatters";
import { SavedQuote } from "@/utils/quoteStorage";
import Icon from "@react-native-vector-icons/ionicons";
import React from "react";
import { Text, View } from "react-native";
import { CardPressable } from "./Pressable";

interface ActivityCardProps {
  quote: SavedQuote;
  onPress?: () => void;
}

const ActivityCard = ({ quote, onPress }: ActivityCardProps) => {
  const isSent = quote.status === "sent";
  const statusConfig = isSent
    ? {
        icon: "send-outline" as const,
        color: "var(--color-primary)",
        bg: "bg-primary/20",
        textColor: "text-primary",
      }
    : {
        icon: "document-text-outline" as const,
        color: "var(--color-accent)",
        bg: "bg-accent/20",
        textColor: "text-accent",
      };

  return (
    <CardPressable
      onPress={onPress}
      className="w-full  rounded-2xl p-4 flex-row items-center gap-4 border border-border shadow-sm"
    >
      <View
        className="w-11 h-11 rounded-lg items-center justify-center "
        style={{ backgroundColor: `${statusConfig.color}20` }}
      >
        <Icon name={statusConfig.icon} size={22} className="text-foreground" />
      </View>
      <View className="flex-1 min-w-0">
        <View className="flex-row justify-between items-center mb-1 gap-2">
          <Text className="text-lg text-foreground">{quote.quoteNumber}</Text>
          <View className={`rounded-full px-3 py-0.5 ${statusConfig.bg}`}>
            <Text className={`text-eyebrow ${statusConfig.textColor}`}>
              {quote.status?.toUpperCase() || "DRAFT"}
            </Text>
          </View>
        </View>
        <Text className="text-body text-foreground mb-1 truncate">
          {quote.clientName}
        </Text>
        <Text className="text-eyebrow text-muted-foreground">
          {formatDateShort(quote.date)}
        </Text>
      </View>
      <View className="items-end min-w-25">
        <Text className="text-xl text-primary">
          {formatCurrency(quote.total)}
        </Text>
      </View>
    </CardPressable>
  );
};

export default ActivityCard;