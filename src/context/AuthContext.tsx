import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, AuthState } from '../types/user';
import { getSupabase } from '../services/supabaseClient';

interface AuthContextType extends AuthState {
  signInWithDemo: () => void;
  signInWithEmail: (email: string, pass: string) => Promise<{ error?: string }>;
  signUpWithEmail: (email: string, pass: string, name?: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  updateProfile: (data: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEMO_USER: User = {
  id: 'demo-user-1',
  email: 'sarthak@novacv.demo',
  fullName: 'Sarthak',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
  plan: 'pro',
  createdAt: new Date().toISOString(),
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('novacv_user');
    return saved ? JSON.parse(saved) : DEMO_USER;
  });
  const [session, setSession] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(() => {
    return !getSupabase();
  });

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) {
      setIsDemoMode(true);
      return;
    }

    setIsDemoMode(false);
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email || '',
          fullName: session.user.user_metadata?.full_name || 'User',
          plan: 'pro',
          createdAt: session.user.created_at,
        });
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) {
        const u: User = {
          id: session.user.id,
          email: session.user.email || '',
          fullName: session.user.user_metadata?.full_name || 'User',
          plan: 'pro',
          createdAt: session.user.created_at,
        };
        setUser(u);
        localStorage.setItem('novacv_user', JSON.stringify(u));
      } else {
        setUser(null);
        localStorage.removeItem('novacv_user');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signInWithDemo = () => {
    setUser(DEMO_USER);
    setIsDemoMode(true);
    localStorage.setItem('novacv_user', JSON.stringify(DEMO_USER));
  };

  const signInWithEmail = async (email: string, pass: string): Promise<{ error?: string }> => {
    const supabase = getSupabase();
    if (!supabase) {
      // Demo simulated login
      const demoU: User = {
        id: `user-${Date.now()}`,
        email,
        fullName: email.split('@')[0],
        plan: 'pro',
        createdAt: new Date().toISOString(),
      };
      setUser(demoU);
      localStorage.setItem('novacv_user', JSON.stringify(demoU));
      return {};
    }

    try {
      setLoading(true);
      const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
      setLoading(false);
      if (error) return { error: error.message };
      return {};
    } catch (e: any) {
      setLoading(false);
      return { error: e.message || 'Login failed' };
    }
  };

  const signUpWithEmail = async (email: string, pass: string, name?: string): Promise<{ error?: string }> => {
    const supabase = getSupabase();
    if (!supabase) {
      const demoU: User = {
        id: `user-${Date.now()}`,
        email,
        fullName: name || email.split('@')[0],
        plan: 'pro',
        createdAt: new Date().toISOString(),
      };
      setUser(demoU);
      localStorage.setItem('novacv_user', JSON.stringify(demoU));
      return {};
    }

    try {
      setLoading(true);
      const { error } = await supabase.auth.signUp({
        email,
        password: pass,
        options: { data: { full_name: name } },
      });
      setLoading(false);
      if (error) return { error: error.message };
      return {};
    } catch (e: any) {
      setLoading(false);
      return { error: e.message || 'Sign up failed' };
    }
  };

  const signOut = async () => {
    const supabase = getSupabase();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    localStorage.removeItem('novacv_user');
  };

  const updateProfile = (data: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...data };
    setUser(updated);
    localStorage.setItem('novacv_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        isDemoMode,
        signInWithDemo,
        signInWithEmail,
        signUpWithEmail,
        signOut,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
