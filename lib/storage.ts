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
export function getVotes(): Vote[] {
  return getFromStorage<Vote[]>(STORAGE_KEYS.VOTES, []);
}

export function getUserVote(userId: string, postId?: string, commentId?: string): Vote | undefined {
  return getVotes().find(v => 
    v.userId === userId && 
    (postId ? v.postId === postId : true) &&
    (commentId ? v.commentId === commentId : true)
  );
}

export function saveVote(vote: Vote): void {
  const votes = getVotes();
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
  const votes = getVotes().filter(v => 
    !(v.userId === userId && 
      (postId ? v.postId === postId : true) &&
      (commentId ? v.commentId === commentId : true))
  );
  setToStorage(STORAGE_KEYS.VOTES, votes);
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

// Initialize with demo data if empty
export function initializeDemoData(): void {
  if (typeof window === 'undefined') return;
  
  const posts = getPosts();
  if (posts.length === 0) {
    const demoPosts: Post[] = [
      {
        id: '1',
        board: 'academics',
        type: 'text',
        title: 'Midterm Study Group?',
        content: 'Anyone down to form a study group for CS301 midterm? We can meet at the library!',
        author: 'StudyBuddy42',
        authorId: 'user1',
        upvotes: 23,
        downvotes: 2,
        score: 21,
        flair: 'Study Group',
        tags: ['CS301', 'Midterm'],
        createdAt: Date.now() - 3600000,
        updatedAt: Date.now() - 3600000,
        commentCount: 5,
        reports: 0,
        isCollapsed: false,
        isHot: true,
      },
      {
        id: '2',
        board: 'memes',
        type: 'image',
        title: 'When the prof says "this will be on the exam"',
        content: 'Relatable? 😂',
        author: 'MemeLord',
        authorId: 'user2',
        upvotes: 156,
        downvotes: 3,
        score: 153,
        flair: 'Relatable',
        tags: ['Exam'],
        imageUrl: 'https://via.placeholder.com/600x400/FF00FF/FFFFFF?text=Meme',
        createdAt: Date.now() - 7200000,
        updatedAt: Date.now() - 7200000,
        commentCount: 12,
        reports: 0,
        isCollapsed: false,
        isHot: true,
        boostUntil: Date.now() + 86400000,
      },
      {
        id: '3',
        board: 'confessions',
        type: 'text',
        title: 'I have a crush on someone in my class',
        content: 'But I\'m too shy to say anything. They sit two rows ahead of me in CS301.',
        author: 'Anonymous',
        authorId: 'anon',
        upvotes: 0,
        downvotes: 0,
        score: 0,
        tags: ['CS301'],
        createdAt: Date.now() - 1800000,
        updatedAt: Date.now() - 1800000,
        commentCount: 3,
        reports: 0,
        isCollapsed: false,
        isHot: false,
      },
      {
        id: '4',
        board: 'placements',
        type: 'link',
        title: 'Google Internship Applications Open!',
        content: 'Check out this opportunity for summer 2024',
        author: 'CareerHelper',
        authorId: 'user3',
        upvotes: 89,
        downvotes: 1,
        score: 88,
        flair: 'Opportunity',
        tags: ['Internship', 'Google'],
        linkUrl: 'https://careers.google.com',
        createdAt: Date.now() - 10800000,
        updatedAt: Date.now() - 10800000,
        commentCount: 8,
        reports: 0,
        isCollapsed: false,
        isHot: true,
        boostUntil: Date.now() + 172800000,
      },
      {
        id: '5',
        board: 'rants',
        type: 'text',
        title: 'Why is the WiFi so slow in the library?',
        content: 'Seriously, I can\'t even load a PDF. This is ridiculous!',
        author: 'FrustratedStudent',
        authorId: 'user4',
        upvotes: 45,
        downvotes: 5,
        score: 40,
        flair: 'Rant',
        tags: ['WiFi', 'Library'],
        createdAt: Date.now() - 5400000,
        updatedAt: Date.now() - 5400000,
        commentCount: 7,
        reports: 0,
        isCollapsed: false,
        isHot: false,
      },
    ];
    setToStorage(STORAGE_KEYS.POSTS, demoPosts);
  }

  const users = getUsers();
  if (users.length === 0) {
    const demoUsers: User[] = [
      {
        id: 'user1',
        username: 'StudyBuddy42',
        reputation: 150,
        badges: ['Helper', 'Active'],
        createdAt: Date.now() - 2592000000,
      },
      {
        id: 'user2',
        username: 'MemeLord',
        reputation: 320,
        badges: ['Creator', 'Popular'],
        createdAt: Date.now() - 5184000000,
      },
      {
        id: 'user3',
        username: 'CareerHelper',
        reputation: 280,
        badges: ['Helper', 'Informed'],
        createdAt: Date.now() - 7776000000,
      },
      {
        id: 'user4',
        username: 'FrustratedStudent',
        reputation: 90,
        badges: ['Active'],
        createdAt: Date.now() - 1296000000,
      },
    ];
    setToStorage(STORAGE_KEYS.USERS, demoUsers);
    
    // Set first user as current user
    setCurrentUser(demoUsers[0]);
  }

  const comments = getComments();
  if (comments.length === 0) {
    const demoComments: Comment[] = [
      {
        id: 'c1',
        postId: '1',
        content: 'I\'m in! What time works for everyone?',
        author: 'StudyBuddy42',
        authorId: 'user1',
        upvotes: 5,
        downvotes: 0,
        score: 5,
        createdAt: Date.now() - 3300000,
        updatedAt: Date.now() - 3300000,
        replies: [],
        reports: 0,
        isCollapsed: false,
      },
      {
        id: 'c2',
        postId: '1',
        content: 'Library at 6pm?',
        author: 'MemeLord',
        authorId: 'user2',
        upvotes: 3,
        downvotes: 0,
        score: 3,
        createdAt: Date.now() - 3000000,
        updatedAt: Date.now() - 3000000,
        parentId: 'c1',
        replies: [],
        reports: 0,
        isCollapsed: false,
      },
    ];
    setToStorage(STORAGE_KEYS.COMMENTS, demoComments);
  }
}


