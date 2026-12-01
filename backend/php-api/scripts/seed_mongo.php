<?php

declare(strict_types=1);

require_once __DIR__ . '/../vendor/autoload.php';

use MongoDB\BSON\ObjectId;
use MongoDB\Client;

$uri = getenv('MONGO_URI') ?: 'mongodb://localhost:27017/?replicaSet=rs0';
$dbName = getenv('MONGO_DB') ?: 'pine_forums';

$client = new Client($uri);
$db = $client->selectDatabase($dbName);

$collections = [
    'users',
    'communities',
    'community_members',
    'posts',
    'post_votes',
    'poll_votes',
    'comments',
    'comment_votes',
    'chat_conversations',
    'chat_messages',
    'custom_feeds',
    'drafts',
    'notifications',
    'direct_messages',
];

$existing = [];
foreach ($db->listCollections() as $col) {
    $existing[$col->getName()] = true;
}
foreach ($collections as $name) {
    if (!isset($existing[$name])) {
        $db->createCollection($name);
    }
}

$db->selectCollection('users')->createIndexes([
    ['key' => ['usernameLower' => 1], 'options' => ['unique' => true]],
    ['key' => ['username' => 'text', 'displayName' => 'text', 'bio' => 'text'], 'options' => ['name' => 'users_text_idx']],
]);

$db->selectCollection('communities')->createIndexes([
    ['key' => ['nameLower' => 1], 'options' => ['unique' => true]],
    ['key' => ['category' => 1, 'memberCount' => -1]],
    ['key' => ['name' => 'text', 'description' => 'text'], 'options' => ['name' => 'communities_text_idx']],
]);

$db->selectCollection('community_members')->createIndexes([
    ['key' => ['communityName' => 1, 'userId' => 1], 'options' => ['unique' => true]],
    ['key' => ['userId' => 1, 'joinedAtMs' => -1]],
]);

$db->selectCollection('posts')->createIndexes([
    ['key' => ['communityName' => 1, 'isRemovedByMod' => 1, 'isPinned' => -1, 'createdAtMs' => -1]],
    ['key' => ['communityName' => 1, 'isRemovedByMod' => 1, 'score' => -1, 'createdAtMs' => -1]],
    ['key' => ['authorUsername' => 1, 'createdAtMs' => 1]],
    ['key' => ['title' => 'text', 'body' => 'text'], 'options' => ['name' => 'posts_text_idx']],
]);

$db->selectCollection('post_votes')->createIndexes([
    ['key' => ['postId' => 1, 'userId' => 1], 'options' => ['unique' => true]],
]);

$db->selectCollection('poll_votes')->createIndexes([
    ['key' => ['postId' => 1, 'userId' => 1], 'options' => ['unique' => true]],
]);

$db->selectCollection('comments')->createIndexes([
    ['key' => ['postId' => 1, 'createdAtMs' => 1]],
    ['key' => ['body' => 'text'], 'options' => ['name' => 'comments_text_idx']],
]);

$db->selectCollection('comment_votes')->createIndexes([
    ['key' => ['commentId' => 1, 'userId' => 1], 'options' => ['unique' => true]],
]);

$db->selectCollection('chat_conversations')->createIndexes([
    ['key' => ['participants' => 1, 'lastMessageAtMs' => -1]],
]);

$db->selectCollection('chat_messages')->createIndexes([
    ['key' => ['conversationId' => 1, 'createdAtMs' => 1]],
]);

$nowMs = (int) round(microtime(true) * 1000);
$argonOpts = ['memory_cost' => 65536, 'time_cost' => 4, 'threads' => 2];

