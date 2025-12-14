'use client';

import { useState, useEffect, useCallback } from 'react';
import { Post, FeedTab, SortType } from '@/types';
import { getPosts } from '@/lib/storage';
import { sortPosts, filterPostsByBoard } from '@/lib/utils';
import PostCard from '@/components/PostCard';
import FeedTabs from '@/components/FeedTabs';
import SortButtons from '@/components/SortButtons';
import BottomNav from '@/components/BottomNav';
import { useRealtimePosts } from '@/hooks/useRealtime';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';
import { motion, AnimatePresence } from 'framer-motion';

export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [activeTab, setActiveTab] = useState<FeedTab>('for-you');
  const [sortType, setSortType] = useState<SortType>('hot');
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [offset, setOffset] = useState(0);
  const PAGE_SIZE = 20;

  const loadPosts = useCallback(async (reset = false) => {
    const currentOffset = reset ? 0 : offset;
    setLoading(true);

    try {
      let allPosts = await getPosts(
        activeTab === 'academics' ? 'academics' :
        activeTab === 'confessions' ? 'confessions' :
        activeTab === 'placements' ? 'placements' : undefined,
        PAGE_SIZE,
        currentOffset
      );

      // Filter by tab if needed
      if (activeTab === 'academics') {
        allPosts = filterPostsByBoard(allPosts, 'academics');
      } else if (activeTab === 'confessions') {
        allPosts = filterPostsByBoard(allPosts, 'confessions');
      } else if (activeTab === 'placements') {
        allPosts = filterPostsByBoard(allPosts, 'placements');
      }

      // Sort posts
      const sorted = sortPosts(allPosts, sortType);

      if (reset) {
        setPosts(sorted);
        setOffset(PAGE_SIZE);
      } else {
        setPosts(prev => [...prev, ...sorted]);
        setOffset(prev => prev + PAGE_SIZE);
      }

      setHasMore(sorted.length === PAGE_SIZE);
    } catch (error) {
      console.error('Error loading posts:', error);
    } finally {
      setLoading(false);
    }
  }, [activeTab, sortType, offset]);

  useEffect(() => {
    setOffset(0);
    loadPosts(true);
  }, [activeTab, sortType]);

  // Real-time new posts
  const newPost = useRealtimePosts(undefined, (post) => {
    setPosts(prev => [post, ...prev]);
  });

  // Infinite scroll
  const { loadMoreRef } = useInfiniteScroll({
    hasMore,
    loading,
    onLoadMore: () => loadPosts(false),
  });

  return (
    <div className="min-h-screen pb-20">
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-cyan-400 via-pink-400 to-lime-400 bg-clip-text text-transparent">
            UniLove
          </h1>
          <p className="text-gray-400">Your campus community hub</p>
        </div>

        {/* Feed Tabs */}
        <div className="mb-4">
          <FeedTabs activeTab={activeTab} onTabChange={setActiveTab} />
        </div>

        {/* Sort Buttons */}
        <div className="mb-6">
          <SortButtons sortType={sortType} onSortChange={setSortType} />
        </div>

        {/* Real-time new post indicator */}
        <AnimatePresence>
          {newPost && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-4 p-3 bg-gradient-to-r from-cyan-500/20 to-pink-500/20 border border-cyan-500/50 rounded-lg text-center"
            >
              <p className="text-sm text-cyan-400">✨ New post appeared!</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Posts Feed */}
        {posts.length === 0 && !loading ? (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg mb-2">No posts here yet</p>
            <p className="text-gray-500 text-sm">Start the conversation! 🚀</p>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {posts.map((post, idx) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <PostCard post={post} onUpdate={() => loadPosts(true)} />
                </motion.div>
              ))}
            </div>

            {/* Infinite scroll trigger */}
            <div ref={loadMoreRef} className="h-10" />

            {/* Loading indicator */}
            {loading && (
              <div className="text-center py-8">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400"></div>
              </div>
            )}

            {!hasMore && posts.length > 0 && (
              <div className="text-center py-8 text-gray-500 text-sm">
                You've reached the end! 🎉
              </div>
            )}
          </>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
