import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from './supabase';
import { getMyPet } from './api';
import { Pet } from './types';

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  pet: Pet | null;
  loading: boolean;
  setPet: (pet: Pet | null) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  session: null,
  pet: null,
  loading: true,
  setPet: () => {},
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [pet, setPet] = useState<Pet | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) loadPet();
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) loadPet();
      else { setPet(null); setLoading(false); }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function loadPet() {
    try {
      const p = await getMyPet();
      setPet(p);
    } finally {
      setLoading(false);
    }
  }

  async function signOut() {
    await supabase.auth.signOut();
    setPet(null);
  }

  return (
    <AuthContext.Provider value={{ user, session, pet, loading, setPet, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
