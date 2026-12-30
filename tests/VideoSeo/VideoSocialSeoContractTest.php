<?php
declare(strict_types=1);

use Goosialize\Google\SearchConsole\Reporting\InspectionUrlScope as Scope;
use Goosialize\Google\SearchConsole\Reporting\SearchConsoleQuery;
use Goosialize\Google\SearchConsole\Reporting\SearchConsoleDateRange;
use Goosialize\Google\SearchConsole\Dashboard\SearchConsoleDashboardService;
use Goosialize\Google\SearchConsole\Dashboard\SearchConsoleDashboardPeriod;
use Goosialize\Google\SearchConsole\Connection\SearchConsoleClientInterface;
use Goosialize\Google\SearchConsole\Reporting\SearchConsoleReportingService;
use Goosialize\Google\SearchConsole\Reporting\SearchConsoleResponseNormalizer;
use Goosialize\Google\Analytics\Reporting\ReportCatalog;
use Goosialize\Google\Analytics\Reporting\ReportRequestBuilder;
use Goosialize\Google\Analytics\Reporting\ReportingScope;
use Goosialize\Google\Analytics\Reporting\DateRange;
use Goosialize\Google\VideoSeo\VideoRegistry;

require dirname(__DIR__, 2) . '/vendor/autoload.php';
$n = 0;
function check(bool $ok, string $message): void {
    global $n;
    ++$n;
    if (!$ok) throw new RuntimeException($message);
}
check(Scope::contains('sc-domain:example.com','https://www.example.com/a'), 'Domain subdomain accepted');
check(!Scope::contains('sc-domain:example.com','https://example.com.evil.test/a'), 'Suffix mismatch denied');
check(!Scope::contains('sc-domain:example.com','https://evil-example.com/a'), 'Domain boundary denied');
check(!Scope::contains('sc-domain:example.com','https://example.com@evil.test/a'), 'Userinfo denied');
check(!Scope::contains('sc-domain:example.com','https://example.com/a#private'), 'Fragment denied');
check(Scope::contains('https://example.com/videos/','https://example.com/videos/a'), 'URL prefix accepted');
check(!Scope::contains('https://example.com/videos/','https://example.com/videos2/a'), 'Path boundary denied');
check(!Scope::contains('https://example.com/videos/','https://example.com/videos/%2e%2e/private'), 'Traversal denied');
check(!Scope::contains('https://example.com/videos/','https://example.com/videos%2fprivate/a'), 'Encoded slash denied');
check(!Scope::contains('https://example.com/videos/','http://example.com/videos/a'), 'Scheme mismatch denied');
check(!Scope::contains('https://example.com/videos/','https://example.com:444/videos/a'), 'Port mismatch denied');

