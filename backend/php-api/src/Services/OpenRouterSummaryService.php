<?php

declare(strict_types=1);

namespace Pine\Services;

use Pine\Config\Env;
use Pine\Http\HttpException;

final class OpenRouterSummaryService
{
    private const ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';

    /**
     * @param array<string, mixed> $postDoc
     * @return array{tldr: string, keyPoints: string[], sentiment: string}
     */
    public function summarizePost(array $postDoc): array
    {
        $apiKey = trim((string) Env::get('OPENROUTER_API_KEY', ''));
        if ($apiKey === '') {
            throw new HttpException('OpenRouter API key is not configured', 503);
        }

        $model = trim((string) Env::get('OPENROUTER_MODEL', 'openrouter/free'));
        if ($model === '') {
            $model = 'openrouter/free';
        }

        $title = trim((string) ($postDoc['title'] ?? ''));
        $body = trim((string) ($postDoc['body'] ?? ''));
        $community = trim((string) ($postDoc['communityName'] ?? ''));
        $linkUrl = trim((string) ($postDoc['linkUrl'] ?? ''));

        $promptParts = [];
        if ($community !== '') {
            $promptParts[] = "Community: p/{$community}";
        }
        $promptParts[] = "Title: {$title}";
        if ($body !== '') {
            $promptParts[] = "Body:\n{$body}";
        }
        if ($linkUrl !== '') {
            $promptParts[] = "Link: {$linkUrl}";
        }

        $payload = [
            'model' => $model,
            'temperature' => 0.2,
            'response_format' => ['type' => 'json_object'],
            'messages' => [
                [
                    'role' => 'system',
                    'content' => 'You summarize forum posts. Respond ONLY with a valid JSON object matching: {"tldr": string, "keyPoints": string[], "sentiment": string}. Keep tldr to 1-2 concise sentences, keyPoints to 2-4 brief bullet strings, and sentiment to a short 1-3 word tone label (e.g., "Constructive", "Curious", "Critical", "Informative", "Neutral").',
                ],
                [
                    'role' => 'user',
                    'content' => implode("\n\n", $promptParts),
                ],
            ],
        ];

        $jsonPayload = json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        if ($jsonPayload === false) {
            throw new HttpException('Failed to encode OpenRouter request payload', 500);
        }

        $context = stream_context_create([
            'http' => [
                'method' => 'POST',
                'header' => implode("\r\n", [
                    'Content-Type: application/json',
                    'Authorization: Bearer ' . $apiKey,
                    'HTTP-Referer: https://pine-forums.local',
                    'X-Title: Pine Forums',
                ]),
                'content' => $jsonPayload,
                'timeout' => 25,
                'ignore_errors' => true,
            ],
        ]);

        $raw = @file_get_contents(self::ENDPOINT, false, $context);
        if ($raw === false) {
            throw new HttpException('Failed to reach OpenRouter API', 502);
        }

        $statusCode = $this->extractStatusCode($http_response_header ?? []);
        $decoded = json_decode($raw, true);
        if (!is_array($decoded)) {
            throw new HttpException('Invalid response from OpenRouter API', 502);
        }

        if ($statusCode < 200 || $statusCode >= 300) {
            $errMsg = $decoded['error']['message'] ?? 'OpenRouter API request failed';
            throw new HttpException((string) $errMsg, 502);
        }

        $content = (string) ($decoded['choices'][0]['message']['content'] ?? '');
        $summary = $this->parseSummaryJson($content);
        if ($summary === null) {
            throw new HttpException('OpenRouter returned malformed summary JSON', 502);
        }

        return $summary;
    }

    /**
     * @param string[] $headers
     */
    private function extractStatusCode(array $headers): int
    {
        foreach ($headers as $header) {
            if (preg_match('/^HTTP\/\S+\s+(\d{3})/', $header, $matches) === 1) {
                return (int) $matches[1];
            }
        }
        return 0;
    }

    /**
     * @return array{tldr: string, keyPoints: string[], sentiment: string}|null
     */
    private function parseSummaryJson(string $content): ?array
    {
        $trimmed = trim($content);
        if (str_starts_with($trimmed, '```')) {
            $trimmed = preg_replace('/^```(?:json)?\s*|\s*```$/s', '', $trimmed) ?? $trimmed;
        }

        $parsed = json_decode(trim($trimmed), true);
        if (!is_array($parsed)) {
            return null;
        }

        $tldr = trim((string) ($parsed['tldr'] ?? ''));
        $sentiment = trim((string) ($parsed['sentiment'] ?? 'Neutral'));
        $rawPoints = $parsed['keyPoints'] ?? [];
        $keyPoints = [];
        if (is_array($rawPoints)) {
            foreach ($rawPoints as $pt) {
                $str = trim((string) $pt);
                if ($str !== '') {
                    $keyPoints[] = $str;
                }
            }
        }

        if ($tldr === '') {
            return null;
        }

        return [
            'tldr' => $tldr,
            'keyPoints' => $keyPoints,
            'sentiment' => $sentiment !== '' ? $sentiment : 'Neutral',
        ];
    }
}
