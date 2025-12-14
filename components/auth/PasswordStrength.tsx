'use client';

import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';

interface PasswordStrengthProps {
  password: string;
}

export default function PasswordStrength({ password }: PasswordStrengthProps) {
  if (!password) return null;

  const checks = [
    { label: 'At least 6 characters', test: password.length >= 6 },
    { label: 'Has uppercase letter', test: /[A-Z]/.test(password) },
    { label: 'Has lowercase letter', test: /[a-z]/.test(password) },
    { label: 'Has number', test: /\d/.test(password) },
  ];

  const passedChecks = checks.filter(c => c.test).length;
  const strength = passedChecks / checks.length;

  const strengthColors = {
    weak: 'from-red-500 to-orange-500',
    medium: 'from-yellow-500 to-orange-500',
    strong: 'from-green-500 to-emerald-500',
  };

  const strengthColor = strength < 0.5 ? strengthColors.weak : strength < 0.75 ? strengthColors.medium : strengthColors.strong;

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      className="mt-3 space-y-2"
    >
      <div className="h-2 bg-dark-hover rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${strength * 100}%` }}
          transition={{ duration: 0.3 }}
          className={`h-full bg-gradient-to-r ${strengthColor}`}
        />
      </div>

      <div className="space-y-1">
        {checks.map((check, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="flex items-center gap-2 text-xs"
          >
            {check.test ? (
              <Check size={14} className="text-green-400" />
            ) : (
              <X size={14} className="text-gray-500" />
            )}
            <span className={check.test ? 'text-green-400' : 'text-gray-500'}>
              {check.label}
            </span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

