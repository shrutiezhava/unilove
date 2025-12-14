'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { Post, BoardType, SortType } from '@/types';
import { getPosts, initializeDemoData } from '@/lib/storage';
import { sortPosts, filterPostsByBoard, getBoardDisplayName, getBoardColor } from '@/lib/utils';
import PostCard from '@/components/PostCard';
import SortButtons from '@/components/SortButtons';
import BottomNav from '@/components/BottomNav';
import CreatePostModal from '@/components/CreatePostModal';

export default function BoardPage() {
  const params = useParams();
  const board = params.board as BoardType;
  const [posts, setPosts] = useState<Post[]>([]);
  const [sortType, setSortType] = useState<SortType>('hot');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const boardColor = getBoardColor(board);
  const isConfessions = board === 'confessions';

  const loadPosts = useCallback(() => {
    let allPosts = getPosts();
    allPosts = filterPostsByBoard(allPosts, board);
    
    // For confessions, sort by new (chronological) only
    if (isConfessions) {
      allPosts = allPosts.sort((a, b) => b.createdAt - a.createdAt);
    } else {
      const sorted = sortPosts(allPosts, sortType);
      allPosts = sorted;
    }
    
    setPosts(allPosts);
  }, [board, sortType, isConfessions]);

  useEffect(() => {
    initializeDemoData();
    loadPosts();
  }, [loadPosts]);

  return (
    <div className="min-h-screen pb-20">
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Header */}
        <div className={`mb-6 p-6 rounded-xl bg-gradient-to-r ${boardColor} bg-opacity-20 border border-gray-700`}>
          <h1 className="text-4xl font-bold mb-2 text-white">
            {getBoardDisplayName(board)}
          </h1>
          <p className="text-gray-300">
            {isConfessions && 'Anonymous confessions - no voting, chronological order'}
            {!isConfessions && `All posts from ${getBoardDisplayName(board)}`}
          </p>
        </div>

        {/* Sort Buttons - Hidden for confessions */}
        {!isConfessions && (
          <div className="mb-6">
            <SortButtons sortType={sortType} onSortChange={setSortType} />
          </div>
        )}

        {/* Create Post Button */}
        <div className="mb-6">
          <button
            onClick={() => setShowCreateModal(true)}
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-bold py-3 rounded-lg hover:scale-105 transition-transform"
          >
            + Create Post
          </button>
        </div>

        {/* Posts Feed */}
        {posts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg mb-2">No posts here yet</p>
            <p className="text-gray-500 text-sm">Start the conversation! 🚀</p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} onUpdate={loadPosts} />
            ))}
          </div>
        )}
      </div>

      <CreatePostModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        board={board}
        onPostCreated={loadPosts}
      />

      <BottomNav />
    </div>
  );
}

