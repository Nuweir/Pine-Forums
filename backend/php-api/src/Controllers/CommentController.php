<?php

declare(strict_types=1);

namespace Pine\Controllers;

use MongoDB\BSON\ObjectId;
use MongoDB\Operation\FindOneAndUpdate;
use Pine\Config\MongoConnection;
use Pine\Http\AuthMiddleware;
use Pine\Http\HttpException;
use Pine\Http\Request;
use Pine\Http\Response;
use Pine\Services\Serializer;
use Pine\Services\VoteService;
use RuntimeException;

final class CommentController
{
    private ?VoteService $voteService;

    public function __construct(?VoteService $voteService = null)
    {
        $this->voteService = $voteService;
    }

    public function list(Request $request): void
    {
        $postId = trim((string) ($request->param('postId') ?? ''));
        if ($postId === '') {
            throw new HttpException('Post ID is required', 400);
        }

        $db = MongoConnection::db();
        $comments = iterator_to_array(
            $db->selectCollection('comments')->find(
                ['postId' => $postId],
                ['sort' => ['createdAtMs' => 1]]
            ),
            false
        );
        $user = $request->user();
        $votesByComment = [];

        if ($user !== null && $comments !== []) {
            $commentIds = array_map(
                static fn (array|object $comment): string => self::documentId($comment),
                $comments
            );
            $votes = $db->selectCollection('comment_votes')->find([
                'userId' => $user['userId'],
                'commentId' => ['$in' => $commentIds],
            ]);

            foreach ($votes as $vote) {
                $votesByComment[(string) $vote['commentId']] = (int) $vote['direction'];
            }
        }

        Response::ok(array_map(
            static function (array|object $comment) use ($votesByComment): array {
                $id = self::documentId($comment);
                return self::commentDto($comment, $votesByComment[$id] ?? 0);
            },
            $comments
        ));
    }

    public function create(Request $request): void
    {
        $user = AuthMiddleware::requireAuth($request);
        $postId = trim((string) ($request->param('postId') ?? ''));
        $body = trim((string) ($request->body()['body'] ?? ''));
        $parentId = $request->body()['parentId'] ?? null;

        if ($postId === '' || $body === '') {
            throw new HttpException('Post ID and comment body are required', 400);
        }
        if ($parentId !== null && (!is_string($parentId) || trim($parentId) === '')) {
            throw new HttpException('Parent ID must be a comment ID or null', 400);
        }

        $db = MongoConnection::db();
        $posts = $db->selectCollection('posts');
        $post = $posts->findOne(self::idFilter($postId));
        if ($post === null) {
            throw new HttpException('Post not found', 404);
        }
        if ((bool) ($post['isLocked'] ?? false)) {
            throw new HttpException('Comments are locked', 400);
        }

        $parentId = $parentId === null ? null : trim($parentId);
        if ($parentId !== null) {
            $parent = $db->selectCollection('comments')->findOne(self::idFilter($parentId));
            if ($parent === null || (string) ($parent['postId'] ?? '') !== $postId) {
                throw new HttpException('Parent comment not found', 404);
            }
        }

        $nowMs = (int) round(microtime(true) * 1000);
        $comment = [
            '_id' => 'cm-' . bin2hex(random_bytes(8)),
            'postId' => $postId,
            'parentId' => $parentId,
            'authorId' => $user['userId'],
            'authorUsername' => $user['username'],
            'body' => $body,
            'score' => 1,
            'awardsCount' => 0,
            'createdAtMs' => $nowMs,
            'updatedAtMs' => $nowMs,
            'isEdited' => false,
            'isRemovedByMod' => false,
            'isApprovedByMod' => false,
            'reportedReason' => null,
        ];

        $session = MongoConnection::client()->startSession();
        try {
            $session->withTransaction(function () use ($db, $posts, $postId, $user, $comment, $session): void {
                $db->selectCollection('comments')->insertOne($comment, ['session' => $session]);
                $db->selectCollection('comment_votes')->insertOne([
                    'commentId' => $comment['_id'],
                    'userId' => $user['userId'],
                    'direction' => 1,
                    'updatedAtMs' => $comment['createdAtMs'],
                ], ['session' => $session]);
                $posts->updateOne(
                    self::idFilter($postId),
                    ['$inc' => ['commentCount' => 1]],
                    ['session' => $session]
                );
            });
        } finally {
            $session->endSession();
        }

        Response::ok(self::commentDto($comment, 1), 201);
    }

