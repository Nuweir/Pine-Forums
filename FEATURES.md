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

## Backend, Real-Time & Integration Status

### Core Backend (PHP 8.3) & NoSQL Database (MongoDB + Redis)
- [x] Set up PHP 8.3 REST API backend (`ext-mongodb` & `ext-redis`) connected to MongoDB 7 (Replica Set / MongoDB Atlas) and Redis 7
- [x] Design MongoDB collections, embedded BSON schemas, and compound/text indexes for users, communities, memberships, posts, votes, comments, chats, notifications, custom feeds, and drafts
- [x] Configure Redis caching layer for hot feed pages (`FeedCacheService`), AI summaries, rate limiting (`RateLimiter`), and shared PHP/Rust auth sessions & online presence
- [x] Implement authentication and shared `HttpOnly` cookie session / HMAC-JWT management with Argon2id/bcrypt password hashing
- [x] Implement user profile, avatar configuration, and user follow endpoints (`UserController`)
- [x] Implement community management, membership, and moderator permission endpoints (`CommunityController`)
- [x] Implement post creation, editing, deletion, sorting (Best, Hot, New, Top, Rising), and server-side pagination endpoints (`PostController`)
- [x] Implement atomic concurrent voting on posts, comments, and polls using MongoDB unique compound indexes (`{ postId: 1, userId: 1 }`), multi-document ACID transactions (`with_transaction`), and atomic `$inc` score updates (`VoteService`, `PostController`)
- [x] Implement nested comment creation, editing, deletion, and voting endpoints (`CommentController`)
- [x] Implement community moderation endpoints restricted to community creators and moderators (`PostController`, `CommentController`)
- [x] Implement MongoDB text/regex search endpoint across communities, posts, comments, and users (`SearchController`)
- [x] Integrate real generative AI service (OpenRouter) for post summarization with MongoDB & Redis caching (`PostSummaryController`, `OpenRouterSummaryService`)
- [x] Implement workspace & social endpoints for notifications, direct messages, custom feeds, drafts, saved/hidden items, and achievements (`WorkspaceController`, `SocialController`)

### Real-Time Chat Microservice (Rust)
- [x] Set up Rust chat microservice (Axum + Tokio + async `mongodb` driver + `redis`)
- [x] Implement shared session/cookie authentication middleware between PHP and Rust (`auth.rs`)
- [x] Implement REST chat history and message persistence endpoints (`/api/workspace/chats` and `/api/workspace/chats/:chatId/messages`) against MongoDB (`routes.rs`, `chats.rs`)
- [x] Implement WebSocket server (`/ws/chat`) with Redis Pub/Sub message broadcasting and real-time online user presence tracking (`ws.rs`, `presence.rs`)

### Integration, Documentation & Deployment
- [x] Configure Nginx reverse proxy and Docker Compose stack routing `/api/workspace/chats*` and `/ws/chat` to Rust and `/api/*` to PHP-FPM
- [x] Connect the React frontend (`VITE_USE_MOCKS=false` / production builds) to the live PHP REST API and Rust WebSocket server (`chatSocket.ts`, Vite proxy)
- [ ] Verify live Docker Compose end-to-end flows and run parallel stress tests (`concurrency_vote_test.php`) against MongoDB
- [x] Create the NoSQL database collection & schema diagram (`docs/Architecture Proposal Documentation v0.2/diagrams/data_model_er.drawio`)
- [x] Create API documentation (OpenAPI 3.1 + Swagger UI served at `/api/docs` and `/api/openapi.json`)
- [x] Document individual team member contributions (`docs/CONTRIBUTIONS.md`)
- [ ] Deploy the full-stack application (MongoDB Atlas + Docker host + custom domain on Cloudflare) for public access across devices

## Indecisive
- [ ] On-device pretrained machine learning age verification via camera before unlocking mature or NSFW posts
- [ ] Pretrained machine learning auto-moderation for flagging sensitive or rule-breaking posts and comments into the moderation queue

