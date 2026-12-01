<?php

declare(strict_types=1);

namespace Pine\Controllers;

use MongoDB\Operation\FindOneAndUpdate;
use Pine\Config\MongoConnection;
use Pine\Http\AuthMiddleware;
use Pine\Http\HttpException;
use Pine\Http\Request;
use Pine\Http\Response;
use Pine\Services\Serializer;

final class WorkspaceController
{
    private const RESOURCES = ['customFeeds', 'drafts', 'notifications', 'directMessages', 'achievements'];

    public function list(Request $request): void
    {
        $resource = (string) ($request->param('resource') ?? '');
        if (!in_array($resource, self::RESOURCES, true)) {
            throw new HttpException('Unknown workspace resource', 404);
        }

        $user = $request->user();
        if ($user === null) {
            Response::ok([]);
            return;
        }

        $db = MongoConnection::db();
        if ($resource === 'achievements') {
            $document = $db->selectCollection('users')->findOne(['_id' => $user['userId']]);
            $achievements = $document === null ? [] : Serializer::toArray($document['achievements'] ?? []);
            Response::ok(is_array($achievements) ? array_values($achievements) : []);
            return;
        }

        $filter = match ($resource) {
            'customFeeds' => ['creatorUsername' => $user['username']],
            'drafts', 'notifications' => ['userId' => $user['userId']],
            'directMessages' => [
                '$or' => [
                    ['fromUsername' => $user['username']],
                    ['toUsername' => $user['username']],
                ],
            ],
        };
        $sort = match ($resource) {
            'drafts' => ['updatedAtMs' => -1],
            default => ['createdAtMs' => -1],
        };
        $documents = [];
        foreach ($db->selectCollection(self::collectionName($resource))->find($filter, ['sort' => $sort]) as $document) {
            $documents[] = self::resourceDto($document, $resource);
        }

        Response::ok($documents);
    }