$range = new SearchConsoleDateRange(new DateTimeImmutable('2026-12-01'), new DateTimeImmutable('2026-12-30'));
check(!isset((new SearchConsoleQuery($range))->toApiPayload()['type']), 'Old web report unchanged');
check((new SearchConsoleQuery($range, [], 1, 0, 'video'))->toApiPayload()['type'] === 'video', 'Video search type');
try { new SearchConsoleQuery($range, [], 1, 0, 'news'); throw new RuntimeException('Unexpected search type accepted'); }
catch (InvalidArgumentException $expected) { check(true, 'Unknown type denied'); }
$client = new class implements SearchConsoleClientInterface {
    public array $queries = [];
    public function listSites(): array { return [['siteUrl'=>'sc-domain:example.com','permissionLevel'=>'siteOwner']]; }
    public function listSitemaps(string $siteUrl): array { return []; }
    public function query(string $siteUrl, array $request): array {
        $this->queries[] = [$siteUrl, $request];
        return ['rows'=>[['keys'=>['sample'],'clicks'=>2,'impressions'=>10,'ctr'=>0.2,'position'=>3]]];
    }
};
$dashboard = new SearchConsoleDashboardService(new SearchConsoleReportingService($client, new SearchConsoleResponseNormalizer()));
$video = $dashboard->package('sc-domain:example.com',SearchConsoleDashboardPeriod::fromDays(30),new DateTimeImmutable('2026-12-30'),'video');
check(count($client->queries) === 3 && $video['overview']['clicks'] === 2.0, 'Video package aggregates real response');
foreach ($client->queries as [$site,$payload]) check($site === 'sc-domain:example.com' && $payload['type'] === 'video', 'Scoped video request');
check($video['top_pages'][0]['page'] === 'sample' && $video['top_queries'][0]['query'] === 'sample', 'Dimensions normalized');
$registry = new VideoRegistry();
$entry = [
 'public'=>true,'route'=>'/videos/guide','name'=>'A & B','description'=>'Guide <b>for all</b>',
 'thumbnail_url'=>'https://example.com/thumb.jpg','upload_date'=>'2026-12-30',
 'content_url'=>'https://example.com/guide.mp4?x=1&y=2','duration_seconds'=>45,
 'instagram_reel_url'=>'https://www.instagram.com/reel/Abc_12/'
];
$entries = $registry->entries('https://example.com', [$entry]);
check(count($entries) === 1,'Registered public video');
check($entries[0]['page_url'] === 'https://example.com/videos/guide','Canonical URL');
check($registry->entries('https://example.com', [array_replace($entry,['public'=>false])]) === [],'Private entry rejected');
check($registry->entries('http://example.com', [$entry]) === [],'Insecure base rejected');
check($registry->entries('https://example.com', [array_replace($entry,['route'=>'/../hidden'])]) === [],'Traversal rejected');
check($registry->entries('https://example.com', [array_replace($entry,['upload_date'=>'2026-02-31'])]) === [],'Impossible date rejected');
check($registry->entries('https://example.com', [array_replace($entry,['thumbnail_url'=>'javascript:bad'])]) === [],'Non-HTTPS media rejected');
check(count($registry->entries('https://example.com', [$entry,$entry])) === 1,'Duplicate route suppressed');
check($registry->schema($entries[0])['duration'] === 'PT45S','Duration format');
$html='<html><head></head><body><video src="https://example.com/guide.mp4?x=1&amp;y=2"></video></body></html>';
$injected = $registry->inject($html,$entries[0]);
check(str_contains($injected,'data-goosialize-video-seo'),'Schema injected');
check($registry->inject($injected,$entries[0]) === $injected,'Schema not duplicated');
$linkOnly = '<html><head></head><body><a href="https://example.com/guide.mp4?x=1&amp;y=2">Download</a></body></html>';
check($registry->inject($linkOnly,$entries[0]) === $linkOnly, 'Link alone not a watch player');
$noindex = str_replace('</head>', '<meta name="googlebot" content="noindex"></head>', $html);
check($registry->inject($noindex,$entries[0]) === $noindex, 'Noindex prevents injection');
$unsafe = $entries[0]; $unsafe['name'] = '</script><img src=x onerror=alert(1)>';
check(!str_contains($registry->inject($html,$unsafe), '</script><img'), 'JSON-LD script escaping');
check($registry->inject('<html><head></head><body>No video</body></html>',$entries[0]) === '<html><head></head><body>No video</body></html>','No video: no schema');
$xml = $registry->sitemap($entries);
$parsed = simplexml_load_string($xml);
check($parsed !== false,'Valid XML');
$parsed->registerXPathNamespace('s','http://www.sitemaps.org/schemas/sitemap/0.9');
$parsed->registerXPathNamespace('v','http://www.google.com/schemas/sitemap-video/1.1');
check((string)$parsed->xpath('//v:content_loc')[0] === $entry['content_url'],'XML escape round trip');
check((string)$parsed->xpath('//v:title')[0] === 'A & B','XML title escaped');
$report = (new ReportCatalog())->get('organic_social');
check(in_array('sessionManualAdContent',$report->dimensions(),true),'UTM content dimension');
$filter = (new ReportRequestBuilder(new ReportingScope('example.com','GR','Greece','GR')))
    ->build($report,new DateRange(new DateTimeImmutable('2026-12-01'),new DateTimeImmutable('2026-12-30')))['dimensionFilter'];
$encoded = json_encode($filter);
check(str_contains($encoded,'Organic Social') && str_contains($encoded,'hostName') && str_contains($encoded,'countryId'),'Organic Social AND host AND country retained');
echo "Video/Social SEO contract passed ($n assertions).\n";
