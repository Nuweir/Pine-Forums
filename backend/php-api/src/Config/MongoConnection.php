<?php

declare(strict_types=1);

namespace Pine\Config;

use MongoDB\Client;
use MongoDB\Database;

final class MongoConnection
{
    private static ?Client $client = null;

    public static function client(): Client
    {
        if (self::$client === null) {
            $uri = Env::require('MONGODB_URI');
            self::$client = new Client($uri);
        }

        return self::$client;
    }

    public static function db(): Database
    {
        $dbName = Env::get('MONGODB_DB', 'pine_forums');
        if ($dbName === null || trim($dbName) === '') {
            $dbName = 'pine_forums';
        }

        return self::client()->selectDatabase($dbName);
    }

    public static function ping(): bool
    {
        try {
            self::db()->command(['ping' => 1]);
            return true;
        } catch (\Throwable) {
            return false;
        }
    }
}
