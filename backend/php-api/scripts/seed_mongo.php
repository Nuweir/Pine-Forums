<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/vendor/autoload.php';

use Pine\Config\Env;
use Pine\Config\MongoConnection;

Env::load(dirname(__DIR__, 3) . '/.env');

$db = MongoConnection::db();

echo "Creating MongoDB indexes...\n";

// users
$users = $db->selectCollection('users');
$users->createIndex(['usernameLower' => 1], ['unique' => true]);
$users->createIndex(['username' => 'text', 'displayName' => 'text', 'bio' => 'text'], ['name' => 'users_text_idx']);

// communities
$communities = $db->selectCollection('communities');
$communities->createIndex(['nameLower' => 1], ['unique' => true]);
$communities->createIndex(['category' => 1, 'memberCount' => -1]);
$communities->createIndex(['name' => 'text', 'description' => 'text'], ['name' => 'communities_text_idx']);

// community_members
$communityMembers = $db->selectCollection('community_members');
$communityMembers->createIndex(['communityName' => 1, 'userId' => 1], ['unique' => true]);
$communityMembers->createIndex(['userId' => 1, 'joinedAtMs' => -1]);

// posts
$posts = $db->selectCollection('posts');
$posts->createIndex(['communityName' => 1, 'isRemovedByMod' => 1, 'isPinned' => -1, 'createdAtMs' => -1]);
$posts->createIndex(['communityName' => 1, 'isRemovedByMod' => 1, 'score' => -1, 'createdAtMs' => -1]);
$posts->createIndex(['authorUsername' => 1, 'createdAtMs' => -1]);
$posts->createIndex(['title' => 'text', 'body' => 'text'], ['name' => 'posts_text_idx']);

// post_votes
$postVotes = $db->selectCollection('post_votes');
$postVotes->createIndex(['postId' => 1, 'userId' => 1], ['unique' => true]);

// poll_votes
$pollVotes = $db->selectCollection('poll_votes');
$pollVotes->createIndex(['postId' => 1, 'userId' => 1], ['unique' => true]);

// comments
$comments = $db->selectCollection('comments');
$comments->createIndex(['postId' => 1, 'createdAtMs' => 1]);
$comments->createIndex(['body' => 'text'], ['name' => 'comments_text_idx']);

// comment_votes
$commentVotes = $db->selectCollection('comment_votes');
$commentVotes->createIndex(['commentId' => 1, 'userId' => 1], ['unique' => true]);

// chat_conversations
$chatConversations = $db->selectCollection('chat_conversations');
$chatConversations->createIndex(['participants' => 1, 'lastMessageAtMs' => -1]);

// chat_messages
$chatMessages = $db->selectCollection('chat_messages');
$chatMessages->createIndex(['conversationId' => 1, 'createdAtMs' => 1]);

// Workspace & extra collections
$customFeeds = $db->selectCollection('custom_feeds');
$customFeeds->createIndex(['slug' => 1], ['unique' => true]);
$customFeeds->createIndex(['creatorUsername' => 1]);

$drafts = $db->selectCollection('drafts');
$drafts->createIndex(['userId' => 1, 'updatedAtMs' => -1]);

$notifications = $db->selectCollection('notifications');
$notifications->createIndex(['userId' => 1, 'createdAtMs' => -1]);

$directMessages = $db->selectCollection('direct_messages');
$directMessages->createIndex(['toUsername' => 1, 'createdAtMs' => -1]);
$directMessages->createIndex(['fromUsername' => 1, 'createdAtMs' => -1]);

echo "Indexes created.\n";

// Seed initial users
$demoPasswordHash = password_hash('demo1234', PASSWORD_ARGON2ID, [
    'memory_cost' => 65536,
    'time_cost' => 4,
    'threads' => 2,
]);

$nowMs = (int) round(microtime(true) * 1000);

