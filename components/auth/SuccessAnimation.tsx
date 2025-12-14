'use client';

import { motion } from 'framer-motion';
import { CheckCircle } from 'lucide-react';

interface SuccessAnimationProps {
  message: string;
}

export default function SuccessAnimation({ message }: SuccessAnimationProps) {
  const emojis = ['🎉', '✨', '🚀', '💫', '⭐', '🌟'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0, opacity: 0 }}
        className="bg-dark-card rounded-2xl p-8 border-2 border-cyan-500/50 text-center max-w-md mx-4"
      >
        <motion.div
          animate={{ rotate: [0, 10, -10, 10, 0] }}
          transition={{ duration: 0.5 }}
          className="mb-4"
        >
          <CheckCircle size={64} className="text-green-400 mx-auto" />
        </motion.div>

        <motion.h2
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-2xl font-bold text-white mb-2"
        >
          {message}
        </motion.h2>

        <div className="flex justify-center gap-2 mt-4">
          {emojis.map((emoji, idx) => (
            <motion.span
              key={idx}
              initial={{ y: 0, opacity: 0 }}
              animate={{ y: [0, -20, 0], opacity: 1 }}
              transition={{
                delay: 0.3 + idx * 0.1,
                duration: 0.6,
                repeat: Infinity,
                repeatDelay: 2,
              }}
              className="text-2xl"
            >
              {emoji}
            </motion.span>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

