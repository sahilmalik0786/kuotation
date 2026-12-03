import Icon from "@react-native-vector-icons/ionicons";
import React from "react";
import { Text, TextInput, View } from "react-native";
import { OpacityPressable } from "./Pressable";

interface LineItemProps {
  index: number;
  onRemove: (index: number) => void;
  onChange: (
    index: number,
    field: "qty" | "rate" | "amount" | "description",
    value: string,
  ) => void;
  qty: string;
  rate: string;
  amount: string;
  description: string;
}

const LineItem = ({
  index,
  onRemove,
  onChange,
  qty,
  rate,
  amount,
  description,
}: LineItemProps) => {
  return (
    <View className="w-full bg-background p-3 mt-2 flex gap-2 rounded-xl border border-border">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <Text className="text-sm text-muted-foreground">
            Item {index + 1}
          </Text>
        </View>
        <OpacityPressable
          onPress={() => onRemove(index)}
          activeOpacity={0.5}
          className="p-2 rounded-full bg-muted"
        >
          <Icon name="trash-outline" size={20} color="var(--color-muted-foreground)" />
        </OpacityPressable>
      </View>

      <View className="flex gap-2">
        <TextInput
          placeholder="Description"
          value={description}
          onChangeText={(value) => onChange(index, "description", value)}
          className="border border-border rounded-xl p-3 bg-card"
          placeholderTextColor="var(--color-muted-foreground)"
        />
        <View className="flex-row gap-2">
          <TextInput
            placeholder="Qty"
            value={qty}
            onChangeText={(value) => onChange(index, "qty", value)}
            className="border border-border rounded-xl p-3 bg-card flex-1"
            placeholderTextColor="var(--color-muted-foreground)"
            keyboardType="numeric"
          />
          <TextInput
            placeholder="Rate"
            value={rate}
            onChangeText={(value) => onChange(index, "rate", value)}
            className="border border-border rounded-xl p-3 bg-card flex-1"
            placeholderTextColor="var(--color-muted-foreground)"
            keyboardType="decimal-pad"
          />
          <TextInput
            placeholder="Amount"
            value={amount}
            onChangeText={(value) => onChange(index, "amount", value)}
            className="border border-border rounded-xl p-3 bg-card flex-1"
            placeholderTextColor="var(--color-muted-foreground)"
            keyboardType="decimal-pad"
            editable={false}
          />
        </View>
      </View>
    </View>
  );
};

export default LineItem;