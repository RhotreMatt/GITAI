import AsyncStorage from '@react-native-async-storage/async-storage';

function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/**
 * A tiny generic "table" stored on the device.
 * Later, replace the body of these functions with calls to your backend API
 * and nothing else in the app needs to change.
 */
export function createCollection<T extends { id: string }>(key: string) {
  async function all(): Promise<T[]> {
    try {
      const raw = await AsyncStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T[]) : [];
    } catch {
      return [];
    }
  }

  async function saveAll(items: T[]): Promise<void> {
    await AsyncStorage.setItem(key, JSON.stringify(items));
  }

  return {
    all,
    async add(data: Omit<T, 'id'>): Promise<T> {
      const item = { ...data, id: newId() } as T;
      const items = await all();
      await saveAll([...items, item]);
      return item;
    },
    async update(id: string, changes: Partial<Omit<T, 'id'>>): Promise<void> {
      const items = await all();
      await saveAll(items.map((i) => (i.id === id ? { ...i, ...changes } : i)));
    },
    async remove(id: string): Promise<void> {
      const items = await all();
      await saveAll(items.filter((i) => i.id !== id));
    },
  };
}
