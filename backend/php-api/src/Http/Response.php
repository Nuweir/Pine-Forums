<?php

declare(strict_types=1);

namespace Pine\Http;

use Pine\Config\Env;

final class Response
{
    public static function ok(mixed $data, int $status = 200): void
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['data' => $data], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    }

    public static function error(string $message, int $status = 400): void
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['error' => $message], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    }

    public static function setSessionCookie(string $token, int $ttlSeconds = 604800): void
    {
        setcookie(AuthMiddleware::COOKIE_NAME, $token, [
            'expires' => time() + $ttlSeconds,
            'path' => '/',
            'secure' => Env::bool('COOKIE_SECURE', false),
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
    }

    public static function clearSessionCookie(): void
    {
        setcookie(AuthMiddleware::COOKIE_NAME, '', [
            'expires' => time() - 3600,
            'path' => '/',
            'secure' => Env::bool('COOKIE_SECURE', false),
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
    }
}
