import ClientCard from "@/components/ClientCard";
import ContactPicker from "@/components/ContactPicker";
import { AnimatedPressable } from "@/components/Pressable";
import { useAuth } from "@/context/AuthContext";
import { SPRING_CONFIG } from "@/lib/animations";
import { Client, clientStorage } from "@/utils/clientStorage";
import Icon from "@react-native-vector-icons/ionicons";
import React, { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  ScrollView,
  Text,
  TextInput,
  UIManager,
  View,
} from "react-native";

// Enable layout animations for FlatList
if (UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const ClientsScreen = () => {
  const { user } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showContactPicker, setShowContactPicker] = useState(false);

  const loadClients = async () => {
    if (!user) return;
    try {
      const savedClients = await clientStorage.getAll(user.id);
      setClients(savedClients);
    } catch (error) {
      console.error("Error loading clients:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClients();
  }, [user]);

  const handleAddFromContacts = () => {
    setShowContactPicker(true);
  };

  const handleContactSelect = async (contact: any) => {
    if (!user) return;
    try {
      const newClient = await clientStorage.save(user.id, {
        name: contact.name,
        email: contact.emailAddresses?.[0]?.email,
        phone: contact.phoneNumbers?.[0]?.number,
        company: contact.company,
        avatar: contact.image,
      });
      setClients([newClient, ...clients]);
      Alert.alert("Success", `${contact.name} added as a client!`);
    } catch (error) {
      console.error("Error adding client:", error);
      Alert.alert("Error", "Failed to add client");
    }
  };

  const handleDeleteClient = async (client: Client) => {
    Alert.alert(
      "Delete Client",
      `Are you sure you want to delete ${client.name}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            if (user) {
              await clientStorage.delete(user.id, client.id);
              loadClients();
            }
          },
        },
      ],
    );
  };

  const filteredClients = clients.filter(
    (client) =>
      client.name.toLowerCase().includes(search.toLowerCase()) ||
      client.email?.toLowerCase().includes(search.toLowerCase()) ||
      client.phone?.includes(search) ||
      client.company?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <View className="flex-1 bg-background">
      {/* Header - Fluz style compact navigation */}
      <View className=" px-4 py-4 flex-row items-center justify-between mt-10">
        <Text className="text-heading text-muted-foreground">Clients</Text>
        <AnimatedPressable
          onPress={handleAddFromContacts}
          springConfig={SPRING_CONFIG.gentle}
          className="flex-row items-center gap-2 bg-primary px-4 py-2 rounded-full"
        >
          <Icon name="person-add-outline" size={16} color="var(--color-primary-foreground)" />
          <Text className="text-md text-primary-foreground w-fit">Add Contact</Text>
        </AnimatedPressable>
      </View>

      {/* Search - Fluz style search capsule */}
      <View className="px-4 py-2 mb-3">
        <View className="relative">
          <Icon
            name="search"
            size={20}
            color="var(--color-muted-foreground)"
            className="absolute left-3 top-1/2 -translate-y-1/2"
          />
          <TextInput
            placeholder="Search clients..."
            value={search}
            onChangeText={setSearch}
            className="w-full pl-10 pr-4 py-3 bg-muted border border-border text-foreground rounded-full placeholder:text-muted-foreground"
          />
        </View>
      </View>

      {/* Client List */}
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-body text-muted-foreground">
            Loading clients...
          </Text>
        </View>
      ) : filteredClients.length === 0 ? (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 120 }}
        >
          <View
            className="flex-1 items-center justify-center px-8"
            style={{ minHeight: 350 }}
          >
            <View className="w-20 h-20 rounded-full bg-muted items-center justify-center mb-5">
              <Icon name="people-outline" size={28} color="var(--color-foreground)" />
            </View>
            <Text className="text-heading-lg text-foreground text-center mb-2">
              {search ? "No matching clients" : "No Clients Yet"}
            </Text>
            <Text className="text-body text-muted-foreground text-center mb-8 px-4">
              {search
                ? "Try a different search term"
                : "Add clients from your contacts to get started"}
            </Text>
            {!search && (
              <AnimatedPressable
                onPress={handleAddFromContacts}
                springConfig={SPRING_CONFIG.gentle}
                className="bg-accent text-accent-foreground px-6 py-3 rounded-full"
              >
                <Text className="text-button">Add from Contacts</Text>
              </AnimatedPressable>
            )}
          </View>
        </ScrollView>
      ) : (
        <FlatList
          data={filteredClients}
          renderItem={({ item }) => (
            <ClientCard
              client={item}
              onDelete={() => handleDeleteClient(item)}
            />
          )}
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

      {/* Contact Picker Modal */}
      <ContactPicker
        visible={showContactPicker}
        onClose={() => setShowContactPicker(false)}
        onSelect={handleContactSelect}
      />
    </View>
  );
};

export default ClientsScreen;