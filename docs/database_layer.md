# Database Layer (`fahd-database`)

- **Seed & Indexes (`backend/php-api/scripts/seed_mongo.php`):** Creates collections, unique compound and text indexes, and canonical sample documents.
- **Transactional Voting (`backend/php-api/src/Services/VoteService.php`):** Executes `votePost` and `voteComment` inside MongoDB transactions using toggle-off state transitions, `delta = next - previous`, atomic `$inc` on `score`, and author karma increments.
- **Serialization (`backend/php-api/src/Services/Serializer.php`):** Normalizes BSON documents into frontend JSON structures while stripping `passwordHash` and `usernameLower`.
- **Communities (`backend/php-api/src/Controllers/CommunityController.php`):** Implements community listing, joined lookup, creation, detail retrieval, moderator/creator updates, and transactional join/leave toggles.
- **Concurrency Test (`backend/php-api/tests/concurrency_vote_test.php`):** Forks parallel vote workers to verify score and karma consistency.
