# Visitor locations map

The Admin2 map uses the original bundled MapSVG graphic, with its source
attribution retained. The source asset is unchanged:
admin-next/assets/world.svg (native dimensions 1009.6727 x 665.96301;
SHA-256 bd88701266cc1effb9cbdf95e18933ff5dd2abbb99e0ceb801506c9ad1c8f829).

The country report requests country and countryId (GA4 ISO 3166-1 alpha-2).
Each anchor is an interior point computed from the largest polygon of the
corresponding country SVG path and checked against the actual filled path.
Image and markers share one SVG viewBox with aspect ratio preserved.
Pins represent countries, not precise visitor or city coordinates.
Unknown country IDs remain eligible for rankings but are not plotted.
The same-origin basemap uses no external maps service, API key, tiles or
additional tracking request. Regenerate and validate the anchor table if
the SVG asset changes.
