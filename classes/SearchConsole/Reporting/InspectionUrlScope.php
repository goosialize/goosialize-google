<?php
declare(strict_types=1);

namespace Goosialize\Google\SearchConsole\Reporting;

/** Fail closed for malformed URLs, userinfo, fragments and ambiguous paths. */
final class InspectionUrlScope
{
    public static function httpUrl(string $url): ?array
    {
        if (strlen($url) > 2048 || preg_match('/[\x00-\x20\x7f\\\\]/', $url)
            || filter_var($url, FILTER_VALIDATE_URL) === false) {
            return null;
        }
        $parts = parse_url($url);
        if (!is_array($parts) || !in_array(strtolower($parts['scheme'] ?? ''), ['https', 'http'], true)
            || empty($parts['host']) || isset($parts['user']) || isset($parts['pass']) || isset($parts['fragment'])) {
            return null;
        }
        $path = $parts['path'] ?? '/';
        $decoded = rawurldecode($path);
        if (preg_match('~(?:^|/)\.{1,2}(?:/|$)~', $decoded)
            || preg_match('/%(?:2f|5c|25)/i', $path) || str_contains($decoded, '\\')) {
            return null;
        }
        $parts['host'] = strtolower($parts['host']);
        $parts['scheme'] = strtolower($parts['scheme']);
        $parts['path'] = $path;
        return $parts;
    }

    public static function contains(string $property, string $url): bool
    {
        $parts = self::httpUrl($url);
        if ($parts === null) {
            return false;
        }
        if (str_starts_with($property, 'sc-domain:')) {
            $domain = strtolower(substr($property, 10));
            return preg_match('/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9-]+$/D', $domain) === 1
                && ($parts['host'] === $domain || str_ends_with($parts['host'], '.' . $domain));
        }
        $scope = self::httpUrl($property);
        if ($scope === null || isset($scope['query'])) {
            return false;
        }
        $port = static fn(array $p): int => $p['port'] ?? ($p['scheme'] === 'https' ? 443 : 80);
        // Google URL-prefix properties must end in a slash.
        return $scope['scheme'] === $parts['scheme'] && $scope['host'] === $parts['host']
            && $port($scope) === $port($parts) && str_ends_with($scope['path'], '/')
            && str_starts_with($parts['path'], $scope['path']);
    }
}
