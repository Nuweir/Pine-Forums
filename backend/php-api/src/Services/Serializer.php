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

    /**
     * @param array<string, mixed>|object $doc
     * @return array<string, mixed>
     */
    public static function community(array|object $doc, ?bool $isJoined = null): array
    {
        /** @var array<string, mixed> $c */
        $c = self::toArray($doc);
        unset($c['nameLower']);

        $name = (string) ($c['name'] ?? '');
        $c['id'] = (string) ($c['_id'] ?? $c['id'] ?? '');
        $c['name'] = $name;
        $c['displayName'] = (string) ($c['displayName'] ?? ('p/' . $name));
        $c['memberCount'] = (int) ($c['memberCount'] ?? 0);
        $c['flairs'] = array_values((array) ($c['flairs'] ?? []));
        $c['moderators'] = array_values((array) ($c['moderators'] ?? []));
        $c['rules'] = array_values((array) ($c['rules'] ?? []));
        $c['detailedRules'] = array_values((array) ($c['detailedRules'] ?? []));
        $c['bookmarks'] = array_values((array) ($c['bookmarks'] ?? []));
        $c['createdAtMs'] = (int) ($c['createdAtMs'] ?? 0);

        if ($isJoined !== null) {
            $c['isJoined'] = $isJoined;
        }

        return $c;
    }

    /**
     * @param array<string, mixed>|object $doc
     * @return array<string, mixed>
     */
    public static function post(array|object $doc, int $userVote = 0, ?string $userPollVoteId = null): array
    {
        /** @var array<string, mixed> $p */
        $p = self::toArray($doc);
        $p['id'] = (string) ($p['_id'] ?? $p['id'] ?? '');
        $p['score'] = (int) ($p['score'] ?? 0);
        $p['commentCount'] = (int) ($p['commentCount'] ?? 0);
        $p['repostCount'] = (int) ($p['repostCount'] ?? 0);
        $p['awardsCount'] = (int) ($p['awardsCount'] ?? 0);
        $p['createdAtMs'] = (int) ($p['createdAtMs'] ?? 0);
        $p['updatedAtMs'] = (int) ($p['updatedAtMs'] ?? 0);
        $p['userVote'] = $userVote;

        if ($userPollVoteId !== null) {
            $p['userPollVoteId'] = $userPollVoteId;
        }

        return $p;
    }

    /**
     * @param array<string, mixed>|object $doc
     * @return array<string, mixed>
     */
    public static function comment(array|object $doc, int $userVote = 0): array
    {
        /** @var array<string, mixed> $cm */
        $cm = self::toArray($doc);
        $cm['id'] = (string) ($cm['_id'] ?? $cm['id'] ?? '');
        $cm['score'] = (int) ($cm['score'] ?? 0);
        $cm['awardsCount'] = (int) ($cm['awardsCount'] ?? 0);
        $cm['createdAtMs'] = (int) ($cm['createdAtMs'] ?? 0);
        $cm['updatedAtMs'] = (int) ($cm['updatedAtMs'] ?? 0);
        $cm['userVote'] = $userVote;

        return $cm;
    }
}
