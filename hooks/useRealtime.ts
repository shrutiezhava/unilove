'use client';

import { useEffect, useState } from 'react';
import { getSupabaseClient } from '@/lib/supabase/client';
import { Post, Comment } from '@/types';

const supabase = getSupabaseClient();

export function useRealtimePosts(boardId?: string, onNewPost?: (post: Post) => void) {
  const [newPost, setNewPost] = useState<Post | null>(null);

  useEffect(() => {
    if (!supabase) return;

    const channel = supabase
      .channel('posts')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'posts',
          ...(boardId && { filter: `board_id=eq.${boardId}` }),
        },
        (payload) => {
          // Transform Supabase post to app Post format
          const post: Post = {
            id: payload.new.id,
            board: 'academics', // Will be updated from board relation
            type: payload.new.type,
            title: payload.new.title,
            content: payload.new.content,
            author: 'Unknown',
            authorId: payload.new.author_id,
            upvotes: payload.new.upvotes || 0,
            downvotes: payload.new.downvotes || 0,
            score: payload.new.score || 0,
            flair: payload.new.flair || undefined,
            tags: payload.new.tags || [],
            imageUrl: payload.new.image_url || undefined,
            linkUrl: payload.new.link_url || undefined,
            createdAt: new Date(payload.new.created_at).getTime(),
            updatedAt: new Date(payload.new.updated_at).getTime(),
            commentCount: payload.new.comment_count || 0,
            reports: payload.new.reports || 0,
            isCollapsed: payload.new.is_collapsed || false,
            isHot: payload.new.is_hot || false,
            boostUntil: payload.new.boost_until ? new Date(payload.new.boost_until).getTime() : undefined,
          };
          setNewPost(post);
          onNewPost?.(post);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [boardId, onNewPost]);

  return newPost;
}

export function useRealtimeComments(postId: string, onNewComment?: (comment: Comment) => void) {
  const [newComment, setNewComment] = useState<Comment | null>(null);

  useEffect(() => {
    if (!supabase) return;

    const channel = supabase
      .channel(`comments:${postId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'comments',
          filter: `post_id=eq.${postId}`,
        },
        (payload) => {
          const comment: Comment = {
            id: payload.new.id,
            postId: payload.new.post_id,
            content: payload.new.content,
            author: 'Unknown',
            authorId: payload.new.author_id,
            upvotes: payload.new.upvotes || 0,
            downvotes: payload.new.downvotes || 0,
            score: payload.new.score || 0,
            createdAt: new Date(payload.new.created_at).getTime(),
            updatedAt: new Date(payload.new.updated_at).getTime(),
            parentId: payload.new.parent_comment_id || undefined,
            replies: [],
            reports: payload.new.reports || 0,
            isCollapsed: payload.new.is_collapsed || false,
          };
          setNewComment(comment);
          onNewComment?.(comment);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'comments',
          filter: `post_id=eq.${postId}`,
        },
        () => {
          // Trigger refresh
          setNewComment({} as Comment);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [postId, onNewComment]);

  return newComment;
}

export function useRealtimeVotes(postId?: string, commentId?: string) {
  const [voteUpdate, setVoteUpdate] = useState<any>(null);

  useEffect(() => {
    if (!supabase) return;

    const channel = supabase
      .channel(`votes:${postId || commentId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'votes',
          ...(postId && { filter: `post_id=eq.${postId}` }),
          ...(commentId && { filter: `comment_id=eq.${commentId}` }),
        },
        () => {
          setVoteUpdate({ timestamp: Date.now() });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [postId, commentId]);

  return voteUpdate;
}


