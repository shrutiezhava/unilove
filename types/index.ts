export type BoardType = 'academics' | 'confessions' | 'placements' | 'rants' | 'memes' | 'events';

export type PostType = 'text' | 'image' | 'link';

export type SortType = 'hot' | 'new' | 'top';

export type FeedTab = 'for-you' | 'academics' | 'confessions' | 'placements';

export interface User {
  id: string;
  username: string;
  reputation: number;
  badges: string[];
  createdAt: number;
}

export interface Post {
  id: string;
  board: BoardType;
  type: PostType;
  title: string;
  content: string;
  author: string;
  authorId: string;
  upvotes: number;
  downvotes: number;
  score: number;
  flair?: string;
  tags: string[];
  imageUrl?: string;
  linkUrl?: string;
  createdAt: number;
  updatedAt: number;
  commentCount: number;
  reports: number;
  isCollapsed: boolean;
  isHot: boolean;
  boostUntil?: number; // timestamp for time-sensitive boosts
}

export interface Comment {
  id: string;
  postId: string;
  content: string;
  author: string;
  authorId: string;
  upvotes: number;
  downvotes: number;
  score: number;
  createdAt: number;
  updatedAt: number;
  parentId?: string; // for nested comments
  replies: string[]; // comment IDs
  reports: number;
  isCollapsed: boolean;
}

export interface Vote {
  userId: string;
  postId?: string;
  commentId?: string;
  type: 'upvote' | 'downvote';
}

export interface Report {
  id: string;
  postId?: string;
  commentId?: string;
  userId: string;
  reason: string;
  createdAt: number;
}


