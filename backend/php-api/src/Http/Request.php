<?php

declare(strict_types=1);

namespace Pine\Http;

final class Request
{
    /**
     * @param array<string, mixed> $query
     * @param array<string, mixed> $body
     * @param array<string, mixed> $cookies
     * @param array<string, string> $params
     * @param array{userId: string, username: string, sid: string}|null $user
     */
    public function __construct(
        private readonly string $method,
        private readonly string $path,
        private readonly array $query,
        private readonly array $body,
        private readonly array $cookies,
        private array $params = [],
        private ?array $user = null,
    ) {
    }

    public static function fromGlobals(): self
    {
        $method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));

        $rawUri = (string) ($_SERVER['REQUEST_URI'] ?? '/');
        $parsedPath = parse_url($rawUri, PHP_URL_PATH);
        $path = is_string($parsedPath) && $parsedPath !== '' ? $parsedPath : '/';
        $path = '/' . trim($path, '/');

        $rawBody = file_get_contents('php://input');
        $body = [];
        if (is_string($rawBody) && trim($rawBody) !== '') {
            $decoded = json_decode($rawBody, true);
            if (is_array($decoded)) {
                $body = $decoded;
            }
        }

        return new self(
            method: $method,
            path: $path,
            query: $_GET,
            body: $body,
            cookies: $_COOKIE,
        );
    }

    public function method(): string
    {
        return $this->method;
    }

    public function path(): string
    {
        return $this->path;
    }

    public function query(string $key, ?string $default = null): ?string
    {
        if (!array_key_exists($key, $this->query)) {
            return $default;
        }

        $value = $this->query[$key];
        return is_scalar($value) ? (string) $value : $default;
    }

    public function body(): array
    {
        return $this->body;
    }

    public function cookie(string $name): ?string
    {
        if (!array_key_exists($name, $this->cookies)) {
            return null;
        }

        $value = $this->cookies[$name];
        return is_scalar($value) ? (string) $value : null;
    }

    public function param(string $name): ?string
    {
        return $this->params[$name] ?? null;
    }

    /**
     * @param array<string, string> $params
     */
    public function withParams(array $params): self
    {
        $clone = clone $this;
        $clone->params = $params;
        return $clone;
    }

    /**
     * @return array{userId: string, username: string, sid: string}|null
     */
    public function user(): ?array
    {
        return $this->user;
    }

    /**
     * @param array{userId: string, username: string, sid: string}|null $user
     */
    public function withUser(?array $user): self
    {
        $clone = clone $this;
        $clone->user = $user;
        return $clone;
    }
}