$users = [
    [
        '_id' => 'u-demo',
        'username' => 'pine_wanderer',
        'usernameLower' => 'pine_wanderer',
        'displayName' => 'Pine Wanderer',
        'passwordHash' => password_hash('PinePass123!', PASSWORD_ARGON2ID, $argonOpts),
        'initial' => 'p',
        'bio' => 'Systems architect and mechanical keyboard enthusiast.',
        'karma' => 1420,
        'postKarma' => 1100,
        'commentKarma' => 320,
        'cakeDay' => '2025-09-15',
        'avatarColor' => '#D97706',
        'avatarAccessory' => 'glasses',
        'avatarConfig' => [
            'appearance' => [
                'antenna' => true,
                'bodyShape' => 'rounded',
                'shapeSeed' => 42,
                'body' => '#D97706',
                'eyes' => '#FFFFFF',
                'accessory' => 'glasses',
                'eyeSize' => 1,
                'spacing' => 0,
                'headRoundness' => 50,
            ],
            'behavior' => [
                'antennaFlash' => true,
                'pointerFollow' => true,
                'loop' => true,
            ],
        ],
        'bannerColor' => '#78350F',
        'followersCount' => 14,
        'goldEarned' => 3,
        'socialLinks' => [['label' => 'GitHub', 'url' => 'https://github.com/example']],
        'followedUserIds' => ['u-2', 'u-3'],
        'savedPosts' => ['post-101'],
        'savedComments' => [],
        'hiddenPosts' => [],
        'recentPostIds' => ['post-101'],
        'recentCommunities' => ['technology', 'general'],
        'achievements' => [[
            'id' => 'ach-1',
            'category' => 'getting-started',
            'title' => 'First Seed',
            'description' => 'Publish your first post in any community.',
            'icon' => 'sprout',
            'unlocked' => true,
            'unlockedAt' => '2026-01-10',
            'progress' => 1,
            'maxProgress' => 1,
        ]],
        'createdAtMs' => 1757894400000,
    ],
    [
        '_id' => 'u-2',
        'username' => 'kernel_hacker',
        'usernameLower' => 'kernel_hacker',
        'displayName' => 'Kernel Hacker',
        'passwordHash' => password_hash('KernelPass123!', PASSWORD_ARGON2ID, $argonOpts),
        'initial' => 'k',
        'bio' => 'Async runtimes and storage engines.',
        'karma' => 890,
        'postKarma' => 540,
        'commentKarma' => 350,
        'cakeDay' => '2025-10-01',
        'avatarColor' => '#0D9488',
        'avatarAccessory' => 'none',
        'avatarConfig' => [],
        'bannerColor' => '#115E59',
        'followersCount' => 8,
        'goldEarned' => 1,
        'socialLinks' => [],
        'followedUserIds' => ['u-demo'],
        'savedPosts' => [],
        'savedComments' => [],
        'hiddenPosts' => [],
        'recentPostIds' => ['post-101'],
        'recentCommunities' => ['technology'],
        'achievements' => [],
        'createdAtMs' => 1759276800000,
    ],
];

foreach ($users as $user) {
    $db->selectCollection('users')->updateOne(
        ['_id' => $user['_id']],
        ['$set' => $user],
        ['upsert' => true]
    );
}

$communities = [
    [
        '_id' => 'c-tech',
        'name' => 'technology',
        'nameLower' => 'technology',
        'displayName' => 'p/technology',
        'description' => 'Hardware, software, distributed systems, and open-source engineering.',
        'memberCount' => 12840,
        'createdDate' => 'Sep 12, 2024',
        'category' => 'Technology',
        'statusTag' => 'Active',
        'iconBg' => '#0D9488',
        'bannerBg' => '#115E59',
        'iconType' => 'tech',
        'flairs' => ['Hardware', 'Software', 'Kernel', 'Benchmarks'],
        'creatorId' => 'u-demo',
        'moderators' => ['pine_wanderer'],
        'rules' => [
            'Include primary sources for technical claims.',
            'No affiliate spam or low-effort link drops.',
        ],
        'detailedRules' => [[
            'id' => 'r-1',
            'title' => 'Primary Sources Required',
            'description' => 'Link directly to technical documentation, benchmarks, or repositories.',
        ]],
        'guideText' => 'Welcome to p/technology. Tag your posts with the appropriate flair.',
        'bookmarks' => [['label' => 'System Status', 'url' => 'https://status.example.com']],
        'createdAtMs' => 1726099200000,
    ],
];

foreach ($communities as $comm) {
    $db->selectCollection('communities')->updateOne(
        ['_id' => $comm['_id']],
        ['$set' => $comm],
        ['upsert' => true]
    );
}

$db->selectCollection('community_members')->updateOne(
    ['communityName' => 'technology', 'userId' => 'u-demo'],
    ['$setOnInsert' => [
        '_id' => new ObjectId('674000000000000000000001'),
        'communityName' => 'technology',
        'userId' => 'u-demo',
        'role' => 'creator',
        'isFavorite' => true,
        'isMuted' => false,
        'notificationLevel' => 'frequent',
        'joinedAtMs' => 1726099200000,
    ]],
    ['upsert' => true]
);

