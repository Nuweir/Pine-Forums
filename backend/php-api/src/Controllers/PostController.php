<?php

declare(strict_types=1);

namespace Pine\Controllers;

use InvalidArgumentException;
use MongoDB\Client;
use MongoDB\Database;
use MongoDB\Operation\FindOneAndUpdate;
use Pine\Http\AuthMiddleware;
use Pine\Http\HttpException;
use Pine\Http\Request;
use Pine\Http\Response;
use Pine\Services\FeedCacheService;
use Pine\Services\Serializer;
use Pine\Services\VoteService;
use RuntimeException;

final class PostController
{
    public function __construct(
        private readonly Client $client,
        private readonly Database $db,
        private readonly VoteService $voteService,
    ) {}

    public function list(Request $request): void
    {
        $community = trim((string) ($request->query('community') ?? ''));
        $author = trim((string) ($request->query('author') ?? ''));
        $feed = strtolower(trim((string) ($request->query('feed') ?? '')));
        $sort = strtolower(trim((string) ($request->query('sort') ?? 'best')));
        $page = max(1, (int) ($request->query('page') ?? '1'));
        $limit = max(1, min(50, (int) ($request->query('limit') ?? '20')));
        $skip = ($page - 1) * $limit;

        $isPublicCacheable = $request->user() === null;
        $cacheParams = [
            'community' => $community,
            'author' => $author,
            'feed' => $feed,
            'sort' => $sort,
            'page' => $page,
            'limit' => $limit,
        ];
        if ($isPublicCacheable) {
            $cached = FeedCacheService::get($cacheParams);
            if ($cached !== null) {
                Response::ok($cached);
                return;
            }
        }

        $filter = ['isRemovedByMod' => ['$ne' => true]];

        if ($community !== '') {
            $filter['communityName'] = $community;
        }
        if ($author !== '') {
            $filter['authorUsername'] = $author;
        }

        if ($feed === 'news') {
            $filter['$or'] = [
                ['postType' => 'link'],
                ['communityName' => ['$in' => ['technology', 'news', 'science', 'programming']]],
            ];
        } elseif ($feed !== '' && !in_array($feed, ['home', 'popular', 'explore', 'all'], true)) {
            $customFeed = $this->db->selectCollection('custom_feeds')->findOne(['slug' => $feed]);
            if ($customFeed !== null) {
                $names = array_values((array) ($customFeed['communityNames'] ?? []));
                $filter['communityName'] = ['$in' => $names];
            }
        }

        $sortSpec = match ($sort) {
            'new' => ['createdAtMs' => -1],
            'top' => ['score' => -1, 'createdAtMs' => -1],
            'hot' => ['commentCount' => -1, 'score' => -1, 'createdAtMs' => -1],
            'rising' => ['repostCount' => -1, 'commentCount' => -1, 'createdAtMs' => -1],
            default => ['isPinned' => -1, 'score' => -1, 'createdAtMs' => -1],
        };

        $postsCol = $this->db->selectCollection('posts');
        $total = $postsCol->countDocuments($filter);
        $docs = iterator_to_array(
            $postsCol->find($filter, [
                'sort' => $sortSpec,
                'skip' => $skip,
                'limit' => $limit,
            ]),
            false
        );

        $items = $this->hydratePosts($docs, $request->user());

        $payload = [
            'items' => $items,
            'page' => $page,
            'limit' => $limit,
            'total' => $total,
            'hasMore' => ($skip + count($items)) < $total,
        ];

        if ($isPublicCacheable) {
            FeedCacheService::set($cacheParams, $payload);
        }

        Response::ok($payload);
    }

    public function show(Request $request): void
    {
        $postId = trim((string) ($request->param('postId') ?? ''));
        if ($postId === '') {
            throw new HttpException('Post ID is required', 400);
        }

        $doc = $this->db->selectCollection('posts')->findOne(['_id' => $postId]);
        if ($doc === null) {
            throw new HttpException('Post not found', 404);
        }

        $hydrated = $this->hydratePosts([$doc], $request->user());
        Response::ok($hydrated[0]);
    }

