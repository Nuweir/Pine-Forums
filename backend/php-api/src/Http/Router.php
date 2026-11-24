<?php

declare(strict_types=1);

namespace Pine\Http;

final class Router
{
    /** @var array<int, array{method: string, segments: string[], handler: callable}> */
    private array $routes = [];

    public function add(string $method, string $pattern, callable $handler): void
    {
        $this->routes[] = [
            'method' => strtoupper($method),
            'segments' => self::splitPath($pattern),
            'handler' => $handler,
        ];
    }

    public function get(string $pattern, callable $handler): void
    {
        $this->add('GET', $pattern, $handler);
    }

    public function post(string $pattern, callable $handler): void
    {
        $this->add('POST', $pattern, $handler);
    }

    public function put(string $pattern, callable $handler): void
    {
        $this->add('PUT', $pattern, $handler);
    }

    public function patch(string $pattern, callable $handler): void
    {
        $this->add('PATCH', $pattern, $handler);
    }

    public function delete(string $pattern, callable $handler): void
    {
        $this->add('DELETE', $pattern, $handler);
    }

    public function dispatch(Request $request): void
    {
        $method = $request->method();
        $reqSegments = self::splitPath($request->path());
        $reqCount = count($reqSegments);

        foreach ($this->routes as $route) {
            if ($route['method'] !== $method) {
                continue;
            }

            $routeSegments = $route['segments'];
            if (count($routeSegments) !== $reqCount) {
                continue;
            }

            $params = [];
            $matched = true;

            for ($i = 0; $i < $reqCount; $i++) {
                $patternSeg = $routeSegments[$i];
                $reqSeg = $reqSegments[$i];

                if (str_starts_with($patternSeg, ':') && strlen($patternSeg) > 1) {
                    $params[substr($patternSeg, 1)] = rawurldecode($reqSeg);
                } elseif ($patternSeg !== $reqSeg) {
                    $matched = false;
                    break;
                }
            }

            if ($matched) {
                ($route['handler'])($request->withParams($params));
                return;
            }
        }

        throw new HttpException('Route not found', 404);
    }

    /**
     * @return string[]
     */
    private static function splitPath(string $path): array
    {
        $trimmed = trim($path, '/');
        if ($trimmed === '') {
            return [];
        }

        return explode('/', $trimmed);
    }
}
