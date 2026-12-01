<?php

declare(strict_types=1);

require_once __DIR__ . '/../vendor/autoload.php';

use MongoDB\Client;
use Pine\Services\VoteService;

if (!function_exists('pcntl_fork')) {
    fwrite(STDERR, "pcntl extension is required.\n");
    exit(1);
}

$uri = getenv('MONGODB_URI') ?: getenv('MONGO_URI') ?: 'mongodb://localhost:27017/?replicaSet=rs0';
$dbName = getenv('MONGODB_DB') ?: getenv('MONGO_DB') ?: 'pine_forums';

$client = new Client($uri);
$db = $client->selectDatabase($dbName);

$postId = 'post-101';
$authorId = 'u-demo';

$initialPost = $db->selectCollection('posts')->findOne(['_id' => $postId]);
$initialUser = $db->selectCollection('users')->findOne(['_id' => $authorId]);
if ($initialPost === null || $initialUser === null) {
    fwrite(STDERR, "Run scripts/seed_mongo.php first.\n");
    exit(1);
}

$startScore = (int) $initialPost['score'];
$startKarma = (int) $initialUser['karma'];
$startPostKarma = (int) $initialUser['postKarma'];

$voters = ['u-race-1', 'u-race-2', 'u-race-3', 'u-race-4', 'u-race-5'];
$db->selectCollection('post_votes')->deleteMany(['postId' => $postId, 'userId' => ['$in' => $voters]]);

$jobs = [
    ['u-race-1', 1],
    ['u-race-2', 1],
    ['u-race-3', -1],
    ['u-race-4', 1],
    ['u-race-5', 1],
    ['u-race-5', -1],
];

$pids = [];
foreach ($jobs as [$voterId, $dir]) {
    $pid = pcntl_fork();
    if ($pid === -1) {
        fwrite(STDERR, "pcntl_fork failed.\n");
        exit(1);
    }
    if ($pid === 0) {
        $childClient = new Client($uri);
        $svc = new VoteService($childClient, $childClient->selectDatabase($dbName));
        $svc->votePost($postId, $voterId, $dir);
        exit(0);
    }
    $pids[] = $pid;
}

foreach ($pids as $pid) {
    pcntl_waitpid($pid, $status);
    if (pcntl_wifexited($status) && pcntl_wexitstatus($status) !== 0) {
        fwrite(STDERR, "Worker {$pid} exited with non-zero status.\n");
        exit(1);
    }
}

$sum = 0;
foreach ($db->selectCollection('post_votes')->find(['postId' => $postId, 'userId' => ['$in' => $voters]]) as $voteDoc) {
    $sum += (int) $voteDoc['direction'];
}

$afterPost = $db->selectCollection('posts')->findOne(['_id' => $postId]);
$afterUser = $db->selectCollection('users')->findOne(['_id' => $authorId]);

$expectedScore = $startScore + $sum;
$expectedKarma = $startKarma + $sum;
$expectedPostKarma = $startPostKarma + $sum;

$db->selectCollection('post_votes')->deleteMany(['postId' => $postId, 'userId' => ['$in' => $voters]]);
$db->selectCollection('posts')->updateOne(['_id' => $postId], ['$set' => ['score' => $startScore]]);
$db->selectCollection('users')->updateOne(
    ['_id' => $authorId],
    ['$set' => ['karma' => $startKarma, 'postKarma' => $startPostKarma]]
);

$actualScore = (int) $afterPost['score'];
$actualKarma = (int) $afterUser['karma'];
$actualPostKarma = (int) $afterUser['postKarma'];

echo "Score: expected={$expectedScore}, actual={$actualScore}\n";
echo "Karma: expected={$expectedKarma}, actual={$actualKarma}\n";

if ($actualScore !== $expectedScore || $actualKarma !== $expectedKarma || $actualPostKarma !== $expectedPostKarma) {
    fwrite(STDERR, "Invariant mismatch!\n");
    exit(1);
}

echo "PASSED concurrency vote test.\n";
