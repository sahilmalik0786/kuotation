import { OpacityPressable } from "@/components/Pressable";
import { useAuth } from "@/context/AuthContext";
import Icon from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import React from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const AccountScreen = () => {
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/auth/login");
        },
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 25,
          paddingVertical: 24,
          paddingBottom: 100,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="mb-8">
          <Text className="text-heading-lg text-foreground">Account</Text>
          <Text className="text-body text-muted-foreground mt-2">
            Manage your account settings and preferences
          </Text>
        </View>

        {/* Profile Section - Fluz style card */}
        <View className="bg-card rounded-2xl p-5 mb-6 border border-border">
          <Text className="text-eyebrow text-muted-foreground mb-4">
            Profile
          </Text>
          <View className="flex-row items-center gap-4 mb-5">
            <View className="w-18 h-18 rounded-full bg-muted items-center justify-center">
              <Text className="text-2xl font-bold text-foreground">
                {user?.email?.charAt(0).toUpperCase() || "U"}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-xl font-bold text-foreground">
                {user?.email || "Not signed in"}
              </Text>
              <Text className="text-sm text-muted-foreground mt-0.5">
                Kuotation User
              </Text>
            </View>
          </View>

          {/* Email Display (read-only) */}
          <View className="mt-4">
            <Text className="text-body text-foreground mb-2">
              Email Address
            </Text>
            <View className="bg-muted border border-border rounded-xl px-4 py-3">
              <Text className="text-body text-foreground">
                {user?.email || "Not available"}
              </Text>
            </View>
            <Text className="text-sm text-muted-foreground mt-1">
              Email cannot be changed. Contact support for assistance.
            </Text>
          </View>
        </View>

        {/* Security Section */}
        <View className="bg-card rounded-2xl overflow-hidden mb-6 border border-border">
          <View className="px-5 py-4 border-b border-border">
            <Text className="text-eyebrow text-muted-foreground">Security</Text>
          </View>

          <OpacityPressable
            className="flex-row items-center justify-between px-5 py-4 border-b border-border"
            onPress={() =>
              Alert.alert("Coming Soon", "Change password feature coming soon")
            }
            activeOpacity={0.8}
          >
            <View className="w-10 h-10 rounded-xl bg-muted items-center justify-center mr-4">
              <Icon
                name="lock-closed-outline"
                size={24}
                color="var(--color-foreground)"
              />
            </View>
            <Text className="text-body text-foreground flex-1">
              Change Password
            </Text>
            <Text className="text-body text-muted-foreground mr-4">
              Not set
            </Text>
            <Icon
              name="chevron-forward"
              size={20}
              color="var(--color-muted-foreground)"
            />
          </OpacityPressable>

          <OpacityPressable
            className="flex-row items-center justify-between px-5 py-4 border-b border-border"
            onPress={() =>
              Alert.alert(
                "Coming Soon",
                "Two-factor authentication coming soon",
              )
            }
            activeOpacity={0.8}
          >
            <View className="w-10 h-10 rounded-xl bg-muted items-center justify-center mr-4">
              <Icon
                name="shield-outline"
                size={24}
                color="var(--color-foreground)"
              />
            </View>
            <Text className="text-body text-foreground flex-1">
              Two-Factor Authentication
            </Text>
            <Text className="text-body text-muted-foreground mr-4">
              Disabled
            </Text>
            <Icon
              name="chevron-forward"
              size={20}
              color="var(--color-muted-foreground)"
            />
          </OpacityPressable>

          <OpacityPressable
            className="flex-row items-center justify-between px-5 py-4"
            onPress={() =>
              Alert.alert("Coming Soon", "Session management coming soon")
            }
            activeOpacity={0.8}
          >
            <View className="w-10 h-10 rounded-xl bg-muted items-center justify-center mr-4">
              <Icon
                name="desktop-outline"
                size={24}
                color="var(--color-foreground)"
              />
            </View>
            <Text className="text-body text-foreground flex-1">
              Active Sessions
            </Text>
            <Text className="text-body text-muted-foreground mr-4">
              1 active
            </Text>
            <Icon
              name="chevron-forward"
              size={20}
              color="var(--color-muted-foreground)"
            />
          </OpacityPressable>
        </View>

        {/* Preferences Section */}
        <View className="bg-card rounded-2xl overflow-hidden mb-6 border border-border">
          <View className="px-5 py-4 border-b border-border">
            <Text className="text-eyebrow text-muted-foreground">
              Preferences
            </Text>
          </View>

          <OpacityPressable
            className="flex-row items-center justify-between px-5 py-4 border-b border-border"
            onPress={() =>
              Alert.alert("Coming Soon", "Currency settings coming soon")
            }
            activeOpacity={0.8}
          >
            <View className="w-10 h-10 rounded-xl bg-muted items-center justify-center mr-4">
              <Icon
                name="cash-outline"
                size={24}
                color="var(--color-foreground)"
              />
            </View>
            <Text className="text-body text-foreground flex-1">
              Default Currency
            </Text>
            <Text className="text-body text-muted-foreground mr-4">USD</Text>
            <Icon
              name="chevron-forward"
              size={20}
              color="var(--color-muted-foreground)"
            />
          </OpacityPressable>

          <OpacityPressable
            className="flex-row items-center justify-between px-5 py-4 border-b border-border"
            onPress={() =>
              Alert.alert("Coming Soon", "Language settings coming soon")
            }
            activeOpacity={0.8}
          >
            <View className="w-10 h-10 rounded-xl bg-muted items-center justify-center mr-4">
              <Icon
                name="globe-outline"
                size={24}
                color="var(--color-foreground)"
              />
            </View>
            <Text className="text-body text-foreground flex-1">Language</Text>
            <Text className="text-body text-muted-foreground mr-4">
              English
            </Text>
            <Icon
              name="chevron-forward"
              size={20}
              color="var(--color-muted-foreground)"
            />
          </OpacityPressable>

          <OpacityPressable
            className="flex-row items-center justify-between px-5 py-4"
            onPress={() =>
              Alert.alert("Coming Soon", "Theme settings coming soon")
            }
            activeOpacity={0.8}
          >
            <View className="w-10 h-10 rounded-xl bg-muted items-center justify-center mr-4">
              <Icon
                name="color-palette-outline"
                size={24}
                color="var(--color-foreground)"
              />
            </View>
            <Text className="text-body text-foreground flex-1">Theme</Text>
            <Text className="text-body text-muted-foreground mr-4">System</Text>
            <Icon
              name="chevron-forward"
              size={20}
              color="var(--color-muted-foreground)"
            />
          </OpacityPressable>
        </View>

        {/* Danger Zone Section */}
        <View className="bg-card rounded-2xl overflow-hidden mb-6 border border-destructive/20">
          <View className="px-5 py-4 border-b border-destructive/20">
            <Text className="text-eyebrow text-destructive">Danger Zone</Text>
          </View>

          <OpacityPressable
            className="flex-row items-center justify-between px-5 py-4"
            onPress={handleSignOut}
            activeOpacity={0.8}
          >
            <View className="w-10 h-10 rounded-xl bg-destructive/10 items-center justify-center mr-4">
              <Icon
                name="log-out-outline"
                size={24}
                color="var(--color-destructive)"
              />
            </View>
            <Text className="text-body font-semibold text-destructive flex-1">
              Sign Out
            </Text>
          </OpacityPressable>
        </View>

        {/* App Version */}
        <View className="items-center py-4">
          <Text className="text-body text-muted-foreground">
            Kuotation v1.0.0
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default AccountScreen;
