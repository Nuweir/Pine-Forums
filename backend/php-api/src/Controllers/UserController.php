<?php

declare(strict_types=1);

namespace Pine\Controllers;

use MongoDB\Collection;
use Pine\Config\MongoConnection;
use Pine\Config\RedisClient;
use Pine\Http\AuthMiddleware;
use Pine\Http\HttpException;
use Pine\Http\Request;
use Pine\Http\Response;
use Pine\Services\Serializer;

final class UserController
{
    public function listUsers(Request $request): void
    {
        $users = MongoConnection::db()->selectCollection('users');
        $followedIds = $this->followedIds($request, $users);
        $results = [];

        foreach ($users->find([], ['sort' => ['usernameLower' => 1]]) as $doc) {
            $results[] = $this->serializeUser($doc, $followedIds);
        }

        Response::ok($results);
    }

    public function get(Request $request): void
    {
        $identifier = trim((string) ($request->param('user') ?? ''));
        if ($identifier === '') {
            throw new HttpException('User is required', 400);
        }

        $users = MongoConnection::db()->selectCollection('users');
        $doc = $users->findOne([
            '$or' => [
                ['_id' => $identifier],
                ['usernameLower' => strtolower($identifier)],
            ],
        ]);
        if ($doc === null) {
            throw new HttpException('User not found', 404);
        }

        Response::ok($this->serializeUser($doc, $this->followedIds($request, $users)));
    }

    public function updateMe(Request $request): void
    {
        $auth = AuthMiddleware::requireAuth($request);
        $body = $request->body();
        $allowed = ['displayName', 'bio', 'avatarColor', 'avatarAccessory', 'bannerColor', 'avatarConfig'];
        $unknown = array_diff(array_keys($body), $allowed);
        if ($unknown !== []) {
            throw new HttpException('Unsupported profile field', 400);
        }
        if ($body === []) {
            throw new HttpException('At least one profile field is required', 400);
        }

        $updates = [];
        if (array_key_exists('displayName', $body)) {
            if (!is_string($body['displayName'])) {
                throw new HttpException('Display name must be a string', 400);
            }
            $displayName = trim($body['displayName']);
            if ($displayName === '' || self::characterLength($displayName) > 50) {
                throw new HttpException('Display name must be 1-50 characters', 400);
            }
            $updates['displayName'] = $displayName;
            $updates['initial'] = self::initial($displayName);
        }

        if (array_key_exists('bio', $body)) {
            if (!is_string($body['bio']) || self::characterLength($body['bio']) > 5000) {
                throw new HttpException('Bio must be a string of at most 5000 characters', 400);
            }
            $updates['bio'] = $body['bio'];
        }

        foreach (['avatarColor', 'bannerColor'] as $field) {
            if (!array_key_exists($field, $body)) {
                continue;
            }
            if ($body[$field] !== null && (!is_string($body[$field]) || preg_match('/^#[0-9a-f]{6}$/i', $body[$field]) !== 1)) {
                throw new HttpException(ucfirst($field) . ' must be a six-digit hex color or null', 400);
            }
            $updates[$field] = $body[$field];
        }

        if (array_key_exists('avatarAccessory', $body)) {
            if ($body['avatarAccessory'] !== null && (!is_string($body['avatarAccessory']) || strlen($body['avatarAccessory']) > 64)) {
                throw new HttpException('Avatar accessory must be a string of at most 64 characters or null', 400);
            }
            $updates['avatarAccessory'] = $body['avatarAccessory'];
        }

        if (array_key_exists('avatarConfig', $body)) {
            if ($body['avatarConfig'] !== null && !is_array($body['avatarConfig'])) {
                throw new HttpException('Avatar configuration must be an object or null', 400);
            }
            $encoded = json_encode($body['avatarConfig']);
            if ($encoded === false || strlen($encoded) > 16000) {
                throw new HttpException('Avatar configuration is too large or invalid', 400);
            }
            $updates['avatarConfig'] = $body['avatarConfig'];
        }

        $users = MongoConnection::db()->selectCollection('users');
        $result = $users->updateOne(['_id' => $auth['userId']], ['$set' => $updates]);
        if ($result->getMatchedCount() === 0) {
            throw new HttpException('User not found', 404);
        }

        $doc = $users->findOne(['_id' => $auth['userId']]);
        if ($doc === null) {
            throw new HttpException('User not found', 404);
        }

        Response::ok($this->serializeUser($doc, $this->followedIds($request, $users)));
    }

