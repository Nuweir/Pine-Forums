<?php

declare(strict_types=1);

namespace Pine\Services;

use Pine\Config\RedisClient;

final class FeedCacheService
{
    private const VERSION_KEY = 'feed:version';
    private const DEFAULT_TTL_SECONDS = 30;

    /**
     * @param array<string, mixed> $params
     * @return array<string, mixed>|null
     */
    public static function get(array $params): ?array
    {
        try {
            $key = self::cacheKey($params);
            $raw = RedisClient::client()->get($key);
            if (!is_string($raw) || $raw === '') {
                header('X-Cache: MISS');
                return null;
            }

            $decoded = json_decode($raw, true);
            if (!is_array($decoded)) {
                header('X-Cache: MISS');
                return null;
            }

            header('X-Cache: HIT');
            return $decoded;
        } catch (\Throwable) {
            return null;
        }
    }

    /**
     * @param array<string, mixed> $params
     * @param array<string, mixed> $payload
     */
    public static function set(array $params, array $payload, int $ttlSeconds = self::DEFAULT_TTL_SECONDS): void
    {
        try {
            $key = self::cacheKey($params);
            $json = json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
            RedisClient::client()->setex($key, $ttlSeconds, $json);
        } catch (\Throwable) {
            // Fail-open if Redis is unavailable
        }
    }

    /**
     * O(1) invalidation across all cached feed pages/sorts by incrementing the version counter.
     */
    public static function invalidate(): void
    {
        try {
            RedisClient::client()->incr(self::VERSION_KEY);
        } catch (\Throwable) {
            // Fail-open if Redis is unavailable
        }
    }

    /**
     * @param array<string, mixed> $params
     */
    private static function cacheKey(array $params): string
    {
        $version = RedisClient::client()->get(self::VERSION_KEY);
        $v = is_scalar($version) && (string) $version !== '' ? (string) $version : '1';
        ksort($params);
        $hash = sha1(json_encode($params, JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR));
        return "feed:v{$v}:{$hash}";
    }
}
