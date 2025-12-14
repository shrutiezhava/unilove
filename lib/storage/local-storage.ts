import { Post, Comment, User, Vote, Report } from '@/types';

const STORAGE_KEYS = {
  POSTS: 'unilove_posts',
  COMMENTS: 'unilove_comments',
  USERS: 'unilove_users',
  VOTES: 'unilove_votes',
  REPORTS: 'unilove_reports',
  CURRENT_USER: 'unilove_current_user',
};

// Helper to safely get from localStorage
function getFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading from localStorage (${key}):`, error);
    return defaultValue;
  }
}

// Helper to safely set to localStorage
function setToStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error writing to localStorage (${key}):`, error);
  }
}

// Posts
export function getPosts(): Post[] {
  return getFromStorage<Post[]>(STORAGE_KEYS.POSTS, []);
}

export function savePost(post: Post): void {
  const posts = getPosts();
  const index = posts.findIndex(p => p.id === post.id);
  if (index >= 0) {
    posts[index] = post;
  } else {
    posts.push(post);
  }
  setToStorage(STORAGE_KEYS.POSTS, posts);
}

export function deletePost(postId: string): void {
  const posts = getPosts().filter(p => p.id !== postId);
  setToStorage(STORAGE_KEYS.POSTS, posts);
}

// Comments
export function getComments(): Comment[] {
  return getFromStorage<Comment[]>(STORAGE_KEYS.COMMENTS, []);
}

export function getCommentsByPostId(postId: string): Comment[] {
  return getComments().filter(c => c.postId === postId);
}

export function saveComment(comment: Comment): void {
  const comments = getComments();
  const index = comments.findIndex(c => c.id === comment.id);
  if (index >= 0) {
    comments[index] = comment;
  } else {
    comments.push(comment);
  }
  setToStorage(STORAGE_KEYS.COMMENTS, comments);
}

export function deleteComment(commentId: string): void {
  const comments = getComments().filter(c => c.id !== commentId);
  setToStorage(STORAGE_KEYS.COMMENTS, comments);
}

// Users
export function getUsers(): User[] {
  return getFromStorage<User[]>(STORAGE_KEYS.USERS, []);
}

export function getUser(userId: string): User | undefined {
  return getUsers().find(u => u.id === userId);
}

export function getCurrentUser(): User | null {
  return getFromStorage<User | null>(STORAGE_KEYS.CURRENT_USER, null);
}

export function setCurrentUser(user: User | null): void {
  setToStorage(STORAGE_KEYS.CURRENT_USER, user);
}

export function saveUser(user: User): void {
  const users = getUsers();
  const index = users.findIndex(u => u.id === user.id);
  if (index >= 0) {
    users[index] = user;
  } else {
    users.push(user);
  }
  setToStorage(STORAGE_KEYS.USERS, users);
}

// Votes
export function getUserVote(userId: string, postId?: string, commentId?: string): Vote | undefined {
  const votes = getFromStorage<Vote[]>(STORAGE_KEYS.VOTES, []);
  return votes.find(v => 
    v.userId === userId && 
    (postId ? v.postId === postId : true) &&
    (commentId ? v.commentId === commentId : true)
  );
}

export function saveVote(vote: Vote): void {
  const votes = getFromStorage<Vote[]>(STORAGE_KEYS.VOTES, []);
  const existingIndex = votes.findIndex(v => 
    v.userId === vote.userId &&
    ((vote.postId && v.postId === vote.postId) || (vote.commentId && v.commentId === vote.commentId))
  );
  
  if (existingIndex >= 0) {
    votes[existingIndex] = vote;
  } else {
    votes.push(vote);
  }
  setToStorage(STORAGE_KEYS.VOTES, votes);
}

export function removeVote(userId: string, postId?: string, commentId?: string): void {
  const votes = getFromStorage<Vote[]>(STORAGE_KEYS.VOTES, []);
  const filtered = votes.filter(v => 
    !(v.userId === userId && 
      (postId ? v.postId === postId : true) &&
      (commentId ? v.commentId === commentId : true))
  );
  setToStorage(STORAGE_KEYS.VOTES, filtered);
}

// Reports
export function getReports(): Report[] {
  return getFromStorage<Report[]>(STORAGE_KEYS.REPORTS, []);
}

export function saveReport(report: Report): void {
  const reports = getReports();
  reports.push(report);
  setToStorage(STORAGE_KEYS.REPORTS, reports);
}

export function getVotes(): Vote[] {
  return getFromStorage<Vote[]>(STORAGE_KEYS.VOTES, []);
}

