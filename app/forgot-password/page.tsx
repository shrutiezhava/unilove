'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, ArrowLeft, Sparkles } from 'lucide-react';
import Link from 'next/link';
import AnimatedInput from '@/components/auth/AnimatedInput';
import AnimatedButton from '@/components/auth/AnimatedButton';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Stub: In production, integrate with Supabase password reset
    setTimeout(() => {
      setLoading(false);
      setSent(true);
    }, 1500);
  };

  if (sent) {
    return (
      <div className="min-h-screen bg-dark-bg flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-dark-card rounded-2xl p-8 border border-gray-800 text-center max-w-md"
        >
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 0.5 }}
            className="mb-4"
          >
            <Mail size={64} className="text-cyan-400 mx-auto" />
          </motion.div>
          <h2 className="text-2xl font-bold text-white mb-2">
            Check your email! 📧
          </h2>
          <p className="text-gray-400 mb-6">
            We've sent password reset instructions to {email}
          </p>
          <Link href="/login">
            <AnimatedButton variant="primary" fullWidth>
              Back to Login
            </AnimatedButton>
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-bg flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center mb-8"
        >
          <motion.div
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            className="inline-block mb-4"
          >
            <Sparkles size={48} className="text-purple-400" />
          </motion.div>
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            Forgot Password? 🤔
          </h1>
          <p className="text-gray-400">No worries, we got you!</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-dark-card rounded-2xl p-8 border border-gray-800"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            <AnimatedInput
              type="email"
              label="Email"
              value={email}
              onChange={setEmail}
              placeholder="your@email.com"
              autoFocus
              icon={<Mail size={20} />}
            />

            <AnimatedButton
              type="submit"
              loading={loading}
              disabled={!email.trim()}
              fullWidth
              variant="primary"
            >
              {loading ? 'Sending...' : 'Send Reset Link'}
            </AnimatedButton>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/login"
              className="text-cyan-400 hover:text-cyan-300 text-sm flex items-center justify-center gap-2"
            >
              <ArrowLeft size={16} />
              Back to Login
            </Link>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

