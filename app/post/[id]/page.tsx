'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Post, Comment as CommentType } from '@/types';
import { getPosts, getComments, getCommentsByPostId, saveComment, getCurrentUser, initializeDemoData } from '@/lib/storage';
import { formatTimeAgo, buildCommentTree, getBoardColor, getBoardDisplayName } from '@/lib/utils';
import { MessageCircle, ArrowLeft, ExternalLink, Image as ImageIcon } from 'lucide-react';
import Link from 'next/link';
import VoteButton from '@/components/VoteButton';
import Comment from '@/components/Comment';
import BottomNav from '@/components/BottomNav';
import { getUserVote, saveVote, removeVote, savePost } from '@/lib/storage';

export default function PostPage() {
  const params = useParams();
  const router = useRouter();
  const postId = params.id as string;
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<CommentType[]>([]);
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    initializeDemoData();
    loadPost();
    loadComments();
  }, [postId]);

  const loadPost = () => {
    const posts = getPosts();
    const foundPost = posts.find(p => p.id === postId);
    setPost(foundPost || null);
  };

  const loadComments = () => {
    const allComments = getComments();
    const postComments = allComments.filter(c => c.postId === postId);
    setComments(postComments);
  };

  const handleCommentSubmit = () => {
    const currentUser = getCurrentUser();
    if (!currentUser || !commentText.trim() || !post) return;

    setIsSubmitting(true);

    const newComment: CommentType = {
      id: `comment_${Date.now()}`,
      postId: post.id,
      content: commentText.trim(),
      author: currentUser.username,
      authorId: currentUser.id,
      upvotes: 0,
      downvotes: 0,
      score: 0,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      replies: [],
      reports: 0,
      isCollapsed: false,
    };

    saveComment(newComment);
    
    const updatedPost = { ...post, commentCount: post.commentCount + 1 };
    savePost(updatedPost);
    
    setCommentText('');
    setIsSubmitting(false);
    loadComments();
    loadPost();
  };

  const handleVote = (type: 'upvote' | 'downvote') => {
    if (!post) return;
    const currentUser = getCurrentUser();
    if (!currentUser) return;

    const existingVote = getUserVote(currentUser.id, post.id);
    let updatedPost = { ...post };

    if (existingVote?.type === type) {
      removeVote(currentUser.id, post.id);
      if (type === 'upvote') {
        updatedPost.upvotes = Math.max(0, updatedPost.upvotes - 1);
      } else {
        updatedPost.downvotes = Math.max(0, updatedPost.downvotes - 1);
      }
    } else {
      if (existingVote) {
        if (existingVote.type === 'upvote') {
          updatedPost.upvotes = Math.max(0, updatedPost.upvotes - 1);
        } else {
          updatedPost.downvotes = Math.max(0, updatedPost.downvotes - 1);
        }
      }
      
      saveVote({ userId: currentUser.id, postId: post.id, type });
      
      if (type === 'upvote') {
        updatedPost.upvotes += 1;
      } else {
        updatedPost.downvotes += 1;
      }
    }

    updatedPost.score = updatedPost.upvotes - updatedPost.downvotes;
    updatedPost.isHot = updatedPost.score > 10;
    savePost(updatedPost);
    setPost(updatedPost);
  };

  if (!post) {
    return (
      <div className="min-h-screen pb-20 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 text-lg mb-4">Post not found</p>
          <Link
            href="/"
            className="text-cyan-400 hover:text-cyan-300"
          >
            Go back home
          </Link>
        </div>
      </div>
    );
  }

  const currentUser = getCurrentUser();
  const userVote = currentUser ? getUserVote(currentUser.id, post.id) : undefined;
  const rootComments = buildCommentTree(comments);
  const boardColor = getBoardColor(post.board);
  const isConfessions = post.board === 'confessions';

  return (
    <div className="min-h-screen pb-20">
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-4"
        >
          <ArrowLeft size={20} />
          Back
        </button>

        {/* Post */}
        <div className={`bg-dark-card rounded-xl p-6 border border-gray-800 mb-6 ${
          isConfessions ? 'bg-gradient-to-r from-pink-500/10 to-purple-500/10' : ''
        }`}>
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
              <div className="flex items-center gap-2 mb-3">
                <Link
                  href={`/board/${post.board}`}
                  className={`px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r ${boardColor} text-white`}
                >
                  {getBoardDisplayName(post.board)}
                </Link>
                {post.flair && (
                  <span className="px-2 py-1 rounded text-xs bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                    {post.flair}
                  </span>
                )}
              </div>

              <h1 className="text-3xl font-bold mb-4">{post.title}</h1>

              {post.type === 'image' && post.imageUrl && (
                <div className="my-4 rounded-lg overflow-hidden">
                  <img
                    src={post.imageUrl}
                    alt={post.title}
                    className="w-full h-auto max-h-96 object-cover"
                  />
                </div>
              )}

              {post.type === 'link' && post.linkUrl && (
                <a
                  href={post.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 mb-4"
                >
                  <ExternalLink size={16} />
                  {post.linkUrl}
                </a>
              )}

              {post.content && (
                <p className="text-gray-300 mb-4 whitespace-pre-wrap">{post.content}</p>
              )}

              <div className="flex items-center gap-4 text-sm text-gray-400 mb-4">
                <span>by {post.author}</span>
                <span>•</span>
                <span>{formatTimeAgo(post.createdAt)}</span>
              </div>

              {post.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 rounded text-xs bg-gray-800 text-gray-300"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Comment Form */}
        {currentUser && (
          <div className="bg-dark-card rounded-xl p-4 border border-gray-800 mb-6">
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add a comment..."
              rows={4}
              className="w-full bg-dark-hover border border-gray-700 rounded-lg p-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 resize-none mb-3"
            />
            <button
              onClick={handleCommentSubmit}
              disabled={isSubmitting || !commentText.trim()}
              className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold px-6 py-2 rounded-lg hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        )}

        {/* Comments */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <MessageCircle size={24} />
            {post.commentCount} {post.commentCount === 1 ? 'Comment' : 'Comments'}
          </h2>

          {rootComments.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              No comments yet. Be the first to comment!
            </div>
          ) : (
            <div className="space-y-4">
              {rootComments.map((comment) => (
                <Comment
                  key={comment.id}
                  comment={comment}
                  allComments={comments}
                  onUpdate={loadComments}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}

