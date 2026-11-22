import React from "react";
import { Text, View } from "react-native";

const NewQuoteHead = () => {
  return (
    <View className="w-full p-2 flex gap-2">
      <Text className="text-2xl font-medium text-accent-foreground">
        Create New Quote
      </Text>
      <Text className="text-sm text-foreground p-1">
        Draft a professional quotation for your client. All changes are saved
        automatically.
      </Text>
    </View>
  );
};

export default NewQuoteHead;
