# UniLove - Campus Reddit MVP (Phase 2)

A full-featured campus community platform built with Next.js, featuring a dark Gen-Z meme-y aesthetic with neon accents and smooth animations. Now with **Supabase backend**, **real-time updates**, **user authentication**, and **advanced features**.

## Features

### Core Functionality
- **6 Predefined Boards**: Academics, Confessions, Placements, Rants, Memes, Events
- **Post Types**: Text, Image, and Link posts
- **Nested Comments**: Full comment threading support
- **Voting System**: Upvote/downvote with real-time score updates
- **Sorting**: Hot, New, and Top sorting algorithms
- **Smart Feed Tabs**: For You, Academics, Confessions, Placements
- **Time-Sensitive Boosts**: Posts tagged with "exam" or "placement" get temporary visibility boosts
- **Reputation System**: Badges and reputation points for active users
- **Auto-Moderation**: Auto-collapse toxic threads with too many downvotes/reports
- **Report System**: Users can report spam and inappropriate content

### Special Features
- **Confessions Board**: Anonymous posts, chronological order, no voting
- **Post Creation Modal**: Smooth slide-up animation with full form
- **Responsive Design**: Mobile-friendly with floating bottom navigation
- **Dark Mode**: Default dark theme (#0D0D0D / #121212)
- **Neon Aesthetics**: Pink, cyan, and lime green accent colors
- **Smooth Animations**: Framer Motion powered micro-interactions

## Tech Stack

- **Next.js 14** (App Router)
- **React 18**
- **TypeScript**
- **Tailwind CSS**
- **Framer Motion** (animations)
- **Lucide React** (icons)
- **Supabase** (backend, database, auth, real-time)
- **LocalStorage** (fallback for offline/MVP mode)

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Supabase account (optional - app works with localStorage fallback)

### Installation

1. Install dependencies:
```bash
npm install
```

2. (Optional) Set up Supabase:
   - Create a project at [supabase.com](https://supabase.com)
   - Copy `.env.local.example` to `.env.local`
   - Add your Supabase URL and anon key
   - Run the SQL migration from `supabase/migrations/001_initial_schema.sql` in Supabase SQL Editor

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

**Note:** The app works without Supabase using localStorage. See `UPGRADE_GUIDE.md` for Phase 2 setup.

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
unilove/
├── app/                    # Next.js App Router pages
│   ├── page.tsx           # Home page with feed
│   ├── boards/            # Boards listing page
│   ├── board/[board]/     # Individual board pages
│   ├── post/[id]/         # Post detail page
│   └── profile/           # User profile page
├── components/             # React components
│   ├── PostCard.tsx      # Post display component
│   ├── Comment.tsx        # Comment component with nesting
│   ├── VoteButton.tsx    # Voting UI component
│   ├── CreatePostModal.tsx # Post creation modal
│   ├── BottomNav.tsx     # Bottom navigation
│   ├── FeedTabs.tsx      # Feed tab switcher
│   └── SortButtons.tsx   # Sort controls
├── lib/                   # Utilities and storage
│   ├── storage.ts        # LocalStorage operations
│   └── utils.ts          # Helper functions
└── types/                # TypeScript type definitions
    └── index.ts          # All type definitions
```

## Data Storage

### Phase 2 (Supabase)
- **PostgreSQL database** via Supabase
- **Real-time subscriptions** for live updates
- **User authentication** with sessions
- **Row-level security** policies
- **Automatic backups** and scaling

### Fallback Mode (LocalStorage)
If Supabase is not configured, the app automatically uses **LocalStorage**:
- Posts, Comments, Users, Votes, Reports
- Demo data auto-initializes on first load
- Perfect for testing and MVP

See `UPGRADE_GUIDE.md` for migration instructions.

## Features in Detail

### Boards
- **Academics**: Study groups, notes, academic discussions
- **Confessions**: Anonymous confessions (no voting, chronological)
- **Placements**: Job opportunities and career advice
- **Rants**: Let it all out, no judgment
- **Memes**: Campus memes and humor
- **Events**: Campus events and activities

### Voting System
- Upvote/downvote posts and comments
- Real-time score calculation
- Visual feedback with animations
- Vote state persistence

### Moderation
- Report system for spam and inappropriate content
- Auto-collapse threads with high downvote ratios (>70%)
- Auto-collapse posts/comments with too many reports
- Shadow-ban ready structure

### Animations
- Smooth fade-in for posts/comments
- Vote button wiggle on click
- Hover scale effects
- Pulsing hot post indicators
- Slide-up modal animations
- Floating emoji reactions (ready for future enhancement)

## Customization

### Colors
Edit `tailwind.config.ts` to customize:
- Dark theme colors
- Neon accent colors
- Board-specific gradients

### Board Configuration
Add/modify boards in `types/index.ts` and update board display names in `lib/utils.ts`.

## Phase 2 Features ✨

- ✅ **Supabase Backend** - Full PostgreSQL database
- ✅ **Real-time Updates** - Live posts, comments, votes
- ✅ **User Authentication** - Username or email/password
- ✅ **Infinite Scrolling** - Smooth pagination
- ✅ **Moderator Dashboard** - Content management
- ✅ **Advanced Reporting** - Persistent report system
- ✅ **Session Persistence** - Stay logged in
- ✅ **Data Migration** - Move from localStorage to Supabase

## Future Enhancements

- Image upload (Supabase Storage)
- Search functionality
- Push notifications
- OAuth providers (Google, GitHub)
- Email verification
- Advanced analytics

## License

MIT License - Feel free to use this project for your campus!

