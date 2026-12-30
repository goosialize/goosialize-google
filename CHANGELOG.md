# 0.4.0-rc.1 — Unreleased

- Video Search Console report and read-only indexed URL inspection.
- GA4 Organic Social acquisition by source, medium, campaign and content; UTM helper.
- Explicit public watch-page registry, VideoObject JSON-LD and standalone video sitemap (off by default).

# 0.3.3
## 2026-12-30

1. [](#improved)
    * Improve hover and keyboard-focus feedback for GA4 and Search Console chart toggles and report refresh buttons without changing reporting or button dimensions.
    * Allow explicitly configured reporting viewers to open Goosialize Google from the Admin2 landing page, without changing user permissions or tracking.
    * Apply a site-configured, exact hostname allowlist to all GA4 reporting packages, with an optional country selector and visible reporting scope.
    * Show ten GA4 Top pages at a time with an accessible Load more control.
    * Expand the permission-gated Admin2 overview with GA4 and Search Console KPIs, a country selector, visitor trends, traffic channels, and top pages/search queries. All reporting remains read-only.
    * Add a permission-gated Admin2 overview widget for reporting viewers, with read-only GA4 and Search Console totals and independent unavailable-report handling.
    * Keep dashboard metric cards and location rankings responsive, including at narrow widths.

2. [](#bugfix)
    * Query Top pages by page path alone to avoid duplicate rows caused by different page titles; report key events per event.
    * Do not change tracking, the GA4 property, or Search Console reporting.
    * Resolve Admin2 reporting permissions through Grav API's group-aware permission resolver.
    * Respect explicit account denials, disabled groups, and exact Super Admin grants.
    * Keep Analytics and Search Console read-only and preserve API-key scope and property restrictions.
    * Require Grav API 1.1.26 or newer.
    * Restore visitor map pins using GA4 country IDs and verified interior points in the bundled SVG coordinate system. Keep responsive country and city rankings, omit unknown country IDs and never infer individual visitor or city coordinates.
    * Update regression tests for current GA4 report metadata, trend payloads, and Admin2 integration.

## 0.3.2

### Documentation

- Completed production installation documentation.
- Added Google Cloud and service-account setup guidance.
- Added GA4 reporting and strict site-scope documentation.
- Added Search Console reporting and sitemap-status documentation.
- Added GA4 tracking and Goosialize Cookies consent guidance.
- Added security, privacy, upgrade and troubleshooting guides.
- Updated README to match the production feature set.

## 0.3.1

- Enforce configured GA4 property as the site scope for property discovery and reporting.
- Enforce configured Search Console property as the site scope for discovery, performance, and sitemap status.
- Reject requests for properties outside the configured site scope with `403 property_scope_forbidden`.
- Preserve multi-property discovery when no default property is configured.

## 0.3.0

- Added Google Search Console sitemap status integration.
- Added canonical sitemap consumption from Goosialize SEO.
- Added Search Console `sitemaps.list` support using the existing read-only scope.
- Added GA4 advanced tracking controls and runtime integration.
- Added production canonical/sitemap compatibility for multilingual sites.
- Hardened credential handling, API failure mapping, and release/runtime contracts.
- Preserved read-only Google Search Console behavior; sitemap submit/delete is not exposed.

## [Unreleased]

## [0.2.1] - 2026-08-18

### Changed

- Updated the product identity to **Goosialize Google — Tools & Integrations**.
- Kept the compact **Goosialize Google** label in Admin2 navigation.
- Updated English and Greek plugin identity labels.
- Updated README and installation documentation to reflect the current Google Analytics and Search Console modules.
- Clarified potential future integrations including Business Profile, Maps / Places, PageSpeed, Google Ads and YouTube Analytics.


## [0.2.0] - 2026-08-18

### Added

- Google Search Console integration alongside Google Analytics 4.
- Search Console property discovery for URL-prefix and `sc-domain:` properties.
- Search performance reporting for clicks, impressions, CTR and average position.
- Top queries, top pages, devices and countries reporting.
- Search Console Admin2 routes, configuration and dedicated read permission.
- Google Analytics / Search Console product switching.
- Shared 7, 30 and 90 day reporting periods.
- Component-owned Refresh behavior.
- Indeterminate loading progress indicator.
- English and Greek Search Console configuration labels.

### Changed

- Renamed the Admin2 page to Goosialize Google.
- Aligned dashboard UI with the supported Admin2 custom-page integration model.
- Removed inline visual styling in favor of Admin2 utility classes and tokens.
- Improved toolbar composition, typography, spacing and control alignment.
- Stabilized the Google HTTP dependency stack on Guzzle 7 and PSR-7 2.
- Extended service-account authentication to support product-specific OAuth scopes.

### Fixed

- Fixed dashboard Refresh behavior.
- Fixed Refresh alignment.
- Fixed Google HTTP runtime compatibility issues.
- Replaced the legacy loading panel with a compact progress indicator.

### Notes

- Search Console API must be enabled in the Google Cloud project.
- The configured service account must have access to the required Search Console properties.
- Loading indicator visual polish is deferred to a future version.

## [0.1.0]

### Added

- Initial Grav plugin foundation.
- Google Analytics 4 reporting foundation.
- Shared Google authentication infrastructure.
- Analytics property discovery and reporting dashboard.
- SQLite persistence foundation.
- Admin2 integration.
- English and Greek translation foundations.
