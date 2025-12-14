'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Reply, ChevronDown, ChevronRight } from 'lucide-react';
import { Comment as CommentType } from '@/types';
import { formatTimeAgo, shouldCollapseComment } from '@/lib/utils';
import VoteButton from './VoteButton';
import { getCurrentUser, getUserVote, saveVote, removeVote, saveComment, saveReport, getComments } from '@/lib/storage';

interface CommentProps {
  comment: CommentType;
  allComments: CommentType[];
  depth?: number;
  onUpdate?: () => void;
}

export default function Comment({ comment, allComments, depth = 0, onUpdate }: CommentProps) {
  const [isExpanded, setIsExpanded] = useState(!shouldCollapseComment(comment));
  const [showReply, setShowReply] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [showReportMenu, setShowReportMenu] = useState(false);
  const currentUser = getCurrentUser();
  const userVote = currentUser ? getUserVote(currentUser.id, undefined, comment.id) : undefined;

  const replies = allComments.filter(c => c.parentId === comment.id);

  const handleVote = (type: 'upvote' | 'downvote') => {
    if (!currentUser) return;

    const existingVote = getUserVote(currentUser.id, undefined, comment.id);
    let updatedComment = { ...comment };

    if (existingVote?.type === type) {
      removeVote(currentUser.id, undefined, comment.id);
      if (type === 'upvote') {
        updatedComment.upvotes = Math.max(0, updatedComment.upvotes - 1);
      } else {
        updatedComment.downvotes = Math.max(0, updatedComment.downvotes - 1);
      }
    } else {
      if (existingVote) {
        if (existingVote.type === 'upvote') {
          updatedComment.upvotes = Math.max(0, updatedComment.upvotes - 1);
        } else {
          updatedComment.downvotes = Math.max(0, updatedComment.downvotes - 1);
        }
      }
      
      saveVote({ userId: currentUser.id, commentId: comment.id, type });
      
      if (type === 'upvote') {
        updatedComment.upvotes += 1;
      } else {
        updatedComment.downvotes += 1;
      }
    }

    updatedComment.score = updatedComment.upvotes - updatedComment.downvotes;
    saveComment(updatedComment);
    onUpdate?.();
  };

  const handleReply = () => {
    if (!currentUser || !replyText.trim()) return;

    const newComment: CommentType = {
      id: `comment_${Date.now()}`,
      postId: comment.postId,
      content: replyText,
      author: currentUser.username,
      authorId: currentUser.id,
      upvotes: 0,
      downvotes: 0,
      score: 0,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      parentId: comment.id,
      replies: [],
      reports: 0,
      isCollapsed: false,
    };

    saveComment(newComment);
    setReplyText('');
    setShowReply(false);
    onUpdate?.();
  };

  const handleReport = (reason: string) => {
    if (!currentUser) return;
    saveReport({
      id: `report_${Date.now()}`,
      commentId: comment.id,
      userId: currentUser.id,
      reason,
      createdAt: Date.now(),
    });
    
    const updatedComment = { ...comment, reports: comment.reports + 1 };
    if (updatedComment.reports > 3) {
      updatedComment.isCollapsed = true;
    }
    saveComment(updatedComment);
    setShowReportMenu(false);
    onUpdate?.();
  };

  if (!isExpanded) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-dark-card rounded-lg p-3 border border-gray-800 cursor-pointer hover:border-cyan-500/50 transition-all"
        onClick={() => setIsExpanded(true)}
      >
        <p className="text-gray-400 text-sm">Comment collapsed. Click to expand.</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className={`${depth > 0 ? 'ml-8 border-l-2 border-gray-800 pl-4' : ''}`}
    >
      <div className="flex gap-3">
        <VoteButton
          upvotes={comment.upvotes}
          downvotes={comment.downvotes}
          score={comment.score}
          userVote={userVote?.type}
          onUpvote={() => handleVote('upvote')}
          onDownvote={() => handleVote('downvote')}
          compact
        />

        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-cyan-400">{comment.author}</span>
              <span className="text-xs text-gray-500">•</span>
              <span className="text-xs text-gray-400">{formatTimeAgo(comment.createdAt)}</span>
            </div>
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowReportMenu(!showReportMenu);
                }}
                className="text-gray-400 hover:text-red-400 text-sm"
              >
                ⋮
              </button>
              {showReportMenu && (
                <div className="absolute right-0 mt-2 bg-dark-hover border border-gray-700 rounded-lg shadow-lg z-10 min-w-[150px]">
                  <button
                    onClick={() => handleReport('Spam')}
                    className="block w-full text-left px-4 py-2 text-sm hover:bg-red-500/20 text-red-400"
                  >
                    Report Spam
                  </button>
                  <button
                    onClick={() => handleReport('Inappropriate')}
                    className="block w-full text-left px-4 py-2 text-sm hover:bg-red-500/20 text-red-400"
                  >
                    Report Inappropriate
                  </button>
                </div>
              )}
            </div>
          </div>

          <p className="text-gray-300 text-sm mb-2">{comment.content}</p>

          <div className="flex items-center gap-4">
            {currentUser && depth < 3 && (
              <button
                onClick={() => setShowReply(!showReply)}
                className="flex items-center gap-1 text-xs text-gray-400 hover:text-cyan-400 transition-colors"
              >
                <Reply size={14} />
                Reply
              </button>
            )}
          </div>

          {showReply && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-3"
            >
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a reply..."
                className="w-full bg-dark-hover border border-gray-700 rounded-lg p-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                rows={3}
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={handleReply}
                  className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg text-sm font-semibold hover:scale-105 transition-transform"
                >
                  Post Reply
                </button>
                <button
                  onClick={() => {
                    setShowReply(false);
                    setReplyText('');
                  }}
                  className="px-4 py-2 bg-gray-700 text-white rounded-lg text-sm hover:bg-gray-600"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          )}

          {replies.length > 0 && (
            <div className="mt-3 space-y-3">
              {replies.map((reply) => (
                <Comment
                  key={reply.id}
                  comment={reply}
                  allComments={allComments}
                  depth={depth + 1}
                  onUpdate={onUpdate}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}


