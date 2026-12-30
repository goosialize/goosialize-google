<?php

declare(strict_types=1);

namespace Grav\Plugin;

use Grav\Common\Plugin;
use Grav\Events\PermissionsRegisterEvent;
use Grav\Framework\Acl\PermissionsReader;
use Goosialize\Google\Admin\AnalyticsDashboardController;
use Goosialize\Google\Admin\ReportingAuthorization;
use Goosialize\Google\Analytics\Tracking\AnalyticsTrackingInjector;
use Goosialize\Google\Admin\SearchConsoleDashboardController;
use Goosialize\Google\Core\Persistence\StorageBootstrapper;
use RocketTheme\Toolbox\Event\Event;
use Throwable;

$composerAutoload =
    __DIR__ . '/vendor/autoload.php';

if (is_file($composerAutoload)) {
    require_once $composerAutoload;
}

unset($composerAutoload);

final class GoosializeGooglePlugin extends Plugin
{
    private const PERMISSION =
        'api.goosialize_google.analytics.read';

    public static function getSubscribedEvents(): array
    {
        return [
            PermissionsRegisterEvent::class => [
                'onRegisterPermissions',
                1000,
            ],
            'onApiRegisterRoutes' => [
                'onApiRegisterRoutes',
                0,
            ],
            'onApiSidebarItems' => [
                'onApiSidebarItems',
                0,
            ],
            'onApiDashboardWidgets' => [
                'onApiDashboardWidgets',
                0,
            ],
            'onApiPluginPageInfo' => [
                'onApiPluginPageInfo',
                0,
            ],
            'onPluginsInitialized' => [
                'onPluginsInitialized',
                0,
            ],
            'onPageNotFound' => ['onVideoSitemap', 900],
            'onOutputGenerated' => [
                'onOutputGenerated',
                0,
            ],
            'onTwigSiteVariables' => [
                'onTwigSiteVariables',
                0,
            ],
        ];
    }

    public function onPluginsInitialized(): void
    {
        $config =
            $this->grav['config']
            ?? null;

        if (!$config instanceof \Grav\Common\Config\Config) {
            return;
        }

        if (
            !(bool) $config->get(
                'plugins.goosialize-google.enabled',
                true
            )
        ) {
            return;
        }

        /*
         * Persistent plugin storage is initialized by the web/API
         * runtime, not by Grav CLI commands. CLI may run under a
         * different OS user (for example root in a container), which
         * would otherwise create SQLite files that the web process
         * cannot write to.
         */
        if (PHP_SAPI === 'cli') {
            return;
        }

        try {
            (new StorageBootstrapper(
                $this->grav,
                $config
            ))->bootstrap(
                __DIR__
            );
        } catch (Throwable $error) {
            $logger =
                $this->grav['log']
                ?? null;

            if (
                is_object($logger)
                && method_exists(
                    $logger,
                    'error'
                )
            ) {
                $logger->error(
                    'Goosialize Google storage bootstrap failed.',
                    [
                        'exception' =>
                            $error::class,
                    ]
                );
            }
        }
    }

    public function onTwigSiteVariables(): void
    {
        if (
            $this->isAdmin()
            || !$this->consentConsumerEnabled()
        ) {
            return;
        }

        $assets =
            $this->grav['assets']
            ?? null;

        if (
            !is_object($assets)
            || !method_exists(
                $assets,
                'addJs'
            )
        ) {
            return;
        }

        $assets->addJs(
            'plugin://goosialize-google/assets/js/consent-consumer.js',
            [
                'group' => 'bottom',
                'priority' => 70,
            ]
        );
    }

    public function onOutputGenerated(): void
    {
        if ($this->isAdmin()) {
            return;
        }

        $config =
            $this->grav['config']
            ?? null;

        if (
            !$config
                instanceof
                \Grav\Common\Config\Config
        ) {
            return;
        }

        // Video SEO is independent of analytics tracking/consent and is opt-in.
        $this->injectVideoMetadata();

        if (
            !(bool) $config->get(
                'plugins.goosialize-google.enabled',
                true
            )
            || !(bool) $config->get(
                'plugins.goosialize-google.tracking.enabled',
                false
            )
        ) {
            return;
        }

        $measurementId =
            (string) $config->get(
                'plugins.goosialize-google.tracking.measurement_id',
                ''
            );

        $output =
            (string) $this->grav->output;

        $injector =
            new AnalyticsTrackingInjector();

        $this->grav->output =
            $injector->inject(
                $output,
                true,
                $measurementId,
                [
                    'send_page_view' =>
                        (bool) $config->get(
                            'plugins.goosialize-google.tracking.send_page_view',
                            true
                        ),

                    'allow_google_signals' =>
                        (bool) $config->get(
                            'plugins.goosialize-google.tracking.allow_google_signals',
                            false
                        ),

                    'allow_ad_personalization_signals' =>
                        (bool) $config->get(
                            'plugins.goosialize-google.tracking.allow_ad_personalization_signals',
                            false
                        ),

                    'debug_mode' =>
                        (bool) $config->get(
                            'plugins.goosialize-google.tracking.debug_mode',
                            false
                        ),

                    'cookie_domain' =>
                        (string) $config->get(
                            'plugins.goosialize-google.tracking.cookie_domain',
                            ''
                        ),

                    'cookie_prefix' =>
                        (string) $config->get(
                            'plugins.goosialize-google.tracking.cookie_prefix',
                            ''
                        ),

                    'cookie_expires' =>
                        (int) $config->get(
                            'plugins.goosialize-google.tracking.cookie_expires',
                            0
                        ),

                    'linker_domains' =>
                        $config->get(
                            'plugins.goosialize-google.tracking.linker_domains',
                            []
                        ),

                    'user_properties' =>
                        $config->get(
                            'plugins.goosialize-google.tracking.user_properties',
                            []
                        ),

                    'event_parameters' =>
                        $config->get(
                            'plugins.goosialize-google.tracking.event_parameters',
                            []
                        ),
                ]
            );
    }

