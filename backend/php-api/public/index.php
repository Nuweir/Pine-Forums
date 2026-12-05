<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/vendor/autoload.php';

use Pine\Config\Env;
use Pine\Config\MongoConnection;
use Pine\Config\RedisClient;
use Pine\Controllers\AuthController;
use Pine\Controllers\CommentController;
use Pine\Controllers\CommunityController;
use Pine\Controllers\DocsController;
use Pine\Controllers\PostController;
use Pine\Controllers\PostSummaryController;
use Pine\Controllers\SearchController;
use Pine\Controllers\SocialController;
use Pine\Controllers\UserController;
use Pine\Controllers\WorkspaceController;
use Pine\Http\AuthMiddleware;
use Pine\Http\HttpException;
use Pine\Http\Request;
use Pine\Http\Response;
use Pine\Http\Router;
use Pine\Services\RateLimiter;
use Pine\Services\VoteService;

Env::load(dirname(__DIR__, 3) . '/.env');

$router = new Router();

$router->get('/api/health', static function (Request $req): void {
    $mongoOk = MongoConnection::ping();
    $redisOk = RedisClient::ping();

    Response::ok([
        'service' => 'php-api',
        'status' => ($mongoOk && $redisOk) ? 'ok' : 'degraded',
        'mongo' => $mongoOk,
        'redis' => $redisOk,
    ]);
});

$docsController = new DocsController();
$router->get('/api/docs', [$docsController, 'ui']);
$router->get('/api/openapi.json', [$docsController, 'spec']);

$authController = new AuthController();
$router->get('/api/auth/me', [$authController, 'me']);
$router->post('/api/auth/register', [$authController, 'register']);
$router->post('/api/auth/login', [$authController, 'login']);
$router->post('/api/auth/logout', [$authController, 'logout']);

$userController = new UserController();
$router->get('/api/users', [$userController, 'listUsers']);
$router->get('/api/users/:user', [$userController, 'get']);
$router->patch('/api/users/me', [$userController, 'updateMe']);
$router->post('/api/users/:username/follow', [$userController, 'toggleFollow']);

$socialController = new SocialController();
$router->post('/api/social/:list/:itemId', [$socialController, 'toggle']);

$mongoClient = MongoConnection::client();
$mongoDb = MongoConnection::db();
$voteService = new VoteService($mongoClient, $mongoDb);

$postController = new PostController($mongoClient, $mongoDb, $voteService);
$router->get('/api/posts', [$postController, 'list']);
$router->post('/api/posts', [$postController, 'create']);
$router->get('/api/posts/:postId', [$postController, 'show']);
$router->patch('/api/posts/:postId', [$postController, 'update']);
$router->delete('/api/posts/:postId', [$postController, 'delete']);
$router->post('/api/posts/:postId/vote', [$postController, 'vote']);
$router->post('/api/posts/:postId/poll-vote', [$postController, 'votePoll']);
$router->post('/api/posts/:postId/award', [$postController, 'award']);
$router->post('/api/posts/:postId/crosspost', [$postController, 'crosspost']);
$router->post('/api/posts/:postId/moderate', [$postController, 'moderate']);

$postSummaryController = new PostSummaryController();
$router->post('/api/posts/:postId/summary', [$postSummaryController, 'summarize']);

$communityController = new CommunityController($mongoClient, $mongoDb);
$router->get('/api/communities', [$communityController, 'index']);
$router->get('/api/communities/joined', [$communityController, 'joined']);
$router->post('/api/communities', [$communityController, 'create']);
$router->get('/api/communities/:name', [$communityController, 'show']);
$router->patch('/api/communities/:name', [$communityController, 'update']);
$router->post('/api/communities/:name/join', [$communityController, 'toggleJoin']);

$commentController = new CommentController($voteService);
$router->get('/api/posts/:postId/comments', [$commentController, 'list']);
$router->post('/api/posts/:postId/comments', [$commentController, 'create']);
$router->patch('/api/comments/:commentId', [$commentController, 'update']);
$router->delete('/api/comments/:commentId', [$commentController, 'delete']);
$router->post('/api/comments/:commentId/vote', [$commentController, 'vote']);
$router->post('/api/comments/:commentId/award', [$commentController, 'award']);
$router->post('/api/comments/:commentId/moderate', [$commentController, 'moderate']);

$searchController = new SearchController();
$router->get('/api/search', [$searchController, 'search']);

$workspaceController = new WorkspaceController();
$router->post('/api/workspace/notifications/read', [$workspaceController, 'markNotificationsRead']);
$router->post('/api/workspace/messages', [$workspaceController, 'sendMessage']);
$router->get('/api/workspace/:resource', [$workspaceController, 'list']);
$router->put('/api/workspace/:resource', [$workspaceController, 'upsert']);
$router->put('/api/workspace/:resource/:itemId', [$workspaceController, 'upsert']);
$router->delete('/api/workspace/:resource/:itemId', [$workspaceController, 'delete']);

try {
    $request = AuthMiddleware::authenticate(Request::fromGlobals());
    RateLimiter::check($request);
    $router->dispatch($request);
} catch (HttpException $e) {
    Response::error($e->getMessage(), $e->statusCode());
} catch (\Throwable $e) {
    error_log($e->getMessage() . "\n" . $e->getTraceAsString());
    Response::error('Internal server error', 500);
}
