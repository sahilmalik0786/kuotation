import { AnimatedPressable, OpacityPressable } from "@/components/Pressable";
import { useAuth } from "@/context/AuthContext";
import "@/global.css";
import { SPRING_CONFIG } from "@/lib/animations";
import Icon from "@react-native-vector-icons/ionicons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState, useEffect } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

const LoginScreen = () => {
  const { signIn, signUp, sendMagicLink, loading: authLoading } = useAuth();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(mode === 'signup');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (mode === 'signup') {
      setIsSignUp(true);
    } else if (mode === 'login') {
      setIsSignUp(false);
    }
  }, [mode]);

  const validateEmail = (email: string) => {
    return /\S+@\S+\.\S+/.test(email);
  };

  const handleSubmit = async () => {
    if (!validateEmail(email)) {
      Alert.alert("Invalid Email", "Please enter a valid email address");
      return;
    }
    if (password.length < 6) {
      Alert.alert("Weak Password", "Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      if (isSignUp) {
        const { error } = await signUp(email, password);
        if (error) {
          Alert.alert("Sign Up Failed", error.message);
        } else {
          Alert.alert(
            "Success!",
            "Account created. Please check your email to verify.",
            [{ text: "OK", onPress: () => setIsSignUp(false) }],
          );
        }
      } else {
        const { error } = await signIn(email, password);
        if (error) {
          Alert.alert("Sign In Failed", error.message);
        } else {
          router.replace("/(tabs)");
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleMagicLink = async () => {
    if (!validateEmail(email)) {
      Alert.alert("Invalid Email", "Please enter a valid email address");
      return;
    }

    setLoading(true);
    try {
      const { error } = await sendMagicLink(email);
      if (error) {
        Alert.alert("Error", error.message);
      } else {
        Alert.alert("Magic Link Sent", "Check your email for a sign-in link");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
      keyboardVerticalOffset={0}
    >
      <ScrollView className="flex-1 bg-background">
        <View className="h-full w-full bg-background">
          {/* Logo/Brand - Fluz style */}
          <View className="items-center mb-8 mt-20">
            <View className="w-24 h-24 rounded-full bg-muted items-center justify-center mb-6">
              <Icon name="document-text-outline" size={48} color="var(--color-primary)" />
            </View>
            <Text className="text-heading text-foreground mb-2">Kuotation</Text>
            <Text className="text-body text-muted-foreground">
              Professional Quotes Made Simple
            </Text>
          </View>

          {/* Form - Fluz style */}
          <View className="w-full max-w-100 self-center">
            <Text className="text-heading-lg text-foreground text-center mb-3">
              {isSignUp ? "Create Account" : "Welcome Back"}
            </Text>
            <Text className="text-body text-muted-foreground text-center mb-10">
              {isSignUp
                ? "Sign up to start creating quotes"
                : "Sign in to access your quotes"}
            </Text>

            <View className="mb-6">
              <View className="relative">
                <Icon
                  name="mail-outline"
                  size={22}
                  color="var(--color-muted-foreground)"
                  className="absolute left-4 top-1/2 -translate-y-1/2"
                />
                <TextInput
                  placeholder="Email"
                  value={email}
                  onChangeText={setEmail}
                  className="w-full pl-12 pr-4 py-4 bg-card border border-border rounded-full text-foreground placeholder:text-muted-foreground"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  autoComplete="email"
                  textContentType="emailAddress"
                  editable={!loading}
                />
              </View>
            </View>

            <View className="mb-6">
              <View className="relative">
                <Icon
                  name="lock-closed-outline"
                  size={22}
                  color="var(--color-muted-foreground)"
                  className="absolute left-4 top-1/2 -translate-y-1/2"
                />
                <TextInput
                  placeholder="Password (min 6 characters)"
                  value={password}
                  onChangeText={setPassword}
                  className="w-full pl-12 pr-4 py-4 bg-card border border-border rounded-full text-foreground placeholder:text-muted-foreground"
                  secureTextEntry
                  autoComplete={isSignUp ? "new-password" : "password"}
                  textContentType={isSignUp ? "newPassword" : "password"}
                  editable={!loading}
                />
              </View>
            </View>

            {/* Magic Link Option - Fluz style pale button */}
            <OpacityPressable
              onPress={handleMagicLink}
              disabled={loading}
              activeOpacity={0.8}
              className="bg-accent text-accent-foreground px-6 py-3 rounded-full mb-4"
            >
              <Text className="text-button text-accent-foreground flex-row items-center justify-center gap-2">
                Or sign in with magic link
                <Icon name="arrow-forward-outline" size={18} color="var(--color-accent-foreground)" />
              </Text>
            </OpacityPressable>

            {/* Submit Button - Fluz style primary button */}
            <AnimatedPressable
              onPress={handleSubmit}
              disabled={loading || authLoading}
              springConfig={SPRING_CONFIG.gentle}
              className="bg-primary text-primary-foreground px-6 py-3 rounded-full mb-8"
            >
              {loading ? (
                <ActivityIndicator size="small" color="var(--color-primary-foreground)" />
              ) : (
                <Text className="text-button">
                  {isSignUp ? "Create Account" : "Sign In"}
                </Text>
              )}
            </AnimatedPressable>

            {/* Toggle Sign Up / Sign In */}
            <View className="flex-row items-center justify-center gap-2">
              <Text className="text-body text-muted-foreground">
                {isSignUp
                  ? "Already have an account?"
                  : "Don't have an account?"}
              </Text>
              <OpacityPressable
                onPress={() => setIsSignUp(!isSignUp)}
                disabled={loading}
                activeOpacity={0.8}
                className="flex-row items-center justify-center"
              >
                <Text className="text-button text-primary">
                  {isSignUp ? "Sign In" : "Sign Up"}
                </Text>
              </OpacityPressable>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default LoginScreen;