    public function upsert(Request $request): void
    {
        $user = AuthMiddleware::requireAuth($request);
        $resource = (string) ($request->param('resource') ?? '');
        if (!in_array($resource, ['customFeeds', 'drafts'], true)) {
            throw new HttpException('Only custom feeds and drafts can be saved', 400);
        }

        $body = $request->body();
        $itemId = trim((string) ($request->param('itemId') ?? $body['id'] ?? ''));
        $collection = MongoConnection::db()->selectCollection(self::collectionName($resource));
        $ownerFilter = $resource === 'customFeeds'
            ? ['creatorUsername' => $user['username']]
            : ['userId' => $user['userId']];
        $existing = null;
        if ($itemId !== '') {
            $existing = $collection->findOne(['$and' => [self::idFilter($itemId), $ownerFilter]]);
            if ($existing === null) {
                throw new HttpException('Workspace item not found', 404);
            }
        }

        $nowMs = (int) round(microtime(true) * 1000);
        if ($resource === 'customFeeds') {
            $name = self::stringValue($body['name'] ?? $existing['name'] ?? null, 'name', $existing === null);
            $slug = self::slug(self::stringValue($body['slug'] ?? $name, 'slug', false));
            if ($slug === '') {
                throw new HttpException('Custom feed name or slug is required', 400);
            }
            $duplicate = $collection->findOne([
                'slug' => $slug,
                '_id' => ['$ne' => $itemId !== '' ? $itemId : null],
            ]);
            if ($duplicate !== null) {
                throw new HttpException('A custom feed with this slug already exists', 409);
            }

            $communities = $body['communityNames'] ?? Serializer::toArray($existing['communityNames'] ?? []);
            if (!is_array($communities) || array_filter($communities, static fn ($value): bool => !is_string($value)) !== []) {
                throw new HttpException('communityNames must be an array of strings', 400);
            }
            $document = [
                'slug' => $slug,
                'name' => $name,
                'description' => self::stringValue($body['description'] ?? $existing['description'] ?? '', 'description'),
                'creatorUsername' => $user['username'],
                'isPrivate' => self::boolValue($body['isPrivate'] ?? $existing['isPrivate'] ?? false, 'isPrivate'),
                'showOnProfile' => self::boolValue($body['showOnProfile'] ?? $existing['showOnProfile'] ?? false, 'showOnProfile'),
                'communityNames' => array_values($communities),
                'isFavorite' => self::boolValue($body['isFavorite'] ?? $existing['isFavorite'] ?? false, 'isFavorite'),
            ];
            if ($existing === null) {
                $document['_id'] = $itemId !== '' ? $itemId : 'cf-' . bin2hex(random_bytes(8));
                $document['createdAtMs'] = $nowMs;
                $collection->insertOne($document);
                Response::ok(self::resourceDto($document, $resource));
                return;
            }

            $updated = $collection->findOneAndUpdate(
                ['$and' => [self::idFilter($itemId), $ownerFilter]],
                ['$set' => $document],
                ['returnDocument' => FindOneAndUpdate::RETURN_DOCUMENT_AFTER]
            );
            if ($updated === null) {
                throw new HttpException('Workspace item not found', 404);
            }
            Response::ok(self::resourceDto($updated, $resource));
            return;
        }

        $kind = $body['kind'] ?? $existing['kind'] ?? 'post';
        if (!is_string($kind) || !in_array($kind, ['post', 'comment'], true)) {
            throw new HttpException('Draft kind must be post or comment', 400);
        }
        $document = [
            'userId' => $user['userId'],
            'kind' => $kind,
            'communityName' => self::stringValue($body['communityName'] ?? $existing['communityName'] ?? 'general', 'communityName'),
            'title' => self::stringValue($body['title'] ?? $existing['title'] ?? '', 'title'),
            'body' => self::stringValue($body['body'] ?? $existing['body'] ?? '', 'body'),
            'updatedAtMs' => $nowMs,
        ];
        foreach (['flair', 'postType', 'linkUrl', 'imageUrl'] as $field) {
            $value = $body[$field] ?? $existing[$field] ?? null;
            if ($value !== null) {
                $document[$field] = self::stringValue($value, $field);
            }
        }

        if ($existing === null) {
            $document['_id'] = $itemId !== '' ? $itemId : 'draft-' . bin2hex(random_bytes(8));
            $collection->insertOne($document);
            Response::ok(self::resourceDto($document, $resource));
            return;
        }

        $updated = $collection->findOneAndUpdate(
            ['$and' => [self::idFilter($itemId), $ownerFilter]],
            ['$set' => $document],
            ['returnDocument' => FindOneAndUpdate::RETURN_DOCUMENT_AFTER]
        );
        if ($updated === null) {
            throw new HttpException('Workspace item not found', 404);
        }
        Response::ok(self::resourceDto($updated, $resource));
    }

    public function delete(Request $request): void
    {
        $user = AuthMiddleware::requireAuth($request);
        $resource = (string) ($request->param('resource') ?? '');
        $itemId = trim((string) ($request->param('itemId') ?? ''));
        if (!in_array($resource, ['customFeeds', 'drafts'], true)) {
            throw new HttpException('Only custom feeds and drafts can be deleted', 400);
        }
        if ($itemId === '') {
            throw new HttpException('Workspace item ID is required', 400);
        }

        $ownerFilter = $resource === 'customFeeds'
            ? ['creatorUsername' => $user['username']]
            : ['userId' => $user['userId']];
        $deleted = MongoConnection::db()->selectCollection(self::collectionName($resource))->findOneAndDelete(
            ['$and' => [self::idFilter($itemId), $ownerFilter]],
            ['projection' => ['_id' => 1]]
        );
        if ($deleted === null) {
            throw new HttpException('Workspace item not found', 404);
        }

        Response::ok(null);
    }

    public function markNotificationsRead(Request $request): void
    {
        $user = AuthMiddleware::requireAuth($request);
        $id = $request->body()['id'] ?? null;
        if ($id !== null && (!is_string($id) || trim($id) === '')) {
            throw new HttpException('Notification ID must be a non-empty string', 400);
        }

        $filter = ['userId' => $user['userId']];
        if (is_string($id)) {
            $filter = ['$and' => [$filter, self::idFilter(trim($id))]];
        }
        $notifications = MongoConnection::db()->selectCollection('notifications');
        $result = $notifications->updateMany($filter, ['$set' => ['read' => true]]);
        if (is_string($id) && $result->getMatchedCount() === 0) {
            throw new HttpException('Notification not found', 404);
        }

        $items = [];
        foreach ($notifications->find(['userId' => $user['userId']], ['sort' => ['createdAtMs' => -1]]) as $notification) {
            $items[] = self::resourceDto($notification, 'notifications');
        }
        Response::ok($items);
    }

