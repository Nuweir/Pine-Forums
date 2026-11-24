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
        $username = trim((string) ($body['username'] ?? ''));
        $displayName = trim((string) ($body['displayName'] ?? ''));
        $password = (string) ($body['password'] ?? '');

        $usernameLen = strlen($username);
        if ($usernameLen < 3 || $usernameLen > 30 || !preg_match('/^[A-Za-z0-9_-]+$/', $username)) {
            throw new HttpException('Username must be 3-30 characters and contain only letters, numbers, underscores, or hyphens', 400);
        }

        if ($displayName === '') {
            $displayName = $username;
        } elseif (mb_strlen($displayName) > 50) {
            throw new HttpException('Display name must be at most 50 characters', 400);
        }

        if (strlen($password) < 6) {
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
            'initial' => strtoupper(substr($displayName, 0, 1)),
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
        $username = trim((string) ($body['username'] ?? ''));
        $password = (string) ($body['password'] ?? '');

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
}
