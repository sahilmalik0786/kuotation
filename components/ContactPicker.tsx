import Icon from "@react-native-vector-icons/ionicons";
import {
  Contact,
  ContactQueryOptions,
  ContactsSortOrder,
  getPermissionsAsync,
  requestPermissionsAsync,
} from "expo-contacts";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { OpacityPressable } from "./Pressable";

interface ContactData {
  id: string;
  name: string;
  phoneNumbers?: { number: string }[];
  emailAddresses?: { email: string }[];
  company?: string;
  image?: string;
}

interface ContactPickerProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (contact: ContactData) => void;
}

const ContactPicker = ({ visible, onClose, onSelect }: ContactPickerProps) => {
  const [contacts, setContacts] = useState<ContactData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [permissionDenied, setPermissionDenied] = useState(false);

  useEffect(() => {
    if (visible) {
      loadContacts();
    }
  }, [visible]);

  const loadContacts = async () => {
    try {
      setLoading(true);
      setPermissionDenied(false);

      // Check permissions first
      const { status: currentStatus } = await getPermissionsAsync();
      let status = currentStatus;

      if (status !== "granted") {
        const { status: newStatus } = await requestPermissionsAsync();
        status = newStatus;
      }

      if (status !== "granted") {
        setPermissionDenied(true);
        setLoading(false);
        return;
      }

      // Use new class-based API
      const options: ContactQueryOptions = {
        sortOrder: ContactsSortOrder.GivenName,
      };
      const contactList = await Contact.getAll(options);

      console.log(`Loaded ${contactList.length} contacts from device`);

      // Fetch details for each contact using async methods
      const validContacts: ContactData[] = [];
      for (const contact of contactList) {
        try {
          // Get the details we need
          const [fullName, phones, emails, company, image, thumbnail] =
            await Promise.all([
              contact.getFullName(),
              contact.getPhones(),
              contact.getEmails(),
              contact.getCompany(),
              contact.getImage(),
              contact.getThumbnail(),
            ]);

          if (fullName && fullName.trim()) {
            validContacts.push({
              id: contact.id,
              name: fullName,
              phoneNumbers:
                phones
                  ?.map((p) => ({ number: p.number || "" }))
                  .filter((p) => p.number) || [],
              emailAddresses:
                emails
                  ?.map((e) => ({ email: e.address || "" }))
                  .filter((e) => e.email) || [],
              company: company || undefined,
              image: image || thumbnail || undefined,
            });
          }
        } catch (err) {
          console.warn(
            `Failed to load details for contact ${contact.id}:`,
            err,
          );
        }
      }

      console.log(`Valid contacts with names: ${validContacts.length}`);
      setContacts(validContacts);
    } catch (error) {
      console.error("Error loading contacts:", error);
      Alert.alert("Error", "Failed to load contacts");
    } finally {
      setLoading(false);
    }
  };

  const filteredContacts = contacts.filter(
    (contact) =>
      contact.name.toLowerCase().includes(search.toLowerCase()) ||
      contact.phoneNumbers?.some((p) => p.number.includes(search)) ||
      contact.emailAddresses?.some((e) =>
        e.email.toLowerCase().includes(search.toLowerCase()),
      ),
  );

  const formatPhone = (phone: string) => {
    const cleaned = phone.replace(/\D/g, "");
    if (cleaned.length === 10) {
      return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    }
    return phone;
  };

  const renderContact = ({ item }: { item: ContactData }) => (
    <OpacityPressable
      onPress={() => {
        onSelect(item);
        onClose();
      }}
      activeOpacity={0.7}
      className="flex-row items-center gap-4 p-4 border-b border-border"
    >
      <View className="w-12 h-12 rounded-full items-center justify-center bg-muted">
        {item.image ? (
          <Image
            source={{ uri: item.image }}
            className="w-12 h-12 rounded-full"
            resizeMode="cover"
          />
        ) : (
          <Text className="text-lg font-bold text-foreground">
            {item.name.charAt(0).toUpperCase()}
          </Text>
        )}
      </View>
      <View className="flex-1 min-w-0">
        <Text className="text-body text-foreground truncate">{item.name}</Text>
        {item.company && (
          <Text className="text-eyebrow text-muted-foreground truncate">
            {item.company}
          </Text>
        )}
        <View className="flex-row gap-3 mt-1">
          {item.phoneNumbers && item.phoneNumbers.length > 0 && (
            <View className="flex-row items-center gap-1">
              <Icon
                name="call-outline"
                size={14}
                color="var(--color-muted-foreground)"
              />
              <Text className="text-eyebrow text-muted-foreground">
                {formatPhone(item.phoneNumbers[0].number)}
              </Text>
            </View>
          )}
          {item.emailAddresses && item.emailAddresses.length > 0 && (
            <View className="flex-row items-center gap-1">
              <Icon
                name="mail-outline"
                size={14}
                color="var(--color-muted-foreground)"
              />
              <Text className="text-eyebrow text-muted-foreground truncate">
                {item.emailAddresses[0].email}
              </Text>
            </View>
          )}
        </View>
      </View>
      <Icon
        name="chevron-forward"
        size={20}
        color="var(--color-muted-foreground)"
      />
    </OpacityPressable>
  );

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-center p-4">
        <SafeAreaView className="bg-background rounded-2xl flex-1 max-h-[90%] overflow-hidden">
          {/* Header - Fluz style */}
          <View className="flex-row items-center justify-between p-4 border-b border-border bg-background rounded-t-2xl">
            <OpacityPressable
              onPress={onClose}
              activeOpacity={0.7}
              className="p-2"
            >
              <Icon name="close" size={28} color="var(--color-foreground)" />
            </OpacityPressable>
            <Text className="text-heading text-foreground text-center flex-1">
              Select Contact
            </Text>
            <View className="w-12" />
          </View>

          {/* Search - Fluz style search capsule */}
          <View className="p-4 border-b border-border bg-background">
            <View className="relative">
              <Icon
                name="search"
                size={20}
                color="var(--color-muted-foreground)"
                className="absolute left-3 top-1/2 -translate-y-1/2 z-10"
              />
              <TextInput
                placeholder="Search contacts..."
                value={search}
                onChangeText={setSearch}
                className="w-full pl-11 pr-4 py-3 bg-muted rounded-full text-base text-foreground placeholder:text-muted-foreground"
                autoFocus
              />
            </View>
          </View>

          {/* Content */}
          <View className="flex-1 overflow-hidden">
            {permissionDenied ? (
              <View className="flex-1 items-center justify-center p-8">
                <Icon
                  name="contract-outline"
                  size={64}
                  color="var(--color-muted-foreground)"
                  className="mb-4"
                />
                <Text className="text-card-heading text-foreground mb-2 text-center">
                  Permission Required
                </Text>
                <Text className="text-body text-muted-foreground text-center px-8">
                  Please grant access to contacts in Settings to add clients
                  from your address book.
                </Text>
                <OpacityPressable
                  onPress={() => requestPermissionsAsync().then(loadContacts)}
                  activeOpacity={0.8}
                  className="bg-primary text-primary-foreground px-6 py-3 rounded-full mt-4"
                >
                  <Text className="text-button">Grant Permission</Text>
                </OpacityPressable>
              </View>
            ) : loading ? (
              <View className="flex-1 items-center justify-center">
                <ActivityIndicator size="large" color="var(--color-primary)" />
                <Text className="mt-4 text-body text-muted-foreground">
                  Loading contacts...
                </Text>
              </View>
            ) : filteredContacts.length === 0 ? (
              <View className="flex-1 items-center justify-center p-8">
                <Icon
                  name="person-remove-outline"
                  size={64}
                  color="var(--color-muted-foreground)"
                  className="mb-4"
                />
                <Text className="text-card-heading text-foreground mb-2 text-center">
                  {search ? "No matching contacts" : "No contacts found"}
                </Text>
                <Text className="text-body text-muted-foreground text-center px-8">
                  {search
                    ? "Try a different search term"
                    : "No contacts with names available"}
                </Text>
              </View>
            ) : (
              <FlatList
                data={filteredContacts}
                renderItem={renderContact}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ paddingBottom: 20 }}
                showsVerticalScrollIndicator={false}
              />
            )}
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
};

export default ContactPicker;
