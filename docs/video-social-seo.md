# Video & Social SEO (0.4.0 development candidate)

This feature does not index Instagram itself, scrape Instagram or collect Instagram metrics. Google Analytics only measures visits/events on your authorized property. Search Console Video type measures results in Google Video search for that verified property, not all video appearances in ordinary web search. URL Inspection reports Google's indexed version, not a live check, and does not request indexing.

## Admin2

- **Search Console → Video SEO & indexing diagnostics**: load video-type report for the chosen site/period, including clicks, impressions, CTR, position, top pages and queries. Inspect a URL inside the currently selected property.
- **Google Analytics → Social SEO — organic traffic**: request organic social acquisition grouped by session source, medium, campaign and manual ad content, filtered by configured hostname/country scope. Generate a UTM landing URL for an Instagram Reel. Use it where Instagram supports clickable links. Campaign attribution is not proof of a Reel view or its Google visibility.
- Empty responses mean no data returned, not a guaranteed lack of indexing or traffic. Errors remain separate from the main dashboard.

All requests reuse existing read-only service-account permissions; no new OAuth scope, Meta API or paid provider. The URL inspection endpoint validates the URL/property and is unavailable without Search Console authorization. Google's API quotas apply.

## Optional watch pages

In plugin configuration, enable **Video & Social SEO**, set the site's canonical HTTPS URL and register the individual public watch pages that actually display a video, one entry per route. Example (replace all illustrative URLs):

```yaml
video_seo:
  enabled: true
  base_url: 'https://example.com'
  entries:
    - public: true
      route: /videos/a-guide
      name: A guide to the product
      description: An original guide explaining how to use the product.
      thumbnail_url: 'https://example.com/media/guide-thumbnail.jpg'
      upload_date: '2026-12-30'
      content_url: 'https://example.com/media/guide.mp4'
      duration_seconds: 45
      instagram_reel_url: 'https://www.instagram.com/reel/EXAMPLE/'
```

Use a stable crawlable thumbnail and original video or actual embeddable player URL (not a Reel permalink in content_url or embed_url). A Reel permalink is provenance only. Use only material you have the right to publish. The plugin does not fetch or embed the video itself; the watch page must visibly contain the configured video URL and the video should be its primary content. Register each localized canonical route separately if supported by your site. The plugin never rewrites another plugin's schema or sitemap and skips detected existing VideoObject markup; verify rendered source after setup.

The public **/video-sitemap.xml** endpoint is separate from the regular sitemap; it does not submit to Google or modify robots.txt. Confirm that there is no existing route at that URL. Check that the normal site access, page visibility, canonical and robots settings agree with the explicit public approval. Never register protected content. Validate in Search Console and Rich Results Test before manually submitting the sitemap. Google does not guarantee ranking or indexing.

## Deployment

Disabled by default, backward-compatible with existing GA4 tracking and consent settings; no database migration. Verify on a non-production Grav 2 + Admin2 site, including multilingual routing, page access, sitemap XML, actual Google service-account responses and UI. Roll back by disabling video_seo or restoring the previous release.

Official references:
- https://developers.google.com/search/docs/appearance/video
- https://developers.google.com/search/docs/appearance/structured-data/video
- https://developers.google.com/webmaster-tools/v1/searchanalytics/query
- https://developers.google.com/webmaster-tools/v1/urlInspection.index/inspect