    public function create(Request $request): void
    {
        $user = AuthMiddleware::requireAuth($request);
        $body = $request->body();

        $communityName = trim((string) ($body['communityName'] ?? ''));
        $title = trim((string) ($body['title'] ?? ''));
        if ($communityName === '' || $title === '') {
            throw new HttpException('communityName and title are required', 400);
        }
        if (mb_strlen($title) > 300) {
            throw new HttpException('Title must be 300 characters or fewer', 400);
        }

        $community = $this->db->selectCollection('communities')->findOne([
            'nameLower' => strtolower($communityName),
        ]);
        if ($community === null) {
            throw new HttpException('Community not found', 404);
        }

        $canonicalCommunityName = (string) ($community['name'] ?? $communityName);
        $postType = (string) ($body['postType'] ?? 'text');
        if (!in_array($postType, ['text', 'image', 'link', 'video', 'poll'], true)) {
            $postType = 'text';
        }

        $linkUrl = isset($body['linkUrl']) && is_string($body['linkUrl']) && trim($body['linkUrl']) !== ''
            ? trim($body['linkUrl'])
            : null;
        $linkDomain = $linkUrl !== null ? (parse_url($linkUrl, PHP_URL_HOST) ?: null) : null;

        $postId = 'post-' . bin2hex(random_bytes(8));
        $pollOptions = [];
        if (isset($body['pollOptions']) && is_array($body['pollOptions'])) {
            foreach (array_values($body['pollOptions']) as $idx => $opt) {
                $optText = is_array($opt) ? trim((string) ($opt['text'] ?? '')) : trim((string) $opt);
                if ($optText !== '') {
                    $pollOptions[] = [
                        'id' => is_array($opt) && !empty($opt['id'])
                            ? (string) $opt['id']
                            : sprintf('poll-%s-%d', $postId, $idx),
                        'text' => $optText,
                        'votes' => 0,
                    ];
                }
            }
        }

        $galleryUrls = [];
        if (isset($body['galleryUrls']) && is_array($body['galleryUrls'])) {
            foreach ($body['galleryUrls'] as $u) {
                if (is_string($u) && trim($u) !== '') {
                    $galleryUrls[] = trim($u);
                }
            }
        }

        $nowMs = (int) round(microtime(true) * 1000);
        $postDoc = [
            '_id' => $postId,
            'communityName' => $canonicalCommunityName,
            'authorId' => $user['userId'],
            'authorUsername' => $user['username'],
            'postType' => $postType,
            'title' => $title,
            'body' => isset($body['body']) && is_string($body['body']) ? trim($body['body']) : '',
            'imageUrl' => isset($body['imageUrl']) && is_string($body['imageUrl']) && trim($body['imageUrl']) !== ''
                ? trim($body['imageUrl'])
                : null,
            'galleryUrls' => $galleryUrls,
            'thumbnailUrl' => isset($body['thumbnailUrl']) && is_string($body['thumbnailUrl']) && trim($body['thumbnailUrl']) !== ''
                ? trim($body['thumbnailUrl'])
                : null,
            'linkUrl' => $linkUrl,
            'linkDomain' => is_string($linkDomain) ? preg_replace('/^www\./i', '', $linkDomain) : null,
            'videoDuration' => isset($body['videoDuration']) && is_string($body['videoDuration']) ? trim($body['videoDuration']) : null,
            'pollOptions' => $pollOptions !== [] ? $pollOptions : null,
            'flair' => isset($body['flair']) && is_string($body['flair']) && trim($body['flair']) !== ''
                ? trim($body['flair'])
                : null,
            'isPinned' => false,
            'isLocked' => false,
            'isSpoiler' => (bool) ($body['isSpoiler'] ?? false),
            'isNsfw' => (bool) ($body['isNsfw'] ?? false),
            'isOc' => (bool) ($body['isOc'] ?? false),
            'isBrandAffiliate' => (bool) ($body['isBrandAffiliate'] ?? false),
            'score' => 1,
            'commentCount' => 0,
            'repostCount' => 0,
            'awardsCount' => 0,
            'createdAtMs' => $nowMs,
            'updatedAtMs' => $nowMs,
            'isEdited' => false,
            'isRemovedByMod' => false,
            'isApprovedByMod' => false,
            'reportedReason' => null,
            'crosspostFrom' => null,
            'aiSummary' => [
                'tldr' => $title,
                'keyPoints' => [],
                'sentiment' => 'Neutral',
            ],
        ];

        $session = $this->client->startSession();
        try {
            \MongoDB\with_transaction($session, function () use ($session, $postDoc, $user, $nowMs): void {
                $this->db->selectCollection('posts')->insertOne($postDoc, ['session' => $session]);
                $this->db->selectCollection('post_votes')->insertOne([
                    'postId' => $postDoc['_id'],
                    'userId' => $user['userId'],
                    'direction' => 1,
                    'updatedAtMs' => $nowMs,
                ], ['session' => $session]);
                $this->db->selectCollection('users')->updateOne(
                    ['_id' => $user['userId']],
                    ['$inc' => ['postKarma' => 1, 'karma' => 1]],
                    ['session' => $session]
                );
            });
        } finally {
            $session->endSession();
        }

        FeedCacheService::invalidate();
        Response::ok(self::formatPost($postDoc, 1, null), 201);
    }

