# AutoTech Review publication

Public publication for https://www.autotechreview.ca, continuing the existing GitHub and Netlify project.

## Pages and discovery

Separate Long Videos and Shorts libraries, combined make/type/year/format filters, title search, date sorting, filtered “Surprise me” suggestions, vehicle and make collections, video companions, related coverage, a campaign enquiry form with email-draft fallback, printable media kit, Privacy and Transparency pages. Structured HTML and JSON-LD provide Organization, WebSite, Article, VideoObject, Vehicle, BreadcrumbList and ItemList metadata. URL and video sitemaps use the public canonical origin.

## Deployment

Netlify builds with `node scripts/update-youtube.mjs && node scripts/sync-publication.mjs && node scripts/update-thumbnails.mjs && node scripts/build-publication.mjs` and publishes `dist/`. Existing Netlify YouTube-feed functions are retained. The hourly GitHub content-refresh workflow reads all recent RSS entries, retains previously discovered videos, updates exact thumbnails and builds video companions, RSS and sitemaps. It commits only real changes. Known thumbnails are checked for artwork changes daily; new thumbnails are fetched on import. The homepage and libraries check `/api/youtube-feed` when opened, when a tab becomes visible, and every five minutes while visible. Netlify caches successful feeds for five minutes, with up to one minute of stale revalidation. New uploads link to YouTube until their companion pages have been built. YouTube feed publication and GitHub scheduling can delay discovery; this is not an instant-upload guarantee.

Pushing `main` deploys through the existing Netlify project. Legacy URLs use forced 301 redirects so they cannot shadow the canonical directory pages. The feed returns the saved catalogue if YouTube is temporarily unavailable.

## Content

Edit `data/publication.json` for curated coverage and vehicle classifications. The sync script imports new source-feed videos, attaches a vehicle only when the full curated model/trim and model year appear in the title, and avoids inventing scores or driving experiences. Explicit or curated makes, years and vehicle types generate filter choices; new makes also receive collection pages. Unknown details remain unclassified. A failed format probe keeps the previously confirmed format; an unconfirmed new upload receives a neutral video page and appears in the combined library until a later probe resolves it. Existing curated titles are preserved, while imported titles and source metadata follow changes on YouTube. Stable URLs are retained after renaming. Each thumbnail comes from its own YouTube video ID; `data/cover-provenance.json` records the exact source and file hash. New uploads never inherit another video's artwork. The media kit uses data/audience-snapshot.json with dated verified channel and 90-day analytics. Shorts, video-on-demand and whole-channel geography are distinguished. Refresh that snapshot only with newly verified reports.

## Checks

`python scripts/validate-publication.py` (requires lxml), `node scripts/verify-interactions.cjs`, `node scripts/verify-feed-fallback.mjs`, `node scripts/verify-auto-refresh.mjs`, `node scripts/verify-buyer-tools.cjs`, and `node --check dist/assets/publication.js` check local links, anchors, assets, metadata, schemas, sitemaps, redirects, public indexing guards, responsive source rules, filters, format separation, empty states, resets, menu behavior, email-draft encoding, click-to-load playback and feed outage recovery. Deployment also checks live routes and desktop browser filtering. Mobile layouts have source checks; a physical-device check remains useful.

No analytics, advertising, payments or visitor accounts are added. Campaign enquiries use Netlify Forms, with honeypot protection, validation, pending/success/error feedback and an email-draft fallback. Enable form detection and a notification to autotechreview51@gmail.com in the existing Netlify project; verify receipt before considering email delivery complete. Details remain in the form after a failed request. The privacy page explains submission handling.

## Operations

Workflow: `.github/workflows/refresh-youtube.yml`, cron `17 * * * *`, manual dispatch available. Refresh-code changes trigger a verification run too. Concurrent editor changes cause the bot to skip its commit and regenerate on the next run, rather than overwrite them. The updater keeps saved content on upstream failure. GitHub can disable scheduled workflows in public repositories after 60 days without repository activity; check the Actions tab if automatic checks stop. No YouTube API key, account login or Google account changes are required.

Search discovery now includes dedicated watch pages, a sitemap index, video and image sitemaps, format-specific media RSS, raster social previews and IndexNow publication notifications. Meaningful page hashes keep sitemap dates stable across unchanged builds. The notification scripts refuse private or foreign-origin publications and check the live version, page digests and host proof before submitting. A separate scheduled notifier retries unacknowledged URL changes even when the hourly refresh finds no new uploads; its accepted-publication receipt avoids repeating unchanged submissions. See [search notification recovery and operations](docs/search-notification-recovery.md) for dry runs, backfill and deployment diagnosis. See [reach and distribution](docs/reach-and-distribution.md) for Google verification, exact channel links and ready-to-use social copy. Google ownership verification still requires the owner's account.

## Automotive magazine experience

The homepage uses an editorial hero, curated review and Shorts shelves, interest links, a prominent tools section and a collapsible full catalogue. `scripts/experience.mjs` owns this composition; `dist/assets/experience.css` and `dist/assets/experience.js` are authored source assets retained by the existing build. The original feed integration still refreshes the lead and shelves.

My Garage (`/garage/`) stores up to 100 saved review links in this browser, with removal and cross-tab updates. Weekly car-tech questions rotate through four three-question sets on Mondays using the Toronto calendar. Results and a last-visit timestamp stay in local storage; there are no accounts or server submissions. The privacy page describes these records. Source validation covers all generated pages; desktop browser QA verified save, reload, remove, quiz answers, score and result persistence. Responsive CSS is source-checked; no physical-device check was performed.

## Written review notes

Edit `data/review-notes.json` for transcript-grounded verdicts, timestamp links, buying guidance and disclosures. The importer reapplies these notes after every refresh, and the browser feed preserves curated summaries. Avoid adding current prices, recall scope or new-product promises without verifying primary sources. The December 4 update covers CR-V/RAV4, X3/GLC, C300, GLC 300 and Camry XSE. Model aliases recognize vehicle type and make; comparison pages appear under every explicit year. Vehicle collections match the year attached to the model rather than assuming the first year applies to every car.
