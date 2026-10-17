/**
 * Universal Storage Adapter.
 * Seamlessly abstracts storage across Native (AsyncStorage), Web (localStorage),
 * and Node.js / SSR / Unit Tests (In-Memory Map).
 * Prevents untranspiled React Native Flow parsing crashes when running in Node/tsx.
 */

const memoryStore = new Map<string, string>();

export const appStorage = {
  getItem: async (key: string): Promise<string | null> => {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return memoryStore.get(key) ?? null;
      }
    }

    try {
      // Dynamic require so Node.js environments during unit testing don't parse react-native Flow types
      const AsyncStorage = require('@react-native-async-storage/async-storage');
      const client = AsyncStorage.default || AsyncStorage;
      if (client && typeof client.getItem === 'function') {
        return await client.getItem(key);
      }
    } catch {
      // In-memory fallback
    }

    return memoryStore.get(key) ?? null;
  },

  setItem: async (key: string, value: string): Promise<void> => {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem(key, value);
        return;
      } catch {
        memoryStore.set(key, value);
        return;
      }
    }

    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage');
      const client = AsyncStorage.default || AsyncStorage;
      if (client && typeof client.setItem === 'function') {
        await client.setItem(key, value);
        return;
      }
    } catch {
      // In-memory fallback
    }

    memoryStore.set(key, value);
  },

  removeItem: async (key: string): Promise<void> => {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.removeItem(key);
        return;
      } catch {
        memoryStore.delete(key);
        return;
      }
    }

    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage');
      const client = AsyncStorage.default || AsyncStorage;
      if (client && typeof client.removeItem === 'function') {
        await client.removeItem(key);
        return;
      }
    } catch {
      // In-memory fallback
    }

    memoryStore.delete(key);
  },

  clearMemoryStore: (): void => {
    memoryStore.clear();
  },
};
