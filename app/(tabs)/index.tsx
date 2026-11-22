import ActivityCard from "@/components/ActivityCard";
import BigCard from "@/components/BigCard";
import Greetings from "@/components/Greetings";
import { OpacityPressable } from "@/components/Pressable";
import { useAuth } from "@/context/AuthContext";
import { formatCurrency } from "@/utils/formatters";
import { quoteStorage, SavedQuote } from "@/utils/quoteStorage";
import Icon from "@react-native-vector-icons/ionicons";
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import { FlatList, Text, UIManager, View } from "react-native";

// Enable layout animations for FlatList
if (UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const footer = () => {
  return <View className="min-h-80" />;
};

export default function Index() {
  const { user } = useAuth();
  const [quotes, setQuotes] = useState<SavedQuote[]>([]);
  const [loading, setLoading] = useState(true);

  const loadQuotes = useCallback(async () => {
    if (!user) {
      setQuotes([]);
      setLoading(false);
      return;
    }
    try {
      const savedQuotes = await quoteStorage.getAll(user.id);
      setQuotes(savedQuotes);
    } catch (error) {
      console.error("Error loading quotes:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      loadQuotes();
    }, [loadQuotes]),
  );

  const recentQuotes = quotes.slice(0, 5);

  const totalRevenue = quotes
    .filter((q) => q.status === "sent")
    .reduce((sum, q) => sum + q.total, 0);

  const draftCount = quotes.filter((q) => q.status === "draft").length;
  const sentCount = quotes.filter((q) => q.status === "sent").length;

  const renderHeader = () => (
    <View className="pb-2">
      {/* Navbar at top - only on index screen */}
      {/* 
      <Navbar /> */}

      <Greetings />

      {/* Stats Cards - Fluz style audience cards */}
      <View className="flex-row gap-4 mb-6">
        <BigCard
          title="Total Revenue"
          value={formatCurrency(totalRevenue)}
          icon="cash"
          variant="green"
        />
        <BigCard
          title="Total Quotes"
          value={quotes.length.toString()}
          icon="document"
          variant="blue"
        />
      </View>
      <View className="flex-row gap-4 mb-6">
        <BigCard
          title="Drafts"
          value={draftCount.toString()}
          icon="document-text"
          variant="amber"
        />
        <BigCard
          title="Sent"
          value={sentCount.toString()}
          icon="send"
          variant="mint"
        />
      </View>

      {/* Recent Activity Header */}
      <View className="flex-row justify-between items-center mb-4">
        <Text className="text-xl text-ink">Recent Quotes</Text>
        <OpacityPressable
          onPress={() => router.push("/newQuote")}
          activeOpacity={0.8}
          className="flex-row items-center gap-2"
        >
          <Text className="text-button text-green">View All</Text>
          <Icon name="arrow-forward" size={18} color="#21ba4c" />
        </OpacityPressable>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View className="flex-1 items-center justify-center py-24 px-6">
      <View className="w-24 h-24 rounded-full bg-stone items-center justify-center mb-6">
        <Icon name="document-text-outline" size={48} color="#221919" />
      </View>
      <Text className="text-heading-lg text-ink text-center mb-2">
        No Quotes Yet
      </Text>
      <Text className="text-body text-muted-inverse text-center mb-8 px-4">
        Create your first quote to get started
      </Text>
      <OpacityPressable
        onPress={() => router.push("/newQuoteEdit")}
        activeOpacity={0.9}
        className="btn-primary"
      >
        <Text className="text-button text-cream">Create Quote</Text>
      </OpacityPressable>
    </View>
  );

  // Separator component for spacing between list items
  const ItemSeparator = () => <View style={{ height: 16 }} />;

  return (
    <View className="flex-1 bg-canvas">
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-body text-muted">Loading...</Text>
        </View>
      ) : (
        <FlatList
          data={recentQuotes}
          renderItem={({ item }) => (
            <ActivityCard
              quote={item}
              onPress={() =>
                router.push({
                  pathname: "/newQuoteEdit",
                  params: { quoteId: item.id },
                })
              }
            />
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 20 }}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={renderHeader}
          ListFooterComponent={footer}
          ListEmptyComponent={renderEmpty}
          ItemSeparatorComponent={ItemSeparator}
          // Smooth layout animations for list items
          getItemLayout={(_, index) => ({
            length: 108,
            offset: 108 * index,
            index,
          })}
        />
      )}
    </View>
  );
}
