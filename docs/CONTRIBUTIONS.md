# Team Contributions — Pine Forums

Summary of individual contributions verified from repository commit history (`main`).

| Team Member | Primary Ownership & Delivered Components |
| --- | --- |
| **Amir (`Auipp` / `Amir`)** | Frontend architecture & iOS/macOS 26 Tahoe UI/UX redesign (React 19, TypeScript, Tailwind CSS v4, `motion/react` spring physics, interactive Avatar Studio, custom macOS cursors, MSW mock layer), Docker/Nginx/MongoDB/Redis infrastructure scaffold, OpenRouter AI post summarization (`PostSummaryController`, `OpenRouterSummaryService`), `PostController`, Redis `FeedCacheService` & `RateLimiter`, OpenAPI 3.1 / Swagger UI (`/api/docs`), WebSocket client (`chatSocket.ts`), branch integration, and Architecture Proposal documentation. |
| **Omar Kohla (`Omar Kohla`)** | PHP 8.3 backend foundation, HTTP core (`Request`, `Response`, `Router`, `HttpException`, `AuthMiddleware`), `AuthController`, `UserController`, and `SocialController` (PR #4). |
| **Fahd (`fedo-cmyk`)** | NoSQL database layer (`docs/database_layer.md`), MongoDB replica-set seed & index setup (`seed_mongo.php`), ACID transactional `VoteService`, `Serializer`, `CommunityController`, and `concurrency_vote_test.php` (`fahd-database`). |
| **Ali Mandour (`ali-mandour`)** | PHP 8.3 `CommentController` (nested threads, voting, moderation), `SearchController` (cross-collection search), and `WorkspaceController` (custom feeds, drafts, notifications, direct messages) (`ali`). |
| **Youssef Ayman (`Youssef Ayman`)** | Rust Axum real-time chat microservice (`backend/rust-chat/src/*`: REST history/send endpoints, `/ws/chat` WebSocket server, Redis Pub/Sub broadcasting, live presence tracking, and shared PHP/Rust cookie auth) (`Youssef-rust-chat`). |
| **Nuweir (`Nuweir`)** | Repository governance (`.github/CODEOWNERS`, PR reviews & merges) and project `README.md` documentation. |
