import Icon from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import React from "react";
import { Image, Text, View } from "react-native";
import { CardPressable, OpacityPressable } from "./Pressable";

interface ClientCardProps {
  client: {
    id: string;
    name: string;
    email?: string;
    phone?: string;
    company?: string;
    avatar?: string;
  };
  onPress?: () => void;
  onDelete: () => void;
}

const ClientCard = ({ client, onPress, onDelete }: ClientCardProps) => {
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // Fluz uses warm grayscale avatars, not random colors
  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.push({
        pathname: "/client/[id]",
        params: { id: client.id },
      });
    }
  };

  return (
    <CardPressable
      onPress={handlePress}
      className="w-full p-4 rounded-xl border border-accent-foreground mb-3 flex-row items-center gap-4 shadow-lg shadow-action-ink"
    >
      {/* Avatar - Fluz style warm charcoal */}
      <View className="w-14 h-14 rounded-full items-center justify-center shrink-0 bg-charcoal">
        {client.avatar ? (
          <Image
            source={{ uri: client.avatar }}
            className="w-14 h-14 rounded-full border border-shell"
            resizeMode="cover"
          />
        ) : (
          <Text className="text-xl font-bold text-nav-text">
            {getInitials(client.name)}
          </Text>
        )}
      </View>

      {/* Client Info */}
      <View className="flex-1 min-w-0">
        <View className="flex-row items-center justify-between">
          <Text className="text-card-heading text-ink truncate pr-2">
            {client.name}
          </Text>
          <OpacityPressable
            onPress={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            activeOpacity={0.5}
            className="p-2 rounded-full bg-proof-purple/10 ml-2"
          >
            <Icon name="trash-outline" size={20} color="#d1c9c1" />
          </OpacityPressable>
        </View>

        {client.company && (
          <Text className="text-body text-muted-inverse mt-1 truncate">
            {client.company}
          </Text>
        )}

        <View className="flex-row gap-4 mt-2">
          {client.phone && (
            <View className="flex-row items-center gap-1">
              <Icon name="call-outline" size={14} color="#aeaea6" />
              <Text className="text-eyebrow w-full text-muted-inverse">
                {client.phone}
              </Text>
            </View>
          )}
          {client.email && (
            <View className="flex-row items-center gap-1">
              <Icon name="mail-outline" size={14} color="#aeaea6" />
              <Text className="text-eyebrow text-muted-inverse truncate">
                {client.email}
              </Text>
            </View>
          )}
        </View>
      </View>

      <Icon name="chevron-forward" size={24} color="#d1c9c1" />
    </CardPressable>
  );
};

export default ClientCard;
