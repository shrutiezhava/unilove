import { getSupabaseClient } from '../supabase/client';
import { Post, Comment, User, Vote, Report, BoardType } from '@/types';
import * as LocalStorage from './local-storage';

// #region agent log
if (typeof window !== 'undefined') {
  fetch('http://127.0.0.1:7242/ingest/ac4bf9fe-7615-4b27-8cd4-09392b742ec4', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      location: 'lib/storage/supabase-storage.ts:5',
      message: 'supabase-storage.ts module loading - calling getSupabaseClient',
      data: {
        getSupabaseClientType: typeof getSupabaseClient,
        isFunction: typeof getSupabaseClient === 'function',
      },
      timestamp: Date.now(),
      sessionId: 'debug-session',
      runId: 'run1',
      hypothesisId: 'A',
    }),
  }).catch(() => {});
}
// #endregion

const supabase = getSupabaseClient();

// #region agent log
if (typeof window !== 'undefined') {
  fetch('http://127.0.0.1:7242/ingest/ac4bf9fe-7615-4b27-8cd4-09392b742ec4', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      location: 'lib/storage/supabase-storage.ts:5',
      message: 'getSupabaseClient result in storage',
      data: {
        supabaseIsNull: supabase === null,
        supabaseType: typeof supabase,
      },
      timestamp: Date.now(),
      sessionId: 'debug-session',
      runId: 'run1',
      hypothesisId: 'A',
    }),
  }).catch(() => {});
}
// #endregion

// Helper to check if Supabase is available
function isSupabaseAvailable(): boolean {
  return supabase !== null && !!process.env.NEXT_PUBLIC_SUPABASE_URL;
}

// Convert Supabase user to app User type
function supabaseUserToUser(supabaseUser: any): User {
  return {
    id: supabaseUser.id,
    username: supabaseUser.username,
    reputation: supabaseUser.reputation || 0,
    badges: supabaseUser.badges || [],
    createdAt: new Date(supabaseUser.created_at).getTime(),
  };
}

// Convert app Post to Supabase format
function postToSupabase(post: Post, boardId: string) {
  return {
    id: post.id,
    board_id: boardId,
    author_id: post.authorId,
    type: post.type,
    title: post.title,
    content: post.content,
    image_url: post.imageUrl || null,
    link_url: post.linkUrl || null,
    flair: post.flair || null,
    tags: post.tags || [],
    upvotes: post.upvotes,
    downvotes: post.downvotes,
    score: post.score,
    comment_count: post.commentCount,
    reports: post.reports,
    is_collapsed: post.isCollapsed,
    is_hot: post.isHot,
    is_pinned: false,
    boost_until: post.boostUntil ? new Date(post.boostUntil).toISOString() : null,
    created_at: new Date(post.createdAt).toISOString(),
    updated_at: new Date(post.updatedAt).toISOString(),
  };
}

// Convert Supabase post to app Post
function supabasePostToPost(supabasePost: any, board: BoardType): Post {
  return {
    id: supabasePost.id,
    board,
    type: supabasePost.type,
    title: supabasePost.title,
    content: supabasePost.content,
    author: supabasePost.author?.username || 'Unknown',
    authorId: supabasePost.author_id,
    upvotes: supabasePost.upvotes || 0,
    downvotes: supabasePost.downvotes || 0,
    score: supabasePost.score || 0,
    flair: supabasePost.flair || undefined,
    tags: supabasePost.tags || [],
    imageUrl: supabasePost.image_url || undefined,
    linkUrl: supabasePost.link_url || undefined,
    createdAt: new Date(supabasePost.created_at).getTime(),
    updatedAt: new Date(supabasePost.updated_at).getTime(),
    commentCount: supabasePost.comment_count || 0,
    reports: supabasePost.reports || 0,
    isCollapsed: supabasePost.is_collapsed || false,
    isHot: supabasePost.is_hot || false,
    boostUntil: supabasePost.boost_until ? new Date(supabasePost.boost_until).getTime() : undefined,
  };
}

// Convert Supabase comment to app Comment
function supabaseCommentToComment(supabaseComment: any): Comment {
  return {
    id: supabaseComment.id,
    postId: supabaseComment.post_id,
    content: supabaseComment.content,
    author: supabaseComment.author?.username || 'Unknown',
    authorId: supabaseComment.author_id,
    upvotes: supabaseComment.upvotes || 0,
    downvotes: supabaseComment.downvotes || 0,
    score: supabaseComment.score || 0,
    createdAt: new Date(supabaseComment.created_at).getTime(),
    updatedAt: new Date(supabaseComment.updated_at).getTime(),
    parentId: supabaseComment.parent_comment_id || undefined,
    replies: supabaseComment.replies || [],
    reports: supabaseComment.reports || 0,
    isCollapsed: supabaseComment.is_collapsed || false,
  };
}

// Get board ID from slug
async function getBoardId(slug: BoardType): Promise<string | null> {
  if (!isSupabaseAvailable()) return null;
  
  const { data, error } = await supabase!
    .from('boards')
    .select('id')
    .eq('slug', slug)
    .single();
  
  if (error || !data) return null;
  return data.id;
}