    private function videoEntries(): array
    {
        $config = $this->grav['config'];
        if (!(bool) $config->get('plugins.goosialize-google.enabled', true)
            || !(bool) $config->get('plugins.goosialize-google.video_seo.enabled', false)) {
            return [];
        }
        return (new \Goosialize\Google\VideoSeo\VideoRegistry())->entries(
            $config->get('plugins.goosialize-google.video_seo.base_url', ''),
            $config->get('plugins.goosialize-google.video_seo.entries', [])
        );
    }

    // Only explicitly approved, published routable pages without declared access
    // restrictions, redirects or noindex metadata are included. Never enumerate all pages.
    private function videoPageEligible(mixed $page): bool
    {
        if (!is_object($page) || !method_exists($page, 'routable') || !method_exists($page, 'published')
            || !method_exists($page, 'route') || !method_exists($page, 'url') || !$page->routable() || !$page->published()) {
            return false;
        }
        $checked = [];
        for ($current = $page; is_object($current); $current = $current->parent()) {
            $id = spl_object_id($current);
            if (isset($checked[$id]) || count($checked) > 40) {
                return false;
            }
            $checked[$id] = true;
            if (!method_exists($current, 'header')) {
                return false;
            }
            $header = $current->header();
            if (!empty($header->access) || !empty($header->redirect)
                || !empty($header->login) || !empty($header->noindex)) {
                return false;
            }
            $metadata = (array) ($header->metadata ?? []);
            if (preg_match('/\b(?:noindex|none)\b/i', implode(' ', array_filter([
                $metadata['robots'] ?? '', $metadata['googlebot'] ?? '',
            ], 'is_string')))) {
                return false;
            }
            if (!method_exists($current, 'parent')) {
                break;
            }
        }
        return true;
    }

    private function injectVideoMetadata(): void
    {
        $entries = $this->videoEntries();
        if ($entries === []) {
            return;
        }
        $page = $this->grav['page'] ?? null;
        if (!$this->videoPageEligible($page)) {
            return;
        }
        foreach ($entries as $entry) {
            if (rtrim((string) $page->route(), '/') !== $entry['route']) {
                continue;
            }
            if (rtrim((string) $page->url(true, true), '/') !== $entry['page_url']) {
                continue;
            }
            $this->grav->output = (new \Goosialize\Google\VideoSeo\VideoRegistry())->inject(
                (string) $this->grav->output, $entry
            );
            break;
        }
    }

    public function onVideoSitemap(Event $event): void
    {
        if ($this->isAdmin() || !(bool) $this->grav['config']->get('plugins.goosialize-google.enabled', true)
            || !(bool) $this->grav['config']->get('plugins.goosialize-google.video_seo.enabled', false)) {
            return;
        }
        $uri = $this->grav['uri'];
        $extension = trim((string) $uri->extension());
        $path = '/' . trim((string) $uri->path(), '/');
        if ($extension !== '' && !str_ends_with($path, '.' . $extension)) {
            $path .= '.' . $extension;
        }
        if ($path !== '/video-sitemap.xml') {
            return;
        }
        $entries = [];
        foreach ($this->videoEntries() as $entry) {
            $page = $this->grav['pages']->find($entry['route']);
            if ($this->videoPageEligible($page)
                && rtrim((string) $page->url(true, true), '/') === $entry['page_url']) {
                $entries[] = $entry;
            }
        }
        $xml = (new \Goosialize\Google\VideoSeo\VideoRegistry())->sitemap($entries);
        $this->grav->close(new \Grav\Framework\Psr7\Response(200, [
            'Content-Type' => 'application/xml; charset=UTF-8',
            'Cache-Control' => 'no-store',
            'X-Content-Type-Options' => 'nosniff',
        ], $xml));
    }

    public function onRegisterPermissions(
        PermissionsRegisterEvent $event
    ): void {
        $event->permissions->addActions(
            PermissionsReader::fromYaml(
                "plugin://{$this->name}/permissions.yaml"
            )
        );
    }

