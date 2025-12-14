import { Post, Comment, BoardType, SortType } from '@/types';

export function formatTimeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return `${Math.floor(seconds / 604800)}w ago`;
}

export function calculateHotScore(post: Post): number {
  const age = Date.now() - post.createdAt;
  const ageInHours = age / (1000 * 60 * 60);
  const score = post.score;
  
  // Reddit-like hot algorithm
  const order = Math.log10(Math.max(Math.abs(score), 1));
  const sign = score > 0 ? 1 : score < 0 ? -1 : 0;
  const seconds = ageInHours * 3600;
  return sign * order + seconds / 45000;
}

export function sortPosts(posts: Post[], sortType: SortType): Post[] {
  const sorted = [...posts];
  
  switch (sortType) {
    case 'hot':
      return sorted.sort((a, b) => {
        // Apply boost for time-sensitive posts
        const aBoost = a.boostUntil && a.boostUntil > Date.now() ? 1.5 : 1;
        const bBoost = b.boostUntil && b.boostUntil > Date.now() ? 1.5 : 1;
        return calculateHotScore(b) * bBoost - calculateHotScore(a) * aBoost;
      });
    case 'new':
      return sorted.sort((a, b) => b.createdAt - a.createdAt);
    case 'top':
      return sorted.sort((a, b) => {
        const aBoost = a.boostUntil && a.boostUntil > Date.now() ? 1.5 : 1;
        const bBoost = b.boostUntil && b.boostUntil > Date.now() ? 1.5 : 1;
        return (b.score * bBoost) - (a.score * aBoost);
      });
    default:
      return sorted;
  }
}

export function filterPostsByBoard(posts: Post[], board?: BoardType): Post[] {
  if (!board) return posts;
  return posts.filter(p => p.board === board);
}

export function getBoardDisplayName(board: BoardType): string {
  const names: Record<BoardType, string> = {
    academics: 'Academics',
    confessions: 'Confessions',
    placements: 'Placements',
    rants: 'Rants',
    memes: 'Memes',
    events: 'Events',
  };
  return names[board];
}

export function getBoardColor(board: BoardType): string {
  const colors: Record<BoardType, string> = {
    academics: 'from-cyan-500 to-blue-500',
    confessions: 'from-pink-500 to-purple-500',
    placements: 'from-lime-500 to-green-500',
    rants: 'from-orange-500 to-red-500',
    memes: 'from-yellow-500 to-pink-500',
    events: 'from-purple-500 to-cyan-500',
  };
  return colors[board];
}

export function shouldCollapsePost(post: Post): boolean {
  // Auto-collapse if too many downvotes or reports
  const downvoteRatio = post.downvotes / (post.upvotes + post.downvotes || 1);
  return downvoteRatio > 0.7 || post.reports > 5;
}

export function shouldCollapseComment(comment: Comment): boolean {
  const downvoteRatio = comment.downvotes / (comment.upvotes + comment.downvotes || 1);
  return downvoteRatio > 0.7 || comment.reports > 3;
}

export function buildCommentTree(comments: Comment[]): Comment[] {
  const commentMap = new Map<string, Comment>();
  const rootComments: Comment[] = [];
  
  // Build map
  comments.forEach(comment => {
    commentMap.set(comment.id, { ...comment, replies: [] });
  });
  
  // Build tree
  comments.forEach(comment => {
    const commentWithReplies = commentMap.get(comment.id)!;
    if (comment.parentId) {
      const parent = commentMap.get(comment.parentId);
      if (parent) {
        parent.replies.push(comment.id);
      }
    } else {
      rootComments.push(commentWithReplies);
    }
  });
  
  return rootComments;
}

export function getNestedComments(commentId: string, allComments: Comment[]): Comment[] {
  const comment = allComments.find(c => c.id === commentId);
  if (!comment) return [];
  
  const nested: Comment[] = [comment];
  comment.replies.forEach(replyId => {
    nested.push(...getNestedComments(replyId, allComments));
  });
  
  return nested;
}