// Posts
export async function getPosts(board?: BoardType, limit = 50, offset = 0): Promise<Post[]> {
  if (!isSupabaseAvailable()) {
    return LocalStorage.getPosts();
  }

  try {
    let query = supabase!
      .from('posts')
      .select(`
        *,
        author:users!posts_author_id_fkey(username)
      `)
      .order('is_pinned', { ascending: false })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (board) {
      const boardId = await getBoardId(board);
      if (boardId) {
        query = query.eq('board_id', boardId);
      }
    }

    const { data, error } = await query;

    if (error) throw error;
    if (!data) return [];

    return data.map((post: any) => supabasePostToPost(post, board || 'academics'));
  } catch (error) {
    console.error('Error fetching posts from Supabase:', error);
    return LocalStorage.getPosts();
  }
}

export async function getPost(postId: string): Promise<Post | null> {
  if (!isSupabaseAvailable()) {
    const posts = LocalStorage.getPosts();
    return posts.find(p => p.id === postId) || null;
  }

  try {
    const { data, error } = await supabase!
      .from('posts')
      .select(`
        *,
        author:users!posts_author_id_fkey(username),
        board:boards!posts_board_id_fkey(slug)
      `)
      .eq('id', postId)
      .single();

    if (error) throw error;
    if (!data) return null;

    return supabasePostToPost(data, data.board?.slug || 'academics');
  } catch (error) {
    console.error('Error fetching post from Supabase:', error);
    const posts = LocalStorage.getPosts();
    return posts.find(p => p.id === postId) || null;
  }
}

export async function savePost(post: Post): Promise<void> {
  if (!isSupabaseAvailable()) {
    LocalStorage.savePost(post);
    return;
  }

  try {
    const boardId = await getBoardId(post.board);
    if (!boardId) throw new Error('Board not found');

    const postData = postToSupabase(post, boardId);

    if (post.id.startsWith('post_')) {
      // New post
      const { error } = await supabase!
        .from('posts')
        .insert(postData);
      
      if (error) throw error;
    } else {
      // Update existing
      const { error } = await supabase!
        .from('posts')
        .update(postData)
        .eq('id', post.id);
      
      if (error) throw error;
    }
  } catch (error) {
    console.error('Error saving post to Supabase:', error);
    LocalStorage.savePost(post);
  }
}

export async function deletePost(postId: string): Promise<void> {
  if (!isSupabaseAvailable()) {
    LocalStorage.deletePost(postId);
    return;
  }

  try {
    const { error } = await supabase!
      .from('posts')
      .delete()
      .eq('id', postId);
    
    if (error) throw error;
  } catch (error) {
    console.error('Error deleting post from Supabase:', error);
    LocalStorage.deletePost(postId);
  }
}

// Comments
export async function getComments(postId?: string): Promise<Comment[]> {
  if (!isSupabaseAvailable()) {
    return postId 
      ? LocalStorage.getCommentsByPostId(postId)
      : LocalStorage.getComments();
  }

  try {
    let query = supabase!
      .from('comments')
      .select(`
        *,
        author:users!comments_author_id_fkey(username)
      `)
      .order('created_at', { ascending: true });

    if (postId) {
      query = query.eq('post_id', postId);
    }

    const { data, error } = await query;

    if (error) throw error;
    if (!data) return [];

    return data.map(supabaseCommentToComment);
  } catch (error) {
    console.error('Error fetching comments from Supabase:', error);
    return postId 
      ? LocalStorage.getCommentsByPostId(postId)
      : LocalStorage.getComments();
  }
}

export async function saveComment(comment: Comment): Promise<void> {
  if (!isSupabaseAvailable()) {
    LocalStorage.saveComment(comment);
    return;
  }

  try {
    const commentData = {
      id: comment.id,
      post_id: comment.postId,
      author_id: comment.authorId,
      parent_comment_id: comment.parentId || null,
      content: comment.content,
      upvotes: comment.upvotes,
      downvotes: comment.downvotes,
      score: comment.score,
      reports: comment.reports,
      is_collapsed: comment.isCollapsed,
      created_at: new Date(comment.createdAt).toISOString(),
      updated_at: new Date(comment.updatedAt).toISOString(),
    };

    if (comment.id.startsWith('comment_')) {
      const { error } = await supabase!
        .from('comments')
        .insert(commentData);
      
      if (error) throw error;
    } else {
      const { error } = await supabase!
        .from('comments')
        .update(commentData)
        .eq('id', comment.id);
      
      if (error) throw error;
    }
  } catch (error) {
    console.error('Error saving comment to Supabase:', error);
    LocalStorage.saveComment(comment);
  }
}

export async function deleteComment(commentId: string): Promise<void> {
  if (!isSupabaseAvailable()) {
    LocalStorage.deleteComment(commentId);
    return;
  }

  try {
    const { error } = await supabase!
      .from('comments')
      .delete()
      .eq('id', commentId);
    
    if (error) throw error;
  } catch (error) {
    console.error('Error deleting comment from Supabase:', error);
    LocalStorage.deleteComment(commentId);
  }
}

