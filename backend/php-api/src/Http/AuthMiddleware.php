<?php

declare(strict_types=1);

namespace Pine\Http;

use Pine\Config\Env;
use Pine\Config\RedisClient;

final class AuthMiddleware
{
    public const COOKIE_NAME = 'pine_session';
    public const SESSION_TTL = 604800;

    public static function mintSession(string $userId, string $username): string
    {
        $now = time();
        $sid = self::uuidV4();
        $payload = [
            'sid' => $sid,
            'sub' => $userId,
            'usr' => $username,
            'exp' => $now + self::SESSION_TTL,
        ];

        RedisClient::setSession(
            $sid,
            [
                'userId' => $userId,
                'username' => $username,
                'issuedAt' => $now,
            ],
            self::SESSION_TTL
        );

        $payloadJson = json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
        $payloadB64 = self::base64UrlEncode($payloadJson);
        $secret = self::appSecret();
        $sigRaw = hash_hmac('sha256', $payloadB64, $secret, true);
        $sigB64 = self::base64UrlEncode($sigRaw);

        return "{$payloadB64}.{$sigB64}";
    }

    public static function revokeSession(string $sid): void
    {
        RedisClient::deleteSession($sid);
    }

    public static function authenticate(Request $request): Request
    {
        $token = $request->cookie(self::COOKIE_NAME);
        if ($token === null || $token === '') {
            return $request;
        }

        $parts = explode('.', $token);
        if (count($parts) !== 2) {
            return $request;
        }

        [$payloadB64, $sigB64] = $parts;
        if ($payloadB64 === '' || $sigB64 === '') {
            return $request;
        }

        $secret = self::appSecret();
        $expectedSigB64 = self::base64UrlEncode(hash_hmac('sha256', $payloadB64, $secret, true));
        if (!hash_equals($expectedSigB64, $sigB64)) {
            return $request;
        }

        $payloadJson = self::base64UrlDecode($payloadB64);
        if ($payloadJson === null) {
            return $request;
        }

        $payload = json_decode($payloadJson, true);
        if (!is_array($payload)) {
            return $request;
        }

        $sid = $payload['sid'] ?? null;
        $sub = $payload['sub'] ?? null;
        $usr = $payload['usr'] ?? null;
        $exp = $payload['exp'] ?? null;

        if (
            !is_string($sid) || $sid === '' ||
            !is_string($sub) || $sub === '' ||
            !is_string($usr) || $usr === '' ||
            !is_int($exp) || $exp <= time()
        ) {
            return $request;
        }

        $session = RedisClient::getSession($sid);
        if ($session === null) {
            return $request;
        }

        $sessionUserId = $session['userId'] ?? null;
        $sessionUsername = $session['username'] ?? null;
        if (
            !is_string($sessionUserId) ||
            !is_string($sessionUsername) ||
            $sessionUserId !== $sub ||
            $sessionUsername !== $usr
        ) {
            return $request;
        }

        return $request->withUser([
            'userId' => $sessionUserId,
            'username' => $sessionUsername,
            'sid' => $sid,
        ]);
    }

    /**
     * @return array{userId: string, username: string, sid: string}
     */
    public static function requireAuth(Request $request): array
    {
        $user = $request->user();
        if ($user === null) {
            throw new HttpException('Authentication required', 401);
        }

        return $user;
    }

    private static function appSecret(): string
    {
        $secret = Env::require('APP_SECRET');
        if (strlen($secret) < 32) {
            throw new \RuntimeException('APP_SECRET must be at least 32 characters');
        }

        return $secret;
    }

    private static function base64UrlEncode(string $data): string
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    private static function base64UrlDecode(string $data): ?string
    {
        $remainder = strlen($data) % 4;
        if ($remainder !== 0) {
            $data .= str_repeat('=', 4 - $remainder);
        }

        $decoded = base64_decode(strtr($data, '-_', '+/'), true);
        return $decoded === false ? null : $decoded;
    }

    private static function uuidV4(): string
    {
        $bytes = random_bytes(16);
        $bytes[6] = chr((ord($bytes[6]) & 0x0f) | 0x40);
        $bytes[8] = chr((ord($bytes[8]) & 0x3f) | 0x80);

        return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($bytes), 4));
    }
}
