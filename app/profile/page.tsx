'use client';

import { useState, useEffect } from 'react';
import { User, Post } from '@/types';
import { getCurrentUser, getUsers, getPosts, initializeDemoData } from '@/lib/storage';
import { formatTimeAgo } from '@/lib/utils';
import BottomNav from '@/components/BottomNav';
import PostCard from '@/components/PostCard';
import { Award, TrendingUp, Calendar } from 'lucide-react';

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [userPosts, setUserPosts] = useState<Post[]>([]);

  useEffect(() => {
    initializeDemoData();
    const currentUser = getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
      const allPosts = getPosts();
      const posts = allPosts.filter(p => p.authorId === currentUser.id);
      setUserPosts(posts);
    }
  }, []);

  if (!user) {
    return (
      <div className="min-h-screen pb-20 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 text-lg mb-4">Not logged in</p>
          <p className="text-gray-500 text-sm">Please log in to view your profile</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20">
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Profile Header */}
        <div className="bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-xl p-6 border border-cyan-500/30 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">{user.username}</h1>
              <div className="flex items-center gap-4 text-sm text-gray-300">
                <div className="flex items-center gap-1">
                  <TrendingUp size={16} />
                  <span>{user.reputation} reputation</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar size={16} />
                  <span>Joined {formatTimeAgo(user.createdAt)}</span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold text-cyan-400">{user.reputation}</div>
              <div className="text-sm text-gray-400">Reputation</div>
            </div>
          </div>

          {/* Badges */}
          {user.badges.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {user.badges.map((badge, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-pink-500/20 to-purple-500/20 border border-pink-500/30 rounded-full text-sm"
                >
                  <Award size={14} className="text-pink-400" />
                  <span className="text-pink-400">{badge}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* User Posts */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-4">Your Posts</h2>
          {userPosts.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <p>You haven't posted anything yet</p>
              <p className="text-sm text-gray-500 mt-2">Start sharing with the community!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {userPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}


