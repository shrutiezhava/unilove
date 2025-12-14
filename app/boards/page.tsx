'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { BoardType, getBoardDisplayName, getBoardColor } from '@/lib/utils';
import BottomNav from '@/components/BottomNav';

const boards: BoardType[] = ['academics', 'confessions', 'placements', 'rants', 'memes', 'events'];

export default function BoardsPage() {
  return (
    <div className="min-h-screen pb-20">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-cyan-400 via-pink-400 to-lime-400 bg-clip-text text-transparent">
          Boards
        </h1>
        <p className="text-gray-400 mb-8">Explore different communities</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {boards.map((board, idx) => {
            const boardColor = getBoardColor(board);
            return (
              <Link key={board} href={`/board/${board}`}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className={`bg-gradient-to-br ${boardColor} p-6 rounded-xl cursor-pointer shadow-lg hover:shadow-2xl transition-all`}
                >
                  <h2 className="text-2xl font-bold text-white mb-2">
                    {getBoardDisplayName(board)}
                  </h2>
                  <p className="text-white/80 text-sm">
                    {board === 'academics' && 'Study groups, notes, and academic discussions'}
                    {board === 'confessions' && 'Anonymous confessions and secrets'}
                    {board === 'placements' && 'Job opportunities and career advice'}
                    {board === 'rants' && 'Let it all out, no judgment'}
                    {board === 'memes' && 'Campus memes and humor'}
                    {board === 'events' && 'Campus events and activities'}
                  </p>
                </motion.div>
              </Link>
            );
          })}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}


