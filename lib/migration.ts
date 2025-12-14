// Utility to migrate localStorage data to Supabase
import * as LocalStorage from './storage/local-storage';
import * as SupabaseStorage from './storage/supabase-storage';
import { Post, Comment, User } from '@/types';

export async function migrateLocalStorageToSupabase(): Promise<{
  posts: number;
  comments: number;
  users: number;
  errors: string[];
}> {
  const errors: string[] = [];
  let postsMigrated = 0;
  let commentsMigrated = 0;
  let usersMigrated = 0;

  try {
    // Migrate users
    const localUsers = LocalStorage.getUsers();
    for (const user of localUsers) {
      try {
        await SupabaseStorage.saveUser(user);
        usersMigrated++;
      } catch (error: any) {
        errors.push(`Failed to migrate user ${user.id}: ${error.message}`);
      }
    }

    // Migrate posts
    const localPosts = LocalStorage.getPosts();
    for (const post of localPosts) {
      try {
        await SupabaseStorage.savePost(post);
        postsMigrated++;
      } catch (error: any) {
        errors.push(`Failed to migrate post ${post.id}: ${error.message}`);
      }
    }

    // Migrate comments
    const localComments = LocalStorage.getComments();
    for (const comment of localComments) {
      try {
        await SupabaseStorage.saveComment(comment);
        commentsMigrated++;
      } catch (error: any) {
        errors.push(`Failed to migrate comment ${comment.id}: ${error.message}`);
      }
    }

    // Migrate votes (if getVotes exists)
    try {
      const localVotes = (LocalStorage as any).getVotes?.() || [];
      for (const vote of localVotes) {
        try {
          await SupabaseStorage.saveVote(vote);
        } catch (error: any) {
          errors.push(`Failed to migrate vote: ${error.message}`);
        }
      }
    } catch (error) {
      // getVotes might not exist, that's okay
    }

    // Migrate reports
    const localReports = LocalStorage.getReports();
    for (const report of localReports) {
      try {
        await SupabaseStorage.saveReport(report);
      } catch (error: any) {
        errors.push(`Failed to migrate report: ${error.message}`);
      }
    }
  } catch (error: any) {
    errors.push(`Migration failed: ${error.message}`);
  }

  return {
    posts: postsMigrated,
    comments: commentsMigrated,
    users: usersMigrated,
    errors,
  };
}

// Check if migration is needed
export function shouldMigrate(): boolean {
  if (typeof window === 'undefined') return false;
  
  const hasLocalData = 
    LocalStorage.getPosts().length > 0 ||
    LocalStorage.getComments().length > 0 ||
    LocalStorage.getUsers().length > 0;
  
  const migrationDone = localStorage.getItem('unilove_migration_done') === 'true';
  
  return hasLocalData && !migrationDone;
}

export function markMigrationDone(): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('unilove_migration_done', 'true');
  }
}

