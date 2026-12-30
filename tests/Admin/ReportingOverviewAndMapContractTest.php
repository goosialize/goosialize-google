<?php

declare(strict_types=1);

$root = dirname(__DIR__, 2);
$contracts = [
    'goosialize-google.php' => [
        'onApiDashboardWidgets',
        "ReportingAuthorization::hasPermission(\$user, 'api.super')",
        "ReportingAuthorization::hasPermission(\$user, 'api.access')",
        "'id' => \$googleHome ? 'goosialize-google.home' : 'goosialize-google.overview'",
        "in_array((string) \$user->username, \$landingUsers, true)",
        "'plugins.goosialize-google.dashboard_landing_users'",
        "'authorize' => self::PERMISSION",
    ],
    'classes/Admin/ReportingAuthorization.php' => [
        'instanceof UserInterface',
        "get('state', 'enabled')",
        'resolveExact($user, $permission)',
        'resolve($user, $permission)',
    ],
    'classes/Analytics/Reporting/ReportCatalog.php' => [
        "'countryId'",
    ],
    'admin-next/pages/goosialize-google.js' => [
        'WORLD_COUNTRY_ANCHORS',
        'row?.dimensions?.countryId',
        'Object.prototype.hasOwnProperty.call(WORLD_COUNTRY_ANCHORS, id)',
        'Country-level reference points',
        'visitorCountryMap(countryRows)',
    ],
    'admin-next/widgets/goosialize-google.js' => [
        "method:'GET'",
        "credentials:'same-origin'",
        "this.load('ga');this.load('sc');",
        'async load(source)',
        "errors.push(name)",
        'AbortController',
        'No authorized property',
        '@container (max-width: 340px)',
        'grid-template-columns:repeat(2,minmax(0,1fr))',
    ],
];

foreach ($contracts as $file => $needles) {
    $source = file_get_contents($root . '/' . $file);
    if ($source === false) {
        throw new RuntimeException('Cannot read ' . $file);
    }
    foreach ($needles as $needle) {
        if (!str_contains($source, $needle)) {
            throw new RuntimeException('Missing contract in ' . $file . ': ' . $needle);
        }
    }
}

echo "REPORTING_OVERVIEW_AND_MAP_CONTRACT=PASS\n";
