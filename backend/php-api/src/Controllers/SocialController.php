<?php

declare(strict_types=1);

namespace Pine\Controllers;

use MongoDB\Collection;
use Pine\Config\MongoConnection;
use Pine\Http\AuthMiddleware;
use Pine\Http\HttpException;
use Pine\Http\Request;
use Pine\Http\Response;
use Pine\Services\Serializer;

final class SocialController
{
    private const LIST_FIELDS = [
        'savedPosts' => 'savedPosts',
        'savedComments' => 'savedComments',
        'hiddenPosts' => 'hiddenPosts',
        'recentPostIds' => 'recentPostIds',
        'recentCommunities' => 'recentCommunities',
    ];

    public function toggle(Request $request): void
    {
        $auth = AuthMiddleware::requireAuth($request);
        $list = (string) ($request->param('list') ?? '');
        $itemId = trim((string) ($request->param('itemId') ?? ''));
        if (!isset(self::LIST_FIELDS[$list])) {
            throw new HttpException('Unsupported social list', 400);
        }
        if ($itemId === '' || strlen($itemId) > 200) {
            throw new HttpException('Item ID must be 1-200 characters', 400);
        }

        $users = MongoConnection::db()->selectCollection('users');
        $user = $users->findOne(
            ['_id' => $auth['userId']],
            ['projection' => [self::LIST_FIELDS[$list] => 1]]
        );
        if ($user === null) {
            throw new HttpException('Authenticated user not found', 401);
        }

        $field = self::LIST_FIELDS[$list];
        $current = Serializer::toArray($user[$field] ?? []);
        $items = is_array($current) ? array_map('strval', $current) : [];
        $index = array_search($itemId, $items, true);

        if (str_starts_with($list, 'recent')) {
            $items = array_values(array_filter(
                $items,
                static fn(string $existing): bool => $existing !== $itemId
            ));
            array_unshift($items, $itemId);
            $items = array_slice($items, 0, 6);
        } elseif ($index !== false) {
            array_splice($items, $index, 1);
        } else {
            array_unshift($items, $itemId);
        }

        $result = $users->updateOne(
            ['_id' => $auth['userId']],
            ['$set' => [$field => $items]]
        );
        if ($result->getMatchedCount() !== 1) {
            throw new HttpException('Authenticated user not found', 401);
        }

        Response::ok($items);
    }
}
