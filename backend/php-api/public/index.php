<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/vendor/autoload.php';

use Pine\Config\Env;
use Pine\Config\MongoConnection;
use Pine\Config\RedisClient;
use Pine\Controllers\AuthController;
use Pine\Controllers\PostSummaryController;
use Pine\Controllers\SocialController;
use Pine\Controllers\UserController;
use Pine\Http\AuthMiddleware;
use Pine\Http\HttpException;
use Pine\Http\Request;
use Pine\Http\Response;
use Pine\Http\Router;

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

$postSummaryController = new PostSummaryController();
$router->post('/api/posts/:postId/summary', [$postSummaryController, 'summarize']);

try {
    $request = AuthMiddleware::authenticate(Request::fromGlobals());
    $router->dispatch($request);
} catch (HttpException $e) {
    Response::error($e->getMessage(), $e->statusCode());
} catch (\Throwable $e) {
    error_log($e->getMessage() . "\n" . $e->getTraceAsString());
    Response::error('Internal server error', 500);
}
