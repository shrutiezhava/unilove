// lib/supabase/client.ts
import { createClient } from '@supabase/supabase-js';

// #region agent log
if (typeof window !== 'undefined') {
  fetch('http://127.0.0.1:7242/ingest/ac4bf9fe-7615-4b27-8cd4-09392b742ec4', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      location: 'lib/supabase/client.ts:7',
      message: 'Module loading - checking env vars',
      data: {
        hasUrl: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
        hasKey: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      },
      timestamp: Date.now(),
      sessionId: 'debug-session',
      runId: 'run1',
      hypothesisId: 'A',
    }),
  }).catch(() => {});
}
// #endregion

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Export both direct supabase instance and getSupabaseClient function for compatibility
export function getSupabaseClient() {
  // #region agent log
  if (typeof window !== 'undefined') {
    fetch('http://127.0.0.1:7242/ingest/ac4bf9fe-7615-4b27-8cd4-09392b742ec4', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        location: 'lib/supabase/client.ts:getSupabaseClient',
        message: 'getSupabaseClient called',
        data: {
          hasUrl: !!supabaseUrl,
          hasKey: !!supabaseAnonKey,
        },
        timestamp: Date.now(),
        sessionId: 'debug-session',
        runId: 'run1',
        hypothesisId: 'A',
      }),
    }).catch(() => {});
  }
  // #endregion

  if (!supabaseUrl || !supabaseAnonKey) {
    // #region agent log
    if (typeof window !== 'undefined') {
      fetch('http://127.0.0.1:7242/ingest/ac4bf9fe-7615-4b27-8cd4-09392b742ec4', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location: 'lib/supabase/client.ts:getSupabaseClient',
          message: 'Missing Supabase credentials - returning null',
          data: {},
          timestamp: Date.now(),
          sessionId: 'debug-session',
          runId: 'run1',
          hypothesisId: 'A',
        }),
      }).catch(() => {});
    }
    // #endregion
    console.warn('Supabase credentials not found. Using localStorage fallback.');
    return null;
  }

  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  });
}

// Singleton instance
let supabaseClient: ReturnType<typeof createClient> | null = null;

// Direct export for convenience (used by login/signup pages)
export const supabase = (() => {
  // #region agent log
  if (typeof window !== 'undefined') {
    fetch('http://127.0.0.1:7242/ingest/ac4bf9fe-7615-4b27-8cd4-09392b742ec4', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        location: 'lib/supabase/client.ts:supabase',
        message: 'Direct supabase export initialized',
        data: {
          hasUrl: !!supabaseUrl,
          hasKey: !!supabaseAnonKey,
        },
        timestamp: Date.now(),
        sessionId: 'debug-session',
        runId: 'run1',
        hypothesisId: 'A',
      }),
    }).catch(() => {});
  }
  // #endregion

  if (supabaseUrl && supabaseAnonKey) {
    supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
    return supabaseClient;
  }
  return null;
})();