    public function update(Request $request): void
    {
        $user = AuthMiddleware::requireAuth($request);
        $commentId = trim((string) ($request->param('commentId') ?? ''));
        $body = trim((string) ($request->body()['body'] ?? ''));
        if ($commentId === '' || $body === '') {
            throw new HttpException('Comment ID and body are required', 400);
        }

        $comments = MongoConnection::db()->selectCollection('comments');
        $comment = $comments->findOne(self::idFilter($commentId));
        if ($comment === null) {
            throw new HttpException('Comment not found', 404);
        }
        if ((string) ($comment['authorId'] ?? '') !== $user['userId']) {
            throw new HttpException('Only the comment author can edit it', 403);
        }

        $updated = $comments->findOneAndUpdate(
            self::idFilter($commentId),
            ['$set' => [
                'body' => $body,
                'updatedAtMs' => (int) round(microtime(true) * 1000),
                'isEdited' => true,
            ]],
            ['returnDocument' => FindOneAndUpdate::RETURN_DOCUMENT_AFTER]
        );

        if ($updated === null) {
            throw new HttpException('Comment not found', 404);
        }

        Response::ok(self::commentDto($updated, $this->userVote($commentId, $user['userId'])));
    }

    public function delete(Request $request): void
    {
        $user = AuthMiddleware::requireAuth($request);
        $commentId = trim((string) ($request->param('commentId') ?? ''));
        if ($commentId === '') {
            throw new HttpException('Comment ID is required', 400);
        }

        $db = MongoConnection::db();
        $comments = $db->selectCollection('comments');
        $comment = $comments->findOne(self::idFilter($commentId));
        if ($comment === null) {
            throw new HttpException('Comment not found', 404);
        }
        if ((string) ($comment['authorId'] ?? '') !== $user['userId']) {
            throw new HttpException('Only the comment author can delete it', 403);
        }

        $session = MongoConnection::client()->startSession();
        try {
            $session->withTransaction(function () use ($db, $comment, $commentId, $session): void {
                $db->selectCollection('comments')->deleteOne(
                    self::idFilter($commentId),
                    ['session' => $session]
                );
                $db->selectCollection('comment_votes')->deleteMany(
                    ['commentId' => $commentId],
                    ['session' => $session]
                );
                $db->selectCollection('posts')->updateOne(
                    self::idFilter((string) $comment['postId']),
                    ['$inc' => ['commentCount' => -1]],
                    ['session' => $session]
                );
            });
        } finally {
            $session->endSession();
        }

        Response::ok(null);
    }

    public function vote(Request $request): void
    {
        $user = AuthMiddleware::requireAuth($request);
        $commentId = trim((string) ($request->param('commentId') ?? ''));
        $direction = $request->body()['direction'] ?? null;

        if ($commentId === '' || !is_int($direction) || !in_array($direction, [-1, 1], true)) {
            throw new HttpException('Comment ID and vote direction (1 or -1) are required', 400);
        }
        if (MongoConnection::db()->selectCollection('comments')->findOne(self::idFilter($commentId)) === null) {
            throw new HttpException('Comment not found', 404);
        }

        $voteService = $this->voteService;
        if ($voteService === null) {
            if (!class_exists(VoteService::class)) {
                throw new HttpException('Comment voting service is unavailable', 503);
            }
            $voteService = new VoteService(MongoConnection::client(), MongoConnection::db());
            $this->voteService = $voteService;
        }

        $result = $voteService->voteComment($commentId, $user['userId'], $direction);
        if (!isset($result['comment']) || !is_array($result['comment']) && !is_object($result['comment'])) {
            throw new RuntimeException('VoteService::voteComment returned an invalid result');
        }

        Response::ok(self::commentDto($result['comment'], (int) ($result['userVote'] ?? 0)));
    }

    public function award(Request $request): void
    {
        $user = AuthMiddleware::requireAuth($request);
        $commentId = trim((string) ($request->param('commentId') ?? ''));
        if ($commentId === '') {
            throw new HttpException('Comment ID is required', 400);
        }

        $comments = MongoConnection::db()->selectCollection('comments');
        $comment = $comments->findOneAndUpdate(
            self::idFilter($commentId),
            ['$inc' => ['awardsCount' => 1], '$set' => ['updatedAtMs' => (int) round(microtime(true) * 1000)]],
            ['returnDocument' => FindOneAndUpdate::RETURN_DOCUMENT_AFTER]
        );
        if ($comment === null) {
            throw new HttpException('Comment not found', 404);
        }

        Response::ok(self::commentDto($comment, $this->userVote($commentId, $user['userId'])));
    }

