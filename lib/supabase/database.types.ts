export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          username: string
          email: string | null
          reputation: number
          badges: string[]
          created_at: string
          updated_at: string
          is_moderator: boolean
          is_banned: boolean
        }
        Insert: {
          id: string
          username: string
          email?: string | null
          reputation?: number
          badges?: string[]
          created_at?: string
          updated_at?: string
          is_moderator?: boolean
          is_banned?: boolean
        }
        Update: {
          id?: string
          username?: string
          email?: string | null
          reputation?: number
          badges?: string[]
          created_at?: string
          updated_at?: string
          is_moderator?: boolean
          is_banned?: boolean
        }
      }
      boards: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          color: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string | null
          color: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string | null
          color?: string
          created_at?: string
        }
      }
      posts: {
        Row: {
          id: string
          board_id: string
          author_id: string
          type: 'text' | 'image' | 'link'
          title: string
          content: string
          image_url: string | null
          link_url: string | null
          flair: string | null
          tags: string[]
          upvotes: number
          downvotes: number
          score: number
          comment_count: number
          reports: number
          is_collapsed: boolean
          is_hot: boolean
          is_pinned: boolean
          boost_until: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          board_id: string
          author_id: string
          type: 'text' | 'image' | 'link'
          title: string
          content: string
          image_url?: string | null
          link_url?: string | null
          flair?: string | null
          tags?: string[]
          upvotes?: number
          downvotes?: number
          score?: number
          comment_count?: number
          reports?: number
          is_collapsed?: boolean
          is_hot?: boolean
          is_pinned?: boolean
          boost_until?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          board_id?: string
          author_id?: string
          type?: 'text' | 'image' | 'link'
          title?: string
          content?: string
          image_url?: string | null
          link_url?: string | null
          flair?: string | null
          tags?: string[]
          upvotes?: number
          downvotes?: number
          score?: number
          comment_count?: number
          reports?: number
          is_collapsed?: boolean
          is_hot?: boolean
          is_pinned?: boolean
          boost_until?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      comments: {
        Row: {
          id: string
          post_id: string
          author_id: string
          parent_comment_id: string | null
          content: string
          upvotes: number
          downvotes: number
          score: number
          reports: number
          is_collapsed: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          post_id: string
          author_id: string
          parent_comment_id?: string | null
          content: string
          upvotes?: number
          downvotes?: number
          score?: number
          reports?: number
          is_collapsed?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          post_id?: string
          author_id?: string
          parent_comment_id?: string | null
          content?: string
          upvotes?: number
          downvotes?: number
          score?: number
          reports?: number
          is_collapsed?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      votes: {
        Row: {
          id: string
          user_id: string
          post_id: string | null
          comment_id: string | null
          type: 'upvote' | 'downvote'
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          post_id?: string | null
          comment_id?: string | null
          type: 'upvote' | 'downvote'
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          post_id?: string | null
          comment_id?: string | null
          type?: 'upvote' | 'downvote'
          created_at?: string
        }
      }
      reports: {
        Row: {
          id: string
          reporter_id: string
          target_type: 'post' | 'comment'
          target_id: string
          reason: string
          created_at: string
        }
        Insert: {
          id?: string
          reporter_id: string
          target_type: 'post' | 'comment'
          target_id: string
          reason: string
          created_at?: string
        }
        Update: {
          id?: string
          reporter_id?: string
          target_type?: 'post' | 'comment'
          target_id?: string
          reason?: string
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}


