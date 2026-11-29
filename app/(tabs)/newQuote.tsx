import { AnimatedPressable, OpacityPressable } from "@/components/Pressable";
import { useAuth } from "@/context/AuthContext";
import { SPRING_CONFIG } from "@/lib/animations";
import { quoteStorage, SavedQuote } from "@/utils/quoteStorage";
import Icon from "@react-native-vector-icons/ionicons";
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  Alert,
  FlatList,
  ScrollView,
  Text,
  UIManager,
  View,
} from "react-native";

// Enable layout animations for FlatList
if (UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const NewQuoteScreen = () => {
  const { user } = useAuth();
  const [quotes, setQuotes] = useState<SavedQuote[]>([]);
  const [loading, setLoading] = useState(true);

  const loadQuotes = useCallback(async () => {
    if (!user) return;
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

  const handleCreateNewQuote = () => {
    router.navigate("/newQuoteEdit");
  };

  const handleEditQuote = (quote: SavedQuote) => {
    router.push({
      pathname: "/newQuoteEdit",
      params: { quoteId: quote.id },
    });
  };

  const handleDeleteQuote = async (quote: SavedQuote) => {
    Alert.alert(
      "Delete Quote",
      `Are you sure you want to delete "${quote.quoteNumber}" for ${quote.clientName}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            if (user) {
              await quoteStorage.delete(user.id, quote.id);
              loadQuotes();
            }
          },
        },
      ],
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const renderQuoteItem = ({ item }: { item: SavedQuote }) => (
    <AnimatedPressable
      onPress={() => handleEditQuote(item)}
      springConfig={SPRING_CONFIG.gentle}
      pressScale={0.98}
      className="w-full  p-4 rounded-xl border border-accent-foreground mb-2 flex-row items-center justify-between shadow-lg mt-2 shadow-action-ink"
    >
      <View className="flex-1">
        <View className="flex-row items-center justify-between mb-1">
          <Text className="text-card-heading text-ink">{item.quoteNumber}</Text>
          <Text className="text-sm  text-muted-inverse">
            {formatDate(item.date)}
          </Text>
        </View>
        <Text className="text-body text-ink">{item.clientName}</Text>
        <Text className="text-2xl text-muted-foreground mt-1">
          {formatCurrency(item.total)}
        </Text>
      </View>
      <OpacityPressable
        onPress={() => handleDeleteQuote(item)}
        activeOpacity={0.7}
        className="ml-3 p-2 rounded-full bg-proof-purple/10"
      >
        <Icon name="trash-outline" size={22} color="#bb80ff" />
      </OpacityPressable>
    </AnimatedPressable>
  );

  const EmptyState = () => (
    <View className="flex-1 items-center justify-center p-8">
      <View className="w-20 h-20 rounded-full bg-stone items-center justify-center mb-6">
        <Icon name="document-text-outline" size={32} color="#221919" />
      </View>
      <Text className="text-heading-lg text-ink text-center mb-2">
        No Quotes Yet
      </Text>
      <Text className="text-body text-muted-inverse text-center mb-8 px-4">
        Create your first professional quotation to get started.
      </Text>
      <AnimatedPressable
        onPress={handleCreateNewQuote}
        springConfig={SPRING_CONFIG.gentle}
        className="btn-primary"
      >
        <Text className="text-button text-cream">Create New Quote</Text>
      </AnimatedPressable>
    </View>
  );

  return (
    <View className="flex-1 bg-canvas ">
      {/* Header - Fluz style compact navigation */}
      <View className=" px-4 py-4 flex-row items-center justify-between mt-10">
        <Text className="text-heading text-muted-foreground">Quotes</Text>
        <AnimatedPressable
          onPress={handleCreateNewQuote}
          springConfig={SPRING_CONFIG.gentle}
          className="flex-row items-center gap-2 bg-linear-to-r from-charcoal via-muted-foreground to-muted-inverse px-4 py-2 rounded-full shadow-md shadow-action-ink"
        >
          <Icon name="add-outline" size={18} color="#fff" />
          <Text className="text-md text-white">New Quote</Text>
        </AnimatedPressable>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-body text-muted-inverse">
            Loading quotes...
          </Text>
        </View>
      ) : quotes.length === 0 ? (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 120 }}
        >
          <EmptyState />
        </ScrollView>
      ) : (
        <FlatList
          data={quotes}
          renderItem={renderQuoteItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
          getItemLayout={(_, index) => ({
            length: 96,
            offset: 96 * index,
            index,
          })}
        />
      )}
    </View>
  );
};

export default NewQuoteScreen;
