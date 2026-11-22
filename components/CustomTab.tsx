import Icon from "@react-native-vector-icons/ionicons";
import React from "react";
import { Dimensions, Pressable, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
interface props {
  state: any;
  descriptors: any;
  navigation: any;
}

export function CustomTab({ state, descriptors, navigation }: props) {
  const totalTabs = state.routes.length;
  const tabWidth = SCREEN_WIDTH / totalTabs;

  // Animate the bubble's X position based on the active index
  const animatedBubbleStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateX: withSpring(state.index * tabWidth, {
            damping: 15,
            stiffness: 120,
          }),
        },
      ],
    };
  });

  // Helper map to assign icons to your route names
  const getIconName = (routeName: any, isFocused: any) => {
    if (routeName === "index") return isFocused ? "home" : "home-outline";
    if (routeName === "clients") return isFocused ? "people" : "people-outline";
    if (routeName === "newQuote")
      return isFocused ? "document-text" : "document-text-outline";
    if (routeName === "settings")
      return isFocused ? "person" : "person-outline";
    return "square";
  };

  return (
    <View className="relative">
      {/* 🔴 Sliding Background Bubble */}
      <Animated.View
        className="absolute top-2.5 bottom-3.5 rounded-[25px] bg-primary"
        style={[{ width: tabWidth }, animatedBubbleStyle]}
      />

      {/* 🔘 Tab Interactive Items */}
      {state.routes.map((route: any, index: any) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            className="flex-1 items-center justify-center z-10"
          >
            <Icon
              name={getIconName(route.name, isFocused)}
              size={24}
              color={isFocused ? "#FFFFFF" : "#8E8E93"} // White icon when bubble is behind it
            />
          </Pressable>
        );
      })}
    </View>
  );
}
