import React from "react";
import { Image, Text, View } from "react-native";
import client from "../assets/Icons/team-line.png";

const Navbar = () => {
  return (
    <View className="z-50 absolute top-10 bg-charcoal border-b border-rule px-6 py-3 w-full">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <Text className="text-heading text-cream">Kuotation</Text>
        </View>
        <View className="p-1">
          <Image
            source={client}
            className="size-6"
            style={{ tintColor: "#e3e3e3" }}
          />
        </View>
      </View>
    </View>
  );
};

export default Navbar;
