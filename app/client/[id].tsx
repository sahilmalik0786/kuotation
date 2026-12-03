import {
  deleteQuote,
  getClientQuotes,
  supabase,
  type Client,
  type Quote,
} from "@/lib/supabase";
import { formatCurrency, formatDate } from "@/utils/formatters";
import Icon from "@react-native-vector-icons/ionicons";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  RefreshControl,
  Text,
  View,
  UIManager,
} from "react-native";
import { SafeAreaView as SafeArea } from "react-native-safe-area-context";
import { OpacityPressable, AnimatedPressable } from "@/components/Pressable";
import { SPRING_CONFIG } from "@/lib/animations";

// Enable layout animations for FlatList
if (UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const ClientDetailScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [client, setClient] = useState<Client | null>(null);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<"draft" | "sent">("draft");

  const fetchData = useCallback(async () => {
    if (!id) return;
    try {
      const { data: clientData, error: clientError } = await supabase
        .from("clients")
        .select("*")
        .eq("id", id)
        .single();

      if (clientError) throw clientError;
      setClient(clientData);

      const { data: quotesData, error: quotesError } =
        await getClientQuotes(id);
      if (quotesError) throw quotesError;
      setQuotes(quotesData || []);
    } catch (error) {
      console.error("Error fetching client data:", error);
      Alert.alert("Error", "Failed to load client details");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData]),
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const filteredQuotes = quotes.filter((q) => q.status === activeTab);

  const handleDeleteQuote = async (quoteId: string) => {
    Alert.alert("Delete Quote", "Are you sure you want to delete this quote?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          const { error } = await deleteQuote(quoteId);
          if (error) {
            Alert.alert("Error", error.message);
          } else {
            setQuotes((prev) => prev.filter((q) => q.id !== quoteId));
          }
        },
      },
    ]);
  };

  const handleEditQuote = (quote: Quote) => {
    router.push({
      pathname: "/newQuoteEdit",
      params: { quoteId: quote.id },
    });
  };

  const handleViewQuote = (quote: Quote) => {
    router.push({
      pathname: "/newQuoteEdit",
      params: { quoteId: quote.id, viewOnly: "true" },
    });
  };

  if (loading) {
    return (
      <SafeArea className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="var(--color-primary)" />
        </View>
      </SafeArea>
    );
  }

  if (!client) {
    return (
      <SafeArea className="flex-1 bg-background">
        <View className="flex-1 items-center justify-center">
          <Icon name="person-circle-outline" size={64} color="var(--color-muted-foreground)" />
          <Text className="mt-3 text-body text-muted-foreground">Client not found</Text>
        </View>
      </SafeArea>
    );
  }

  const draftCount = quotes.filter((q) => q.status === "draft").length;
  const sentCount = quotes.filter((q) => q.status === "sent").length;

  const renderHeader = () => (
    <View className="pb-4">
      {/* Back Button - Fluz style */}
      <View className="flex-row items-center justify-between pb-4 pt-2">
        <OpacityPressable
          onPress={() => router.back()}
          activeOpacity={0.7}
          className="p-2 rounded-full bg-card shadow-sm"
        >
          <Icon name="arrow-back" size={24} color="var(--color-foreground)" />
        </OpacityPressable>
      </View>

      {/* Client Header - Fluz style audience card */}
      <View className="bg-card rounded-2xl p-6 mb-4 border border-border">
        <View className="flex-row items-center">
          <View className="mr-4">
            {client.avatar_url ? (
              <Image
                source={{ uri: client.avatar_url }}
                className="w-18 h-18 rounded-full"
              />
            ) : (
              <View className="w-18 h-18 rounded-full items-center justify-center bg-muted">
                <Text className="text-4xl font-bold text-foreground">
                  {client.name.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
          </View>
          <View className="flex-1">
            <Text className="text-heading text-foreground">{client.name}</Text>
            {client.company && (
              <Text className="text-body text-muted-foreground mt-1">{client.company}</Text>
            )}
          </View>
        </View>
      </View>

      {/* Contact Details - Fluz style comparison panel */}
      <View className="bg-card rounded-2xl mb-4 border border-border">
        <Text className="text-card-heading text-foreground p-5 pb-2">Contact Details</Text>
        {client.phone && (
          <View className="flex-row items-center px-5 py-2 border-t border-border">
            <Icon name="call-outline" size={20} color="var(--color-muted-foreground)" className="w-6 mr-3" />
            <Text className="text-body text-foreground flex-1">{client.phone}</Text>
          </View>
        )}
        {client.email && (
          <View className="flex-row items-center px-5 py-2 border-t border-border">
            <Icon name="mail-outline" size={20} color="var(--color-muted-foreground)" className="w-6 mr-3" />
            <Text className="text-body text-foreground flex-1">{client.email}</Text>
          </View>
        )}
        {client.address && (
          <View className="flex-row items-center px-5 py-2 border-t border-border">
            <Icon name="location-outline" size={20} color="var(--color-muted-foreground)" className="w-6 mr-3" />
            <Text className="text-body text-foreground flex-1">{client.address}</Text>
          </View>
        )}
      </View>

      {/* Quote History Tabs - Fluz style feature capsules */}
      <View className="flex-row gap-3 mb-4">
        <OpacityPressable
          onPress={() => setActiveTab("draft")}
          activeOpacity={0.8}
          className={`flex-1 flex-row items-center justify-center gap-2 py-3 rounded-full ${
            activeTab === "draft" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
          }`}
        >
          <Text className="text-eyebrow">Drafts</Text>
          <View className={`rounded-full px-3 py-0.5 ${
            activeTab === "draft" ? "bg-primary-foreground/20" : "bg-border"
          }`}>
            <Text className="text-xs font-bold">{draftCount}</Text>
          </View>
        </OpacityPressable>
        <OpacityPressable
          onPress={() => setActiveTab("sent")}
          activeOpacity={0.8}
          className={`flex-1 flex-row items-center justify-center gap-2 py-3 rounded-full ${
            activeTab === "sent" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
          }`}
        >
          <Text className="text-eyebrow">Sent</Text>
          <View className={`rounded-full px-3 py-0.5 ${
            activeTab === "sent" ? "bg-primary-foreground/20" : "bg-border"
          }`}>
            <Text className="text-xs font-bold">{sentCount}</Text>
          </View>
        </OpacityPressable>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View className="flex-1 items-center justify-center py-16 px-4">
      <Icon
        name={activeTab === "draft" ? "document-text-outline" : "send-outline"}
        size={48}
        color="var(--color-muted-foreground)"
      />
      <Text className="mt-3 text-body text-muted-foreground text-center">
        No {activeTab === "draft" ? "draft" : "sent"} quotes for this client
      </Text>
    </View>
  );

  const renderItem = ({ item }: { item: Quote }) => (
    <AnimatedPressable
      onPress={() => handleViewQuote(item)}
      springConfig={SPRING_CONFIG.gentle}
      pressScale={0.98}
      className="bg-card rounded-2xl p-4 mb-4 border border-border"
    >
      <View className="flex-row justify-between items-start mb-2">
        <View className="flex-1">
          <Text className="text-card-heading text-foreground">Quote #{item.quote_number}</Text>
          <Text
            className={`mt-1 inline-flex items-center px-3 py-1 rounded-full text-eyebrow ${
              item.status === "sent"
                ? "bg-primary/20 text-primary"
                : "bg-accent/20 text-accent"
            }`}
          >
            {item.status.toUpperCase()}
          </Text>
        </View>
        <Text className="text-stat text-primary">{formatCurrency(item.total)}</Text>
      </View>
      <Text className="text-body text-muted-foreground mb-4">{formatDate(item.date)}</Text>
      <View className="flex-row gap-3">
        <OpacityPressable
          onPress={(e) => {
            e.stopPropagation();
            handleEditQuote(item);
          }}
          activeOpacity={0.8}
          className="flex-1 flex-row items-center justify-center gap-2 py-2.5 rounded-xl border border-border bg-background"
        >
          <Icon name="create-outline" size={20} color="var(--color-primary)" />
          <Text className="text-button text-primary">Edit</Text>
        </OpacityPressable>
        <OpacityPressable
          onPress={(e) => {
            e.stopPropagation();
            handleDeleteQuote(item.id);
          }}
          activeOpacity={0.8}
          className="flex-1 flex-row items-center justify-center gap-2 py-2.5 rounded-xl border border-destructive/30 bg-background"
        >
          <Icon name="trash-outline" size={20} color="var(--color-destructive)" />
          <Text className="text-button text-destructive">Delete</Text>
        </OpacityPressable>
      </View>
    </AnimatedPressable>
  );

  return (
    <SafeArea className="flex-1 bg-background">
      <FlatList
        data={filteredQuotes}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingHorizontal: 6, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["var(--color-primary)"]}
          />
        }
        getItemLayout={(_, index) => ({
          length: 180,
          offset: 180 * index,
          index,
        })}
      />
    </SafeArea>
  );
};

export default ClientDetailScreen;