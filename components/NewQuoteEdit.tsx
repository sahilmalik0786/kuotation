import item from "@/assets/Icons/Bullet List.png";
import { useAuth } from "@/context/AuthContext";
import { Client, clientStorage } from "@/utils/clientStorage";
import {
  generateQuotePDF,
  QuoteData,
  QuoteItem,
} from "@/utils/generateQuotePDF";
import { quoteStorage } from "@/utils/quoteStorage";
import Icon from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import * as Sharing from "expo-sharing";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  ToastAndroid,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import LineItem from "./LineItem";

interface LineItemData {
  id: number;
  qty: string;
  rate: string;
  amount: string;
  description: string;
}

interface InitialQuoteData {
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  clientAddress: string;
  lineItems: LineItemData[];
  clientId?: string;
}

interface NewQuoteEditProps {
  initialData?: InitialQuoteData | null;
  onSaveDraft: (
    lineItems: LineItemData[],
    totalAmount: number,
    clientDetails: {
      clientName: string;
      clientEmail: string;
      clientPhone: string;
      clientAddress: string;
      clientId?: string;
    },
  ) => Promise<void>;
}

const NewQuoteEdit = ({ initialData, onSaveDraft }: NewQuoteEditProps) => {
  const { user } = useAuth();
  const [lineItems, setLineItems] = useState<LineItemData[]>([
    { id: Date.now(), qty: "", rate: "", amount: "", description: "" },
  ]);
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [clientSelected, setClientSelected] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);

  // Select Client Modal State (for filling client details)
  const [showClientPicker, setShowClientPicker] = useState(false);
  const [savedClients, setSavedClients] = useState<Client[]>([]);
  const [loadingClients, setLoadingClients] = useState(true);
  const [generatingPDF, setGeneratingPDF] = useState(false);

  // Load initial data when editing
  useEffect(() => {
    if (initialData) {
      setClientName(initialData.clientName);
      setClientEmail(initialData.clientEmail);
      setClientPhone(initialData.clientPhone);
      setClientAddress(initialData.clientAddress);
      // If we have initial client data, consider client as selected
      if (
        initialData.clientName ||
        initialData.clientEmail ||
        initialData.clientPhone ||
        initialData.clientAddress
      ) {
        setClientSelected(true);
      }
      if (initialData.clientId) {
        setSelectedClientId(initialData.clientId);
      }
      if (initialData.lineItems.length > 0) {
        setLineItems(
          initialData.lineItems.map((item, index) => ({
            ...item,
            id: Date.now() + index,
          })),
        );
      }
    }
  }, [initialData]);

  // Load saved clients
  const loadClients = useCallback(async () => {
    if (!user) return;
    try {
      setLoadingClients(true);
      const clients = await clientStorage.getAll(user.id);
      setSavedClients(clients);
    } catch (error) {
      console.error("Error loading clients:", error);
    } finally {
      setLoadingClients(false);
    }
  }, [user]);

  useEffect(() => {
    loadClients();
  }, [loadClients]);

  const addLineItem = () => {
    setLineItems([
      ...lineItems,
      {
        id: Date.now() + lineItems.length,
        qty: "",
        rate: "",
        amount: "",
        description: "",
      },
    ]);
  };

  const removeLineItem = (index: number) => {
    if (lineItems.length <= 1) return;
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const handleLineItemChange = (
    index: number,
    field: "qty" | "rate" | "amount" | "description",
    value: string,
  ) => {
    setLineItems((prev) => {
      const newItems = [...prev];
      if (field === "qty" || field === "rate") {
        const qty =
          field === "qty"
            ? parseFloat(value) || 0
            : parseFloat(newItems[index].qty) || 0;
        const rate =
          field === "rate"
            ? parseFloat(value) || 0
            : parseFloat(newItems[index].rate) || 0;
        const amount = qty * rate;
        newItems[index] = {
          ...newItems[index],
          [field]: value,
          amount: amount.toFixed(2),
        };
      } else {
        newItems[index] = { ...newItems[index], [field]: value };
      }
      return newItems;
    });
  };

  const totalAmount = useMemo(() => {
    return lineItems.reduce(
      (sum, item) => sum + (parseFloat(item.amount) || 0),
      0,
    );
  }, [lineItems]);

  const handleSaveDraft = async () => {
    if (!clientName.trim()) {
      Alert.alert(
        "Missing Information",
        "Please enter client name before saving.",
      );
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

    await onSaveDraft(lineItems, totalAmount, {
      clientName,
      clientEmail,
      clientPhone,
      clientAddress,
      clientId: selectedClientId || undefined,
    });
  };

  // Handle Send Quote - use share sheet directly with current client details
  const handleSendQuote = async () => {
    if (!clientName.trim()) {
      Alert.alert(
        "Missing Information",
        "Please enter client name before sending.",
      );
      return;
    }

    if (!user) {
      Alert.alert("Error", "Please log in to send quotes.");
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

    setGeneratingPDF(true);

    try {
      const items: QuoteItem[] = validItems.map((item) => ({
        description: item.description || "Line Item",
        qty: parseFloat(item.qty) || 0,
        rate: parseFloat(item.rate) || 0,
        amount: parseFloat(item.amount) || 0,
      }));

      const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
      const quoteNumber = `QT-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
      const date = new Date().toLocaleDateString("en-IN", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      // Save quote to database with "sent" status
      const quoteToSave = {
        quoteNumber,
        date,
        clientName,
        clientEmail,
        clientPhone,
        clientAddress,
        clientId: selectedClientId || undefined,
        items,
        subtotal,
        total: subtotal,
        companyName: "Kuotation",
        companyEmail: "hello@kuotation.app",
        companyPhone: "+1 (555) 000-0000",
        companyAddress: "123 Business Ave, Suite 100, New York, NY 10001",
        status: "sent" as const,
      };

      const savedQuote = await quoteStorage.save(user.id, quoteToSave);
      console.log("Quote saved with sent status:", savedQuote.id);

      // Generate PDF (QuoteData doesn't include status)
      const quoteData: QuoteData = {
        quoteNumber: quoteToSave.quoteNumber,
        date: quoteToSave.date,
        clientName: quoteToSave.clientName,
        clientEmail: quoteToSave.clientEmail,
        clientPhone: quoteToSave.clientPhone,
        clientAddress: quoteToSave.clientAddress,
        items: quoteToSave.items,
        subtotal: quoteToSave.subtotal,
        total: quoteToSave.total,
        companyName: quoteToSave.companyName,
        companyEmail: quoteToSave.companyEmail,
        companyPhone: quoteToSave.companyPhone,
        companyAddress: quoteToSave.companyAddress,
      };
      const pdfUri = await generateQuotePDF(quoteData);
      console.log("PDF generated at:", pdfUri);

      // Open system share sheet - PDF auto-attaches when user selects WhatsApp
      await Sharing.shareAsync(pdfUri, {
        mimeType: "application/pdf",
        dialogTitle: `Send Quote to ${clientName}`,
        UTI: "com.adobe.pdf",
      });

      // Navigate back to quotes screen after successful send
      router.back();

      if (Platform.OS === "android") {
        ToastAndroid.show("Quote sent successfully!", ToastAndroid.SHORT);
      }
    } catch (error) {
      console.error("Error sending quote:", error);
      Alert.alert("Error", "Failed to send the quote. Please try again.");
    } finally {
      setGeneratingPDF(false);
    }
  };

  // Fill client details from selected client
  const handleClientSelect = (client: Client) => {
    setClientName(client.name);
    setClientEmail(client.email || "");
    setClientPhone(client.phone || "");
    setClientAddress(client.address || "");
    setSelectedClientId(client.id);
    setClientSelected(true);
    setShowClientPicker(false);
  };

  return (
    <SafeAreaView style={{ flex: 1 }} className="bg-background">
      {/* Header with Back Button */}
      <View className="flex-row items-center justify-between p-4 px-4">
        <TouchableOpacity
          onPress={() => router.back()}
          className="p-2 rounded-full bg-card shadow-sm"
          activeOpacity={0.7}
        >
          <Icon name="arrow-back" size={24} color="var(--color-foreground)" />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-foreground flex-1 text-center">
          {initialData ? "Edit Quote" : "New Quote"}
        </Text>
        <View className="w-10" />
      </View>

      {/* Scrollable Content */}
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Client Details Section */}
        <View className="w-full bg-card p-4 mt-4 flex gap-4 rounded-3xl px-4">
          <View className="flex-row w-full items-center justify-between">
            <View className="flex-row items-center">
              <Image source={item} resizeMode="contain" className="size-5 " />
              <Text className="text-lg ml-2"> Client Details </Text>
            </View>
            {/* Select Client Button */}
            <TouchableOpacity
              onPress={() => setShowClientPicker(true)}
              disabled={loadingClients}
              className="flex-row items-center gap-1 px-3 py-1.5 bg-primary/10 rounded-xl active-opacity-80"
            >
              <Icon name="people-outline" size={16} color="var(--color-primary)" />
              <Text className="text-sm font-medium text-primary">
                Select Client
              </Text>
            </TouchableOpacity>
          </View>
          {clientSelected && (
            <View className="flex gap-3">
              <TextInput
                placeholder="Client Name *"
                value={clientName}
                onChangeText={setClientName}
                className="border border-border rounded-2xl p-3 bg-background"
              />
              <TextInput
                placeholder="Email"
                value={clientEmail}
                onChangeText={setClientEmail}
                className="border border-border rounded-2xl p-3 bg-background"
                keyboardType="email-address"
              />
              <TextInput
                placeholder="Phone"
                value={clientPhone}
                onChangeText={setClientPhone}
                className="border border-border rounded-2xl p-3 bg-background"
                keyboardType="phone-pad"
              />
              <TextInput
                placeholder="Address"
                value={clientAddress}
                onChangeText={setClientAddress}
                className="border border-border rounded-2xl p-3 bg-background"
                multiline
                numberOfLines={2}
              />
            </View>
          )}
          {!clientSelected && (
            <View className="flex items-center justify-center py-8 px-4">
              <Icon name="person-add-outline" size={48} color="var(--color-muted-foreground)" />
              <Text className="text-center text-muted-foreground mt-3 px-6">
                Tap "Select Client" to choose from your saved clients and
                auto-fill details
              </Text>
            </View>
          )}
        </View>

        {/* Line Items Section */}
        <View className="w-full bg-card p-2 mt-3 flex gap-3 rounded-3xl ">
          <View className="flex-row w-full items-center pl-4">
            <Image source={item} resizeMode="contain" className="size-5 " />
            <Text className="text-lg"> Line Items </Text>
          </View>

          <View className="px-2 pb-4 flex gap-3">
            {lineItems.map((item, index) => (
              <LineItem
                key={item.id}
                index={index}
                onRemove={removeLineItem}
                onChange={handleLineItemChange}
                qty={item.qty}
                rate={item.rate}
                amount={item.amount}
                description={item.description}
              />
            ))}
          </View>

          {/* Add Button */}
          <TouchableOpacity
            onPress={addLineItem}
            className="w-10/12 flex-row items-center self-center justify-center gap-2 p-3 bg-accent/10 border-2 border-dashed border-accent rounded-xl mt-2"
            activeOpacity={0.8}
          >
            {/* <Image source={addIcon} resizeMode="contain" className="size-5" /> */}
            <Icon name="add-circle-outline" size={18} color="var(--color-accent)" />
            <Text className="text-lg font-medium text-muted-foreground">
              Add Line Item
            </Text>
          </TouchableOpacity>
        </View>

        {/* Total Quote Card */}
        <View className="w-full bg-card p-4 mt-3 mb-8 flex gap-3 rounded-3xl border border-border">
          <View className="flex-row items-center justify-between">
            <Text className="text-xl font-bold text-muted-foreground w-full">
              Quote Total
            </Text>
          </View>

          <View className="flex gap-2">
            <View className="flex-row justify-between items-center p-2 bg-background rounded-xl">
              <Text className="text-lg text-foreground">Subtotal</Text>
              <Text className="text-lg font-semibold text-foreground">
                ₹{totalAmount.toFixed(2)}
              </Text>
            </View>

            <View className="flex-row justify-between items-center p-2 bg-background rounded-xl border border-border">
              <Text className="text-xl font-bold text-muted-foreground">
                Total
              </Text>
              <Text className="text-xl font-bold text-muted-foreground">
                ₹{totalAmount.toFixed(2)}
              </Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View className="flex-row gap-3 mt-4">
            <TouchableOpacity
              onPress={handleSaveDraft}
              className="flex-1 flex-row items-center justify-center gap-2 p-3 bg-accent rounded-xl active-opacity-80 border border-border"
            >
              <Text className="text-lg font-semibold text-accent-foreground">
                Save Draft
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSendQuote}
              disabled={generatingPDF}
              className="flex-1 flex-row items-center justify-center gap-2 p-3 bg-primary rounded-xl active-opacity-80"
            >
              {generatingPDF ? (
                <ActivityIndicator size="small" color="var(--color-primary-foreground)" />
              ) : (
                <>
                  <Icon name="send-outline" size={20} color="var(--color-primary-foreground)" />
                  <Text className="text-lg font-semibold text-primary-foreground">
                    Send Quote
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Select Client Modal */}
      <Modal
        visible={showClientPicker}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowClientPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Client</Text>
              <TouchableOpacity onPress={() => setShowClientPicker(false)}>
                <Icon name="close" size={28} color="var(--color-foreground)" />
              </TouchableOpacity>
            </View>

            {loadingClients ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="var(--color-primary)" />
                <Text style={styles.loadingText}>Loading clients...</Text>
              </View>
            ) : savedClients.length === 0 ? (
              <View style={styles.emptyState}>
                <Icon
                  name="person-add-outline"
                  size={64}
                  color="var(--color-muted-foreground)"
                  style={styles.emptyIcon}
                />
                <Text style={styles.emptyTitle}>No Clients Saved</Text>
                <Text style={styles.emptyMessage}>
                  Add clients from your contacts to quickly fill client details.
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setShowClientPicker(false);
                    router.push("/clients");
                  }}
                  style={styles.addClientButton}
                >
                  <Text style={styles.addClientButtonText}>Add Client</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.clientList}>
                {savedClients.map((client) => (
                  <TouchableOpacity
                    key={client.id}
                    onPress={() => handleClientSelect(client)}
                    style={styles.clientItem}
                    activeOpacity={0.7}
                  >
                    <View style={styles.clientAvatar}>
                      {client.avatar ? (
                        <Image
                          source={{ uri: client.avatar }}
                          style={styles.avatarImage}
                          resizeMode="cover"
                        />
                      ) : (
                        <Text style={styles.avatarInitial}>
                          {client.name.charAt(0).toUpperCase()}
                        </Text>
                      )}
                    </View>
                    <View style={styles.clientInfo}>
                      <Text style={styles.clientName}>{client.name}</Text>
                      {client.company && (
                        <Text style={styles.clientCompany}>
                          {client.company}
                        </Text>
                      )}
                      <View style={styles.clientDetails}>
                        {client.phone && (
                          <View style={styles.detailRow}>
                            <Icon
                              name="call-outline"
                              size={14}
                              color="var(--color-muted-foreground)"
                            />
                            <Text style={styles.clientDetail}>
                              {client.phone}
                            </Text>
                          </View>
                        )}
                        {client.email && (
                          <View style={styles.detailRow}>
                            <Icon
                              name="mail-outline"
                              size={14}
                              color="var(--color-muted-foreground)"
                            />
                            <Text style={styles.clientDetail}>
                              {client.email}
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>
                    <Icon name="chevron-forward" size={24} color="var(--color-muted-foreground)" />
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    padding: 20,
  },
  modalContainer: {
    backgroundColor: "var(--color-background)",
    borderRadius: 20,
    maxHeight: "85%",
    width: "100%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "var(--color-border)",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "var(--color-foreground)",
  },
  loadingContainer: {
    padding: 40,
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    color: "var(--color-muted-foreground)",
    fontSize: 16,
  },
  emptyState: {
    padding: 40,
    alignItems: "center",
  },
  emptyIcon: {
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "var(--color-foreground)",
    marginBottom: 8,
    textAlign: "center",
  },
  emptyMessage: {
    color: "var(--color-muted-foreground)",
    textAlign: "center",
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  addClientButton: {
    backgroundColor: "var(--color-primary)",
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  addClientButtonText: {
    color: "var(--color-primary-foreground)",
    fontWeight: "600",
    fontSize: 16,
  },
  clientList: {
    maxHeight: 400,
  },
  clientItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    padding: 16,
    backgroundColor: "var(--color-card)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "var(--color-border)",
    marginBottom: 12,
  },
  clientAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "var(--color-muted)",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  avatarInitial: {
    fontSize: 18,
    fontWeight: "700",
    color: "var(--color-primary)",
  },
  clientInfo: {
    flex: 1,
    minWidth: 0,
  },
  clientName: {
    fontSize: 16,
    fontWeight: "600",
    color: "var(--color-foreground)",
  },
  clientCompany: {
    fontSize: 13,
    color: "var(--color-muted-foreground)",
    marginTop: 2,
  },
  clientDetails: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 6,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  clientDetail: {
    fontSize: 13,
    color: "var(--color-muted-foreground)",
  },
});

export default NewQuoteEdit;