    public function sendMessage(Request $request): void
    {
        $user = AuthMiddleware::requireAuth($request);
        $body = $request->body();
        $toUsername = trim(self::stringValue($body['toUsername'] ?? null, 'toUsername', true));
        $subject = trim(self::stringValue($body['subject'] ?? '', 'subject'));
        $messageBody = trim(self::stringValue($body['body'] ?? null, 'body', true));
        $toUsername = preg_replace('/^u\//i', '', $toUsername) ?? $toUsername;
        if ($toUsername === '' || $messageBody === '') {
            throw new HttpException('Recipient and message body are required', 400);
        }
        if (strcasecmp($toUsername, $user['username']) === 0) {
            throw new HttpException('You cannot send a direct message to yourself', 400);
        }

        $db = MongoConnection::db();
        $recipient = $db->selectCollection('users')->findOne(['usernameLower' => strtolower($toUsername)]);
        if ($recipient === null) {
            throw new HttpException('Recipient not found', 404);
        }

        $document = [
            '_id' => 'dm-' . bin2hex(random_bytes(8)),
            'fromUsername' => $user['username'],
            'toUsername' => (string) $recipient['username'],
            'subject' => $subject !== '' ? $subject : 'Message',
            'body' => $messageBody,
            'read' => true,
            'createdAtMs' => (int) round(microtime(true) * 1000),
        ];
        $db->selectCollection('direct_messages')->insertOne($document);

        Response::ok(self::resourceDto($document, 'directMessages'), 201);
    }

    private static function collectionName(string $resource): string
    {
        return match ($resource) {
            'customFeeds' => 'custom_feeds',
            'directMessages' => 'direct_messages',
            default => $resource,
        };
    }

    /**
     * @return array<string, mixed>
     */
    private static function idFilter(string $id): array
    {
        return ['$or' => [['_id' => $id], ['id' => $id]]];
    }

    /**
     * @return array<string, mixed>
     */
    private static function resourceDto(array|object $document, string $resource): array
    {
        $data = Serializer::toArray($document);
        $data['id'] = (string) ($data['_id'] ?? $data['id'] ?? '');
        unset($data['_id']);

        if ($resource === 'drafts') {
            $data['updatedAt'] = 'Saved ' . lcfirst(self::timeAgo((int) ($data['updatedAtMs'] ?? 0)));
        } elseif (in_array($resource, ['notifications', 'directMessages'], true)) {
            $data['timeAgo'] = self::timeAgo((int) ($data['createdAtMs'] ?? 0));
        }

        return $data;
    }

    private static function stringValue(mixed $value, string $field, bool $required = false): string
    {
        if ($value === null && !$required) {
            return '';
        }
        if (!is_string($value)) {
            throw new HttpException("{$field} must be a string", 400);
        }

        return $value;
    }

    private static function boolValue(mixed $value, string $field): bool
    {
        if (!is_bool($value)) {
            throw new HttpException("{$field} must be a boolean", 400);
        }

        return $value;
    }

    private static function slug(string $value): string
    {
        $slug = strtolower(trim($value));
        $slug = preg_replace('/[^a-z0-9]+/', '-', $slug) ?? '';

        return trim($slug, '-');
    }

    private static function timeAgo(int $timestampMs): string
    {
        $seconds = max(0, (int) floor((microtime(true) * 1000 - $timestampMs) / 1000));
        if ($seconds < 60) {
            return 'Just now';
        }
        if ($seconds < 3600) {
            return (int) floor($seconds / 60) . ' min. ago';
        }
        if ($seconds < 86400) {
            return (int) floor($seconds / 3600) . ' hr. ago';
        }

        return (int) floor($seconds / 86400) . ' d. ago';
    }
}
