import { create } from 'zustand';
import type { User as SupabaseUser } from '@supabase/supabase-js';

export type UserRole = 'super_admin' | 'admin' | 'editor' | 'author' | 'user';

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  role: UserRole;
  permissions?: string[];
  photoURL?: string | null;
}

interface AuthState {
  user: SupabaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  setUser: (user: SupabaseUser | null) => void;
  setProfile: (profile: UserProfile | null) => void;
  setLoading: (loading: boolean) => void;
}

const getSavedProfile = (): UserProfile | null => {
  try {
    const saved = localStorage.getItem('user_profile');
    if (!saved || saved === 'undefined') return null;
    return JSON.parse(saved);
  } catch (e) {
    console.error("Error parsing saved profile:", e);
    return null;
  }
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  profile: getSavedProfile(),
  loading: true,
  setUser: (user) => set({ user }),
  setProfile: (profile) => {
    if (profile) {
      localStorage.setItem('user_profile', JSON.stringify(profile));
    } else {
      localStorage.removeItem('user_profile');
    }
    set({ profile });
  },
  setLoading: (loading) => set({ loading }),
}));
