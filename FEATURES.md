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

### Core Backend (PHP 8.3) & NoSQL Database (MongoDB + Redis)
- [ ] Set up PHP 8.3 REST API backend (`ext-mongodb` & `ext-redis`) connected to MongoDB 7 (Replica Set / MongoDB Atlas) and Redis 7
- [ ] Design MongoDB collections, embedded BSON schemas, and compound/text indexes for users, communities, memberships, posts, votes, comments, chats, notifications, custom feeds, and drafts
- [ ] Configure Redis caching layer for hot feed pages, AI summaries, rate limiting, and shared PHP/Rust auth sessions & online presence
- [ ] Implement authentication and shared `HttpOnly` cookie session / HMAC-JWT management with Argon2id/bcrypt password hashing
- [ ] Implement user profile, avatar configuration, and user follow endpoints
- [ ] Implement community management, membership, and moderator permission endpoints
- [ ] Implement post creation, editing, deletion, MongoDB aggregation sorting (Best, Hot, New, Top, Rising), and server-side pagination endpoints
- [ ] Implement atomic concurrent voting on posts, comments, and polls using MongoDB unique compound indexes (`{ postId: 1, userId: 1 }`), multi-document ACID transactions (`withTransaction`), and atomic `$inc` score updates
- [ ] Implement nested comment creation, editing, deletion, and voting endpoints
- [ ] Implement community moderation endpoints restricted to community creators and moderators
- [ ] Implement MongoDB text/regex search endpoint across communities, posts, comments, and users
- [ ] Integrate real generative AI service (Gemini / GitHub Models) for post summarization with MongoDB & Redis caching
- [ ] Implement workspace & social endpoints for notifications, direct messages, custom feeds, drafts, saved/hidden items, and achievements

### Real-Time Chat Microservice (Rust)
- [ ] Set up Rust chat microservice (Axum + Tokio + async `mongodb` driver + `redis`)
- [ ] Implement shared session/cookie authentication middleware between PHP and Rust
- [ ] Implement REST chat history and message persistence endpoints (`/api/workspace/chats` and `/api/workspace/chats/:chatId/messages`) against MongoDB
- [ ] Implement WebSocket server (`/ws/chat`) with Redis Pub/Sub message broadcasting and real-time online user presence tracking

### Integration, Documentation & Deployment
- [ ] Configure Nginx reverse proxy and Docker Compose stack routing `/api/workspace/chats*` and `/ws/chat` to Rust and `/api/*` to PHP-FPM
- [ ] Connect the React frontend (`VITE_USE_MOCKS=false`) to the live PHP REST API and Rust WebSocket server
- [ ] Verify end-to-end flows and run parallel stress tests for concurrent voting behavior against MongoDB
- [ ] Create the NoSQL database collection & schema diagram
- [ ] Create API documentation (OpenAPI 3.1 / Swagger UI served at `/api/docs` or Postman collection)
- [ ] Document individual team member contributions
- [ ] Deploy the full-stack application (MongoDB Atlas + Docker host via GitHub Student Developer Pack + custom domain on Cloudflare) for public access across devices

## Indecisive
- [ ] On-device pretrained machine learning age verification via camera before unlocking mature or NSFW posts
- [ ] Pretrained machine learning auto-moderation for flagging sensitive or rule-breaking posts and comments into the moderation queue

