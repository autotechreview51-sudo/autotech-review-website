# Vehicle research and advertising

## Updating a car
Edit `data/vehicle-research.json`; the hourly feed refresh preserves this separate editorial data. Each summary points to its source video where available. Do not turn a preview, researched comparison or walkaround into a road-test claim. Pros and considerations must stay consistent with the source. New vehicles also need a catalogue record and matching videos before appearing in the research library.

The rating has five equally weighted categories: value, practicality, interior, technology and driving. All scores must be numeric from 0 through 10. Record evidence for each category, exact tested trim, market, assessment date and Rishi’s approval. Until every requirement is filled, the public overall score and category scores remain unscored. Missing scores are not zero and weights are not redistributed. Never copy a competitor’s rating. Do not populate scores from a transcript without an actual assessment and approval.

Build: `node scripts/build-publication.mjs`. Check: `node scripts/verify-research.mjs` and the existing verification scripts. The source module creates filters, comparison pages, alternatives and the rating methodology. With JavaScript unavailable, cars and their summaries remain accessible.

## AdSense activation still required
The website currently makes no ad-network requests and has no live ads. This is deliberate: the publisher ID and website approval are not available. Existing YouTube monetization does not automatically approve a website.

1. Use the existing AdSense account. Under Sites add `autotechreview.ca` (or expand an AdSense for YouTube account to website ads if prompted).
2. Supply the exact public publisher ID, `ca-pub-` followed by 16 digits, in `data/advertising.json`. The builder generates the account-verification meta tag and the corresponding Google seller line in `/ads.txt`. Verify against the exact line shown in the account. No guessed ID is shipped.
3. Publish and request Google’s site review. Record the actual approval state only after Google confirms it.
4. Before serving: configure the required privacy/consent messaging for the regions served, update the privacy page to reflect real processing, create responsive ad units, then integrate the supplied unit IDs with the reserved `data-ad-placement` containers. Start after the article verdict; keep advertisements distinguishable from editorial links and clear of video controls.
5. Update and test CSP against Google’s current ad and consent requirements; the current restrictive policy intentionally does not permit ad requests. Test consent choices, unfilled units, mobile layout, ad blocking and page performance. Never click your own live ads. Only then replace the serving guard and enable serving. The build fails if `servingEnabled` is toggled early.

Official references: https://support.google.com/adsense/answer/7584263 (connect/review); https://support.google.com/adsense/answer/9247020 (other products); https://support.google.com/adsense/answer/12171612 (ads.txt); https://support.google.com/adsense/answer/13554116 (consent).

`/advertise/` is live for direct sponsorship enquiries, linking the existing brief and working email fallback. It does not claim live inventory or website traffic figures. YouTube audience metrics are explicitly distinguished from website visitors. Do not insert a paid sponsor without a real agreement and assets; use clear disclosures and `rel="sponsored"` for paid outbound links.

## Remaining account work
Netlify form detection and recipient notification still require dashboard access; the email-brief fallback remains available. Search Console verification still needs owner access and its exact verification token. Submit `/sitemap-index.xml` after verification. None of these account steps is claimed complete by the source change.
