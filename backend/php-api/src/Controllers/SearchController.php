<?php

declare(strict_types=1);

namespace Pine\Controllers;

use Pine\Config\MongoConnection;
use Pine\Http\HttpException;
use Pine\Http\Request;
use Pine\Http\Response;
use Pine\Services\Serializer;

final class SearchController
{
    private const TYPES = ['all', 'posts', 'communities', 'media', 'comments', 'users'];

    public function search(Request $request): void
    {
        $query = trim((string) $request->query('q', ''));
        $type = $request->query('type', 'all') ?? 'all';
        if (!in_array($type, self::TYPES, true)) {
            throw new HttpException('Search type must be all, posts, communities, media, comments, or users', 400);
        }

        $results = [
            'posts' => [],
            'communities' => [],
            'comments' => [],
            'users' => [],
        ];
        if ($query === '') {
            Response::ok($results);
            return;
        }

        $db = MongoConnection::db();
        $user = $request->user();
        $search = ['$text' => ['$search' => $query]];

        if (in_array($type, ['all', 'posts', 'media'], true)) {
            $postFilter = $search;
            if ($type === 'media') {
                $postFilter['$or'] = [
                    ['imageUrl' => ['$exists' => true, '$nin' => [null, '']]],
                    ['galleryUrls' => ['$exists' => true, '$ne' => []]],
                ];
            }

            $posts = self::documents($db->selectCollection('posts')->find(
                $postFilter,
                ['sort' => ['textScore' => ['$meta' => 'textScore']]]
            ));
            $postIds = array_map(static fn (array|object $post): string => self::documentId($post), $posts);
            $postVotes = [];
            $pollVotes = [];

            if ($user !== null && $postIds !== []) {
                foreach ($db->selectCollection('post_votes')->find([
                    'userId' => $user['userId'],
                    'postId' => ['$in' => $postIds],
                ]) as $vote) {
                    $postVotes[(string) $vote['postId']] = (int) $vote['direction'];
                }
                foreach ($db->selectCollection('poll_votes')->find([
                    'userId' => $user['userId'],
                    'postId' => ['$in' => $postIds],
                ]) as $vote) {
                    $pollVotes[(string) $vote['postId']] = (string) $vote['optionId'];
                }
            }

            $results['posts'] = array_map(
                static fn (array|object $post): array => self::postDto(
                    $post,
                    $postVotes[self::documentId($post)] ?? 0,
                    $pollVotes[self::documentId($post)] ?? null
                ),
                $posts
            );
        }

        if (in_array($type, ['all', 'communities'], true)) {
            $communities = self::documents($db->selectCollection('communities')->find(
                $search,
                ['sort' => ['textScore' => ['$meta' => 'textScore']]]
            ));
            $results['communities'] = array_map(
                static fn (array|object $community): array => self::communityDto($community),
                $communities
            );
        }

        if (in_array($type, ['all', 'comments'], true)) {
            $comments = self::documents($db->selectCollection('comments')->find(
                $search,
                ['sort' => ['textScore' => ['$meta' => 'textScore']]]
            ));
            $commentVotes = [];
            if ($user !== null && $comments !== []) {
                $commentIds = array_map(static fn (array|object $comment): string => self::documentId($comment), $comments);
                foreach ($db->selectCollection('comment_votes')->find([
                    'userId' => $user['userId'],
                    'commentId' => ['$in' => $commentIds],
                ]) as $vote) {
                    $commentVotes[(string) $vote['commentId']] = (int) $vote['direction'];
                }
            }
            $results['comments'] = array_map(
                static fn (array|object $comment): array => self::commentDto(
                    $comment,
                    $commentVotes[self::documentId($comment)] ?? 0
                ),
                $comments
            );
        }

        if (in_array($type, ['all', 'users'], true)) {
            $users = self::documents($db->selectCollection('users')->find(
                $search,
                ['sort' => ['textScore' => ['$meta' => 'textScore']]]
            ));
            $results['users'] = array_map(
                static fn (array|object $user): array => Serializer::user($user),
                $users
            );
        }

        Response::ok($results);
    }

    /**
     * @return array<int, array|object>
     */
    private static function documents(iterable $cursor): array
    {
        $documents = [];
        foreach ($cursor as $document) {
            $documents[] = $document;
        }

        return $documents;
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
    private static function postDto(array|object $document, int $userVote, ?string $userPollVoteId): array
    {
        $data = Serializer::toArray($document);
        $createdAtMs = (int) ($data['createdAtMs'] ?? 0);
        $data['id'] = self::documentId($document);
        $data['userVote'] = $userVote;
        $data['userPollVoteId'] = $userPollVoteId;
        $data['createdAt'] = self::timeAgo($createdAtMs);
        unset($data['_id']);

        return $data;
    }

    /**
     * @return array<string, mixed>
     */
    private static function communityDto(array|object $document): array
    {
        $data = Serializer::toArray($document);
        $memberCount = (int) ($data['memberCount'] ?? 0);
        $data['id'] = self::documentId($document);
        $data['memberCountLabel'] = self::countLabel($memberCount);
        $data['onlineCount'] = (int) ($data['onlineCount'] ?? 0);
        unset($data['_id']);

        return $data;
    }

    /**
     * @return array<string, mixed>
     */
    private static function commentDto(array|object $document, int $userVote): array
    {
        $data = Serializer::toArray($document);
        $createdAtMs = (int) ($data['createdAtMs'] ?? 0);
        $data['id'] = self::documentId($document);
        $data['userVote'] = $userVote;
        $data['createdAt'] = self::timeAgo($createdAtMs);
        unset($data['_id']);

        return $data;
    }

    private static function countLabel(int $count): string
    {
        if ($count >= 1000000) {
            return rtrim(rtrim(number_format($count / 1000000, 1), '0'), '.') . 'm';
        }
        if ($count >= 1000) {
            return rtrim(rtrim(number_format($count / 1000, 1), '0'), '.') . 'k';
        }

        return (string) $count;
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