    public function update(Request $request): void
    {
        $user = AuthMiddleware::requireAuth($request);
        $postId = trim((string) ($request->param('postId') ?? ''));
        if ($postId === '') {
            throw new HttpException('Post ID is required', 400);
        }

        $postsCol = $this->db->selectCollection('posts');
        $existing = $postsCol->findOne(['_id' => $postId]);
        if ($existing === null) {
            throw new HttpException('Post not found', 404);
        }
        if ((string) ($existing['authorId'] ?? '') !== $user['userId']) {
            throw new HttpException('Only the post author can edit this post', 403);
        }

        $body = $request->body();
        $set = [
            'isEdited' => true,
            'updatedAtMs' => (int) round(microtime(true) * 1000),
        ];

        if (array_key_exists('title', $body)) {
            $title = trim((string) $body['title']);
            if ($title === '' || mb_strlen($title) > 300) {
                throw new HttpException('Title must be between 1 and 300 characters', 400);
            }
            $set['title'] = $title;
        }
        if (array_key_exists('body', $body)) {
            $set['body'] = is_string($body['body']) ? trim($body['body']) : '';
        }
        if (array_key_exists('flair', $body)) {
            $set['flair'] = is_string($body['flair']) && trim($body['flair']) !== '' ? trim($body['flair']) : null;
        }
        foreach (['isSpoiler', 'isNsfw', 'isOc', 'isBrandAffiliate'] as $flag) {
            if (array_key_exists($flag, $body)) {
                $set[$flag] = (bool) $body[$flag];
            }
        }

        $updated = $postsCol->findOneAndUpdate(
            ['_id' => $postId],
            ['$set' => $set],
            ['returnDocument' => FindOneAndUpdate::RETURN_DOCUMENT_AFTER]
        );

        if ($updated === null) {
            throw new HttpException('Post not found', 404);
        }

        $hydrated = $this->hydratePosts([$updated], $user);
        Response::ok($hydrated[0]);
    }