$posts = [
    [
        '_id' => 'post-101',
        'communityName' => 'technology',
        'authorId' => 'u-demo',
        'authorUsername' => 'pine_wanderer',
        'postType' => 'poll',
        'title' => 'Preferred async runtime architecture for high-concurrency microservices?',
        'body' => 'Comparing thread-per-core vs work-stealing schedulers under tail-latency workloads.',
        'imageUrl' => null,
        'galleryUrls' => [],
        'thumbnailUrl' => null,
        'linkUrl' => null,
        'linkDomain' => null,
        'videoDuration' => null,
        'pollOptions' => [
            ['id' => 'poll-post-101-0', 'text' => 'Tokio (Work-stealing)', 'votes' => 42],
            ['id' => 'poll-post-101-1', 'text' => 'Glommio / Monoio (Thread-per-core io_uring)', 'votes' => 19],
        ],
        'flair' => 'Kernel',
        'isPinned' => false,
        'isLocked' => false,
        'isSpoiler' => false,
        'isNsfw' => false,
        'isOc' => true,
        'isBrandAffiliate' => false,
        'score' => 84,
        'commentCount' => 12,
        'repostCount' => 2,
        'awardsCount' => 1,
        'createdAtMs' => 1763990000000,
        'updatedAtMs' => 1763990000000,
        'isEdited' => false,
        'isRemovedByMod' => false,
        'isApprovedByMod' => true,
        'reportedReason' => null,
        'crosspostFrom' => null,
        'aiSummary' => [
            'tldr' => 'An engineering comparison between work-stealing (Tokio) and thread-per-core (io_uring) async runtimes for latency-sensitive services.',
            'keyPoints' => [
                'Evaluates work-stealing schedulers against pinned thread-per-core architectures.',
                'Community poll favors Tokio for ecosystem maturity while noting io_uring gains for I/O-bound workloads.',
            ],
            'sentiment' => 'Analytical and technical',
        ],
    ],
];

foreach ($posts as $post) {
    $db->selectCollection('posts')->updateOne(
        ['_id' => $post['_id']],
        ['$set' => $post],
        ['upsert' => true]
    );
}

$db->selectCollection('post_votes')->updateOne(
    ['postId' => 'post-101', 'userId' => 'u-demo'],
    ['$set' => [
        '_id' => new ObjectId('674000000000000000000010'),
        'postId' => 'post-101',
        'userId' => 'u-demo',
        'direction' => 1,
        'updatedAtMs' => 1763990000000,
    ]],
    ['upsert' => true]
);

$db->selectCollection('poll_votes')->updateOne(
    ['postId' => 'post-101', 'userId' => 'u-demo'],
    ['$set' => [
        '_id' => new ObjectId('674000000000000000000020'),
        'postId' => 'post-101',
        'userId' => 'u-demo',
        'optionId' => 'poll-post-101-0',
        'updatedAtMs' => 1763990050000,
    ]],
    ['upsert' => true]
);

$comments = [
    [
        '_id' => 'cm-501',
        'postId' => 'post-101',
        'parentId' => null,
        'authorId' => 'u-2',
        'authorUsername' => 'kernel_hacker',
        'body' => 'Work-stealing handles heterogeneous task durations much better unless your workload is strictly uniform disk/network I/O.',
        'score' => 19,
        'awardsCount' => 0,
        'createdAtMs' => 1763990400000,
        'updatedAtMs' => 1763990400000,
        'isEdited' => false,
        'isRemovedByMod' => false,
        'isApprovedByMod' => false,
        'reportedReason' => null,
    ],
];

foreach ($comments as $comment) {
    $db->selectCollection('comments')->updateOne(
        ['_id' => $comment['_id']],
        ['$set' => $comment],
        ['upsert' => true]
    );
}

$db->selectCollection('comment_votes')->updateOne(
    ['commentId' => 'cm-501', 'userId' => 'u-demo'],
    ['$set' => [
        '_id' => new ObjectId('674000000000000000000030'),
        'commentId' => 'cm-501',
        'userId' => 'u-demo',
        'direction' => 1,
        'updatedAtMs' => 1763990450000,
    ]],
    ['upsert' => true]
);

$db->selectCollection('chat_conversations')->updateOne(
    ['_id' => 'chat-1'],
    ['$set' => [
        '_id' => 'chat-1',
        'name' => 'kernel_hacker',
        'isGroup' => false,
        'participants' => ['pine_wanderer', 'kernel_hacker'],
        'lastMessage' => 'Did you check the p99 latency numbers?',
        'lastMessageAtMs' => 1763991000000,
        'unreadCounts' => ['pine_wanderer' => 0, 'kernel_hacker' => 1],
        'createdAtMs' => 1763980000000,
    ]],
    ['upsert' => true]
);

$db->selectCollection('chat_messages')->updateOne(
    ['_id' => 'msg-9001'],
    ['$set' => [
        '_id' => 'msg-9001',
        'conversationId' => 'chat-1',
        'senderUsername' => 'pine_wanderer',
        'text' => 'Did you check the p99 latency numbers?',
        'reactions' => [],
        'createdAtMs' => 1763991000000,
    ]],
    ['upsert' => true]
);

$db->selectCollection('custom_feeds')->updateOne(
    ['_id' => 'cf-1'],
    ['$set' => [
        '_id' => 'cf-1',
        'slug' => 'systems-lab',
        'name' => 'Systems Lab',
        'description' => 'Low-level systems and runtime threads.',
        'creatorUsername' => 'pine_wanderer',
        'isPrivate' => false,
        'showOnProfile' => true,
        'communityNames' => ['technology'],
        'isFavorite' => true,
        'createdAtMs' => $nowMs,
    ]],
    ['upsert' => true]
);

echo "Seed completed for '{$dbName}'.\n";
