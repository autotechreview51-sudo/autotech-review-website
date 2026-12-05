# Research scores maintenance

Research scores are equal averages of at least two independently published U.S. editorial ratings for the same model-year profile. They are separate from Rishi’s hands-on ratings. The initial release has 13 profiles and a 48-brand government directory with 2,995 configurations. This is not all models or all cars on sale. Canadian imported records currently cover 2026; U.S. records cover 2026–2027.

## Adding or refreshing a score

Edit `data/research-scores.json`. Open each original review and verify its visible model year, numerical editorial score, scale, market, body style and powertrain. Redirects to a current-model URL require rechecking the page title and scope. Record publisher, URL, score, outOf, checked date, year, profileId and market. Never substitute owner stars, brand reputation, a prior model year or generated estimates. Write original short context; link to the full review rather than copying its text or images.

At least two publishers must qualify. Sources over 180 days old stop contributing on the next build. Review freshness regularly; this is not automatic live research. Different source methods and tested trims are disclosed. An average is not a safety score, reliability prediction or Canadian trim rating. Advertising does not influence it.

For a new profile, add a conservative exact model/powertrain matcher in `dist/assets/score-engine.mjs`. Test exclusions for performance variants, hybrid/PHEV/EV differences, body styles and years. Canadian matches are explicitly labelled U.S. model references. Unmatched records stay unscored. No aggregateRating structured data is emitted.

## Government directory

Run `python scripts/import-research-directory.py` to download EPA and NRCan source records. The script validates before writing; failed downloads or invalid schemas must not erase the previous snapshot. Inspect the diff and market/year coverage before committing. NRCan resources may need their IDs updated when new releases appear; update the visible coverage statement and verification expectations at the same time. Preserve official source links, Open Government Licence attribution, and the disclaimer that this is not an official government publication. Count configurations, not unique car models. The normal site build never downloads or invents editorial scores.

## Build and check

Run `node scripts/build-publication.mjs`, `node scripts/verify-research-scores.mjs`, `node scripts/verify-research.mjs` and `python scripts/validate-publication.py`. Browser-check score filters, source disclosures, directory filters, empty results and pagination. The GitHub refresh workflow runs score safeguards before publishing generated output.

## Files

Data: `data/research-scores.json`, `data/research-directory.json`.
Rendering: `scripts/research-scores.mjs`.
Client UI and shared calculation: `dist/assets/research-scores.js`, `dist/assets/research-scores.css`, `dist/assets/score-engine.mjs`.

The assets under dist/assets are authored source files; do not delete them when rebuilding. AdSense settings are independent and remain approval-gated.
