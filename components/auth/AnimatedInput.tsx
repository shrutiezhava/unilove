'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';

interface AnimatedInputProps {
  type?: 'text' | 'email' | 'password';
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  autoFocus?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
}

export default function AnimatedInput({
  type = 'text',
  label,
  value,
  onChange,
  error,
  placeholder,
  autoFocus = false,
  disabled = false,
  icon,
}: AnimatedInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [hasError, setHasError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (error) {
      setHasError(true);
      // Wiggle animation on error
      const timer = setTimeout(() => setHasError(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const inputType = type === 'password' && showPassword ? 'text' : type;

  return (
    <div className="w-full">
      <motion.label
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="block text-sm font-semibold text-gray-300 mb-2"
      >
        {label}
      </motion.label>

      <motion.div
        animate={{
          scale: hasError ? [1, 1.02, 1] : 1,
          x: hasError ? [0, -5, 5, -5, 5, 0] : 0,
        }}
        transition={{ duration: 0.5, ease: 'easeInOut' }}
        className="relative"
      >
        <motion.div
          animate={{
            boxShadow: isFocused
              ? '0 0 20px rgba(0, 255, 255, 0.3)'
              : error
              ? '0 0 10px rgba(239, 68, 68, 0.3)'
              : '0 0 0px rgba(0, 0, 0, 0)',
          }}
          className={`relative flex items-center bg-dark-hover border-2 rounded-xl transition-colors ${
            isFocused
              ? 'border-cyan-500'
              : error
              ? 'border-red-500'
              : 'border-gray-700'
          }`}
        >
          {icon && (
            <div className="pl-4 text-gray-400">{icon}</div>
          )}

          <input
            ref={inputRef}
            type={inputType}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={placeholder}
            autoFocus={autoFocus}
            disabled={disabled}
            className="w-full bg-transparent px-4 py-3 text-white placeholder-gray-500 focus:outline-none disabled:opacity-50"
          />

          {type === 'password' && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="pr-4 text-gray-400 hover:text-cyan-400 transition-colors"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          )}

          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="pr-4"
            >
              <AlertCircle size={20} className="text-red-400" />
            </motion.div>
          )}
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -10, height: 0 }}
            className="mt-2 text-sm text-red-400 flex items-center gap-1"
          >
            <AlertCircle size={14} />
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

