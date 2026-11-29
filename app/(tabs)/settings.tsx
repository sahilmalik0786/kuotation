import { OpacityPressable } from "@/components/Pressable";
import { useAuth } from "@/context/AuthContext";
import { getUserClients, getUserQuotes } from "@/lib/supabase";
import Icon from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";

const SettingsScreen = () => {
  const { user, signOut } = useAuth();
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
    <View className="flex-1 bg-canvas">
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 25,
          paddingVertical: 24,
          paddingBottom: 100,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* User Profile Section - Fluz style card */}
        <View className="bg-background rounded-2xl p-5 mt-4 elevation-md border border-accent-foreground">
          <View className="flex-row items-center gap-4">
            <View className="w-14 h-14 rounded-full bg-charcoal items-center justify-center">
              <Text className="text-xl font-bold text-nav-text capitalize">
                {user?.email?.charAt(0).toUpperCase() || "U"}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-lg font-bold text-ink">
                {user?.email || "Not signed in"}
              </Text>
              <Text className="text-sm text-muted-inverse mt-0.5">
                Kuotation User
              </Text>
            </View>
          </View>
        </View>

        {/* Stats Section - Fluz style audience cards */}
        <View className="mb-6">
          <Text className="text-eyebrow text-muted-inverse mb-2 mt-6">
            Overview
          </Text>
          <View className="flex-row gap-4">
            <View className="flex-1 audience-card border-accent-foreground shadow-action-ink elevation-sm border ">
              <View className="p-5">
                <Text className="text-3xl text-ink text-center">
                  {stats.quotes}
                </Text>
                <Text className="text-body text-muted-inverse text-center mt-1">
                  Total Quotes
                </Text>
              </View>
            </View>
            <View className="flex-1 audience-card border-accent-foreground elevation-sm border">
              <View className="p-5">
                <Text className="text-3xl text-ink text-center">
                  {stats.clients}
                </Text>
                <Text className="text-body text-muted-inverse text-center mt-1">
                  Clients
                </Text>
              </View>
            </View>
            {/* <View className="flex-1 audience-card border-accent-foreground shadow-action-ink shadow-xs border">
              <View className="p-5">
                <Text className="text-3xl text-ink text-center">
                  {formatCurrency(stats.revenue)}
                </Text>
                <Text className="text-body text-muted-inverse text-center mt-1">
                  Revenue (Sent)
                </Text>
              </View>
            </View> */}
          </View>
        </View>

        {/* Settings Options - Fluz style list */}
        <View className="bg-background rounded-2xl overflow-hidden mb-6 border border-accent-foreground  ">
          <View className="px-5 py-4 border-b border-accent-foreground bg-background">
            <Text className="text-eyebrow text-muted-inverse">Settings</Text>
          </View>

          <OpacityPressable
            className="flex-row items-center justify-between px-5 py-4 border-b border-accent-foreground  bg-background"
            onPress={() => router.push("/account")}
            activeOpacity={0.8}
          >
            <View className="w-10 h-10 rounded-lg bg-stone items-center justify-center mr-4">
              <Icon name="person-outline" size={24} color="#221919" />
            </View>
            <Text className="text-body text-ink flex-1">Account</Text>
            <Icon name="chevron-forward" size={20} color="#aeaea6" />
          </OpacityPressable>

          <OpacityPressable
            className="flex-row items-center justify-between px-5 py-4  border-b border-accent-foreground  bg-background"
            onPress={() =>
              Alert.alert("Coming Soon", "Company info settings coming soon")
            }
            activeOpacity={0.8}
          >
            <View className="w-10 h-10 rounded-xl bg-stone items-center justify-center mr-4">
              <Icon name="business-outline" size={24} color="#221919" />
            </View>
            <Text className="text-body text-ink flex-1">Company Info</Text>
            <Icon name="chevron-forward" size={20} color="#aeaea6" />
          </OpacityPressable>

          <OpacityPressable
            className="flex-row items-center justify-between px-5 py-4  border-b border-accent-foreground bg-background"
            onPress={() =>
              Alert.alert("Coming Soon", "Notification settings coming soon")
            }
            activeOpacity={0.8}
          >
            <View className="w-10 h-10 rounded-xl bg-stone items-center justify-center mr-4">
              <Icon name="notifications-outline" size={24} color="#221919" />
            </View>
            <Text className="text-body text-ink flex-1">Notifications</Text>
            <Icon name="chevron-forward" size={20} color="#aeaea6" />
          </OpacityPressable>
        </View>

        {/* About Section */}
        <View className="bg-background rounded-xl mb-6 border border-accent-foreground h-fit w-fit border-b">
          <View className="px-5 py-4 border-b border-stone-shade bg-background">
            <Text className="text-eyebrow text-muted-inverse">About</Text>
          </View>

          <OpacityPressable
            className="flex-row items-center justify-between px-5 py-4 border-b border-stone-shade"
            onPress={() => Alert.alert("Version", "Kuotation v1.0.0")}
            activeOpacity={0.8}
          >
            <View className="w-10 h-10 rounded-xl bg-stone items-center justify-center mr-4">
              <Icon
                name="information-circle-outline"
                size={24}
                color="#221919"
              />
            </View>
            <Text className="text-body text-ink flex-1">Version 1.0.0</Text>
            <Icon name="chevron-forward" size={20} color="#aeaea6" />
          </OpacityPressable>

          <OpacityPressable
            className="flex-row items-center justify-between px-5 py-4"
            onPress={() =>
              Alert.alert("Support", "Contact: support@kuotation.app")
            }
            activeOpacity={0.8}
          >
            <View className="w-10 h-10 rounded-xl bg-stone items-center justify-center mr-4">
              <Icon name="help-circle-outline" size={24} color="#221919" />
            </View>
            <Text className="text-body text-ink flex-1">Support</Text>
            <Icon name="chevron-forward" size={20} color="#aeaea6" />
          </OpacityPressable>
        </View>

        {/* Sign Out - Fluz style destructive action */}
        <View className="bg-white rounded-2xl p-5 border border-stone-shade">
          <OpacityPressable
            className="flex-row items-center justify-between"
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
      </ScrollView>
    </View>
  );
};

export default SettingsScreen;
