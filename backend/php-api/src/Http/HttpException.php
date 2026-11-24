<?php

declare(strict_types=1);

namespace Pine\Http;

final class HttpException extends \RuntimeException
{
    public function __construct(
        string $message,
        private readonly int $status = 400
    ) {
        parent::__construct($message, $status);
    }

    public function statusCode(): int
    {
        return $this->status;
    }
}