// Users
export async function getUser(userId: string): Promise<User | null> {
  if (!isSupabaseAvailable()) {
    return LocalStorage.getUser(userId) || null;
  }

  try {
    const { data, error } = await supabase!
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;
    if (!data) return null;

    return supabaseUserToUser(data);
  } catch (error) {
    console.error('Error fetching user from Supabase:', error);
    return LocalStorage.getUser(userId) || null;
  }
}

export async function getCurrentUser(): Promise<User | null> {
  if (!isSupabaseAvailable()) {
    return LocalStorage.getCurrentUser();
  }

  try {
    const { data: { user } } = await supabase!.auth.getUser();
    if (!user) return null;

    return await getUser(user.id);
  } catch (error) {
    console.error('Error getting current user:', error);
    return LocalStorage.getCurrentUser();
  }
}

export async function saveUser(user: User): Promise<void> {
  if (!isSupabaseAvailable()) {
    LocalStorage.saveUser(user);
    return;
  }

  try {
    const userData = {
      id: user.id,
      username: user.username,
      reputation: user.reputation,
      badges: user.badges,
      created_at: new Date(user.createdAt).toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase!
      .from('users')
      .upsert(userData, { onConflict: 'id' });
    
    if (error) throw error;
  } catch (error) {
    console.error('Error saving user to Supabase:', error);
    LocalStorage.saveUser(user);
  }
}

// Votes
export async function getUserVote(
  userId: string,
  postId?: string,
  commentId?: string
): Promise<Vote | null> {
  if (!isSupabaseAvailable()) {
    return LocalStorage.getUserVote(userId, postId, commentId) || null;
  }

  try {
    let query = supabase!
      .from('votes')
      .select('*')
      .eq('user_id', userId);

    if (postId) {
      query = query.eq('post_id', postId).is('comment_id', null);
    } else if (commentId) {
      query = query.eq('comment_id', commentId).is('post_id', null);
    }

    const { data, error } = await query.maybeSingle();

    if (error) {
      // If it's a "not found" error, that's fine
      if (error.code === 'PGRST116') return null;
      throw error;
    }
    
    if (!data) return null;

    return {
      userId: data.user_id,
      postId: data.post_id || undefined,
      commentId: data.comment_id || undefined,
      type: data.type,
    };
  } catch (error) {
    return LocalStorage.getUserVote(userId, postId, commentId) || null;
  }
}

export async function saveVote(vote: Vote): Promise<void> {
  if (!isSupabaseAvailable()) {
    LocalStorage.saveVote(vote);
    return;
  }

  try {
    const voteData = {
      user_id: vote.userId,
      post_id: vote.postId || null,
      comment_id: vote.commentId || null,
      type: vote.type,
    };

    const { error } = await supabase!
      .from('votes')
      .upsert(voteData, {
        onConflict: 'user_id,post_id,comment_id',
      });
    
    if (error) throw error;
  } catch (error) {
    console.error('Error saving vote to Supabase:', error);
    LocalStorage.saveVote(vote);
  }
}

export async function removeVote(
  userId: string,
  postId?: string,
  commentId?: string
): Promise<void> {
  if (!isSupabaseAvailable()) {
    LocalStorage.removeVote(userId, postId, commentId);
    return;
  }

  try {
    let query = supabase!
      .from('votes')
      .delete()
      .eq('user_id', userId);

    if (postId) {
      query = query.eq('post_id', postId).is('comment_id', null);
    } else if (commentId) {
      query = query.eq('comment_id', commentId).is('post_id', null);
    }

    const { error } = await query;
    if (error) throw error;
  } catch (error) {
    console.error('Error removing vote from Supabase:', error);
    LocalStorage.removeVote(userId, postId, commentId);
  }
}

// Reports
export async function saveReport(report: Report): Promise<void> {
  if (!isSupabaseAvailable()) {
    LocalStorage.saveReport(report);
    return;
  }

  try {
    const reportData = {
      reporter_id: report.userId,
      target_type: report.postId ? 'post' : 'comment',
      target_id: report.postId || report.commentId || '',
      reason: report.reason,
    };

    const { error } = await supabase!
      .from('reports')
      .insert(reportData);
    
    if (error) throw error;
  } catch (error) {
    console.error('Error saving report to Supabase:', error);
    LocalStorage.saveReport(report);
  }
}

export async function getReports(): Promise<Report[]> {
  if (!isSupabaseAvailable()) {
    return LocalStorage.getReports();
  }

  try {
    const { data, error } = await supabase!
      .from('reports')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    if (!data) return [];

    return data.map((r: any) => ({
      id: r.id,
      userId: r.reporter_id,
      postId: r.target_type === 'post' ? r.target_id : undefined,
      commentId: r.target_type === 'comment' ? r.target_id : undefined,
      reason: r.reason,
      createdAt: new Date(r.created_at).getTime(),
    }));
  } catch (error) {
    console.error('Error fetching reports from Supabase:', error);
    return LocalStorage.getReports();
  }
}

