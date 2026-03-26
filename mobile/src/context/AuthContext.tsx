import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth } from '../services/firebase';
import {
  ensureUserProfile,
  isUriEmail,
  loadUserProfile,
  signInWithEmail,
  signOutCurrentUser,
  signUpWithEmail,
  updateMyProfile,
} from '../services/authService';
import { UserProfile } from '../types/models';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (!firebaseUser) {
          setUser(null);
          setProfile(null);
          return;
        }

        if (!firebaseUser.email || !isUriEmail(firebaseUser.email)) {
          await signOutCurrentUser();
          setUser(null);
          setProfile(null);
          return;
        }

        setUser(firebaseUser);
        const ensured = await ensureUserProfile(firebaseUser);
        setProfile(ensured);
      } finally {
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      loading,
      signIn: async (email, password) => {
        setLoading(true);
        try {
          const signedUser = await signInWithEmail(email, password);
          const ensuredProfile = await ensureUserProfile(signedUser);
          setUser(signedUser);
          setProfile(ensuredProfile);
        } finally {
          setLoading(false);
        }
      },
      signUp: async (name, email, password) => {
        setLoading(true);
        try {
          const signedUser = await signUpWithEmail(name, email, password);
          const ensuredProfile = await ensureUserProfile(signedUser);
          setUser(signedUser);
          setProfile(ensuredProfile);
        } finally {
          setLoading(false);
        }
      },
      signOut: async () => {
        await signOutCurrentUser();
        setUser(null);
        setProfile(null);
      },
      refreshProfile: async () => {
        if (!user) {
          return;
        }
        const next = await loadUserProfile(user.uid);
        setProfile(next);
      },
      updateProfile: async (updates) => {
        if (!user) {
          return;
        }
        await updateMyProfile(user.uid, updates);
        const next = await loadUserProfile(user.uid);
        setProfile(next);
      },
    }),
    [user, profile, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider.');
  }
  return context;
}
