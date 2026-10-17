import { createClient } from '@supabase/supabase-js';
import { Database } from '@/types/database';
import { appStorage } from '@/lib/storage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://mock.supabase.co';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'mock-anon-key';

export const isSupabaseConfigured = Boolean(
  process.env.EXPO_PUBLIC_SUPABASE_URL &&
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY &&
    !process.env.EXPO_PUBLIC_SUPABASE_URL.includes('mock.supabase.co')
);

const isServer = typeof window === 'undefined';

// Universal SSR & test safe storage adapter: prevents "ReferenceError: window is not defined"
// and eliminates react-native flow parsing crashes in test environments.
const ssrSafeStorage = {
  getItem: (key: string): Promise<string | null> => appStorage.getItem(key),
  setItem: (key: string, value: string): Promise<void> => appStorage.setItem(key, value),
  removeItem: (key: string): Promise<void> => appStorage.removeItem(key),
};

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: ssrSafeStorage,
    autoRefreshToken: !isServer,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
