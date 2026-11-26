<?php

declare(strict_types=1);

namespace Pine\Controllers;

use MongoDB\BSON\ObjectId;
use Pine\Config\MongoConnection;
use Pine\Config\RedisClient;
use Pine\Http\HttpException;
use Pine\Http\Request;
use Pine\Http\Response;
use Pine\Services\OpenRouterSummaryService;

final class PostSummaryController
{
    private const CACHE_TTL_SECONDS = 3600;

    public function __construct(
        private readonly OpenRouterSummaryService $summaryService = new OpenRouterSummaryService(),
    ) {
    }

    public function summarize(Request $request): void
    {
        $postId = trim((string) $request->param('postId', ''));
        if ($postId === '') {
            throw new HttpException('Post ID is required', 400);
        }

        $cacheKey = "summary:post:{$postId}";
        try {
            $cached = RedisClient::client()->get($cacheKey);
            if (is_string($cached) && $cached !== '') {
                $decoded = json_decode($cached, true);
                if (is_array($decoded) && isset($decoded['tldr'])) {
                    Response::ok($decoded);
                    return;
                }
            }
        } catch (\Throwable) {
            // Fall through to MongoDB/OpenRouter if Redis is temporarily unavailable.
        }

        $posts = MongoConnection::db()->selectCollection('posts');
        $filter = $this->buildIdFilter($postId);
        $postDoc = $posts->findOne($filter);
        if ($postDoc === null) {
            throw new HttpException('Post not found', 404);
        }

        $postArray = json_decode(json_encode($postDoc, JSON_THROW_ON_ERROR), true);
        if (
            is_array($postArray)
            && isset($postArray['aiSummary'])
            && is_array($postArray['aiSummary'])
            && !empty($postArray['aiSummary']['tldr'])
        ) {
            $existing = [
                'tldr' => (string) $postArray['aiSummary']['tldr'],
                'keyPoints' => array_values(array_map('strval', $postArray['aiSummary']['keyPoints'] ?? [])),
                'sentiment' => (string) ($postArray['aiSummary']['sentiment'] ?? 'Neutral'),
            ];
            $this->cacheSummary($cacheKey, $existing);
            Response::ok($existing);
            return;
        }

        $summary = $this->summaryService->summarizePost(is_array($postArray) ? $postArray : []);

        $posts->updateOne($filter, ['$set' => ['aiSummary' => $summary]]);
        $this->cacheSummary($cacheKey, $summary);

        Response::ok($summary);
    }

    /**
     * @return array<string, mixed>
     */
    private function buildIdFilter(string $postId): array
    {
        if (preg_match('/^[a-f0-9]{24}$/i', $postId) === 1) {
            return ['$or' => [['_id' => new ObjectId($postId)], ['id' => $postId]]];
        }

        return ['$or' => [['_id' => $postId], ['id' => $postId]]];
    }

    /**
     * @param array{tldr: string, keyPoints: string[], sentiment: string} $summary
     */
    private function cacheSummary(string $cacheKey, array $summary): void
    {
        try {
            $encoded = json_encode($summary, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
            if ($encoded !== false) {
                RedisClient::client()->setex($cacheKey, self::CACHE_TTL_SECONDS, $encoded);
            }
        } catch (\Throwable) {
            // Non-fatal cache write failure.
        }
    }
}