$seedUsers = [
    [
        '_id' => 'u-demo',
        'username' => 'demo_user',
        'usernameLower' => 'demo_user',
        'displayName' => 'Demo User',
        'passwordHash' => $demoPasswordHash,
        'initial' => 'D',
        'bio' => 'Default preview account for exploring feeds, posting, and testing community features.',
        'karma' => 1250,
        'postKarma' => 820,
        'commentKarma' => 430,
        'cakeDay' => 'Jan 1, 2026',
        'avatarColor' => '#F59E0B',
        'avatarAccessory' => 'glasses',
        'bannerColor' => '#C2410C',
        'followersCount' => 12,
        'goldEarned' => 2,
        'socialLinks' => [
            ['label' => 'Website', 'url' => 'https://example.com'],
            ['label' => 'Profile', 'url' => 'https://example.com/u/demo_user'],
        ],
        'followedUserIds' => [],
        'savedPosts' => [],
        'savedComments' => [],
        'hiddenPosts' => [],
        'recentPostIds' => [],
        'recentCommunities' => [],
        'achievements' => [],
        'createdAtMs' => $nowMs,
    ],
    [
        '_id' => 'u-1',
        'username' => 'user_one',
        'usernameLower' => 'user_one',
        'displayName' => 'User One',
        'passwordHash' => $demoPasswordHash,
        'initial' => 'U',
        'bio' => 'Sample community member account #1.',
        'karma' => 3420,
        'postKarma' => 2100,
        'commentKarma' => 1320,
        'cakeDay' => 'Feb 14, 2024',
        'avatarColor' => '#D97706',
        'bannerColor' => '#B45309',
        'followersCount' => 28,
        'goldEarned' => 3,
        'socialLinks' => [],
        'followedUserIds' => [],
        'savedPosts' => [],
        'savedComments' => [],
        'hiddenPosts' => [],
        'recentPostIds' => [],
        'recentCommunities' => [],
        'achievements' => [],
        'createdAtMs' => $nowMs,
    ],
    [
        '_id' => 'u-2',
        'username' => 'user_two',
        'usernameLower' => 'user_two',
        'displayName' => 'User Two',
        'passwordHash' => $demoPasswordHash,
        'initial' => 'U',
        'bio' => 'Sample community member account #2.',
        'karma' => 980,
        'postKarma' => 640,
        'commentKarma' => 340,
        'cakeDay' => 'May 10, 2025',
        'avatarColor' => '#A16207',
        'bannerColor' => '#78350F',
        'followersCount' => 9,
        'goldEarned' => 1,
        'socialLinks' => [],
        'followedUserIds' => [],
        'savedPosts' => [],
        'savedComments' => [],
        'hiddenPosts' => [],
        'recentPostIds' => [],
        'recentCommunities' => [],
        'achievements' => [],
        'createdAtMs' => $nowMs,
    ],
    [
        '_id' => 'u-3',
        'username' => 'user_three',
        'usernameLower' => 'user_three',
        'displayName' => 'User Three',
        'passwordHash' => $demoPasswordHash,
        'initial' => 'U',
        'bio' => 'Sample community member account #3.',
        'karma' => 5120,
        'postKarma' => 3900,
        'commentKarma' => 1220,
        'cakeDay' => 'Aug 20, 2023',
        'avatarColor' => '#EA580C',
        'bannerColor' => '#9A3412',
        'followersCount' => 41,
        'goldEarned' => 4,
        'socialLinks' => [],
        'followedUserIds' => [],
        'savedPosts' => [],
        'savedComments' => [],
        'hiddenPosts' => [],
        'recentPostIds' => [],
        'recentCommunities' => [],
        'achievements' => [],
        'createdAtMs' => $nowMs,
    ],
    [
        '_id' => 'u-4',
        'username' => 'user_four',
        'usernameLower' => 'user_four',
        'displayName' => 'User Four',
        'passwordHash' => $demoPasswordHash,
        'initial' => 'U',
        'bio' => 'Sample community member account #4.',
        'karma' => 2640,
        'postKarma' => 1500,
        'commentKarma' => 1140,
        'cakeDay' => 'Nov 5, 2024',
        'avatarColor' => '#B45309',
        'bannerColor' => '#9A3412',
        'followersCount' => 17,
        'goldEarned' => 2,
        'socialLinks' => [],
        'followedUserIds' => [],
        'savedPosts' => [],
        'savedComments' => [],
        'hiddenPosts' => [],
        'recentPostIds' => [],
        'recentCommunities' => [],
        'achievements' => [],
        'createdAtMs' => $nowMs,
    ],
];

foreach ($seedUsers as $userDoc) {
    $users->updateOne(
        ['_id' => $userDoc['_id']],
        ['$setOnInsert' => $userDoc],
        ['upsert' => true]
    );
}