    public function delete(Request $request): void
    {
        $user = AuthMiddleware::requireAuth($request);
        $postId = trim((string) ($request->param('postId') ?? ''));
        if ($postId === '') {
            throw new HttpException('Post ID is required', 400);
        }

        $post = $this->db->selectCollection('posts')->findOne(['_id' => $postId]);
        if ($post === null) {
            throw new HttpException('Post not found', 404);
        }

        $isAuthor = (string) ($post['authorId'] ?? '') === $user['userId'];
        if (!$isAuthor && !$this->isModerator((string) ($post['communityName'] ?? ''), $user)) {
            throw new HttpException('Only the author or a community moderator can delete this post', 403);
        }

        $session = $this->client->startSession();
        try {
            \MongoDB\with_transaction($session, function () use ($session, $postId): void {
                $commentIds = [];
                foreach ($this->db->selectCollection('comments')->find(['postId' => $postId], ['projection' => ['_id' => 1], 'session' => $session]) as $c) {
                    $commentIds[] = (string) $c['_id'];
                }

                if ($commentIds !== []) {
                    $this->db->selectCollection('comment_votes')->deleteMany(
                        ['commentId' => ['$in' => $commentIds]],
                        ['session' => $session]
                    );
                }

                $this->db->selectCollection('comments')->deleteMany(['postId' => $postId], ['session' => $session]);
                $this->db->selectCollection('post_votes')->deleteMany(['postId' => $postId], ['session' => $session]);
                $this->db->selectCollection('poll_votes')->deleteMany(['postId' => $postId], ['session' => $session]);
                $this->db->selectCollection('posts')->deleteOne(['_id' => $postId], ['session' => $session]);
            });
        } finally {
            $session->endSession();
        }

        FeedCacheService::invalidate();
        Response::ok(null);
    }

    public function vote(Request $request): void
    {
        $user = AuthMiddleware::requireAuth($request);
        $postId = trim((string) ($request->param('postId') ?? ''));
        $direction = (int) ($request->body()['direction'] ?? 0);

        if ($postId === '') {
            throw new HttpException('Post ID is required', 400);
        }

        try {
            $result = $this->voteService->votePost($postId, $user['userId'], $direction);
        } catch (InvalidArgumentException $e) {
            throw new HttpException($e->getMessage(), 400);
        } catch (RuntimeException $e) {
            $code = $e->getCode() === 404 ? 404 : 500;
            throw new HttpException($e->getMessage(), $code);
        }

        $pollVote = $this->db->selectCollection('poll_votes')->findOne([
            'postId' => $postId,
            'userId' => $user['userId'],
        ]);
        $userPollVoteId = $pollVote !== null ? (string) ($pollVote['optionId'] ?? '') : null;

        $postDto = $result['post'];
        $postDto['createdAt'] = self::formatRelativeTime((int) ($postDto['createdAtMs'] ?? 0));
        if ($userPollVoteId !== null && $userPollVoteId !== '') {
            $postDto['userPollVoteId'] = $userPollVoteId;
        }

        FeedCacheService::invalidate();
        Response::ok($postDto);
    }