    public function onApiRegisterRoutes(
        Event $event
    ): void {
        $routes =
            $event['routes']
            ?? null;

        if (
            !is_object($routes)
            || !method_exists(
                $routes,
                'get'
            )
        ) {
            return;
        }

        $routes->get(
            '/goosialize-google/properties',
            [
                AnalyticsDashboardController::class,
                'properties',
            ]
        );

        $routes->get(
            '/goosialize-google/analytics',
            [
                AnalyticsDashboardController::class,
                'analytics',
            ]
        );

        $routes->get(
            '/goosialize-google/search-console/properties',
            [
                SearchConsoleDashboardController::class,
                'properties',
            ]
        );

        $routes->get(
            '/goosialize-google/search-console/performance',
            [
                SearchConsoleDashboardController::class,
                'performance',
            ]
        );

        $routes->get(
            '/goosialize-google/search-console/inspect',
            [SearchConsoleDashboardController::class, 'inspect']
        );

        $routes->get(
            '/goosialize-google/search-console/sitemap',
            [
                SearchConsoleDashboardController::class,
                'sitemap',
            ]
        );
    }

    public function onApiSidebarItems(
        Event $event
    ): void {
        if (!$this->dashboardEnabled()) {
            return;
        }

        $user =
            $event['user']
            ?? null;

        if (!$this->dashboardAllowed($user)) {
            return;
        }

        $items =
            $event['items']
            ?? [];

        if (!is_array($items)) {
            $items = [];
        }

        $items[] = [
            'id' =>
                'goosialize-google',
            'plugin' =>
                'goosialize-google',
            'label' =>
                'Goosialize Google',
            'icon' =>
                'fa-chart-line',
            'route' =>
                '/plugin/goosialize-google',
            'priority' =>
                18,
            'badge' =>
                null,
            'authorize' =>
                self::PERMISSION,
        ];

        $event['items'] =
            $items;
    }

    public function onApiDashboardWidgets(Event $event): void
    {
        $user = $event['user'] ?? null;
        if (!$this->dashboardEnabled() || !$this->dashboardAllowed($user)
            || ReportingAuthorization::hasPermission($user, 'api.super')) {
            return;
        }

        $widgets = $event['widgets'] ?? [];
        if (!is_array($widgets)) {
            $widgets = [];
        }
        // An explicitly configured reporting viewer uses Google as their
        // admin landing page. Other users retain their native dashboard.
        $landingUsers = $this->grav['config']->get(
            'plugins.goosialize-google.dashboard_landing_users',
            []
        );
        $googleHome = is_array($landingUsers)
            && in_array((string) $user->username, $landingUsers, true);
        $widgets[] = [
            'id' => $googleHome ? 'goosialize-google.home' : 'goosialize-google.overview',
            'plugin' => 'goosialize-google',
            'label' => $googleHome ? 'Open Goosialize Google' : 'Goosialize Google Overview',
            'icon' => 'BarChart3',
            'sizes' => ['md', 'lg', 'xl'],
            'defaultSize' => 'xl',
            'authorize' => self::PERMISSION,
            'priority' => $googleHome ? 200 : 110,
            'scriptUrl' => '/gpm/plugins/goosialize-google/widget-script',
        ];
        $event['widgets'] = $widgets;
    }

    public function onApiPluginPageInfo(
        Event $event
    ): void {
        if (
            ($event['plugin'] ?? null)
                !== 'goosialize-google'
            || !$this->dashboardEnabled()
            || !$this->dashboardAllowed(
                $event['user'] ?? null
            )
        ) {
            return;
        }

        $event['definition'] = [
            'id' =>
                'goosialize-google',
            'plugin' =>
                'goosialize-google',
            'title' =>
                'Goosialize Google — Tools & Integrations',
            'icon' =>
                'fa-chart-line',
            'page_type' =>
                'component',
        ];
    }

    private function consentConsumerEnabled(): bool
    {
        $config =
            $this->grav['config']
            ?? null;

        if (
            !$config instanceof
            \Grav\Common\Config\Config
        ) {
            return false;
        }

        return (bool) $config->get(
            'plugins.goosialize-google.enabled',
            true
        )
            && (bool) $config->get(
                'plugins.goosialize-google.consent.consumer_enabled',
                true
            );
    }

    private function dashboardEnabled(): bool
    {
        return (bool) $this->grav[
            'config'
        ]->get(
            'plugins.goosialize-google.enabled',
            true
        )
            && (bool) $this->grav[
                'config'
            ]->get(
                'plugins.goosialize-google.analytics.enabled',
                true
            );
    }

    private function dashboardAllowed(mixed $user): bool
    {
        return ReportingAuthorization::hasPermission($user, 'api.super')
            || (ReportingAuthorization::hasPermission($user, 'api.access')
                && ReportingAuthorization::hasPermission($user, self::PERMISSION));
    }
}
