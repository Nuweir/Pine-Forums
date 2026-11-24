<?php

declare(strict_types=1);

namespace Pine\Config;

final class RedisClient
{
    private static ?\Redis $client = null;

    public static function client(): \Redis
    {
        if (self::$client !== null) {
            return self::$client;
        }

        $url = Env::get('REDIS_URL', 'redis://redis:6379');
        if ($url === null || trim($url) === '') {
            $url = 'redis://redis:6379';
        }

        $parts = parse_url($url);
        if ($parts === false) {
            throw new \RuntimeException('Invalid REDIS_URL');
        }

        $scheme = $parts['scheme'] ?? 'redis';
        $host = $parts['host'] ?? 'redis';
        if ($scheme === 'rediss' && !str_starts_with($host, 'tls://')) {
            $host = 'tls://' . $host;
        }
        $port = isset($parts['port']) ? (int) $parts['port'] : 6379;

        $redis = new \Redis();
        if (!$redis->connect($host, $port, 2.0)) {
            throw new \RuntimeException("Failed to connect to Redis at {$host}:{$port}");
        }

        if (isset($parts['pass']) && $parts['pass'] !== '') {
            $pass = rawurldecode($parts['pass']);
            if (isset($parts['user']) && $parts['user'] !== '') {
                $redis->auth([rawurldecode($parts['user']), $pass]);
            } else {
                $redis->auth($pass);
            }
        }

        if (isset($parts['path']) && $parts['path'] !== '' && $parts['path'] !== '/') {
            $dbIndex = (int) ltrim($parts['path'], '/');
            if ($dbIndex > 0) {
                $redis->select($dbIndex);
            }
        }

        self::$client = $redis;
        return self::$client;
    }

    public static function ping(): bool
    {
        try {
            $res = self::client()->ping();
            return $res === true || $res === '+PONG' || $res === 'PONG';
        } catch (\Throwable) {
            return false;
        }
    }

    public static function setSession(string $sid, array $payload, int $ttlSeconds = 604800): void
    {
        $json = json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
        self::client()->setex("session:{$sid}", $ttlSeconds, $json);
    }

    public static function getSession(string $sid): ?array
    {
        $raw = self::client()->get("session:{$sid}");
        if (!is_string($raw) || $raw === '') {
            return null;
        }

        $decoded = json_decode($raw, true);
        return is_array($decoded) ? $decoded : null;
    }

    public static function deleteSession(string $sid): void
    {
        self::client()->del("session:{$sid}");
    }

    public static function isUserOnline(string $username): bool
    {
        try {
            $score = self::client()->zScore('presence:online', $username);
            if ($score === false) {
                return false;
            }

            $nowMs = microtime(true) * 1000.0;
            return ($nowMs - (float) $score) <= 90000.0;
        } catch (\Throwable) {
            return false;
        }
    }
}