    public function votePoll(Request $request): void
    {
        $user = AuthMiddleware::requireAuth($request);
        $postId = trim((string) ($request->param('postId') ?? ''));
        $optionId = trim((string) ($request->body()['optionId'] ?? ''));

        if ($postId === '' || $optionId === '') {
            throw new HttpException('Post ID and optionId are required', 400);
        }

        $updatedPost = null;
        $session = $this->client->startSession();
        try {
            \MongoDB\with_transaction($session, function () use ($session, $postId, $optionId, $user, &$updatedPost): void {
                $postsCol = $this->db->selectCollection('posts');
                $post = $postsCol->findOne(['_id' => $postId], ['session' => $session]);
                if ($post === null) {
                    throw new HttpException('Post not found', 404);
                }

                $options = Serializer::toArray($post['pollOptions'] ?? []);
                if (!is_array($options) || $options === []) {
                    throw new HttpException('This post does not have a poll', 400);
                }

                $optionExists = false;
                foreach ($options as $opt) {
                    if (is_array($opt) && (string) ($opt['id'] ?? '') === $optionId) {
                        $optionExists = true;
                        break;
                    }
                }
                if (!$optionExists) {
                    throw new HttpException('Invalid poll option', 400);
                }

                $pollVotesCol = $this->db->selectCollection('poll_votes');
                $filter = ['postId' => $postId, 'userId' => $user['userId']];
                $existing = $pollVotesCol->findOne($filter, ['session' => $session]);
                $prevOptionId = $existing !== null ? (string) ($existing['optionId'] ?? '') : null;

                if ($prevOptionId === $optionId) {
                    $updatedPost = $post;
                    return;
                }

                foreach ($options as &$opt) {
                    if (!is_array($opt)) {
                        continue;
                    }
                    $id = (string) ($opt['id'] ?? '');
                    if ($prevOptionId !== null && $id === $prevOptionId) {
                        $opt['votes'] = max(0, (int) ($opt['votes'] ?? 0) - 1);
                    }
                    if ($id === $optionId) {
                        $opt['votes'] = (int) ($opt['votes'] ?? 0) + 1;
                    }
                }
                unset($opt);

                $nowMs = (int) round(microtime(true) * 1000);
                $pollVotesCol->updateOne(
                    $filter,
                    ['$set' => [
                        'postId' => $postId,
                        'userId' => $user['userId'],
                        'optionId' => $optionId,
                        'updatedAtMs' => $nowMs,
                    ]],
                    ['upsert' => true, 'session' => $session]
                );

                $updatedPost = $postsCol->findOneAndUpdate(
                    ['_id' => $postId],
                    ['$set' => ['pollOptions' => array_values($options)]],
                    [
                        'session' => $session,
                        'returnDocument' => FindOneAndUpdate::RETURN_DOCUMENT_AFTER,
                    ]
                );
            });
        } finally {
            $session->endSession();
        }

        if ($updatedPost === null) {
            throw new HttpException('Post not found', 404);
        }

        $hydrated = $this->hydratePosts([$updatedPost], $user);
        Response::ok($hydrated[0]);
    }

    public function award(Request $request): void
    {
        $user = AuthMiddleware::requireAuth($request);
        $postId = trim((string) ($request->param('postId') ?? ''));
        if ($postId === '') {
            throw new HttpException('Post ID is required', 400);
        }

        $updatedPost = null;
        $session = $this->client->startSession();
        try {
            \MongoDB\with_transaction($session, function () use ($session, $postId, &$updatedPost): void {
                $updatedPost = $this->db->selectCollection('posts')->findOneAndUpdate(
                    ['_id' => $postId],
                    ['$inc' => ['awardsCount' => 1]],
                    [
                        'session' => $session,
                        'returnDocument' => FindOneAndUpdate::RETURN_DOCUMENT_AFTER,
                    ]
                );
                if ($updatedPost === null) {
                    throw new HttpException('Post not found', 404);
                }

                $this->db->selectCollection('users')->updateOne(
                    ['_id' => (string) ($updatedPost['authorId'] ?? '')],
                    ['$inc' => ['goldEarned' => 1, 'karma' => 10]],
                    ['session' => $session]
                );
            });
        } finally {
            $session->endSession();
        }

        $hydrated = $this->hydratePosts([$updatedPost], $user);
        Response::ok($hydrated[0]);
    }

