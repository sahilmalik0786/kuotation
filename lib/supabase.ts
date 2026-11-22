import { createClient as createSupabaseClient, User } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Supabase configuration from environment variables
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabasePublishableKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error('Missing Supabase environment variables. Please check your .env file.');
}

// Custom storage adapter for Expo/React Native
const ExpoSecureStoreAdapter = {
  getItem: (key: string) => {
    if (Platform.OS === 'web') {
      return Promise.resolve(localStorage.getItem(key));
    }
    return SecureStore.getItemAsync(key);
  },
  setItem: (key: string, value: string) => {
    if (Platform.OS === 'web') {
      return Promise.resolve(localStorage.setItem(key, value));
    }
    return SecureStore.setItemAsync(key, value);
  },
  removeItem: (key: string) => {
    if (Platform.OS === 'web') {
      return Promise.resolve(localStorage.removeItem(key));
    }
    return SecureStore.deleteItemAsync(key);
  },
};

// Create Supabase client
export const supabase = createSupabaseClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    storage: ExpoSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export type { User };

// Helper to get current user
export const getCurrentUser = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
};

// Helper to get current session
export const getCurrentSession = async () => {
  const { data: { session } } = await supabase.auth.getSession();
  return session;
};

// Auth helpers
export const signUp = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });
  return { data, error };
};

export const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return { data, error };
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  return { error };
};

export const sendMagicLink = async (email: string) => {
  const { data, error } = await supabase.auth.signInWithOtp({
    email,
  });
  return { data, error };
};

// Database helpers - Types first
export interface Client {
  id: string;
  user_id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  company?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface QuoteItem {
  description: string;
  qty: number;
  rate: number;
  amount: number;
}

export interface CompanyInfo {
  name: string;
  email: string;
  phone: string;
  address: string;
}

export interface Quote {
  id: string;
  user_id: string;
  client_id?: string;
  quote_number: string;
  date: string;
  client_name: string;
  client_email?: string;
  client_phone?: string;
  client_address?: string;
  items: QuoteItem[];
  subtotal: number;
  tax?: number;
  total: number;
  status: 'draft' | 'sent';
  company_info?: CompanyInfo;
  created_at: string;
  updated_at: string;
}

export const getUserClients = async (userId: string) => {
  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  return { data, error };
};

export const createClient = async (userId: string, client: Omit<Client, 'id' | 'created_at' | 'updated_at' | 'user_id'>) => {
  const { data, error } = await supabase
    .from('clients')
    .insert({ ...client, user_id: userId })
    .select()
    .single();
  return { data, error };
};

export const updateClient = async (clientId: string, updates: Partial<Client>) => {
  const { data, error } = await supabase
    .from('clients')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', clientId)
    .select()
    .single();
  return { data, error };
};

export const deleteClient = async (clientId: string) => {
  const { error } = await supabase
    .from('clients')
    .delete()
    .eq('id', clientId);
  return { error };
};

export const getUserQuotes = async (userId: string) => {
  const { data, error } = await supabase
    .from('quotes')
    .select('*, clients(name)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  return { data, error };
};

export const getClientQuotes = async (clientId: string) => {
  const { data, error } = await supabase
    .from('quotes')
    .select('*')
    .eq('client_id', clientId)
    .order('created_at', { ascending: false });
  return { data, error };
};

export const createQuote = async (userId: string, quote: Omit<Quote, 'id' | 'created_at' | 'updated_at' | 'user_id'>) => {
  const { data, error } = await supabase
    .from('quotes')
    .insert({ ...quote, user_id: userId })
    .select()
    .single();
  return { data, error };
};

export const updateQuote = async (quoteId: string, updates: Partial<Quote>) => {
  const { data, error } = await supabase
    .from('quotes')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', quoteId)
    .select()
    .single();
  return { data, error };
};

export const deleteQuote = async (quoteId: string) => {
  const { error } = await supabase
    .from('quotes')
    .delete()
    .eq('id', quoteId);
  return { error };
};

// Realtime subscription helper
export const subscribeToQuotes = (userId: string, callback: (payload: any) => void) => {
  return supabase
    .channel('quotes-changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'quotes',
        filter: `user_id=eq.${userId}`,
      },
      callback
    )
    .subscribe();
};

export const subscribeToClients = (userId: string, callback: (payload: any) => void) => {
  return supabase
    .channel('clients-changes')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'clients',
        filter: `user_id=eq.${userId}`,
      },
      callback
    )
    .subscribe();
};