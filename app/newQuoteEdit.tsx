import NewQuoteEditComponent from "@/components/NewQuoteEdit";
import { useAuth } from "@/context/AuthContext";
import { quoteStorage } from "@/utils/quoteStorage";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Animated,
  BackHandler,
  Easing,
  View
} from "react-native";

const NewQuoteEditScreen = () => {
  const { user } = useAuth();
  const { quoteId } = useLocalSearchParams<{ quoteId?: string }>();
  const isEditing = !!quoteId;
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [initialData, setInitialData] = useState<{
    clientName: string;
    clientEmail: string;
    clientPhone: string;
    clientAddress: string;
    clientId?: string;
    lineItems: any[];
  } | null>(null);

  // Load existing quote data if editing
  useEffect(() => {
    const loadQuote = async () => {
      if (isEditing && quoteId && user) {
        try {
          const quote = await quoteStorage.getById(user.id, quoteId);
          if (quote) {
            setInitialData({
              clientName: quote.clientName || "",
              clientEmail: quote.clientEmail || "",
              clientPhone: quote.clientPhone || "",
              clientAddress: quote.clientAddress || "",
              clientId: quote.clientId,
              lineItems: quote.items.map((item) => ({
                id: Date.now() + Math.random(),
                description: item.description,
                qty: String(item.qty),
                rate: String(item.rate),
                amount: String(item.amount),
              })),
            });
          }
        } catch (error) {
          console.error("Error loading quote:", error);
        }
      }
      setLoading(false);
    };
    loadQuote();
  }, [isEditing, quoteId, user]);

  // Handle hardware back button on Android
  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if (!saved && !loading) {
          Alert.alert(
            "Unsaved Changes",
            "You have unsaved changes. Are you sure you want to go back?",
            [
              { text: "Stay", style: "cancel" },
              { text: "Discard", onPress: () => router.back() },
            ],
          );
          return true; // Prevent default back behavior
        }
        return false; // Allow default back behavior
      },
    );
    return () => subscription.remove();
  }, [saved, loading]);

  // Skeleton Loading Component
  const SkeletonLoader = ({ isEditing }: { isEditing: boolean }) => {
    const pulseAnim = React.useRef(new Animated.Value(0)).current;
    React.useEffect(() => {
      pulseAnim.setValue(0);
      Animated.loop(
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ).start();
      return () => pulseAnim.stopAnimation();
    }, [pulseAnim]);

    const opacity = pulseAnim.interpolate({
      inputRange: [0, 0.5, 1],
      outputRange: [0.4, 0.8, 0.4],
    });

    // When editing an existing quote, client details are already saved and will be shown
    // When creating a new quote, client details are hidden until user selects a client
    const showClientInputs = isEditing;

    // Render client details section based on editing state
    const renderClientDetails = () => {
      if (showClientInputs) {
        return (
          // Client SELECTED state - 4 input fields skeleton
          <View className="flex gap-3" key="selected">
            {/* Client Name input - border border-border rounded-2xl p-3 bg-white */}
            <Animated.View
              style={[{ height: 56, borderRadius: 32 }, { opacity }]}
              className="bg-muted border border-border rounded-2xl"
            />
            {/* Email input */}
            <Animated.View
              style={[{ height: 56, borderRadius: 32 }, { opacity }]}
              className="bg-muted border border-border rounded-2xl"
            />
            {/* Phone input */}
            <Animated.View
              style={[{ height: 56, borderRadius: 32 }, { opacity }]}
              className="bg-muted border border-border rounded-2xl"
            />
            {/* Address input - multiline, taller */}
            <Animated.View
              style={[{ height: 100, borderRadius: 32 }, { opacity }]}
              className="bg-muted border border-border rounded-2xl"
            />
          </View>
        );
      }
      return (
        // Client NOT SELECTED state - exact match py-8 px-4
        <View className="flex items-center justify-center py-8 px-4" key="not-selected">
          {/* person-add-outline icon - size 48 */}
          <Animated.View
            style={[
              { width: 48, height: 48, borderRadius: 24 },
              { opacity },
            ]}
            className="bg-muted"
          />
          {/* First line of text - mt-3 px-6 */}
          <Animated.View
            style={[
              { width: "85%", height: 16, borderRadius: 4, marginTop: 12 },
              { opacity },
            ]}
            className="bg-muted"
          />
          {/* Second line of text - implicit mt-2 */}
          <Animated.View
            style={[
              { width: "90%", height: 16, borderRadius: 4, marginTop: 8 },
              { opacity },
            ]}
            className="bg-muted"
          />
        </View>
      );
    };

    return (
      <View className="bg-background h-full" style={{ flex: 1 }}>
        {/* Header with Back Button - exact match */}
        <View className="flex-row items-center justify-between p-4 px-4">
          {/* Back button - 40x40 rounded-full bg-white shadow-sm */}
          <Animated.View
            style={[{ width: 40, height: 40, borderRadius: 50 }, { opacity }]}
            className="bg-white shadow-sm"
          />
          {/* Centered title - flex-1 text-center */}
          <Animated.View
            style={[{ width: "45%", height: 28, borderRadius: 4 }, { opacity }]}
            className="bg-muted flex-1"
          />
          {/* Empty space - w-10 = 40px */}
          <Animated.View
            style={[{ width: 40, height: 40 }, { opacity }]}
            className="bg-transparent"
          />
        </View>

        {/* Scrollable Content - exact match */}
        <View style={{ flex: 1 }}>
          {/* Client Details Section - exact match */}
          <View className="w-full bg-white p-4 mt-4 flex gap-4 rounded-3xl px-4">
            {/* Section header row */}
            <View className="flex-row w-full items-center justify-between">
              <View className="flex-row items-center gap-2">
                {/* Bullet list icon - size-5 = 20x20 */}
                <Animated.View
                  style={[
                    { width: 20, height: 20, borderRadius: 4 },
                    { opacity },
                  ]}
                  className="bg-muted"
                />
                {/* "Client Details" text - text-lg = ~22px height */}
                <Animated.View
                  style={[
                    { width: 110, height: 24, borderRadius: 4 },
                    { opacity },
                  ]}
                  className="bg-muted"
                />
              </View>
              {/* Select Client button - px-3 py-1.5 rounded-xl */}
              <Animated.View
                style={[
                  { width: 130, height: 32, borderRadius: 16 },
                  { opacity },
                ]}
                className="bg-muted"
              />
            </View>

            {renderClientDetails()}
          </View>

          {/* Line Items Section - exact match */}
          <View className="w-full bg-primary-foreground p-2 mt-3 flex gap-3 rounded-3xl">
            {/* Section header */}
            <View className="flex-row w-full items-center pl-4">
              <Animated.View
                style={[
                  { width: 20, height: 20, borderRadius: 4 },
                  { opacity },
                ]}
                className="bg-muted"
              />
              <Animated.View
                style={[
                  { width: 80, height: 24, borderRadius: 4, marginLeft: 8 },
                  { opacity },
                ]}
                className="bg-muted"
              />
            </View>

            <View className="px-2 pb-4 flex gap-3">
              {/* 1 line item skeleton - exact match LineItem structure */}
              <Animated.View
                style={[{ opacity }]}
                className="w-full bg-background p-3 flex gap-2 rounded-xl border border-border"
              >
                {/* LineItem header: "Item N" + trash button */}
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-2">
                    {/* "Item 1" text - text-sm */}
                    <Animated.View
                      style={[
                        { width: 55, height: 16, borderRadius: 4 },
                        { opacity },
                      ]}
                      className="bg-muted"
                    />
                  </View>
                  {/* Trash button - p-2 rounded-full = 40x40 */}
                  <Animated.View
                    style={[
                      { width: 40, height: 40, borderRadius: 50 },
                      { opacity },
                    ]}
                    className="bg-muted"
                  />
                </View>

                {/* Description input - border border-border rounded-xl p-3 bg-white */}
                <Animated.View
                  style={[{ height: 48, borderRadius: 20 }, { opacity }]}
                  className="bg-muted border border-border rounded-xl"
                />

                {/* Qty/Rate/Amount row - flex-row gap-2 */}
                <View className="flex-row gap-2">
                  {/* Qty - flex-1 */}
                  <Animated.View
                    style={[
                      { flex: 1, height: 48, borderRadius: 20 },
                      { opacity },
                    ]}
                    className="bg-muted border border-border rounded-xl"
                  />
                  {/* Rate - flex-1 */}
                  <Animated.View
                    style={[
                      { flex: 1, height: 48, borderRadius: 20 },
                      { opacity },
                    ]}
                    className="bg-muted border border-border rounded-xl"
                  />
                  {/* Amount - flex-1 */}
                  <Animated.View
                    style={[
                      { flex: 1, height: 48, borderRadius: 20 },
                      { opacity },
                    ]}
                    className="bg-muted border border-border rounded-xl"
                  />
                </View>
              </Animated.View>
            </View>

            {/* Add Button - exact match: w-full p-3 rounded-xl mt-2 with dashed border */}
            <Animated.View
              style={[{ height: 56, borderRadius: 20 }, { opacity }]}
              className="bg-muted border-2 border-dashed border-accent-foreground rounded-xl"
            />
          </View>

          {/* Total Quote Card - exact match */}
          <View className="w-full bg-primary-foreground p-4 mt-3 mb-8 flex gap-3 rounded-3xl border border-primary">
            {/* "Quote Total" header */}
            <View className="flex-row items-center justify-between">
              <Animated.View
                style={[
                  { width: 110, height: 28, borderRadius: 4 },
                  { opacity },
                ]}
                className="bg-muted"
              />
            </View>

            <View className="flex gap-2">
              {/* Subtotal row - p-2 bg-background rounded-xl */}
              <Animated.View
                style={[{ height: 52, borderRadius: 20 }, { opacity }]}
                className="bg-muted"
              />
              {/* Total row - p-2 bg-background rounded-xl border-t */}
              <Animated.View
                style={[{ height: 56, borderRadius: 20 }, { opacity }]}
                className="bg-muted"
              />
            </View>

            {/* Action Buttons - flex-row gap-3 mt-4 */}
            <View className="flex-row gap-3 mt-4">
              {/* Save Draft - flex-1 p-3 rounded-xl */}
              <Animated.View
                style={[{ flex: 1, height: 56, borderRadius: 20 }, { opacity }]}
                className="bg-muted"
              />
              {/* Send Quote - flex-1 p-3 rounded-xl */}
              <Animated.View
                style={[{ flex: 1, height: 56, borderRadius: 20 }, { opacity }]}
                className="bg-muted"
              />
            </View>
          </View>
        </View>
      </View>
    );
  };

  if (loading) {
    return <SkeletonLoader isEditing={isEditing} />;
  }

  return (
    <View className="bg-background h-full" style={{ flex: 1 }}>
      <NewQuoteEditComponent
        initialData={initialData}
        onSaveDraft={async (
          lineItems: any[],
          totalAmount: number,
          clientDetails: any,
        ) => {
          if (!user) {
            Alert.alert("Error", "Please log in to save quotes");
            return;
          }

          const validItems = lineItems.filter((item) => item.qty && item.rate);
          if (validItems.length === 0) {
            Alert.alert(
              "Missing Information",
              "Please add at least one line item with quantity and rate.",
            );
            return;
          }

          const items = validItems.map((item) => ({
            description: item.description || "Line Item",
            qty: parseFloat(item.qty) || 0,
            rate: parseFloat(item.rate) || 0,
            amount: parseFloat(item.amount) || 0,
          }));

          const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
          const quoteNumber =
            isEditing && quoteId
              ? (await quoteStorage.getById(user.id, quoteId))?.quoteNumber ||
                `QT-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`
              : `QT-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
          const date = new Date().toLocaleDateString("en-IN", {
            year: "numeric",
            month: "long",
            day: "numeric",
          });

          // Client details are now managed in the component state
          // The component validates client name before calling this handler
          const quoteData = {
            quoteNumber,
            date,
            clientName: clientDetails.clientName,
            clientEmail: clientDetails.clientEmail,
            clientPhone: clientDetails.clientPhone,
            clientAddress: clientDetails.clientAddress,
            items,
            subtotal,
            total: subtotal,
            companyName: "Kuotation",
            companyEmail: "hello@kuotation.app",
            companyPhone: "+1 (555) 000-0000",
            companyAddress: "123 Business Ave, Suite 100, New York, NY 10001",
          };

          try {
            if (isEditing && quoteId) {
              await quoteStorage.update(user.id, quoteId, {
                ...quoteData,
                updatedAt: Date.now(),
              });
            } else {
              await quoteStorage.save(user.id, quoteData);
            }
            setSaved(true);
            Alert.alert("Success", "Quotation saved!");
            router.back();
          } catch (error) {
            console.error("Error saving quote:", error);
            Alert.alert("Error", "Failed to save quotation. Please try again.");
          }
        }}
      />
    </View>
  );
};

export default NewQuoteEditScreen;