    public function crosspost(Request $request): void
    {
        $user = AuthMiddleware::requireAuth($request);
        $postId = trim((string) ($request->param('postId') ?? ''));
        $body = $request->body();
        $destCommunityName = trim((string) ($body['communityName'] ?? ''));

        if ($postId === '' || $destCommunityName === '') {
            throw new HttpException('Post ID and destination communityName are required', 400);
        }

        $source = $this->db->selectCollection('posts')->findOne(['_id' => $postId]);
        if ($source === null) {
            throw new HttpException('Source post not found', 404);
        }

        $destCommunity = $this->db->selectCollection('communities')->findOne([
            'nameLower' => strtolower($destCommunityName),
        ]);
        if ($destCommunity === null) {
            throw new HttpException('Destination community not found', 404);
        }

        $title = isset($body['title']) && is_string($body['title']) && trim($body['title']) !== ''
            ? trim($body['title'])
            : (string) ($source['title'] ?? 'Crosspost');

        $nowMs = (int) round(microtime(true) * 1000);
        $newPostId = 'post-' . bin2hex(random_bytes(8));
        $newPost = [
            '_id' => $newPostId,
            'communityName' => (string) ($destCommunity['name'] ?? $destCommunityName),
            'authorId' => $user['userId'],
            'authorUsername' => $user['username'],
            'postType' => (string) ($source['postType'] ?? 'text'),
            'title' => $title,
            'body' => (string) ($source['body'] ?? ''),
            'imageUrl' => $source['imageUrl'] ?? null,
            'galleryUrls' => array_values((array) ($source['galleryUrls'] ?? [])),
            'thumbnailUrl' => $source['thumbnailUrl'] ?? null,
            'linkUrl' => $source['linkUrl'] ?? null,
            'linkDomain' => $source['linkDomain'] ?? null,
            'videoDuration' => $source['videoDuration'] ?? null,
            'pollOptions' => null,
            'flair' => null,
            'isPinned' => false,
            'isLocked' => false,
            'isSpoiler' => (bool) ($source['isSpoiler'] ?? false),
            'isNsfw' => (bool) ($source['isNsfw'] ?? false),
            'isOc' => false,
            'isBrandAffiliate' => false,
            'score' => 1,
            'commentCount' => 0,
            'repostCount' => 0,
            'awardsCount' => 0,
            'createdAtMs' => $nowMs,
            'updatedAtMs' => $nowMs,
            'isEdited' => false,
            'isRemovedByMod' => false,
            'isApprovedByMod' => false,
            'reportedReason' => null,
            'crosspostFrom' => [
                'postId' => (string) ($source['_id'] ?? $postId),
                'communityName' => (string) ($source['communityName'] ?? ''),
                'authorUsername' => (string) ($source['authorUsername'] ?? ''),
                'title' => (string) ($source['title'] ?? ''),
            ],
            'aiSummary' => Serializer::toArray($source['aiSummary'] ?? [
                'tldr' => $title,
                'keyPoints' => [],
                'sentiment' => 'Neutral',
            ]),
        ];

        $session = $this->client->startSession();
        try {
            \MongoDB\with_transaction($session, function () use ($session, $postId, $newPost, $user, $nowMs): void {
                $postsCol = $this->db->selectCollection('posts');
                $postsCol->insertOne($newPost, ['session' => $session]);
                $postsCol->updateOne(
                    ['_id' => $postId],
                    ['$inc' => ['repostCount' => 1]],
                    ['session' => $session]
                );
                $this->db->selectCollection('post_votes')->insertOne([
                    'postId' => $newPost['_id'],
                    'userId' => $user['userId'],
                    'direction' => 1,
                    'updatedAtMs' => $nowMs,
                ], ['session' => $session]);
            });
        } finally {
            $session->endSession();
        }

        Response::ok(self::formatPost($newPost, 1, null), 201);
    }

    public function moderate(Request $request): void
    {
        $user = AuthMiddleware::requireAuth($request);
        $postId = trim((string) ($request->param('postId') ?? ''));
        $body = $request->body();
        $action = strtolower(trim((string) ($body['action'] ?? '')));
        $reason = isset($body['reason']) && is_string($body['reason']) ? trim($body['reason']) : null;

        if ($postId === '' || !in_array($action, ['approve', 'remove', 'pin', 'lock'], true)) {
            throw new HttpException('Valid postId and moderation action (approve|remove|pin|lock) are required', 400);
        }

        $postsCol = $this->db->selectCollection('posts');
        $post = $postsCol->findOne(['_id' => $postId]);
        if ($post === null) {
            throw new HttpException('Post not found', 404);
        }

        if (!$this->isModerator((string) ($post['communityName'] ?? ''), $user)) {
            throw new HttpException('Moderator privileges required', 403);
        }

        $set = ['updatedAtMs' => (int) round(microtime(true) * 1000)];
        if ($action === 'approve') {
            $set['isRemovedByMod'] = false;
            $set['isApprovedByMod'] = true;
            $set['reportedReason'] = null;
        } elseif ($action === 'remove') {
            $set['isRemovedByMod'] = true;
            $set['isApprovedByMod'] = false;
            if ($reason !== null && $reason !== '') {
                $set['reportedReason'] = $reason;
            }
        } elseif ($action === 'pin') {
            $set['isPinned'] = !((bool) ($post['isPinned'] ?? false));
        } elseif ($action === 'lock') {
            $set['isLocked'] = !((bool) ($post['isLocked'] ?? false));
        }

        $updated = $postsCol->findOneAndUpdate(
            ['_id' => $postId],
            ['$set' => $set],
            ['returnDocument' => FindOneAndUpdate::RETURN_DOCUMENT_AFTER]
        );

        if ($updated === null) {
            throw new HttpException('Post not found', 404);
        }

        $hydrated = $this->hydratePosts([$updated], $user);
        Response::ok($hydrated[0]);
    }