    public function moderate(Request $request): void
    {
        $user = AuthMiddleware::requireAuth($request);
        $commentId = trim((string) ($request->param('commentId') ?? ''));
        $body = $request->body();
        $action = $body['action'] ?? null;
        if ($commentId === '' || !is_string($action) || !in_array($action, ['approve', 'remove'], true)) {
            throw new HttpException('Action must be approve or remove', 400);
        }

        $db = MongoConnection::db();
        $comments = $db->selectCollection('comments');
        $comment = $comments->findOne(self::idFilter($commentId));
        if ($comment === null) {
            throw new HttpException('Comment not found', 404);
        }

        $post = $db->selectCollection('posts')->findOne(self::idFilter((string) ($comment['postId'] ?? '')));
        if ($post === null) {
            throw new HttpException('Post not found', 404);
        }
        $community = $db->selectCollection('communities')->findOne(['name' => (string) ($post['communityName'] ?? '')]);
        $moderators = $community['moderators'] ?? [];
        $isModerator = is_array($moderators) && in_array($user['username'], $moderators, true);
        $isCreator = $community !== null && (string) ($community['creatorId'] ?? '') === $user['userId'];
        if (!$isModerator && !$isCreator) {
            throw new HttpException('Moderator permission required', 403);
        }

        $changes = ['updatedAtMs' => (int) round(microtime(true) * 1000)];
        if ($action === 'remove') {
            $reason = $body['reason'] ?? null;
            if ($reason !== null && !is_string($reason)) {
                throw new HttpException('Moderation reason must be a string', 400);
            }
            $changes += [
                'isRemovedByMod' => true,
                'body' => '[Removed by community moderator]',
                'reportedReason' => $reason,
            ];
        } else {
            $changes += [
                'isRemovedByMod' => false,
                'isApprovedByMod' => true,
            ];
        }

        $updated = $comments->findOneAndUpdate(
            self::idFilter($commentId),
            ['$set' => $changes],
            ['returnDocument' => FindOneAndUpdate::RETURN_DOCUMENT_AFTER]
        );
        if ($updated === null) {
            throw new HttpException('Comment not found', 404);
        }

        Response::ok(self::commentDto($updated, $this->userVote($commentId, $user['userId'])));
    }

    /**
     * @return array<string, mixed>
     */
    private static function idFilter(string $id): array
    {
        $filters = [['_id' => $id], ['id' => $id]];
        if (preg_match('/^[a-f0-9]{24}$/i', $id) === 1) {
            $filters[] = ['_id' => new ObjectId($id)];
        }

        return ['$or' => $filters];
    }

    private static function documentId(array|object $document): string
    {
        $data = Serializer::toArray($document);
        $id = $data['_id'] ?? $data['id'] ?? '';
        return is_object($id) && method_exists($id, '__toString') ? (string) $id : (string) $id;
    }

    /**
     * @return array<string, mixed>
     */
    private static function commentDto(array|object $document, int $userVote = 0): array
    {
        $data = Serializer::toArray($document);
        $createdAtMs = (int) ($data['createdAtMs'] ?? 0);
        $data['id'] = self::documentId($document);
        $data['userVote'] = $userVote;
        $data['createdAt'] = self::timeAgo($createdAtMs);
        unset($data['_id']);

        return $data;
    }

    private function userVote(string $commentId, string $userId): int
    {
        $vote = MongoConnection::db()->selectCollection('comment_votes')->findOne([
            'commentId' => $commentId,
            'userId' => $userId,
        ]);

        return $vote === null ? 0 : (int) $vote['direction'];
    }

    private static function timeAgo(int $timestampMs): string
    {
        $seconds = max(0, (int) floor((microtime(true) * 1000 - $timestampMs) / 1000));
        if ($seconds < 60) {
            return 'Just now';
        }
        if ($seconds < 3600) {
            return (int) floor($seconds / 60) . ' min. ago';
        }
        if ($seconds < 86400) {
            return (int) floor($seconds / 3600) . ' hr. ago';
        }

        return (int) floor($seconds / 86400) . ' d. ago';
    }
}
