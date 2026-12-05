<?php

declare(strict_types=1);

namespace Pine\Controllers;

use Pine\Http\HttpException;
use Pine\Http\Request;

final class DocsController
{
    public function spec(Request $request): void
    {
        $path = dirname(__DIR__, 2) . '/docs/openapi.json';
        if (!is_file($path)) {
            throw new HttpException('OpenAPI specification not found', 404);
        }

        $contents = file_get_contents($path);
        if (!is_string($contents)) {
            throw new HttpException('Failed to read OpenAPI specification', 500);
        }

        http_response_code(200);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: public, max-age=60');
        echo $contents;
    }

    public function ui(Request $request): void
    {
        http_response_code(200);
        header('Content-Type: text/html; charset=utf-8');
        echo <<<'HTML'
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Pine Forums — API Documentation</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
  <style>
    body { margin: 0; background: #f5f5f7; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif; }
    .swagger-ui .topbar { background: #1d1d1f; }
  </style>
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    window.onload = function () {
      window.ui = SwaggerUIBundle({
        url: '/api/openapi.json',
        dom_id: '#swagger-ui',
        deepLinking: true,
        persistAuthorization: true,
      });
    };
  </script>
</body>
</html>
HTML;
    }
}
