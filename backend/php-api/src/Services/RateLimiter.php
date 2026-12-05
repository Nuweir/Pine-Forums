<?php

declare(strict_types=1);

namespace Pine\Services;

use Pine\Config\RedisClient;
use Pine\Http\HttpException;
use Pine\Http\Request;

final class RateLimiter
{
    public static function check(Request $request): void
    {
        $method = $request->method();
        $path = $request->path();

        if ($method === 'GET' || $method === 'HEAD' || $method === 'OPTIONS') {
            return;
        }

        $identity = self::identity($request);

        if ($path === '/api/auth/login' || $path === '/api/auth/register') {
            self::enforce("rl:auth:{$identity}", 20, 60);
            return;
        }

        if (preg_match('#^/api/posts/[^/]+/summary$#', $path) === 1) {
            self::enforce("rl:ai:{$identity}", 15, 60);
            return;
        }

        self::enforce("rl:write:{$identity}", 120, 60);
    }

    public static function enforce(string $key, int $maxRequests, int $windowSeconds): void
    {
        try {
            $redis = RedisClient::client();
            $count = (int) $redis->incr($key);
            if ($count === 1) {
                $redis->expire($key, $windowSeconds);
            }

            $remaining = max(0, $maxRequests - $count);
            header('X-RateLimit-Limit: ' . $maxRequests);
            header('X-RateLimit-Remaining: ' . $remaining);

            if ($count > $maxRequests) {
                $ttl = (int) $redis->ttl($key);
                header('Retry-After: ' . ($ttl > 0 ? $ttl : $windowSeconds));
                throw new HttpException('Too many requests. Please slow down.', 429);
            }
        } catch (HttpException $e) {
            throw $e;
        } catch (\Throwable) {
            // Fail-open if Redis is temporarily unavailable
        }
    }

    private static function identity(Request $request): string
    {
        $user = $request->user();
        if ($user !== null && $user['userId'] !== '') {
            return 'u:' . $user['userId'];
        }

        $forwarded = (string) ($_SERVER['HTTP_X_FORWARDED_FOR'] ?? '');
        if ($forwarded !== '') {
            $first = trim(explode(',', $forwarded)[0]);
            if ($first !== '') {
                return 'ip:' . $first;
            }
        }

        $remote = (string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown');
        return 'ip:' . ($remote !== '' ? $remote : 'unknown');
    }
}
