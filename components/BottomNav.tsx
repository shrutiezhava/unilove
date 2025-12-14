'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Home, Grid3x3, Plus, Heart, User, LogIn } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import CreatePostModal from './CreatePostModal';
import { useUser } from '@/contexts/UserContext';

export default function BottomNav() {
  const pathname = usePathname();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { user } = useUser();

  const navItems = [
    { icon: Home, label: 'Home', href: '/' },
    { icon: Grid3x3, label: 'Boards', href: '/boards' },
    { icon: Plus, label: 'Create', href: '#', action: () => setShowCreateModal(true) },
    { icon: Heart, label: 'Confessions', href: '/board/confessions' },
    user 
      ? { icon: User, label: 'Profile', href: '/profile' }
      : { icon: LogIn, label: 'Login', href: '/login' },
  ];

  return (
    <>
      <motion.nav
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="fixed bottom-0 left-0 right-0 bg-dark-card border-t border-gray-800 z-40"
      >
        <div className="flex justify-around items-center h-16 px-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            
            if (item.action || (item.href === '#' && !item.action)) {
              return (
                <motion.button
                  key={item.label}
                  onClick={item.action}
                  className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-dark-hover transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  {item.label === 'Create' ? (
                    <div className="p-2 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full">
                      <Icon size={20} className="text-white" />
                    </div>
                  ) : (
                    <Icon
                      size={20}
                      className={isActive ? 'text-cyan-400' : 'text-gray-400'}
                    />
                  )}
                  <span
                    className={`text-xs ${
                      isActive ? 'text-cyan-400' : 'text-gray-400'
                    }`}
                  >
                    {item.label}
                  </span>
                </motion.button>
              );
            }

            return (
              <Link key={item.label} href={item.href}>
                <motion.div
                  className="flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-dark-hover transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <Icon
                    size={20}
                    className={isActive ? 'text-cyan-400' : 'text-gray-400'}
                  />
                  <span
                    className={`text-xs ${
                      isActive ? 'text-cyan-400' : 'text-gray-400'
                    }`}
                  >
                    {item.label}
                  </span>
                </motion.div>
              </Link>
            );
          })}
        </div>
      </motion.nav>

      <CreatePostModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onPostCreated={() => {
          setShowCreateModal(false);
          if (typeof window !== 'undefined') {
            window.location.reload();
          }
        }}
      />

    </>
  );
}

