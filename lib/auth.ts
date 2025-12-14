import { getSupabaseClient } from './supabase/client';
import { User } from '@/types';
import * as LocalStorage from './storage/local-storage';

// #region agent log
if (typeof window !== 'undefined') {
  fetch('http://127.0.0.1:7242/ingest/ac4bf9fe-7615-4b27-8cd4-09392b742ec4', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      location: 'lib/auth.ts:5',
      message: 'auth.ts module loading - calling getSupabaseClient',
      data: {
        getSupabaseClientType: typeof getSupabaseClient,
        isFunction: typeof getSupabaseClient === 'function',
      },
      timestamp: Date.now(),
      sessionId: 'debug-session',
      runId: 'run1',
      hypothesisId: 'A',
    }),
  }).catch(() => {});
}
// #endregion

const supabase = getSupabaseClient();

// #region agent log
if (typeof window !== 'undefined') {
  fetch('http://127.0.0.1:7242/ingest/ac4bf9fe-7615-4b27-8cd4-09392b742ec4', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      location: 'lib/auth.ts:5',
      message: 'getSupabaseClient result',
      data: {
        supabaseIsNull: supabase === null,
        supabaseType: typeof supabase,
      },
      timestamp: Date.now(),
      sessionId: 'debug-session',
      runId: 'run1',
      hypothesisId: 'A',
    }),
  }).catch(() => {});
}
// #endregion

export async function signUp(email: string, password: string, username: string) {
  if (!supabase) {
    // Fallback to localStorage mock auth
    const mockUser: User = {
      id: `user_${Date.now()}`,
      username,
      reputation: 0,
      badges: [],
      createdAt: Date.now(),
    };
    LocalStorage.setCurrentUser(mockUser);
    LocalStorage.saveUser(mockUser);
    return { user: mockUser, error: null };
  }

  try {
    // Sign up with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) throw authError;
    if (!authData.user) throw new Error('Failed to create user');

    // Create user profile
    const { error: profileError } = await supabase
      .from('users')
      .insert({
        id: authData.user.id,
        username,
        email,
        reputation: 0,
        badges: [],
        is_moderator: false,
        is_banned: false,
      });

    if (profileError) throw profileError;

    const user: User = {
      id: authData.user.id,
      username,
      reputation: 0,
      badges: [],
      createdAt: Date.now(),
    };

    return { user, error: null };
  } catch (error: any) {
    return { user: null, error: error.message };
  }
}

export async function signIn(email: string, password: string) {
  if (!supabase) {
    // Fallback: find user by email in localStorage
    const users = LocalStorage.getUsers();
    const user = users.find(u => (u as any).email === email);
    if (user) {
      LocalStorage.setCurrentUser(user);
      return { user, error: null };
    }
    return { user: null, error: 'Invalid credentials' };
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
    if (!data.user) throw new Error('Failed to sign in');

    // Get user profile
    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', data.user.id)
      .single();

    if (profileError) throw profileError;

    const user: User = {
      id: profile.id,
      username: profile.username,
      reputation: profile.reputation || 0,
      badges: profile.badges || [],
      createdAt: new Date(profile.created_at).getTime(),
    };

    return { user, error: null };
  } catch (error: any) {
    return { user: null, error: error.message };
  }
}

export async function signInWithUsername(username: string) {
  if (!supabase) {
    // Fallback: find user by username
    const users = LocalStorage.getUsers();
    const user = users.find(u => u.username === username);
    if (user) {
      LocalStorage.setCurrentUser(user);
      return { user, error: null };
    }
    // Create new user if doesn't exist
    const newUser: User = {
      id: `user_${Date.now()}`,
      username,
      reputation: 0,
      badges: [],
      createdAt: Date.now(),
    };
    LocalStorage.setCurrentUser(newUser);
    LocalStorage.saveUser(newUser);
    return { user: newUser, error: null };
  }

  try {
    // For username-only auth, we'll use a special flow
    // In production, you might want to use magic links or OAuth
    const { data: profile, error } = await supabase
      .from('users')
      .select('*')
      .eq('username', username)
      .single();

    if (error || !profile) {
      // Create new user
      const tempId = `temp_${Date.now()}`;
      const newUser: User = {
        id: tempId,
        username,
        reputation: 0,
        badges: [],
        createdAt: Date.now(),
      };
      // Note: In real implementation, you'd create auth user first
      return { user: newUser, error: null };
    }

    const user: User = {
      id: profile.id,
      username: profile.username,
      reputation: profile.reputation || 0,
      badges: profile.badges || [],
      createdAt: new Date(profile.created_at).getTime(),
    };

    return { user, error: null };
  } catch (error: any) {
    return { user: null, error: error.message };
  }
}

export async function signOut() {
  if (!supabase) {
    LocalStorage.setCurrentUser(null);
    return { error: null };
  }

  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return { error: null };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function getSession() {
  if (!supabase) {
    const user = LocalStorage.getCurrentUser();
    return { session: user ? { user } : null, error: null };
  }

  try {
    const { data: { session }, error } = await supabase.auth.getSession();
    return { session, error };
  } catch (error: any) {
    return { session: null, error: error.message };
  }
}

export function onAuthStateChange(callback: (user: User | null) => void) {
  if (!supabase) {
    const user = LocalStorage.getCurrentUser();
    callback(user);
    return { data: { subscription: null }, error: null };
  }

  return supabase.auth.onAuthStateChange(async (event, session) => {
    if (session?.user) {
      const { data: profile } = await supabase
        .from('users')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (profile) {
        callback({
          id: profile.id,
          username: profile.username,
          reputation: profile.reputation || 0,
          badges: profile.badges || [],
          createdAt: new Date(profile.created_at).getTime(),
        });
      } else {
        callback(null);
      }
    } else {
      callback(null);
    }
  });
}


