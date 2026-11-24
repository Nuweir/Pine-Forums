<?php

declare(strict_types=1);

namespace Pine\Services;

final class Serializer
{
    public static function toArray(mixed $value): mixed
    {
        if ($value instanceof \Traversable) {
            $result = [];
            foreach ($value as $k => $v) {
                $result[$k] = self::toArray($v);
            }
            return $result;
        }

        if ($value instanceof \stdClass) {
            $result = [];
            foreach (get_object_vars($value) as $k => $v) {
                $result[$k] = self::toArray($v);
            }
            return $result;
        }

        if (is_array($value)) {
            $result = [];
            foreach ($value as $k => $v) {
                $result[$k] = self::toArray($v);
            }
            return $result;
        }

        return $value;
    }

    public static function user(array|object $doc, bool $isOnline = false, bool $isFollowed = false): array
    {
        /** @var array<string, mixed> $data */
        $data = self::toArray($doc);
        unset($data['passwordHash'], $data['usernameLower']);

        $username = (string) ($data['username'] ?? '');
        $displayName = (string) ($data['displayName'] ?? $username);
        $fallbackInitial = $displayName !== '' ? strtoupper(substr($displayName, 0, 1)) : 'U';

        $socialLinks = [];
        if (isset($data['socialLinks']) && is_array($data['socialLinks'])) {
            foreach ($data['socialLinks'] as $link) {
                if (is_array($link)) {
                    $socialLinks[] = [
                        'label' => (string) ($link['label'] ?? ''),
                        'url' => (string) ($link['url'] ?? ''),
                    ];
                }
            }
        }

        return [
            'id' => (string) ($data['_id'] ?? $data['id'] ?? ''),
            'username' => $username,
            'displayName' => $displayName,
            'initial' => (string) ($data['initial'] ?? $fallbackInitial),
            'bio' => (string) ($data['bio'] ?? ''),
            'karma' => (int) ($data['karma'] ?? 0),
            'postKarma' => (int) ($data['postKarma'] ?? 0),
            'commentKarma' => (int) ($data['commentKarma'] ?? 0),
            'cakeDay' => (string) ($data['cakeDay'] ?? ''),
            'isOnline' => $isOnline,
            'avatarColor' => isset($data['avatarColor']) ? (string) $data['avatarColor'] : null,
            'avatarAccessory' => isset($data['avatarAccessory']) ? (string) $data['avatarAccessory'] : null,
            'avatarConfig' => isset($data['avatarConfig']) && is_array($data['avatarConfig']) ? $data['avatarConfig'] : null,
            'bannerColor' => isset($data['bannerColor']) ? (string) $data['bannerColor'] : null,
            'followersCount' => (int) ($data['followersCount'] ?? 0),
            'isFollowed' => $isFollowed,
            'goldEarned' => (int) ($data['goldEarned'] ?? 0),
            'socialLinks' => $socialLinks,
        ];
    }
}
