'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setLoading(true);
    setError(null);

    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/ac4bf9fe-7615-4b27-8cd4-09392b742ec4', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        location: 'app/login/page.tsx:handleLogin',
        message: 'Login attempt started',
        data: {
          hasEmail: !!email,
          emailLength: email.length,
          hasPassword: !!password,
          supabaseIsNull: supabase === null,
          supabaseType: typeof supabase,
        },
        timestamp: Date.now(),
        sessionId: 'debug-session',
        runId: 'run2',
        hypothesisId: 'B',
      }),
    }).catch(() => {});
    // #endregion

    if (!supabase) {
      // #region agent log
      fetch('http://127.0.0.1:7242/ingest/ac4bf9fe-7615-4b27-8cd4-09392b742ec4', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location: 'app/login/page.tsx:handleLogin',
          message: 'Supabase client is null - cannot login',
          data: {},
          timestamp: Date.now(),
          sessionId: 'debug-session',
          runId: 'run2',
          hypothesisId: 'B',
        }),
      }).catch(() => {});
      // #endregion
      setError('Authentication service unavailable. Please check your configuration.');
      setLoading(false);
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/ac4bf9fe-7615-4b27-8cd4-09392b742ec4', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        location: 'app/login/page.tsx:handleLogin',
        message: 'Login response received',
        data: {
          hasError: !!error,
          errorMessage: error?.message || null,
          errorStatus: error?.status || null,
          hasData: !!data,
          hasUser: !!data?.user,
        },
        timestamp: Date.now(),
        sessionId: 'debug-session',
        runId: 'run2',
        hypothesisId: 'B',
      }),
    }).catch(() => {});
    // #endregion

    setLoading(false);

    if (error) {
      // Clean up error messages for better UX
      let userFriendlyError = error.message;
      if (error.message.includes('Invalid login credentials')) {
        userFriendlyError = 'Invalid email or password. Please try again! 😅';
      } else if (error.message.includes('Email not confirmed')) {
        userFriendlyError = 'Please check your email and confirm your account first! 📧';
      }
      setError(userFriendlyError);
      return;
    }

    // #region agent log
    fetch('http://127.0.0.1:7242/ingest/ac4bf9fe-7615-4b27-8cd4-09392b742ec4', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        location: 'app/login/page.tsx:handleLogin',
        message: 'Login successful - redirecting',
        data: {
          userId: data?.user?.id || null,
        },
        timestamp: Date.now(),
        sessionId: 'debug-session',
        runId: 'run2',
        hypothesisId: 'B',
      }),
    }).catch(() => {});
    // #endregion

    router.push('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-500/20 via-purple-500/20 to-cyan-500/20">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-dark-card p-8 rounded-2xl w-full max-w-md border border-gray-800"
      >
        <motion.h1
          animate={{ rotate: [0, -2, 2, 0] }}
          transition={{ repeat: Infinity, duration: 4 }}
          className="text-3xl font-bold text-center mb-6"
        >
          Welcome back 👀
        </motion.h1>

        <input
          className="w-full mb-3 p-3 rounded bg-gray-900 border border-gray-700"
          placeholder="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />

        <input
          type="password"
          className="w-full mb-4 p-3 rounded bg-gray-900 border border-gray-700"
          placeholder="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
        />

        {error && <p className="text-red-400 text-sm mb-3">{error}</p>}

        <motion.button
          whileTap={{ scale: 0.95 }}
          whileHover={{ scale: 1.05 }}
          onClick={handleLogin}
          disabled={loading}
          className="w-full bg-cyan-500 text-black font-bold py-3 rounded-xl"
        >
          {loading ? 'logging you in…' : 'login 🚀'}
        </motion.button>
      </motion.div>
    </div>
  );
}
