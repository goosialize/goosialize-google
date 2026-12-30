<?php
declare(strict_types=1);

namespace Goosialize\Google\VideoSeo;

use Goosialize\Google\SearchConsole\Reporting\InspectionUrlScope;

/** An opt-in, explicit inventory of public watch pages; never scrapes social networks. */
final class VideoRegistry
{
    /** @return list<array<string,mixed>> */
    public function entries(mixed $base, mixed $raw): array
    {
        if (!is_string($base) || !is_array($raw)) {
            return [];
        }
        $base = rtrim($base, '/') . '/';
        $baseParts = InspectionUrlScope::httpUrl($base);
        if ($baseParts === null || $baseParts['scheme'] !== 'https' || isset($baseParts['query'])) {
            return [];
        }
        $result = [];
        foreach (array_slice($raw, 0, 1000) as $entry) {
            if (!is_array($entry) || !in_array($entry['public'] ?? false, [true, 1, '1'], true)) {
                continue;
            }
            $route = $entry['route'] ?? '';
            if (!is_string($route) || !preg_match('~^/(?:[A-Za-z0-9._-]+/)*[A-Za-z0-9._-]+/?$~D', $route)
                || preg_match('~(?:^|/)\.{1,2}(?:/|$)~', $route)) {
                continue;
            }
            $route = rtrim($route, '/');
            $page = $base . ltrim($route, '/');
            if (!InspectionUrlScope::contains($base, $page)) {
                continue;
            }
            $name = $this->plain($entry['name'] ?? null, 100);
            $description = $this->plain($entry['description'] ?? null, 2048);
            $thumbnail = $this->url($entry['thumbnail_url'] ?? null);
            $content = $this->url($entry['content_url'] ?? null);
            $embed = $this->url($entry['embed_url'] ?? null);
            $date = $entry['upload_date'] ?? null;
            if ($name === '' || $description === '' || $thumbnail === null
                || ($content === null && $embed === null) || !$this->date($date)
                || $content === $page || $embed === $page) {
                continue;
            }
            $item = [
                'route' => $route, 'page_url' => $page, 'name' => $name, 'description' => $description,
                'thumbnail_url' => $thumbnail, 'upload_date' => $date,
            ];
            if ($content !== null) {
                $item['content_url'] = $content;
            }
            if ($embed !== null) {
                $item['embed_url'] = $embed;
            }
            $social = $this->url($entry['instagram_reel_url'] ?? null);
            if ($social !== null && preg_match('~^https://(?:www\.)?instagram\.com/reels?/[A-Za-z0-9_-]+/?$~D', $social)) {
                $item['instagram_reel_url'] = $social;
            }
            $seconds = filter_var($entry['duration_seconds'] ?? null, FILTER_VALIDATE_INT);
            if (is_int($seconds) && $seconds >= 1 && $seconds <= 28800) {
                $item['duration_seconds'] = $seconds;
            }
            $result[$route] ??= $item;
        }
        return array_values($result);
    }

    private function url(mixed $url): ?string
    {
        if (!is_string($url)) {
            return null;
        }
        $parts = InspectionUrlScope::httpUrl($url);
        return $parts !== null && $parts['scheme'] === 'https' ? $url : null;
    }

    private function plain(mixed $value, int $max): string
    {
        if (!is_string($value)) {
            return '';
        }
        $text = trim(strip_tags($value));
        if (preg_match('/[\x00-\x08\x0b\x0c\x0e-\x1f]/', $text)
            || strlen($text) > $max * 4 || preg_match('//u', $text) !== 1) {
            return '';
        }
        return mb_strlen($text, 'UTF-8') <= $max ? $text : '';
    }

    private function date(mixed $value): bool
    {
        if (!is_string($value) || !preg_match('/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2}))?$/D', $value)) {
            return false;
        }
        $parsed = date_parse($value);
        return $parsed['error_count'] === 0 && $parsed['warning_count'] === 0;
    }

    public function schema(array $entry): array
    {
        $schema = [
            '@context' => 'https://schema.org', '@type' => 'VideoObject',
            'name' => $entry['name'], 'description' => $entry['description'],
            'thumbnailUrl' => $entry['thumbnail_url'], 'uploadDate' => $entry['upload_date'],
            'mainEntityOfPage' => $entry['page_url'],
        ];
        foreach (['content_url' => 'contentUrl', 'embed_url' => 'embedUrl'] as $field => $property) {
            if (isset($entry[$field])) {
                $schema[$property] = $entry[$field];
            }
        }
        if (isset($entry['duration_seconds'])) {
            $schema['duration'] = 'PT' . $entry['duration_seconds'] . 'S';
        }
        return $schema;
    }

    public function inject(string $html, array $entry): string
    {
        // Do not create a second VideoObject alongside another SEO tool.
        if (preg_match('/"@type"\s*:\s*(?:"VideoObject"|\[[^\]]*"VideoObject")/i', $html)
            || !preg_match('~</head\s*>~i', $html)) {
            return $html;
        }
        // Only accept actual media/player attributes, never a link or hidden text.
        // DOM parsing does not fetch HTML or media and network access is disabled.
        $dom = new \DOMDocument();
        if (!@$dom->loadHTML('<?xml encoding="UTF-8">' . $html, LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING)) {
            return $html;
        }
        $xpath = new \DOMXPath($dom);
        foreach ($xpath->query('//meta[@name]') ?: [] as $meta) {
            if (in_array(strtolower($meta->getAttribute('name')), ['robots', 'googlebot'], true)
                && preg_match('/\b(?:noindex|none)\b/i', $meta->getAttribute('content'))) {
                return $html;
            }
        }
        $visible = false;
        foreach ($xpath->query('//video[@src]|//video/source[@src]|//iframe[@src]|//embed[@src]|//object[@data]') ?: [] as $node) {
            $url = $node->getAttribute($node->nodeName === 'object' ? 'data' : 'src');
            $field = in_array($node->nodeName, ['video', 'source'], true) ? 'content_url' : 'embed_url';
            if (($entry[$field] ?? null) === $url) {
                $visible = true;
                break;
            }
        }
        if (!$visible) {
            return $html;
        }
        $json = json_encode($this->schema($entry), JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES
            | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT);
        return preg_replace_callback('~</head\s*>~i', static fn(array $match): string =>
            '<script type="application/ld+json" data-goosialize-video-seo>' . $json . '</script>' . $match[0], $html, 1) ?? $html;
    }

    public function sitemap(array $entries): string
    {
        $xml = new \XMLWriter();
        $xml->openMemory();
        $xml->startDocument('1.0', 'UTF-8');
        $xml->startElement('urlset');
        $xml->writeAttribute('xmlns', 'http://www.sitemaps.org/schemas/sitemap/0.9');
        $xml->writeAttribute('xmlns:video', 'http://www.google.com/schemas/sitemap-video/1.1');
        foreach ($entries as $entry) {
            $xml->startElement('url');
            $xml->writeElement('loc', $entry['page_url']);
            $xml->startElement('video:video');
            foreach (['thumbnail_url'=>'thumbnail_loc','name'=>'title','description'=>'description',
                'content_url'=>'content_loc','embed_url'=>'player_loc','upload_date'=>'publication_date',
                'duration_seconds'=>'duration'] as $key => $tag) {
                if (isset($entry[$key])) {
                    $xml->writeElement('video:' . $tag, (string) $entry[$key]);
                }
            }
            $xml->endElement();
            $xml->endElement();
        }
        $xml->endElement();
        $xml->endDocument();
        return $xml->outputMemory();
    }
}
