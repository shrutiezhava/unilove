# Phase 2 Upgrade Guide

## What's New

### 1. Supabase Backend Integration
- Full database persistence with PostgreSQL
- Real-time subscriptions for live updates
- User authentication system
- Row-level security policies

### 2. Authentication
- Username-only login (quick access)
- Email/password signup and login
- Session persistence
- Anonymous mode for confessions

### 3. Real-Time Features
- Live post updates
- Live comment updates
- Real-time vote counts
- Automatic feed refresh

### 4. Enhanced Features
- Infinite scrolling
- Pagination
- Moderator dashboard
- Advanced reporting system

## Setup Instructions

### 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Copy your project URL and anon key

### 2. Configure Environment Variables

Create `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

### 3. Run Database Migrations

1. Go to Supabase Dashboard → SQL Editor
2. Copy contents of `supabase/migrations/001_initial_schema.sql`
3. Run the SQL script
4. This creates all tables, indexes, and RLS policies

### 4. Install Dependencies

```bash
npm install
```

### 5. Run Development Server

```bash
npm run dev
```

## Migration from Phase 1

The app automatically falls back to localStorage if Supabase is not configured. Existing localStorage data will continue to work.

To migrate existing data:
1. Set up Supabase (steps above)
2. The app will automatically use Supabase for new data
3. Old localStorage data remains accessible as fallback

## Features

### Authentication Modes

**Username Only (Quick)**
- Fastest way to get started
- No email required
- Perfect for testing

**Email/Password (Full)**
- Secure authentication
- Password recovery
- Email verification (optional)

### Real-Time Updates

Posts, comments, and votes update automatically without page refresh. The UI animates new content appearing.

### Infinite Scrolling

Posts load automatically as you scroll. No pagination buttons needed.

### Moderator Dashboard

Access at `/moderator` (requires moderator role in database).

## Troubleshooting

**"Supabase credentials not found"**
- Check `.env.local` file exists
- Verify environment variables are set
- Restart dev server after adding env vars

**"RLS policy violation"**
- Ensure you're logged in
- Check user has proper permissions
- Verify RLS policies in Supabase dashboard

**Real-time not working**
- Check Supabase project is active
- Verify Realtime is enabled in Supabase dashboard
- Check browser console for errors

## Next Steps

- Set up email templates (optional)
- Configure OAuth providers (optional)
- Customize RLS policies for your needs
- Add more boards or features


