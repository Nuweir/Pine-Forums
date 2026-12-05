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


// ===== THE CLASS: one file that answers all 6 community URLs =====
final class CommunityController
{

    // BLOCK: constructor. Receives the DB connection from outside (never makes its own).
    public function __construct(
        private readonly Client $client,
        private readonly Database $db,
    ) {}


    // ===== JOB 1: index()  ->  GET /communities  (list all, anyone can call) =====
    public function index(Request $request): void
    {

        // BLOCK 1: read the optional ?category= from the URL.
        $category = $request->query('category');
        $filter = [];


        // BLOCK 2: only filter if a real category was given (not empty, not 'All').
        if ($category !== null && $category !== '' && $category !== 'All') {
            $filter['category'] = $category;
        }


        // BLOCK 3: ask MongoDB for the matching communities, biggest first.
        $cursor = $this->db->selectCollection('communities')->find(
            $filter,
            ['sort' => ['memberCount' => -1, 'createdAtMs' => -1]]
        );


        // BLOCK 4: clean each community with the Serializer, put them in a list.
        $items = [];
        foreach ($cursor as $doc) {
            $items[] = Serializer::community($doc);
        }


        // BLOCK 5: send the list back with status 200 (OK).
        Response::ok($items, 200);
    }


    // ===== JOB 2: joined()  ->  GET /communities/joined  (names I joined) =====
    public function joined(Request $request): void
    {

        // BLOCK 1: who is logged in? Nobody -> send an EMPTY list (not an error) and stop.
        $auth = $request->user();
        if ($auth === null || $auth['userId'] === '') {
            Response::ok([], 200);
            return;
        }


        // BLOCK 2: find my membership rows in community_members, newest first.
        $cursor = $this->db->selectCollection('community_members')->find(
            ['userId' => $auth['userId']],
            ['sort' => ['joinedAtMs' => -1]]
        );


        // BLOCK 3: loop over the rows, keep only the community names in a plain list.
        $names = [];
        foreach ($cursor as $row) {
            if (!empty($row['communityName'])) {
                $names[] = (string) $row['communityName'];
            }
        }


        // BLOCK 4: send the list of names with status 200.
        Response::ok($names, 200);
    }


    // ===== JOB 3: create()  ->  POST /communities  (make a community) =====
    public function create(Request $request): void
    {

        // BLOCK 1: must be logged in, otherwise 401 Unauthorized.
        $auth = $request->user();
        if ($auth === null || $auth['userId'] === '') {
            throw new HttpException('Unauthorized', 401);
        }


        // BLOCK 2: read what the front end sent; name and description cannot be empty (400).
        $body = $request->body();
        $rawName = trim((string) ($body['name'] ?? ''));
        $description = trim((string) ($body['description'] ?? ''));
        if ($rawName === '' || $description === '') {
            throw new HttpException('Community name and description are required.', 400);
        }


        // BLOCK 3: turn the name into a safe slug, e.g. 'My Club!' -> 'my-club-'.
        $slug = strtolower(preg_replace('/[^a-zA-Z0-9_-]+/', '-', $rawName) ?? '');
        $nameLower = strtolower($slug);


        // BLOCK 4: is the name taken? Look it up by lowercase name. Taken -> 409 Conflict.
        $existing = $this->db->selectCollection('communities')->findOne(['nameLower' => $nameLower]);
        if ($existing !== null) {
            throw new HttpException('A community with that name already exists.', 409);
        }


        // BLOCK 5: build the new community document (nothing is saved yet). memberCount starts at 1, creator = first moderator.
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


        // BLOCK 6: save TWO things in one transaction: the community AND the creator's membership row. Both succeed or both are undone.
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


        // BLOCK 7: reply 201 Created with the new community (isJoined = true).
        Response::ok(Serializer::community($doc, true), 201);
    }


    // ===== JOB 4: show()  ->  GET /communities/:name  (one community) =====
    public function show(Request $request): void
    {

        // BLOCK 1: read :name from the URL and look it up. Not found -> 404.
        $name = (string) ($request->param('name') ?? '');
        $comm = $this->findByName($name);
        if ($comm === null) {
            throw new HttpException('Community not found.', 404);
        }


        // BLOCK 2: isJoined starts as null = 'unknown'. If logged in, check for my membership row: true or false.
        $isJoined = null;
        $auth = $request->user();
        if ($auth !== null && $auth['userId'] !== '') {
            $member = $this->db->selectCollection('community_members')->findOne([
                'communityName' => (string) $comm['name'],
                'userId' => $auth['userId'],
            ]);
            $isJoined = $member !== null;
        }


        // BLOCK 3: send the community (with isJoined) with status 200.
        Response::ok(Serializer::community($comm, $isJoined), 200);
    }


