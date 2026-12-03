import { useAuth } from "@/context/AuthContext";
import React from "react";
import { Text, View } from "react-native";

const Greetings = () => {
  const { user } = useAuth();
  const name = user?.email?.split("@")[0] || "User";

  return (
    <View className="w-11/12 p-1 mt-2 mb-5">
      <View className="flex w-full flex-row gap-2 items-center">
        <Text className="text-lg text-foreground">Good Morning,</Text>
        <Text className="text-xl text-muted-foreground capitalize">{name}</Text>
      </View>
      <Text className="text-body text-muted-foreground">
        Here&apos;s what&apos;s happening with your quotes today.
      </Text>
    </View>
  );
};

export default Greetings;