    public function toggleFollow(Request $request): void
    {
        $auth = AuthMiddleware::requireAuth($request);
        $username = trim((string) ($request->param('username') ?? ''));
        if ($username === '') {
            throw new HttpException('Username is required', 400);
        }

        $users = MongoConnection::db()->selectCollection('users');
        $target = $users->findOne(['usernameLower' => strtolower($username)]);
        if ($target === null) {
            throw new HttpException('User not found', 404);
        }

        $targetId = (string) $target['_id'];
        if ($targetId === $auth['userId']) {
            throw new HttpException('You cannot follow yourself', 400);
        }

        $session = MongoConnection::client()->startSession();
        $session->startTransaction();
        try {
            $actor = $users->findOne(['_id' => $auth['userId']], ['session' => $session]);
            if ($actor === null) {
                throw new HttpException('Authenticated user not found', 401);
            }

            $storedFollowedIds = Serializer::toArray($actor['followedUserIds'] ?? []);
            $followedIds = is_array($storedFollowedIds) ? array_map('strval', $storedFollowedIds) : [];
            $isFollowing = in_array($targetId, $followedIds, true);
            $actorUpdate = $isFollowing
                ? ['$pull' => ['followedUserIds' => $targetId]]
                : ['$addToSet' => ['followedUserIds' => $targetId]];
            $actorResult = $users->updateOne(
                ['_id' => $auth['userId']],
                $actorUpdate,
                ['session' => $session]
            );
            if ($actorResult->getModifiedCount() !== 1) {
                throw new HttpException('Follow status changed; please retry', 409);
            }

            $targetResult = $users->updateOne(
                ['_id' => $targetId],
                ['$inc' => ['followersCount' => $isFollowing ? -1 : 1]],
                ['session' => $session]
            );
            if ($targetResult->getMatchedCount() !== 1) {
                throw new HttpException('User not found', 404);
            }

            $session->commitTransaction();
        } catch (\Throwable $error) {
            if ($session->isInTransaction()) {
                $session->abortTransaction();
            }
            throw $error;
        }

        $updatedTarget = $users->findOne(['_id' => $targetId]);
        if ($updatedTarget === null) {
            throw new HttpException('User not found', 404);
        }

        Response::ok($this->serializeUser($updatedTarget, $isFollowing ? [] : [$auth['userId']]));
    }

    /**
     * @return string[]
     */
    private function followedIds(Request $request, Collection $users): array
    {
        $viewer = $request->user();
        if ($viewer === null) {
            return [];
        }

        $doc = $users->findOne(
            ['_id' => $viewer['userId']],
            ['projection' => ['followedUserIds' => 1]]
        );
        if ($doc === null) {
            return [];
        }

        $storedFollowedIds = Serializer::toArray($doc['followedUserIds'] ?? []);
        return is_array($storedFollowedIds) ? array_map('strval', $storedFollowedIds) : [];
    }

    /**
     * @param array<string, mixed>|object $doc
     * @param string[] $followedIds
     * @return array<string, mixed>
     */
    private function serializeUser(array|object $doc, array $followedIds): array
    {
        $raw = Serializer::toArray($doc);
        $userId = (string) ($raw['_id'] ?? $raw['id'] ?? '');
        $username = (string) ($raw['username'] ?? '');
        $user = Serializer::user(
            $raw,
            RedisClient::isUserOnline($username),
            in_array($userId, $followedIds, true)
        );
        $user['followersCount'] = (int) ($raw['followersCount'] ?? 0);

        return $user;
    }

    private static function characterLength(string $value): int
    {
        if (function_exists('mb_strlen')) {
            return mb_strlen($value, 'UTF-8');
        }

        $count = preg_match_all('/./us', $value);
        if ($count === false) {
            throw new HttpException('Input must be valid UTF-8', 400);
        }

        return $count;
    }

    private static function initial(string $value): string
    {
        if (function_exists('mb_substr')) {
            return mb_strtoupper(mb_substr($value, 0, 1, 'UTF-8'), 'UTF-8');
        }

        preg_match('/^./us', $value, $matches);
        return strtoupper($matches[0] ?? 'U');
    }
}
