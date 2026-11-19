import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { AuthUser } from '../types';

interface AuthState {
  user: AuthUser | null;
  isLoading: boolean;
  setUser: (user: AuthUser | null) => void;
  loadStoredUser: () => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: false,

  setUser: async (user) => {
    try {
      if (user) {
        await SecureStore.setItemAsync('auth_token', user.token).catch(() => {});
        await SecureStore.setItemAsync('auth_user', JSON.stringify(user)).catch(() => {});
      } else {
        await SecureStore.deleteItemAsync('auth_token').catch(() => {});
        await SecureStore.deleteItemAsync('auth_user').catch(() => {});
      }
    } catch {}
    set({ user });
  },

  loadStoredUser: async () => {
    try {
      const stored = await SecureStore.getItemAsync('auth_user').catch(() => null);
      if (stored) {
        set({ user: JSON.parse(stored), isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },

  logout: () => {
    try {
      SecureStore.deleteItemAsync('auth_token').catch(() => {});
      SecureStore.deleteItemAsync('auth_user').catch(() => {});
    } catch {}
    set({ user: null });
  },
}));