    /**
     * @param array<int, array<string, mixed>|object> $docs
     * @param array{userId: string, username: string, sid: string}|null $user
     * @return array<int, array<string, mixed>>
     */
    private function hydratePosts(array $docs, ?array $user): array
    {
        if ($docs === []) {
            return [];
        }

        $votesByPost = [];
        $pollVotesByPost = [];

        if ($user !== null) {
            $postIds = array_map(
                static fn (array|object $d): string => (string) (is_array($d) ? ($d['_id'] ?? '') : ($d->_id ?? '')),
                $docs
            );

            foreach ($this->db->selectCollection('post_votes')->find([
                'userId' => $user['userId'],
                'postId' => ['$in' => $postIds],
            ]) as $vote) {
                $votesByPost[(string) $vote['postId']] = (int) $vote['direction'];
            }

            foreach ($this->db->selectCollection('poll_votes')->find([
                'userId' => $user['userId'],
                'postId' => ['$in' => $postIds],
            ]) as $pv) {
                $pollVotesByPost[(string) $pv['postId']] = (string) $pv['optionId'];
            }
        }

        $out = [];
        foreach ($docs as $doc) {
            $id = (string) (is_array($doc) ? ($doc['_id'] ?? '') : ($doc->_id ?? ''));
            $out[] = self::formatPost(
                $doc,
                $votesByPost[$id] ?? 0,
                $pollVotesByPost[$id] ?? null
            );
        }

        return $out;
    }

    /**
     * @param array<string, mixed>|object $doc
     * @return array<string, mixed>
     */
    private static function formatPost(array|object $doc, int $userVote, ?string $userPollVoteId): array
    {
        $post = Serializer::post($doc, $userVote, $userPollVoteId);
        $post['createdAt'] = self::formatRelativeTime((int) ($post['createdAtMs'] ?? 0));
        return $post;
    }

    /**
     * @param array{userId: string, username: string, sid: string} $user
     */
    private function isModerator(string $communityName, array $user): bool
    {
        if ($communityName === '') {
            return false;
        }
        $community = $this->db->selectCollection('communities')->findOne([
            'nameLower' => strtolower($communityName),
        ]);
        if ($community === null) {
            return false;
        }

        if ((string) ($community['creatorId'] ?? '') === $user['userId']) {
            return true;
        }

        $moderators = array_values((array) ($community['moderators'] ?? []));
        return in_array($user['username'], $moderators, true);
    }

    private static function formatRelativeTime(int $createdAtMs): string
    {
        if ($createdAtMs <= 0) {
            return 'just now';
        }
        $diffSec = max(0, (int) floor((microtime(true) * 1000 - $createdAtMs) / 1000));
        if ($diffSec < 60) {
            return 'just now';
        }
        $mins = (int) floor($diffSec / 60);
        if ($mins < 60) {
            return $mins . ' min. ago';
        }
        $hours = (int) floor($mins / 60);
        if ($hours < 24) {
            return $hours . ' hr. ago';
        }
        $days = (int) floor($hours / 24);
        if ($days < 30) {
            return $days . 'd ago';
        }
        $months = (int) floor($days / 30);
        return $months . 'mo ago';
    }
}
