# Pine Forums — Features Checklist

## Implemented Features (Frontend & Mock APIs)

### Core Platform
- [x] Account registration, login, and logout
- [x] Viewing and editing user profiles
- [x] Creating new communities with custom topics, descriptions, rules, and flairs
- [x] Joining and leaving communities
- [x] Creating posts in a community (text, image, link, video, and poll posts)
- [x] Viewing community feeds and community details
- [x] Viewing main feeds (Home, Popular, News, Explore, All)
- [x] Upvoting and downvoting posts with single-vote-per-user score handling
- [x] Commenting on posts
- [x] Searching across communities, posts, and users
- [x] Replying to comments in nested comment threads
- [x] Sorting posts (Best, Hot, New, Top, Rising) and paginated loading on feed and community pages
- [x] Editing and deleting own posts and comments
- [x] Community moderation tools for removing, approving, pinning, and locking posts and comments

### Additional Features
- [x] Generative AI post summarization panel (TL;DR, key points, and sentiment)
- [x] Live chat drawer with direct and group conversations
- [x] Interactive character avatar editor with cursor tracking, 50 accessories, color pickers, sliders, live expressions, and solid profile banners
- [x] Custom feeds creation and management
- [x] Post and comment drafts management
- [x] Notifications inbox and private direct messages
- [x] Post awards, crossposting, spoiler tags, NSFW/OC tags, and content reporting
- [x] Saved posts, saved comments, hidden posts, and recent browsing history
- [x] User achievements and activity streaks
- [x] Light and dark themes with responsive desktop and mobile layouts
- [x] Client-side mock REST API layer with persistent local document storage

## Remaining Features to Implement

### Backend & Database
- [ ] Set up Node.js and Express backend server connected to a NoSQL database (MongoDB)
- [ ] Design database collections and indexes for users, communities, posts, votes, comments, chats, notifications, custom feeds, and drafts
- [ ] Implement authentication and session management with password hashing
- [ ] Implement user profile, avatar configuration, and user follow endpoints
- [ ] Implement community management, membership, and moderator permission endpoints
- [ ] Implement post creation, editing, deletion, sorting, and server-side pagination endpoints
- [ ] Implement atomic concurrent voting on posts and comments so simultaneous votes update scores accurately
- [ ] Implement nested comment creation, editing, deletion, and voting endpoints
- [ ] Implement community moderation endpoints restricted to community creators and moderators
- [ ] Implement search endpoint across communities, posts, and users
- [ ] Integrate real generative AI service for post summarization
- [ ] Implement backend endpoints and real-time updates for chat, notifications, direct messages, custom feeds, drafts, saved items, and achievements

### Integration, Documentation & Deployment
- [ ] Connect the frontend to the live backend API and database
- [ ] Verify end-to-end flows and concurrent voting behavior against the database
- [ ] Create the database schema diagram
- [ ] Create API documentation (Swagger / OpenAPI or Postman)
- [ ] Document individual team member contributions
- [ ] Deploy the full-stack application and database for public access across devices
