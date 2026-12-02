<?php

declare(strict_types=1);

namespace Pine\Controllers;

use MongoDB\Client;
use MongoDB\Database;
use MongoDB\Operation\FindOneAndUpdate;
use Pine\Http\HttpException;
use Pine\Http\Request;
use Pine\Http\Response;
use Pine\Services\Serializer;

final class CommunityController
{
    public function __construct(
        private readonly Client $client,
        private readonly Database $db,
    ) {}

    public function index(Request $request): void
    {
        $category = $request->query('category');
        $filter = [];

        if ($category !== null && $category !== '' && $category !== 'All') {
            $filter['category'] = $category;
        }

        $cursor = $this->db->selectCollection('communities')->find(
            $filter,
            ['sort' => ['memberCount' => -1, 'createdAtMs' => -1]]
        );

        $items = [];
        foreach ($cursor as $doc) {
            $items[] = Serializer::community($doc);
        }

        Response::ok($items, 200);
    }

    public function joined(Request $request): void
    {
        $auth = $request->user();
        if ($auth === null || $auth['userId'] === '') {
            Response::ok([], 200);
            return;
        }

        $cursor = $this->db->selectCollection('community_members')->find(
            ['userId' => $auth['userId']],
            ['sort' => ['joinedAtMs' => -1]]
        );

        $names = [];
        foreach ($cursor as $row) {
            if (!empty($row['communityName'])) {
                $names[] = (string) $row['communityName'];
            }
        }

        Response::ok($names, 200);
    }

    public function create(Request $request): void
    {
        $auth = $request->user();
        if ($auth === null || $auth['userId'] === '') {
            throw new HttpException('Unauthorized', 401);
        }

        $body = $request->body();
        $rawName = trim((string) ($body['name'] ?? ''));
        $description = trim((string) ($body['description'] ?? ''));
        if ($rawName === '' || $description === '') {
            throw new HttpException('Community name and description are required.', 400);
        }

        $slug = strtolower(preg_replace('/[^a-zA-Z0-9_-]+/', '-', $rawName) ?? '');
        $nameLower = strtolower($slug);

        $existing = $this->db->selectCollection('communities')->findOne(['nameLower' => $nameLower]);
        if ($existing !== null) {
            throw new HttpException('A community with that name already exists.', 409);
        }

        $nowMs = (int) round(microtime(true) * 1000);
        $doc = [
            '_id' => 'c-' . $slug . '-' . substr(bin2hex(random_bytes(3)), 0, 6),
            'name' => $slug,
            'nameLower' => $nameLower,
            'displayName' => 'p/' . $slug,
            'description' => $description,
            'memberCount' => 1,
            'createdDate' => gmdate('M j, Y', (int) ($nowMs / 1000)),
            'category' => (string) ($body['category'] ?? 'General'),
            'statusTag' => 'Active',
            'iconBg' => (string) ($body['iconBg'] ?? '#0D9488'),
            'bannerBg' => (string) ($body['bannerBg'] ?? '#115E59'),
            'iconType' => (string) ($body['iconType'] ?? 'default'),
            'flairs' => array_values((array) ($body['flairs'] ?? [])),
            'creatorId' => $auth['userId'],
            'moderators' => [$auth['username']],
            'rules' => [],
            'detailedRules' => [],
            'guideText' => '',
            'bookmarks' => [],
            'createdAtMs' => $nowMs,
        ];

        $session = $this->client->startSession();
        try {
            \MongoDB\with_transaction($session, function () use ($session, $doc, $slug, $auth, $nowMs): void {
                $this->db->selectCollection('communities')->insertOne($doc, ['session' => $session]);
                $this->db->selectCollection('community_members')->insertOne([
                    'communityName' => $slug,
                    'userId' => $auth['userId'],
                    'role' => 'creator',
                    'isFavorite' => true,
                    'isMuted' => false,
                    'notificationLevel' => 'frequent',
                    'joinedAtMs' => $nowMs,
                ], ['session' => $session]);
            });
        } finally {
            $session->endSession();
        }

        Response::ok(Serializer::community($doc, true), 201);
    }

    public function show(Request $request): void
    {
        $name = (string) ($request->param('name') ?? '');
        $comm = $this->findByName($name);
        if ($comm === null) {
            throw new HttpException('Community not found.', 404);
        }

        $isJoined = null;
        $auth = $request->user();
        if ($auth !== null && $auth['userId'] !== '') {
            $member = $this->db->selectCollection('community_members')->findOne([
                'communityName' => (string) $comm['name'],
                'userId' => $auth['userId'],
            ]);
            $isJoined = $member !== null;
        }

        Response::ok(Serializer::community($comm, $isJoined), 200);
    }

