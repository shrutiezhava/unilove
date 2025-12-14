# Quick Start Guide

## Installation & Running

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run development server:**
   ```bash
   npm run dev
   ```

3. **Open in browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## First Time Setup

The app automatically initializes with demo data on first load:
- Sample posts across all boards
- Demo users with reputation and badges
- Sample comments

## Key Features to Try

### 1. **Create a Post**
- Click the "+" button in bottom nav or "Create Post" on any board
- Choose board, post type (text/image/link), add title, content, flair, and tags
- Posts tagged with "exam" or "placement" get automatic 2-day boost

### 2. **Vote on Posts**
- Click upvote/downvote arrows on posts and comments
- Watch the score update with smooth animations
- Confessions board has no voting (anonymous, chronological only)

### 3. **Comment & Reply**
- Click on any post to view and add comments
- Reply to comments to create nested threads
- Up to 3 levels of nesting supported

### 4. **Explore Boards**
- Navigate to "Boards" to see all 6 communities
- Each board has unique color scheme and purpose
- Confessions board has special styling and no voting

### 5. **Sort & Filter**
- Use Hot/New/Top sorting on home and board pages
- Switch between feed tabs: For You, Academics, Confessions, Placements
- Hot posts get special glow effect

### 6. **Report Content**
- Click "⋮" menu on posts/comments to report
- Auto-collapse happens when reports > 5 (posts) or > 3 (comments)

### 7. **View Profile**
- Check your reputation, badges, and posts
- Badges earned through activity

## Data Persistence

All data is stored in browser LocalStorage:
- Posts persist across sessions
- Comments and votes are saved
- User data and reputation tracked

## Customization

- **Colors**: Edit `tailwind.config.ts` for theme colors
- **Boards**: Modify `types/index.ts` and `lib/utils.ts`
- **Animations**: Adjust Framer Motion settings in components

## Troubleshooting

- **No posts showing?** Refresh page to reinitialize demo data
- **Votes not working?** Make sure you're logged in (auto-login with first demo user)
- **Styling issues?** Clear browser cache and restart dev server

Enjoy building your campus community! 🚀


