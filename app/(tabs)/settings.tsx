import { OpacityPressable } from "@/components/Pressable";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { getUserClients, getUserQuotes } from "@/lib/supabase";
import Icon from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";

const SettingsScreen = () => {
  const { user, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const [stats, setStats] = useState({ quotes: 0, clients: 0, revenue: 0 });
  const [loading, setLoading] = useState(true);

  const loadStats = async () => {
    if (!user) return;
    try {
      const [quotesResult, clientsResult] = await Promise.all([
        getUserQuotes(user.id),
        getUserClients(user.id),
      ]);
      const quotes = quotesResult.data || [];
      const clients = clientsResult.data || [];
      const revenue = quotes
        .filter((q) => q.status === "sent")
        .reduce((sum, q) => sum + q.total, 0);
      setStats({ quotes: quotes.length, clients: clients.length, revenue });
    } catch (error) {
      console.error("Error loading stats:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, [user]);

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
    <View className="flex-1 bg-background">
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 25,
          paddingVertical: 24,
          paddingBottom: 100,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* User Profile Section - Fluz style card */}
        <View className="bg-card rounded-2xl p-5 mt-4 border border-border shadow-sm">
          <View className="flex-row items-center gap-4">
            <View className="w-14 h-14 rounded-full bg-muted items-center justify-center">
              <Text className="text-xl font-bold text-foreground capitalize">
                {user?.email?.charAt(0).toUpperCase() || "U"}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-lg font-bold text-foreground">
                {user?.email || "Not signed in"}
              </Text>
              <Text className="text-sm text-muted-foreground mt-0.5">
                Kuotation User
              </Text>
            </View>
          </View>
        </View>

        {/* Stats Section - Fluz style audience cards */}
        <View className="mb-6">
          <Text className="text-eyebrow text-muted-foreground mb-2 mt-6">
            Overview
          </Text>
          <View className="flex-row gap-4">
            <View className="flex-1 bg-card border border-border shadow-sm rounded-2xl">
              <View className="p-5">
                <Text className="text-3xl text-foreground text-center">
                  {stats.quotes}
                </Text>
                <Text className="text-body text-muted-foreground text-center mt-1">
                  Total Quotes
                </Text>
              </View>
            </View>
            <View className="flex-1 bg-card border border-border shadow-sm rounded-2xl">
              <View className="p-5">
                <Text className="text-3xl text-foreground text-center">
                  {stats.clients}
                </Text>
                <Text className="text-body text-muted-foreground text-center mt-1">
                  Clients
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Settings Options - Fluz style list */}
        <View className="bg-card rounded-2xl overflow-hidden mb-6 border border-border">
          <View className="px-5 py-4 border-b border-border">
            <Text className="text-eyebrow text-muted-foreground">Settings</Text>
          </View>

          <OpacityPressable
            className="flex-row items-center justify-between px-5 py-4 border-b border-border"
            onPress={() => router.push("/account")}
            activeOpacity={0.8}
          >
            <View className="w-10 h-10 rounded-lg bg-muted items-center justify-center mr-4">
              <Icon name="person-outline" size={24} color="var(--color-foreground)" />
            </View>
            <Text className="text-body text-foreground flex-1">Account</Text>
            <Icon name="chevron-forward" size={20} color="var(--color-muted-foreground)" />
          </OpacityPressable>

          <OpacityPressable
            className="flex-row items-center justify-between px-5 py-4 border-b border-border"
            onPress={() =>
              Alert.alert("Coming Soon", "Company info settings coming soon")
            }
            activeOpacity={0.8}
          >
            <View className="w-10 h-10 rounded-xl bg-muted items-center justify-center mr-4">
              <Icon name="business-outline" size={24} color="var(--color-foreground)" />
            </View>
            <Text className="text-body text-foreground flex-1">Company Info</Text>
            <Icon name="chevron-forward" size={20} color="var(--color-muted-foreground)" />
          </OpacityPressable>

          <OpacityPressable
            className="flex-row items-center justify-between px-5 py-4 border-b border-border"
            onPress={() =>
              Alert.alert("Coming Soon", "Notification settings coming soon")
            }
            activeOpacity={0.8}
          >
            <View className="w-10 h-10 rounded-xl bg-muted items-center justify-center mr-4">
              <Icon name="notifications-outline" size={24} color="var(--color-foreground)" />
            </View>
            <Text className="text-body text-foreground flex-1">Notifications</Text>
            <Icon name="chevron-forward" size={20} color="var(--color-muted-foreground)" />
          </OpacityPressable>

          {/* Theme Toggle */}
          <OpacityPressable
            className="flex-row items-center justify-between px-5 py-4"
            onPress={() => {
              const themes: ('light' | 'dark' | 'system')[] = ['light', 'dark', 'system'];
              const currentIndex = themes.indexOf(theme);
              const nextTheme = themes[(currentIndex + 1) % themes.length];
              setTheme(nextTheme);
            }}
            activeOpacity={0.8}
          >
            <View className="w-10 h-10 rounded-xl bg-muted items-center justify-center mr-4">
              <Icon
                name={
                  theme === 'dark'
                    ? 'moon-outline'
                    : theme === 'light'
                    ? 'sunny-outline'
                    : 'contrast-outline'
                }
                size={24}
                color="var(--color-foreground)"
              />
            </View>
            <Text className="text-body text-foreground flex-1">Appearance</Text>
            <Text className="text-body text-muted-foreground mr-4 capitalize">
              {theme}
            </Text>
            <Icon name="chevron-forward" size={20} color="var(--color-muted-foreground)" />
          </OpacityPressable>
        </View>

        {/* About Section */}
        <View className="bg-card rounded-xl mb-6 border border-border">
          <View className="px-5 py-4 border-b border-border">
            <Text className="text-eyebrow text-muted-foreground">About</Text>
          </View>

          <OpacityPressable
            className="flex-row items-center justify-between px-5 py-4 border-b border-border"
            onPress={() => Alert.alert("Version", "Kuotation v1.0.0")}
            activeOpacity={0.8}
          >
            <View className="w-10 h-10 rounded-xl bg-muted items-center justify-center mr-4">
              <Icon
                name="information-circle-outline"
                size={24}
                color="var(--color-foreground)"
              />
            </View>
            <Text className="text-body text-foreground flex-1">Version 1.0.0</Text>
            <Icon name="chevron-forward" size={20} color="var(--color-muted-foreground)" />
          </OpacityPressable>

          <OpacityPressable
            className="flex-row items-center justify-between px-5 py-4"
            onPress={() =>
              Alert.alert("Support", "Contact: support@kuotation.app")
            }
            activeOpacity={0.8}
          >
            <View className="w-10 h-10 rounded-xl bg-muted items-center justify-center mr-4">
              <Icon name="help-circle-outline" size={24} color="var(--color-foreground)" />
            </View>
            <Text className="text-body text-foreground flex-1">Support</Text>
            <Icon name="chevron-forward" size={20} color="var(--color-muted-foreground)" />
          </OpacityPressable>
        </View>

        {/* Sign Out - Fluz style destructive action */}
        <View className="bg-card rounded-2xl p-5 border border-destructive/20">
          <OpacityPressable
            className="flex-row items-center justify-between"
            onPress={handleSignOut}
            activeOpacity={0.8}
          >
            <View className="w-10 h-10 rounded-xl bg-destructive/10 items-center justify-center mr-4">
              <Icon name="log-out-outline" size={24} color="var(--color-destructive)" />
            </View>
            <Text className="text-body font-semibold text-destructive flex-1">
              Sign Out
            </Text>
          </OpacityPressable>
        </View>
      </ScrollView>
    </View>
  );
};

export default SettingsScreen;