    public function update(Request $request): void
    {
        $auth = $request->user();
        if ($auth === null || $auth['userId'] === '') {
            throw new HttpException('Unauthorized', 401);
        }

        $name = (string) ($request->param('name') ?? '');
        $comm = $this->findByName($name);
        if ($comm === null) {
            throw new HttpException('Community not found.', 404);
        }

        $mods = (array) Serializer::toArray($comm['moderators'] ?? []);
        $isCreator = (string) ($comm['creatorId'] ?? '') === $auth['userId'];
        $isMod = in_array($auth['username'], $mods, true);
        if (!$isCreator && !$isMod) {
            throw new HttpException('Only moderators or the creator can update this community.', 403);
        }

        $body = $request->body();
        $allowed = ['description', 'statusTag', 'guideText', 'rules', 'detailedRules', 'flairs'];
        $set = [];
        foreach ($allowed as $field) {
            if (array_key_exists($field, $body)) {
                $set[$field] = $body[$field];
            }
        }

        if ($set === []) {
            throw new HttpException('No updatable fields provided.', 400);
        }

        $updated = $this->db->selectCollection('communities')->findOneAndUpdate(
            ['_id' => $comm['_id']],
            ['$set' => $set],
            ['returnDocument' => FindOneAndUpdate::RETURN_DOCUMENT_AFTER]
        );

        Response::ok(Serializer::community($updated), 200);
    }

    public function toggleJoin(Request $request): void
    {
        $auth = $request->user();
        if ($auth === null || $auth['userId'] === '') {
            throw new HttpException('Unauthorized', 401);
        }

        $name = (string) ($request->param('name') ?? '');
        $comm = $this->findByName($name);
        if ($comm === null) {
            throw new HttpException('Community not found.', 404);
        }

        $commName = (string) $comm['name'];
        $nowMs = (int) round(microtime(true) * 1000);
        $joined = false;
        $updatedComm = $comm;

        $session = $this->client->startSession();
        try {
            \MongoDB\with_transaction($session, function () use (
                $session,
                $comm,
                $commName,
                $auth,
                $nowMs,
                &$joined,
                &$updatedComm
            ): void {
                $membersCol = $this->db->selectCollection('community_members');
                $commsCol = $this->db->selectCollection('communities');

                $existing = $membersCol->findOne(
                    ['communityName' => $commName, 'userId' => $auth['userId']],
                    ['session' => $session]
                );

                if ($existing !== null) {
                    $membersCol->deleteOne(
                        ['communityName' => $commName, 'userId' => $auth['userId']],
                        ['session' => $session]
                    );
                    $joined = false;
                    $updatedComm = $commsCol->findOneAndUpdate(
                        ['_id' => $comm['_id']],
                        ['$inc' => ['memberCount' => -1]],
                        [
                            'session' => $session,
                            'returnDocument' => FindOneAndUpdate::RETURN_DOCUMENT_AFTER,
                        ]
                    );
                } else {
                    $membersCol->insertOne([
                        'communityName' => $commName,
                        'userId' => $auth['userId'],
                        'role' => 'member',
                        'isFavorite' => false,
                        'isMuted' => false,
                        'notificationLevel' => 'all',
                        'joinedAtMs' => $nowMs,
                    ], ['session' => $session]);
                    $joined = true;
                    $updatedComm = $commsCol->findOneAndUpdate(
                        ['_id' => $comm['_id']],
                        ['$inc' => ['memberCount' => 1]],
                        [
                            'session' => $session,
                            'returnDocument' => FindOneAndUpdate::RETURN_DOCUMENT_AFTER,
                        ]
                    );
                }
            });
        } finally {
            $session->endSession();
        }

        Response::ok([
            'joined' => $joined,
            'community' => Serializer::community($updatedComm, $joined),
        ], 200);
    }

    /**
     * @return array<string, mixed>|null
     */
    private function findByName(string $name): ?array
    {
        $slug = strtolower(trim($name));
        if (str_starts_with($slug, 'p/')) {
            $slug = substr($slug, 2);
        }
        $doc = $this->db->selectCollection('communities')->findOne(['nameLower' => $slug]);
        return $doc !== null ? Serializer::toArray($doc) : null;
    }
}
