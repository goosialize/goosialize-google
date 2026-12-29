<?php

declare(strict_types=1);

$root = dirname(__DIR__, 2);
$ui = file_get_contents($root . '/admin-next/pages/goosialize-google.js');
if ($ui === false) {
    throw new RuntimeException('Unable to read Search Console UI.');
}

foreach ([
    "this.product === 'search_console'",
    'goosialize-google-kpi-grid goosialize-google-search-kpi-grid',
    '.goosialize-google-country-map-svg',
    '.goosialize-google-geo-body',
] as $needle) {
    if (!str_contains($ui, $needle)) {
        throw new RuntimeException('Missing dashboard layout contract: ' . $needle);
    }
}

// Both products share an intrinsic, container-width-aware grid. It must
// fit even when the viewport is wide but the Admin2 sidebar limits space.
if (!preg_match(
    '/\\.goosialize-google-kpi-grid\\s*\\{[^}]*display:\\s*grid;[^}]*grid-template-columns:\\s*repeat\\(auto-fit,\\s*minmax\\(min\\(100%,\\s*205px\\),\\s*1fr\\)\\);/s',
    $ui
)) {
    throw new RuntimeException('Responsive shared KPI grid is missing.');
}
if (str_contains($ui, '.goosialize-google-kpi-grid.goosialize-google-search-kpi-grid')) {
    throw new RuntimeException('A fixed Search Console override would defeat the shared grid.');
}

echo "SEARCH_CONSOLE_KPI_GRID_REPAIR_CONTRACT=PASS\n";
