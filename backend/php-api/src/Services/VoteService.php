<?php

declare(strict_types=1);

namespace Pine\Services;

use InvalidArgumentException;
use MongoDB\Client;
use MongoDB\Database;
use MongoDB\Operation\FindOneAndUpdate;
use RuntimeException;

final class VoteService
{
    public function __construct(
        private readonly Client $client,
        private readonly Database $db,
    ) {}

    /**
     * @return array{post: array<string, mixed>, userVote: int}
     */
    public function votePost(string $postId, string $userId, int $direction): array
    {
        if ($direction !== 1 && $direction !== -1) {
            throw new InvalidArgumentException('Vote direction must be 1 or -1.');
        }

        $session = $this->client->startSession();
        $updatedPost = null;
        $resultingVote = 0;

        try {
            \MongoDB\with_transaction($session, function () use (
                $session,
                $postId,
                $userId,
                $direction,
                &$updatedPost,
                &$resultingVote
            ): void {
                $filter = ['postId' => $postId, 'userId' => $userId];
                $nowMs = (int) round(microtime(true) * 1000);

                $existing = $this->db->selectCollection('post_votes')->findOne(
                    $filter,
                    ['session' => $session]
                );

                $previous = $existing !== null ? (int) $existing['direction'] : 0;
                $next = ($previous === $direction) ? 0 : $direction;
                $delta = $next - $previous;

                $votesCol = $this->db->selectCollection('post_votes');
                if ($next === 0 && $previous !== 0) {
                    $votesCol->deleteOne($filter, ['session' => $session]);
                } elseif ($next !== 0 && $previous === 0) {
                    $votesCol->insertOne([
                        'postId' => $postId,
                        'userId' => $userId,
                        'direction' => $next,
                        'updatedAtMs' => $nowMs,
                    ], ['session' => $session]);
                } elseif ($next !== 0) {
                    $votesCol->updateOne(
                        $filter,
                        ['$set' => ['direction' => $next, 'updatedAtMs' => $nowMs]],
                        ['session' => $session]
                    );
                }

                $updatedPost = $this->db->selectCollection('posts')->findOneAndUpdate(
                    ['_id' => $postId],
                    ['$inc' => ['score' => $delta]],
                    [
                        'session' => $session,
                        'returnDocument' => FindOneAndUpdate::RETURN_DOCUMENT_AFTER,
                    ]
                );

                if ($updatedPost === null) {
                    throw new RuntimeException('Post not found.', 404);
                }

                if ($delta !== 0) {
                    $this->db->selectCollection('users')->updateOne(
                        ['_id' => (string) $updatedPost['authorId']],
                        ['$inc' => ['postKarma' => $delta, 'karma' => $delta]],
                        ['session' => $session]
                    );
                }

                $resultingVote = $next;
            });
        } finally {
            $session->endSession();
        }

        return [
            'post' => Serializer::post($updatedPost, $resultingVote),
            'userVote' => $resultingVote,
        ];
    }

    /**
     * @return array{comment: array<string, mixed>, userVote: int}
     */
    public function voteComment(string $commentId, string $userId, int $direction): array
    {
        if ($direction !== 1 && $direction !== -1) {
            throw new InvalidArgumentException('Vote direction must be 1 or -1.');
        }

        $session = $this->client->startSession();
        $updatedComment = null;
        $resultingVote = 0;

        try {
            \MongoDB\with_transaction($session, function () use (
                $session,
                $commentId,
                $userId,
                $direction,
                &$updatedComment,
                &$resultingVote
            ): void {
                $filter = ['commentId' => $commentId, 'userId' => $userId];
                $nowMs = (int) round(microtime(true) * 1000);

                $existing = $this->db->selectCollection('comment_votes')->findOne(
                    $filter,
                    ['session' => $session]
                );

                $previous = $existing !== null ? (int) $existing['direction'] : 0;
                $next = ($previous === $direction) ? 0 : $direction;
                $delta = $next - $previous;

                $votesCol = $this->db->selectCollection('comment_votes');
                if ($next === 0 && $previous !== 0) {
                    $votesCol->deleteOne($filter, ['session' => $session]);
                } elseif ($next !== 0 && $previous === 0) {
                    $votesCol->insertOne([
                        'commentId' => $commentId,
                        'userId' => $userId,
                        'direction' => $next,
                        'updatedAtMs' => $nowMs,
                    ], ['session' => $session]);
                } elseif ($next !== 0) {
                    $votesCol->updateOne(
                        $filter,
                        ['$set' => ['direction' => $next, 'updatedAtMs' => $nowMs]],
                        ['session' => $session]
                    );
                }

                $updatedComment = $this->db->selectCollection('comments')->findOneAndUpdate(
                    ['_id' => $commentId],
                    ['$inc' => ['score' => $delta]],
                    [
                        'session' => $session,
                        'returnDocument' => FindOneAndUpdate::RETURN_DOCUMENT_AFTER,
                    ]
                );

                if ($updatedComment === null) {
                    throw new RuntimeException('Comment not found.', 404);
                }

                if ($delta !== 0) {
                    $this->db->selectCollection('users')->updateOne(
                        ['_id' => (string) $updatedComment['authorId']],
                        ['$inc' => ['commentKarma' => $delta, 'karma' => $delta]],
                        ['session' => $session]
                    );
                }

                $resultingVote = $next;
            });
        } finally {
            $session->endSession();
        }

        return [
            'comment' => Serializer::comment($updatedComment, $resultingVote),
            'userVote' => $resultingVote,
        ];
    }
}
