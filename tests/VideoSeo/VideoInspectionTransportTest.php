<?php
declare(strict_types=1);

use Google\Auth\FetchAuthTokenInterface;
use Goosialize\Google\SearchConsole\Connection\GoogleSearchConsoleClient;
use GuzzleHttp\Client;
use GuzzleHttp\Handler\MockHandler;
use GuzzleHttp\HandlerStack;
use GuzzleHttp\Middleware;
use GuzzleHttp\Psr7\Response;

require dirname(__DIR__,2).'/vendor/autoload.php';
$token = new class implements FetchAuthTokenInterface {
    public function fetchAuthToken(?callable $httpHandler = null): array { return ['access_token'=>'mock-token']; }
    public function getCacheKey(): string { return 'mock'; }
    public function getLastReceivedToken(): ?array { return null; }
};
$history = [];
$stack = HandlerStack::create(new MockHandler([
    new Response(200,['Content-Type'=>'application/json'],'{"inspectionResult":{"indexStatusResult":{"verdict":"PASS"}}}')
]));
$stack->push(Middleware::history($history));
$client = new GoogleSearchConsoleClient($token, new Client(['handler'=>$stack]));
$r = $client->inspect('sc-domain:example.com','https://example.com/videos/guide');
if (($r['inspectionResult']['indexStatusResult']['verdict'] ?? null) !== 'PASS') throw new RuntimeException('Response lost');
$request = $history[0]['request'];
$body = json_decode((string) $request->getBody(),true,512,JSON_THROW_ON_ERROR);
if ($request->getMethod() !== 'POST' || (string)$request->getUri() !== 'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect'
    || $request->getHeaderLine('Authorization') !== 'Bearer mock-token'
    || $body !== ['siteUrl'=>'sc-domain:example.com','inspectionUrl'=>'https://example.com/videos/guide']) {
    throw new RuntimeException('Inspection transport mismatch');
}
try {
    $client->inspect('sc-domain:example.com','https://other.example.org/video');
    throw new RuntimeException('Cross property inspection accepted');
} catch (InvalidArgumentException $expected) {}
if (count($history)!==1) throw new RuntimeException('Cross property request reached Google');
echo "VIDEO_INSPECTION_TRANSPORT=PASS\n";
