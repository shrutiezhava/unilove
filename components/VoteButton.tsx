'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUp, ArrowDown } from 'lucide-react';

interface VoteButtonProps {
  upvotes: number;
  downvotes: number;
  score: number;
  userVote?: 'upvote' | 'downvote' | null;
  onUpvote: () => void;
  onDownvote: () => void;
  compact?: boolean;
}

export default function VoteButton({
  upvotes,
  downvotes,
  score,
  userVote,
  onUpvote,
  onDownvote,
  compact = false,
}: VoteButtonProps) {
  const [isAnimating, setIsAnimating] = useState(false);

  const handleUpvote = () => {
    setIsAnimating(true);
    onUpvote();
    setTimeout(() => setIsAnimating(false), 500);
  };

  const handleDownvote = () => {
    setIsAnimating(true);
    onDownvote();
    setTimeout(() => setIsAnimating(false), 500);
  };

  if (compact) {
    return (
      <div className="flex flex-col items-center gap-1">
        <motion.button
          onClick={handleUpvote}
          className={`p-1 rounded transition-all ${
            userVote === 'upvote'
              ? 'text-neon-cyan bg-cyan-500/20 glow-cyan'
              : 'text-gray-400 hover:text-neon-cyan hover:bg-cyan-500/10'
          }`}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9, rotate: -5 }}
        >
          <ArrowUp size={16} />
        </motion.button>
        <span className={`text-sm font-bold ${
          score > 0 ? 'text-neon-cyan' : score < 0 ? 'text-red-400' : 'text-gray-400'
        }`}>
          {score}
        </span>
        <motion.button
          onClick={handleDownvote}
          className={`p-1 rounded transition-all ${
            userVote === 'downvote'
              ? 'text-red-400 bg-red-500/20'
              : 'text-gray-400 hover:text-red-400 hover:bg-red-500/10'
          }`}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9, rotate: 5 }}
        >
          <ArrowDown size={16} />
        </motion.button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <motion.button
        onClick={handleUpvote}
        className={`p-2 rounded-lg transition-all ${
          userVote === 'upvote'
            ? 'text-neon-cyan bg-cyan-500/20 glow-cyan'
            : 'text-gray-400 hover:text-neon-cyan hover:bg-cyan-500/10'
        }`}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9, rotate: -5 }}
        animate={isAnimating && userVote === 'upvote' ? { rotate: [0, -10, 10, -10, 0] } : {}}
      >
        <ArrowUp size={20} />
      </motion.button>
      <motion.span
        className={`text-lg font-bold ${
          score > 0 ? 'text-neon-cyan' : score < 0 ? 'text-red-400' : 'text-gray-400'
        }`}
        animate={isAnimating ? { scale: [1, 1.2, 1] } : {}}
      >
        {score}
      </motion.span>
      <motion.button
        onClick={handleDownvote}
        className={`p-2 rounded-lg transition-all ${
          userVote === 'downvote'
            ? 'text-red-400 bg-red-500/20'
            : 'text-gray-400 hover:text-red-400 hover:bg-red-500/10'
        }`}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9, rotate: 5 }}
        animate={isAnimating && userVote === 'downvote' ? { rotate: [0, 10, -10, 10, 0] } : {}}
      >
        <ArrowDown size={20} />
      </motion.button>
    </div>
  );
}