// Seed initial sample communities
$seedCommunities = [
    [
        '_id' => 'c-general',
        'name' => 'general',
        'nameLower' => 'general',
        'displayName' => 'p/general',
        'description' => 'Open-ended questions, everyday discussions, and general community conversations.',
        'memberCount' => 125000,
        'memberCountLabel' => '125k members',
        'onlineCount' => 420,
        'weeklyVisitorsLabel' => '48K',
        'weeklyContributionsLabel' => '3.2K',
        'createdDate' => 'Jan 1, 2024',
        'category' => 'Q&As & Stories',
        'statusTag' => 'Active now',
        'iconBg' => '#D97706',
        'bannerBg' => '#92400E',
        'iconType' => 'ask',
        'flairs' => ['Discussion', 'Question', 'Story', 'Meta'],
        'creatorId' => 'u-demo',
        'moderators' => ['demo_user', 'user_one'],
        'guideText' => 'Welcome to p/general! Start open discussions, ask questions, and share thoughtful replies.',
        'bookmarks' => [
            ['label' => 'Community Wiki', 'url' => '/resources/help'],
            ['label' => 'Posting Guidelines', 'url' => '/resources/rules'],
        ],
        'rules' => [
            'Keep discussions respectful and constructive.',
            'Use clear, descriptive post titles.',
            'Tag threads with an appropriate flair when possible.',
        ],
        'detailedRules' => [
            ['id' => 'r-gen-1', 'title' => 'Rule 1 - Keep discussions respectful', 'description' => 'Engage in good faith and avoid personal attacks or harassment.'],
            ['id' => 'r-gen-2', 'title' => 'Rule 2 - Use clear, descriptive titles', 'description' => 'Summarize your question or topic clearly in the post title.'],
            ['id' => 'r-gen-3', 'title' => 'Rule 3 - Stay on topic', 'description' => 'Keep threads aligned with community guidelines and avoid spam.'],
        ],
        'createdAtMs' => $nowMs,
    ],
    [
        '_id' => 'c-tech',
        'name' => 'technology',
        'nameLower' => 'technology',
        'displayName' => 'p/technology',
        'description' => 'News, articles, and discussions about software, hardware, and emerging technology.',
        'memberCount' => 98400,
        'memberCountLabel' => '98.4k members',
        'onlineCount' => 310,
        'weeklyVisitorsLabel' => '36K',
        'weeklyContributionsLabel' => '2.4K',
        'createdDate' => 'Feb 10, 2024',
        'category' => 'Technology',
        'statusTag' => 'Reading updates',
        'iconBg' => '#C2410C',
        'bannerBg' => '#C2410C',
        'iconType' => 'tech',
        'flairs' => ['Hardware', 'Software', 'News', 'Guide'],
        'creatorId' => 'u-1',
        'moderators' => ['user_one', 'demo_user'],
        'guideText' => 'Share articles, product updates, and technical breakdowns on hardware and software.',
        'bookmarks' => [
            ['label' => 'Submission Rules', 'url' => '/resources/rules'],
            ['label' => 'Explore Topics', 'url' => '/explore'],
        ],
        'rules' => [
            'Submissions should relate to technology or engineering.',
            'Use accurate, non-sensational headlines.',
            'No spam or affiliate links.',
        ],
        'createdAtMs' => $nowMs,
    ],
    [
        '_id' => 'c-prog',
        'name' => 'programming',
        'nameLower' => 'programming',
        'displayName' => 'p/programming',
        'description' => 'Software development, system architecture, debugging, and engineering best practices.',
        'memberCount' => 74200,
        'memberCountLabel' => '74.2k members',
        'onlineCount' => 245,
        'weeklyVisitorsLabel' => '29K',
        'weeklyContributionsLabel' => '1.8K',
        'createdDate' => 'Mar 15, 2024',
        'category' => 'Technology',
        'statusTag' => 'Building',
        'iconBg' => '#9A3412',
        'bannerBg' => '#9A3412',
        'iconType' => 'code',
        'flairs' => ['Architecture', 'Frontend', 'Backend', 'Database', 'Question'],
        'creatorId' => 'u-demo',
        'moderators' => ['demo_user', 'user_five'],
        'guideText' => 'Share code writeups, architecture notes, and programming questions.',
        'bookmarks' => [
            ['label' => 'Help Center', 'url' => '/resources/help'],
            ['label' => 'Search Threads', 'url' => '/search'],
        ],
        'rules' => [
            'Keep posts focused on software engineering and development.',
            'Provide reproducible context when asking for debugging help.',
        ],
        'createdAtMs' => $nowMs,
    ],
    [
        '_id' => 'c-design',
        'name' => 'design',
        'nameLower' => 'design',
        'displayName' => 'p/design',
        'description' => 'Visual design, photography, typography, UI craft, and creative feedback.',
        'memberCount' => 52100,
        'memberCountLabel' => '52.1k members',
        'onlineCount' => 160,
        'weeklyVisitorsLabel' => '18K',
        'weeklyContributionsLabel' => '950',
        'createdDate' => 'Apr 5, 2024',
        'category' => 'Art & Design',
        'statusTag' => 'Creating',
        'iconBg' => '#B45309',
        'iconType' => 'photo',
        'flairs' => ['Showcase', 'Critique', 'UI/UX', 'Photography'],
        'creatorId' => 'u-3',
        'moderators' => ['user_three', 'demo_user'],
        'rules' => [
            'Include context when requesting design feedback.',
            'Credit original creators.',
        ],
        'createdAtMs' => $nowMs,
    ],
];

foreach ($seedCommunities as $communityDoc) {
    $communities->updateOne(
        ['_id' => $communityDoc['_id']],
        ['$setOnInsert' => $communityDoc],
        ['upsert' => true]
    );
}

echo "Seeded " . count($seedUsers) . " users and " . count($seedCommunities) . " communities.\n";
