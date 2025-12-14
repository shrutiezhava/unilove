'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, ExternalLink, Flame } from 'lucide-react';
import Link from 'next/link';
import { Post } from '@/types';
import { formatTimeAgo, getBoardColor, shouldCollapsePost } from '@/lib/utils';
import VoteButton from './VoteButton';
import { useUser } from '@/contexts/UserContext';
import {
  getUserVote,
  saveVote,
  removeVote,
  savePost,
  saveReport,
} from '@/lib/storage';

interface PostCardProps {
  post: Post;
  onUpdate?: () => void;
}

export default function PostCard({ post, onUpdate }: PostCardProps) {
  const [isExpanded, setIsExpanded] = useState(!shouldCollapsePost(post));
  const [showReportMenu, setShowReportMenu] = useState(false);
  const [userVote, setUserVote] = useState<any>(undefined);
  const { user: currentUser } = useUser();

  /* =======================
     LOAD USER VOTE (FIXED)
     ======================= */
  useEffect(() => {
    if (!currentUser) {
      setUserVote(undefined);
      return;
    }

    const vote = getUserVote(currentUser.id, post.id);
    setUserVote(vote);
  }, [currentUser, post.id]);

  /* =======================
     HANDLE VOTE (FIXED)
     ======================= */
  const handleVote = (type: 'upvote' | 'downvote') => {
    if (!currentUser) return;

    const existingVote = getUserVote(currentUser.id, post.id);
    const updatedPost = { ...post };

    if (existingVote?.type === type) {
      // Remove vote
      removeVote(currentUser.id, post.id);

      if (type === 'upvote') updatedPost.upvotes--;
      else updatedPost.downvotes--;

      setUserVote(undefined);
    } else {
      // Change or add vote
      if (existingVote) {
        if (existingVote.type === 'upvote') updatedPost.upvotes--;
        else updatedPost.downvotes--;
      }

      saveVote({
        userId: currentUser.id,
        postId: post.id,
        type,
      });

      if (type === 'upvote') updatedPost.upvotes++;
      else updatedPost.downvotes++;

      setUserVote({ type });
    }

    updatedPost.score = updatedPost.upvotes - updatedPost.downvotes;
    updatedPost.isHot = updatedPost.score > 10;

    savePost(updatedPost);
    onUpdate?.();
  };

  /* =======================
     HANDLE REPORT
     ======================= */
  const handleReport = (reason: string) => {
    if (!currentUser) return;

    saveReport({
      id: `report_${Date.now()}`,
      postId: post.id,
      userId: currentUser.id,
      reason,
      createdAt: Date.now(),
    });

    const updatedPost = {
      ...post,
      reports: post.reports + 1,
      isCollapsed: post.reports + 1 > 5,
    };

    savePost(updatedPost);
    setShowReportMenu(false);
    onUpdate?.();
  };

  /* =======================
     COLLAPSED STATE
     ======================= */
  if (!isExpanded) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-dark-card rounded-xl p-4 border border-gray-800 cursor-pointer hover:border-cyan-500/50"
        onClick={() => setIsExpanded(true)}
      >
        <p className="text-gray-400 text-sm">
          Post collapsed due to reports. Click to expand.
        </p>
      </motion.div>
    );
  }

  const boardColor = getBoardColor(post.board);
  const isConfessions = post.board === 'confessions';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.01 }}
      className={`bg-dark-card rounded-xl p-6 border border-gray-800 hover:border-cyan-500/50 transition-all ${
        post.isHot ? 'ring-2 ring-pink-500/50' : ''
      } ${isConfessions ? 'bg-gradient-to-r from-pink-500/10 to-purple-500/10' : ''}`}
    >
      <div className="flex gap-4">
        {!isConfessions && (
          <VoteButton
            upvotes={post.upvotes}
            downvotes={post.downvotes}
            score={post.score}
            userVote={userVote?.type}
            onUpvote={() => handleVote('upvote')}
            onDownvote={() => handleVote('downvote')}
          />
        )}

        <div className="flex-1">
          <div className="flex justify-between mb-2">
            <Link
              href={`/board/${post.board}`}
              className={`px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r ${boardColor}`}
            >
              {post.board}
            </Link>

            <button
              onClick={() => setShowReportMenu(!showReportMenu)}
              className="text-gray-400 hover:text-red-400"
            >
              ⋮
            </button>

            {showReportMenu && (
              <div className="absolute right-6 mt-8 bg-dark-hover border border-gray-700 rounded-lg z-10">
                <button
                  onClick={() => handleReport('Spam')}
                  className="block px-4 py-2 text-sm text-red-400 hover:bg-red-500/20"
                >
                  Report Spam
                </button>
                <button
                  onClick={() => handleReport('Inappropriate')}
                  className="block px-4 py-2 text-sm text-red-400 hover:bg-red-500/20"
                >
                  Report Inappropriate
                </button>
              </div>
            )}
          </div>

          <Link href={`/post/${post.id}`}>
            <h2 className="text-xl font-bold mb-2 hover:text-cyan-400">
              {post.title}
            </h2>
          </Link>

          {post.type === 'image' && post.imageUrl && (
            <img
              src={post.imageUrl}
              alt={post.title}
              className="rounded-lg my-3"
            />
          )}

          {post.type === 'link' && post.linkUrl && (
            <a
              href={post.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-400 flex items-center gap-2"
            >
              <ExternalLink size={16} />
              {post.linkUrl}
            </a>
          )}

          {post.content && (
            <p className="text-gray-300 my-3 line-clamp-3">
              {post.content}
            </p>
          )}

          <div className="text-sm text-gray-400 flex gap-3">
            <span>by {post.author}</span>
            <span>•</span>
            <span>{formatTimeAgo(post.createdAt)}</span>
            <span>•</span>
            <Link href={`/post/${post.id}`} className="flex gap-1">
              <MessageCircle size={14} />
              {post.commentCount}
            </Link>
            {post.isHot && (
              <span className="flex gap-1 text-pink-400">
                <Flame size={14} /> HOT
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
