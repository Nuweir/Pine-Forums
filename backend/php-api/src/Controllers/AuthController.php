<?php

declare(strict_types=1);

namespace Pine\Controllers;

use MongoDB\Driver\Exception\BulkWriteException;
use Pine\Config\MongoConnection;
use Pine\Http\AuthMiddleware;
use Pine\Http\HttpException;
use Pine\Http\Request;
use Pine\Http\Response;
use Pine\Services\Serializer;

final class AuthController
{
    public function me(Request $request): void
    {
        $auth = $request->user();
        if ($auth === null) {
            Response::ok(null);
            return;
        }

        $users = MongoConnection::db()->selectCollection('users');
        $doc = $users->findOne(['_id' => $auth['userId']]);
        if ($doc === null) {
            Response::clearSessionCookie();
            Response::ok(null);
            return;
        }

        Response::ok(Serializer::user($doc, true));
    }

    public function register(Request $request): void
    {
        $body = $request->body();
        $usernameInput = $body['username'] ?? null;
        $displayNameInput = $body['displayName'] ?? '';
        $passwordInput = $body['password'] ?? null;
        if (!is_string($usernameInput) || !is_string($displayNameInput) || !is_string($passwordInput)) {
            throw new HttpException('Username, display name, and password must be strings', 400);
        }

        $username = trim($usernameInput);
        $displayName = trim($displayNameInput);
        $password = $passwordInput;

        $usernameLen = strlen($username);
        if ($usernameLen < 3 || $usernameLen > 30 || !preg_match('/^[A-Za-z0-9_-]+$/', $username)) {
            throw new HttpException('Username must be 3-30 characters and contain only letters, numbers, underscores, or hyphens', 400);
        }

        if ($displayName === '') {
            $displayName = $username;
        } elseif (self::characterLength($displayName) > 50) {
            throw new HttpException('Display name must be at most 50 characters', 400);
        }

        if (self::characterLength($password) < 6) {
            throw new HttpException('Password must be at least 6 characters', 400);
        }

        $usernameLower = strtolower($username);
        $users = MongoConnection::db()->selectCollection('users');

        if ($users->findOne(['usernameLower' => $usernameLower]) !== null) {
            throw new HttpException('Username is already taken', 409);
        }

        $passwordHash = password_hash($password, PASSWORD_ARGON2ID, [
            'memory_cost' => 65536,
            'time_cost' => 4,
            'threads' => 2,
        ]);

        $userId = 'u-' . bin2hex(random_bytes(8));
        $doc = [
            '_id' => $userId,
            'username' => $username,
            'usernameLower' => $usernameLower,
            'displayName' => $displayName,
            'passwordHash' => $passwordHash,
            'initial' => self::initial($displayName),
            'bio' => '',
            'karma' => 1,
            'postKarma' => 1,
            'commentKarma' => 0,
            'cakeDay' => date('M j, Y'),
            'avatarColor' => '#D97706',
            'bannerColor' => '#92400E',
            'followersCount' => 0,
            'goldEarned' => 0,
            'socialLinks' => [],
            'followedUserIds' => [],
            'savedPosts' => [],
            'savedComments' => [],
            'hiddenPosts' => [],
            'recentPostIds' => [],
            'recentCommunities' => [],
            'achievements' => [],
            'createdAtMs' => (int) round(microtime(true) * 1000),
        ];

        try {
            $users->insertOne($doc);
        } catch (BulkWriteException $e) {
            if ($e->getCode() === 11000) {
                throw new HttpException('Username is already taken', 409);
            }
            throw $e;
        }

        $token = AuthMiddleware::mintSession($userId, $username);
        Response::setSessionCookie($token);
        Response::ok(Serializer::user($doc, true), 201);
    }

    public function login(Request $request): void
    {
        $body = $request->body();
        $usernameInput = $body['username'] ?? null;
        $passwordInput = $body['password'] ?? null;
        if (!is_string($usernameInput) || !is_string($passwordInput)) {
            throw new HttpException('Username and password must be strings', 400);
        }

        $username = trim($usernameInput);
        $password = $passwordInput;

        if ($username === '' || $password === '') {
            throw new HttpException('Username and password are required', 400);
        }

        $users = MongoConnection::db()->selectCollection('users');
        $doc = $users->findOne(['usernameLower' => strtolower($username)]);

        if ($doc === null || !password_verify($password, (string) ($doc['passwordHash'] ?? ''))) {
            throw new HttpException('Invalid username or password', 401);
        }

        $userId = (string) $doc['_id'];
        $canonicalUsername = (string) $doc['username'];
        $token = AuthMiddleware::mintSession($userId, $canonicalUsername);
        Response::setSessionCookie($token);
        Response::ok(Serializer::user($doc, true));
    }

    public function logout(Request $request): void
    {
        $auth = $request->user();
        if ($auth !== null && isset($auth['sid'])) {
            AuthMiddleware::revokeSession((string) $auth['sid']);
        }

        Response::clearSessionCookie();
        Response::ok(null);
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
