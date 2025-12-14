// Compatibility layer for sync access to async storage
// This allows existing components to work while we migrate to async
import { Post, Comment, User, Vote, Report } from '@/types';
import * as AsyncStorage from './supabase-storage';
import * as LocalStorage from './local-storage';

// Cache for current user
let currentUserCache: User | null = null;
let currentUserPromise: Promise<User | null> | null = null;

// Sync wrapper for getCurrentUser
export function getCurrentUser(): User | null {
  // Return cached value immediately
  if (currentUserCache !== null) {
    return currentUserCache;
  }

  // If promise exists, return null (will update async)
  if (currentUserPromise) {
    return null;
  }

  // Start async fetch
  currentUserPromise = AsyncStorage.getCurrentUser().then((user) => {
    currentUserCache = user;
    currentUserPromise = null;
    return user;
  });

  // Fallback to localStorage for immediate return
  return LocalStorage.getCurrentUser();
}

// Update cache
export function setCurrentUserCache(user: User | null) {
  currentUserCache = user;
}

// Sync wrappers that use localStorage as fallback
export function getPosts(): Post[] {
  return LocalStorage.getPosts();
}

export function getUserVote(userId: string, postId?: string, commentId?: string): Vote | undefined {
  return LocalStorage.getUserVote(userId, postId, commentId);
}

// Async versions
export const savePost = AsyncStorage.savePost;
export const saveComment = AsyncStorage.saveComment;
export const saveVote = AsyncStorage.saveVote;
export const removeVote = AsyncStorage.removeVote;
export const saveReport = AsyncStorage.saveReport;
export const getUser = AsyncStorage.getUser;


