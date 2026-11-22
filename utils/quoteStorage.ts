import { supabase, getUserQuotes, createQuote, updateQuote, deleteQuote, type Quote, type CompanyInfo } from '@/lib/supabase';
import { formatCurrency, formatDate } from './formatters';

export interface QuoteItem {
  description: string;
  qty: number;
  rate: number;
  amount: number;
}

// Local interface for compatibility with existing components
export interface SavedQuote {
  id: string;
  quoteNumber: string;
  date: string;
  clientName: string;
  clientEmail?: string;
  clientPhone?: string;
  clientAddress?: string;
  items: QuoteItem[];
  subtotal: number;
  tax?: number;
  total: number;
  notes?: string;
  companyName: string;
  companyEmail: string;
  companyPhone: string;
  companyAddress: string;
  createdAt: number;
  updatedAt: number;
  status?: 'draft' | 'sent';
  clientId?: string;
}

// Convert Supabase Quote to local SavedQuote format
const convertToSavedQuote = (quote: Quote): SavedQuote => {
  const companyInfo = quote.company_info || {
    name: '',
    email: '',
    phone: '',
    address: '',
  };
  return {
    id: quote.id,
    quoteNumber: quote.quote_number,
    date: quote.date,
    clientName: quote.client_name,
    clientEmail: quote.client_email,
    clientPhone: quote.client_phone,
    clientAddress: quote.client_address,
    items: quote.items,
    subtotal: quote.subtotal,
    tax: quote.tax,
    total: quote.total,
    notes: undefined,
    companyName: companyInfo.name,
    companyEmail: companyInfo.email,
    companyPhone: companyInfo.phone,
    companyAddress: companyInfo.address,
    createdAt: new Date(quote.created_at).getTime(),
    updatedAt: new Date(quote.updated_at).getTime(),
    status: quote.status,
    clientId: quote.client_id,
  };
};

// Convert local format to Supabase format
const convertToSupabaseQuote = (quote: Omit<SavedQuote, 'id' | 'createdAt' | 'updatedAt'>, userId: string): Omit<Quote, 'id' | 'created_at' | 'updated_at' | 'user_id'> => {
  return {
    client_id: quote.clientId,
    quote_number: quote.quoteNumber,
    date: quote.date,
    client_name: quote.clientName,
    client_email: quote.clientEmail,
    client_phone: quote.clientPhone,
    client_address: quote.clientAddress,
    items: quote.items,
    subtotal: quote.subtotal,
    tax: quote.tax,
    total: quote.total,
    status: quote.status || 'draft',
    company_info: {
      name: quote.companyName,
      email: quote.companyEmail,
      phone: quote.companyPhone,
      address: quote.companyAddress,
    },
  };
};

export const quoteStorage = {
  async getAll(userId: string): Promise<SavedQuote[]> {
    try {
      const { data, error } = await getUserQuotes(userId);
      if (error) throw error;
      return (data || []).map(convertToSavedQuote);
    } catch (error) {
      console.error('Error loading quotes:', error);
      return [];
    }
  },

  async getById(userId: string, id: string): Promise<SavedQuote | null> {
    try {
      const { data, error } = await supabase
        .from('quotes')
        .select('*')
        .eq('id', id)
        .eq('user_id', userId)
        .single();
      if (error) throw error;
      return data ? convertToSavedQuote(data) : null;
    } catch (error) {
      console.error('Error loading quote:', error);
      return null;
    }
  },

  async save(userId: string, quote: Omit<SavedQuote, 'id' | 'createdAt' | 'updatedAt'>): Promise<SavedQuote> {
    try {
      const supabaseQuote = convertToSupabaseQuote(quote, userId);
      const { data, error } = await createQuote(userId, supabaseQuote);
      if (error) throw error;
      return convertToSavedQuote(data);
    } catch (error) {
      console.error('Error saving quote:', error);
      throw error;
    }
  },

  async update(userId: string, id: string, updates: Partial<SavedQuote>): Promise<SavedQuote | null> {
    try {
      const supabaseUpdates: Partial<Quote> = {};
      if (updates.quoteNumber) supabaseUpdates.quote_number = updates.quoteNumber;
      if (updates.date) supabaseUpdates.date = updates.date;
      if (updates.clientName) supabaseUpdates.client_name = updates.clientName;
      if (updates.clientEmail !== undefined) supabaseUpdates.client_email = updates.clientEmail;
      if (updates.clientPhone !== undefined) supabaseUpdates.client_phone = updates.clientPhone;
      if (updates.clientAddress !== undefined) supabaseUpdates.client_address = updates.clientAddress;
      if (updates.items) supabaseUpdates.items = updates.items;
      if (updates.subtotal !== undefined) supabaseUpdates.subtotal = updates.subtotal;
      if (updates.tax !== undefined) supabaseUpdates.tax = updates.tax;
      if (updates.total !== undefined) supabaseUpdates.total = updates.total;
      if (updates.status) supabaseUpdates.status = updates.status;
      if (updates.clientId !== undefined) supabaseUpdates.client_id = updates.clientId;
      if (updates.companyName || updates.companyEmail || updates.companyPhone || updates.companyAddress) {
        supabaseUpdates.company_info = {
          name: updates.companyName || '',
          email: updates.companyEmail || '',
          phone: updates.companyPhone || '',
          address: updates.companyAddress || '',
        };
      }

      const { data, error } = await updateQuote(id, supabaseUpdates);
      if (error) throw error;
      return data ? convertToSavedQuote(data) : null;
    } catch (error) {
      console.error('Error updating quote:', error);
      throw error;
    }
  },

  async delete(userId: string, id: string): Promise<boolean> {
    try {
      const { error } = await deleteQuote(id);
      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error deleting quote:', error);
      return false;
    }
  },

  // Helper for getting client quotes
  async getClientQuotes(clientId: string): Promise<SavedQuote[]> {
    try {
      const { data, error } = await supabase
        .from('quotes')
        .select('*')
        .eq('client_id', clientId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []).map(convertToSavedQuote);
    } catch (error) {
      console.error('Error loading client quotes:', error);
      return [];
    }
  },
};