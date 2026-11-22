import { supabase, getUserClients, createClient, updateClient, deleteClient, type Client as SupabaseClient } from '@/lib/supabase';

// Local interface for compatibility with existing components
export interface Client {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  company?: string;
  avatar?: string; // base64 or uri
  createdAt: number;
  updatedAt: number;
}

// Convert Supabase Client to local format
const convertToLocalClient = (client: SupabaseClient): Client => {
  return {
    id: client.id,
    name: client.name,
    email: client.email,
    phone: client.phone,
    address: client.address,
    company: client.company,
    avatar: client.avatar_url,
    createdAt: new Date(client.created_at).getTime(),
    updatedAt: new Date(client.updated_at).getTime(),
  };
};

// Convert local format to Supabase format
const convertToSupabaseClient = (client: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>): Omit<SupabaseClient, 'id' | 'created_at' | 'updated_at' | 'user_id'> => {
  return {
    name: client.name,
    email: client.email,
    phone: client.phone,
    address: client.address,
    company: client.company,
    avatar_url: client.avatar,
  };
};

export const clientStorage = {
  async getAll(userId: string): Promise<Client[]> {
    try {
      const { data, error } = await getUserClients(userId);
      if (error) throw error;
      return (data || []).map(convertToLocalClient);
    } catch (error) {
      console.error('Error loading clients:', error);
      return [];
    }
  },

  async getById(userId: string, id: string): Promise<Client | null> {
    try {
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .eq('id', id)
        .eq('user_id', userId)
        .single();
      if (error) throw error;
      return data ? convertToLocalClient(data) : null;
    } catch (error) {
      console.error('Error loading client:', error);
      return null;
    }
  },

  async save(userId: string, client: Omit<Client, 'id' | 'createdAt' | 'updatedAt'>): Promise<Client> {
    try {
      const supabaseClient = convertToSupabaseClient(client);
      const { data, error } = await createClient(userId, supabaseClient);
      if (error) throw error;
      return convertToLocalClient(data);
    } catch (error) {
      console.error('Error saving client:', error);
      throw error;
    }
  },

  async update(userId: string, id: string, updates: Partial<Client>): Promise<Client | null> {
    try {
      const supabaseUpdates: Partial<SupabaseClient> = {};
      if (updates.name) supabaseUpdates.name = updates.name;
      if (updates.email !== undefined) supabaseUpdates.email = updates.email;
      if (updates.phone !== undefined) supabaseUpdates.phone = updates.phone;
      if (updates.address !== undefined) supabaseUpdates.address = updates.address;
      if (updates.company !== undefined) supabaseUpdates.company = updates.company;
      if (updates.avatar !== undefined) supabaseUpdates.avatar_url = updates.avatar;

      const { data, error } = await updateClient(id, supabaseUpdates);
      if (error) throw error;
      return data ? convertToLocalClient(data) : null;
    } catch (error) {
      console.error('Error updating client:', error);
      throw error;
    }
  },

  async delete(userId: string, id: string): Promise<boolean> {
    try {
      const { error } = await deleteClient(id);
      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error deleting client:', error);
      return false;
    }
  },
};