    // ===== JOB 5: update()  ->  PATCH /communities/:name  (edit; creator or moderator only) =====
    public function update(Request $request): void
    {

        // BLOCK 1: must be logged in (401).
        $auth = $request->user();
        if ($auth === null || $auth['userId'] === '') {
            throw new HttpException('Unauthorized', 401);
        }


        // BLOCK 2: the community must exist (404).
        $name = (string) ($request->param('name') ?? '');
        $comm = $this->findByName($name);
        if ($comm === null) {
            throw new HttpException('Community not found.', 404);
        }


        // BLOCK 3: permission check. Only the creator or someone in the moderators list. Else 403 Forbidden.
        $mods = (array) Serializer::toArray($comm['moderators'] ?? []);
        $isCreator = (string) ($comm['creatorId'] ?? '') === $auth['userId'];
        $isMod = in_array($auth['username'], $mods, true);
        if (!$isCreator && !$isMod) {
            throw new HttpException('Only moderators or the creator can update this community.', 403);
        }


        // BLOCK 4: WHITELIST. Copy only the 6 allowed fields from the request. Anything else (memberCount, creatorId...) is ignored.
        $body = $request->body();
        $allowed = ['description', 'statusTag', 'guideText', 'rules', 'detailedRules', 'flairs'];
        $set = [];
        foreach ($allowed as $field) {
            if (array_key_exists($field, $body)) {
                $set[$field] = $body[$field];
            }
        }


        // BLOCK 5: if no allowed field was sent -> 400.
        if ($set === []) {
            throw new HttpException('No updatable fields provided.', 400);
        }


        // BLOCK 6: save with $set and get the NEW version back in one step.
        $updated = $this->db->selectCollection('communities')->findOneAndUpdate(
            ['_id' => $comm['_id']],
            ['$set' => $set],
            ['returnDocument' => FindOneAndUpdate::RETURN_DOCUMENT_AFTER]
        );


        // BLOCK 7: send the updated community with status 200.
        Response::ok(Serializer::community($updated), 200);
    }


    // ===== JOB 6: toggleJoin()  ->  POST /communities/:name/join  (join if not a member, leave if a member) =====
    public function toggleJoin(Request $request): void
    {

        // BLOCK 1: must be logged in (401).
        $auth = $request->user();
        if ($auth === null || $auth['userId'] === '') {
            throw new HttpException('Unauthorized', 401);
        }


        // BLOCK 2: the community must exist (404).
        $name = (string) ($request->param('name') ?? '');
        $comm = $this->findByName($name);
        if ($comm === null) {
            throw new HttpException('Community not found.', 404);
        }


        // BLOCK 3: prepare variables. $joined and $updatedComm get filled inside the transaction (the & lets it change them).
        $commName = (string) $comm['name'];
        $nowMs = (int) round(microtime(true) * 1000);
        $joined = false;
        $updatedComm = $comm;


        // BLOCK 4: open a session and start the transaction (all or nothing).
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

                // BLOCK 5 (inside the transaction): am I already a member? Look for my membership row.
                $membersCol = $this->db->selectCollection('community_members');
                $commsCol = $this->db->selectCollection('communities');

                $existing = $membersCol->findOne(
                    ['communityName' => $commName, 'userId' => $auth['userId']],
                    ['session' => $session]
                );


                // BLOCK 6a: YES, I'm a member -> LEAVE: delete my row, then memberCount minus 1 with $inc.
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

                // BLOCK 6b: NO, I'm not a member -> JOIN: insert my row (role member), then memberCount plus 1 with $inc.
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

        // BLOCK 7: always close the session, even if something failed.
        } finally {
            $session->endSession();
        }


        // BLOCK 8: reply with { joined: true/false, community } so the button can flip.
        Response::ok([
            'joined' => $joined,
            'community' => Serializer::community($updatedComm, $joined),
        ], 200);
    }


    // ===== HELPER: findByName(). Private, used by show/update/toggleJoin. Cleans the name ('p/Technology' or 'technology' both work), looks it up, returns a plain array or null. =====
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