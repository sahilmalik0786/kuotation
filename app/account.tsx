import { OpacityPressable } from "@/components/Pressable";
import { useAuth } from "@/context/AuthContext";
import Icon from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import React from "react";
import { Alert, ScrollView, Text, View } from "react-native";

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
    <View className="flex-1 bg-canvas">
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
          <Text className="text-heading-lg text-ink">Account</Text>
          <Text className="text-body text-muted-inverse mt-2">
            Manage your account settings and preferences
          </Text>
        </View>

        {/* Profile Section - Fluz style card */}
        <View className="bg-white rounded-2xl p-5 mb-6 border border-stone-shade">
          <Text className="text-eyebrow text-muted mb-4">Profile</Text>
          <View className="flex-row items-center gap-4 mb-5">
            <View className="w-18 h-18 rounded-full bg-charcoal items-center justify-center">
              <Text className="text-2xl font-bold text-nav-text">
                {user?.email?.charAt(0).toUpperCase() || "U"}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-xl font-bold text-ink">
                {user?.email || "Not signed in"}
              </Text>
              <Text className="text-sm text-muted-inverse mt-0.5">
                Kuotation User
              </Text>
            </View>
          </View>

          {/* Email Display (read-only) */}
          <View className="mt-4">
            <Text className="text-body text-ink mb-2">Email Address</Text>
            <View className="bg-canvas border border-stone-shade rounded-xl px-4 py-3">
              <Text className="text-body text-ink">{user?.email || "Not available"}</Text>
            </View>
            <Text className="text-sm text-muted-inverse mt-1">
              Email cannot be changed. Contact support for assistance.
            </Text>
          </View>
        </View>

        {/* Security Section */}
        <View className="bg-white rounded-2xl overflow-hidden mb-6 border border-stone-shade">
          <View className="px-5 py-4 border-b border-stone-shade">
            <Text className="text-eyebrow text-muted-inverse">Security</Text>
          </View>

          <OpacityPressable
            className="flex-row items-center justify-between px-5 py-4 border-b border-stone-shade"
            onPress={() =>
              Alert.alert("Coming Soon", "Change password feature coming soon")
            }
            activeOpacity={0.8}
          >
            <View className="w-10 h-10 rounded-xl bg-stone items-center justify-center mr-4">
              <Icon name="lock-closed-outline" size={24} color="#221919" />
            </View>
            <Text className="text-body text-ink flex-1">Change Password</Text>
            <Text className="text-body text-muted-inverse mr-4">Not set</Text>
            <Icon name="chevron-forward" size={20} color="#aeaea6" />
          </OpacityPressable>

          <OpacityPressable
            className="flex-row items-center justify-between px-5 py-4 border-b border-stone-shade"
            onPress={() =>
              Alert.alert(
                "Coming Soon",
                "Two-factor authentication coming soon",
              )
            }
            activeOpacity={0.8}
          >
            <View className="w-10 h-10 rounded-xl bg-stone items-center justify-center mr-4">
              <Icon name="shield-outline" size={24} color="#221919" />
            </View>
            <Text className="text-body text-ink flex-1">
              Two-Factor Authentication
            </Text>
            <Text className="text-body text-muted-inverse mr-4">Disabled</Text>
            <Icon name="chevron-forward" size={20} color="#aeaea6" />
          </OpacityPressable>

          <OpacityPressable
            className="flex-row items-center justify-between px-5 py-4"
            onPress={() =>
              Alert.alert("Coming Soon", "Session management coming soon")
            }
            activeOpacity={0.8}
          >
            <View className="w-10 h-10 rounded-xl bg-stone items-center justify-center mr-4">
              <Icon name="desktop-outline" size={24} color="#221919" />
            </View>
            <Text className="text-body text-ink flex-1">Active Sessions</Text>
            <Text className="text-body text-muted-inverse mr-4">1 active</Text>
            <Icon name="chevron-forward" size={20} color="#aeaea6" />
          </OpacityPressable>
        </View>

        {/* Preferences Section */}
        <View className="bg-white rounded-2xl overflow-hidden mb-6 border border-stone-shade">
          <View className="px-5 py-4 border-b border-stone-shade">
            <Text className="text-eyebrow text-muted-inverse">Preferences</Text>
          </View>

          <OpacityPressable
            className="flex-row items-center justify-between px-5 py-4 border-b border-stone-shade"
            onPress={() =>
              Alert.alert("Coming Soon", "Currency settings coming soon")
            }
            activeOpacity={0.8}
          >
            <View className="w-10 h-10 rounded-xl bg-stone items-center justify-center mr-4">
              <Icon name="cash-outline" size={24} color="#221919" />
            </View>
            <Text className="text-body text-ink flex-1">Default Currency</Text>
            <Text className="text-body text-muted-inverse mr-4">USD</Text>
            <Icon name="chevron-forward" size={20} color="#aeaea6" />
          </OpacityPressable>

          <OpacityPressable
            className="flex-row items-center justify-between px-5 py-4 border-b border-stone-shade"
            onPress={() =>
              Alert.alert("Coming Soon", "Language settings coming soon")
            }
            activeOpacity={0.8}
          >
            <View className="w-10 h-10 rounded-xl bg-stone items-center justify-center mr-4">
              <Icon name="globe-outline" size={24} color="#221919" />
            </View>
            <Text className="text-body text-ink flex-1">Language</Text>
            <Text className="text-body text-muted-inverse mr-4">English</Text>
            <Icon name="chevron-forward" size={20} color="#aeaea6" />
          </OpacityPressable>

          <OpacityPressable
            className="flex-row items-center justify-between px-5 py-4"
            onPress={() =>
              Alert.alert("Coming Soon", "Theme settings coming soon")
            }
            activeOpacity={0.8}
          >
            <View className="w-10 h-10 rounded-xl bg-stone items-center justify-center mr-4">
              <Icon name="color-palette-outline" size={24} color="#221919" />
            </View>
            <Text className="text-body text-ink flex-1">Theme</Text>
            <Text className="text-body text-muted-inverse mr-4">System</Text>
            <Icon name="chevron-forward" size={20} color="#aeaea6" />
          </OpacityPressable>
        </View>

        {/* Danger Zone Section */}
        <View className="bg-white rounded-2xl overflow-hidden mb-6 border border-proof-purple/20">
          <View className="px-5 py-4 border-b border-proof-purple/20">
            <Text className="text-eyebrow text-proof-purple">Danger Zone</Text>
          </View>

          <OpacityPressable
            className="flex-row items-center justify-between px-5 py-4"
            onPress={handleSignOut}
            activeOpacity={0.8}
          >
            <View className="w-10 h-10 rounded-xl bg-proof-purple/10 items-center justify-center mr-4">
              <Icon name="log-out-outline" size={24} color="#bb80ff" />
            </View>
            <Text className="text-body font-semibold text-proof-purple flex-1">
              Sign Out
            </Text>
          </OpacityPressable>
        </View>

        {/* App Version */}
        <View className="items-center py-4">
          <Text className="text-body text-muted-inverse">Kuotation v1.0.0</Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default AccountScreen;