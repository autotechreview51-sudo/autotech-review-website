import {newsShelf,watchPanel} from './newsroom.mjs';
export function experienceHome({subscribe,thumb,audience,number,scoreHome,researchShelf,feature,href,image,esc,date,thumbnailAttributes,grid,longs,shorts,sectionTitle,discovery,videos,buyerToolCards,guideCards}) {
return `<div class="experience-home">
<section class="atr-hero home-hero">
<picture><source media="(max-width:760px)" srcset="/assets/cars/hero-tall.webp" width="788" height="1000"><img src="/assets/cars/hero-wide.webp" width="1600" height="1101" alt="Rishi presenting a black 2027 Mercedes-Benz C300" fetchpriority="high"></picture>
<h1>Find the right car.<br>Know the real cost.</h1>
<div class="hero-dock glass"><div><p>I’m Rishi. I review cars from the Greater Toronto Area.</p>
<form class="model-search drive-search" role="search" action="/reviews/" method="get"><label class="model-field"><span class="sr-only">Search reviews by model or feature</span><input type="search" name="q" maxlength="120" placeholder="Try RAV4 or hybrid" required></label><button type="submit">Search</button></form></div>
<div class="hero-new" data-latest-format="long" data-limit="1"><h2 class="sr-only">Newest review</h2>${grid(longs.slice(0,1))}</div></div>
</section>
<div class="shell brief" aria-label="Featured stories" role="region"><div class="brief-slots">
<a href="/news/">Latest news →</a><a href="/rankings/2026/suvs/" hidden><b>Top 5</b>Which family SUV wins for everyday driving?</a>
<a href="${href(longs[0])}" hidden><b>New review</b>${esc(longs[0].title)}</a></div>
<div class="brief-btns" hidden><button type="button" aria-label="Previous feature">←</button><button type="button">Pause</button><button type="button" aria-label="Next feature">→</button></div></div>
<section class="shell atr-channel" aria-labelledby="follow-title" id="follow">
<div><strong>AutoTech Review with Rishi</strong>
<h2 id="follow-title">Which trim is worth paying for?</h2>
<p>Follow my reviews for Canadian pricing, side-by-side comparisons and the features I’d skip. Tell me which two cars you’re choosing between in the video comments.</p>
<a class="atr-join" href="${subscribe}" target="_blank" rel="noopener noreferrer">Subscribe on YouTube ↗</a>
<details><summary>Get video alerts or save this site</summary>
<p>For new videos, tap the bell after subscribing and choose All. Allow YouTube notifications on your phone.</p>
<p>To keep this site handy, open Share in iPhone Safari or the ⋮ menu in Android Chrome. Choose Add to Home Screen and confirm.</p></details></div>
<nav aria-label="Car buying shortcuts"><h3>Where are you in your search?</h3>
<a href="/rankings/2026/suvs/">See my top 5 SUVs for Canada</a>
<a href="/match/">Find two cars that fit my needs</a>
<a href="/compare/">Compare cars side by side</a>
<a href="/tools/buy-now-or-wait/">Should I buy now or wait?</a>
<a href="/garage/#my-news">Follow a model or brand</a>
<a href="/tools/price-alerts/">Track Canadian trim prices</a>
<a href="/news/this-week/">Read AutoTech Weekly</a></nav>
</section>
${newsShelf(esc,false)}
<!--top-five-->
<section class="latest-band"><div class="ambient" aria-hidden="true"><img src="${thumb(longs[1])}" width="640" height="360" alt=""><img width="640" height="360" alt=""></div><div class="shell section">${sectionTitle('','More reviews','/long-videos/','All full reviews')}<div data-latest-format="long" data-skip="1" data-limit="4">${grid(longs.slice(1,5),'lead-grid')}</div></div></section>
<section class="buyer-tools" aria-label="Buying tools"><div class="shell drive-actions"><a href="/match/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M3 15l2-7h14l2 7v5h-3v-2H6v2H3z M4 13h16 M7 15v1m10-1v1"/></svg><span><strong>Find my car</strong><small>Start with your budget</small></span></a><a href="#check-deal"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M5 2h14v20H5z M8 6h8v3H8z M8 13h1m3 0h1m3 0h1M8 17h1m3 0h1m3 0h1"/></svg><span><strong>Check my deal</strong><small>See the full loan cost</small></span></a><a href="/tools/buy-now-or-wait/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 .01 0M12 7v5l4 2"/></svg><span><strong>Buy now or wait?</strong><small>Find your break-even price</small></span></a><a href="/news/rebates/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 10-13h-8z"/></svg><span><strong>EV rebates</strong><small>Check eligibility</small></span></a></div></section>
<section class="shell trade-story" aria-labelledby="trade-title">
  <div>
    <h2 id="trade-title">The SUV dropped $400. Did you save money?</h2>
    <p>Last week the SUV was $30,000 and the dealer offered $15,000 for your car. Today the SUV is $29,600.</p>
    <details>
      <summary>Show today’s trade-in offer</summary>
      <p>Your trade is now worth <b>$14,200</b>. The $800 drop wipes out the discount, so you’d pay <b>$400 more</b> to switch cars.</p>
      <a href="/guides/compare-car-quotes/">Compare your own quotes</a>
    </details>
    <small>Example in CAD, before taxes, fees and financing. Assumes no balance owing on your trade.</small>
  </div>
  <div class="trade-graphic" aria-hidden="true">
    <span>You’d pay to switch</span>
    <div>Last week <b>$15,000</b></div><i></i>
    <div>Today <b class="trade-hidden">$?</b><b class="trade-answer">$15,400</b></div><i></i>
  </div>
</section>
<dialog id="check-deal" aria-labelledby="deal-title"><form method="dialog"><button aria-label="Close" class="deal-x">×</button></form>
<h2 id="deal-title">Check my deal</h2><p>See what a fixed-rate loan costs with and without optional extras. Your numbers stay on this page.</p>
<form id="quote-check"><label>Currency<select name="currency"><option>CAD</option><option>USD</option></select></label>
<label>Total incl. tax & fees<input required type="number" name="price" min="1" max="10000000" step="0.01" value=""></label><label>Add-ons in total incl. tax<input required type="number" name="extra" min="0" max="10000000" step="0.01" value="0"></label><label>Down payment + net trade<input required type="number" name="cash" min="0" max="10000000" step="0.01" value="0"></label><label>Annual interest (%)<input required type="number" name="rate" min="0" max="100" step="0.01" value=""></label><label>Loan months<input required type="number" name="term" min="1" max="120" step="1" value="60"></label>
<button>Calculate cost</button></form><output id="quote-result" aria-live="polite"></output>
<p>Use the final purchase price before down payment and trade. Assumes monthly payments, annual rate divided by 12 and no balloon payment. Estimates only. No market price rating.</p><a href="/tools/buy-now-or-wait/">Compare the cost of waiting →</a></dialog>

<section class="shell section research-home">${researchShelf}<a class="text-link" href="/research-scores/">Explore Research Scores</a></section>
<a class="rush-link shell" href="/play/rush/"><span><small>ARCADE &nbsp; / &nbsp; DAILY SPRINT</small><strong>Toronto Rush</strong>35 seconds. Three lanes. Can your friends beat your score?</span>
<svg viewBox="0 0 320 130" width="320" height="130" aria-hidden="true"><path fill="#0a1023" d="M0 95V50h21v12h12V28h24v36h38V39h25v18h21V20h26v40h30V35h18v35h60V45h45v85H0Z"/><path fill="#a6eaff" d="M75 0l3 35 8 4-7 5 5 41H65l7-41-8-5 8-4Z"/><path fill="#333652" d="M113 78h94l113 52H0Z"/><path stroke="#a1ecff" stroke-width="4" d="M114 79L4 130m202-51 110 51"/><path fill="#030817" stroke="#9ce4fc" d="M101 117v-24l12-7 14-19q33-6 66 0l14 19 12 7v24h-18v-6h-82v6Z"/><path fill="#394d6d" d="M120 85l10-15h60l10 15Z"/><path stroke="#ff355d" stroke-width="5" d="M106 95l37 4h34l37-4"/></svg><b>Race now →</b></a>
<section class="short-band"><div class="shell section">${sectionTitle('','Shorts','/shorts/','Watch all Shorts')}<div data-latest-format="short" data-limit="4">${grid(shorts.slice(0,4),'short-grid')}</div></div></section>

<section class="partner-band"><svg class="lug" viewBox="0 0 400 400" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M200 0a200 200 0 1 1 0 400a200 200 0 1 1 0-400zm0 47.6a152.4 152.4 0 1 0 0 304.8a152.4 152.4 0 1 0 0-304.8z"/><g fill="currentColor"><circle cx="200" cy="119" r="23.8"/><circle cx="277" cy="175" r="23.8"/><circle cx="247.6" cy="265.5" r="23.8"/><circle cx="152.4" cy="265.5" r="23.8"/><circle cx="123" cy="175" r="23.8"/></g></svg>
<div class="shell"><h2>Have a car or product worth reviewing?</h2><p>${number(audience.subscribers)} people subscribe on YouTube, and the channel has passed ${Math.floor(audience.lifetimeViews/1e6)} million lifetime views.</p><div class="actions"><a class="button" href="/partnerships/">Work with AutoTech Review</a><a href="/media-kit/">Read the media kit</a></div></div></section>
<div hidden>${discovery([]).replace('data-discovery','data-discovery data-feed-only')}</div>
</div>`;
}
export const garageBody = `<header class="page-intro shell"><span class="kicker">YOUR PERSONAL WATCHLIST</span><h1>My garage.</h1><p class="lede">Your news and saved reviews in one place. No sign-in required.</p></header><div class="shell" id="my-news">${watchPanel()}</div><section class="shell section garage-page"><h2>Saved reviews</h2><p class="storage-notice" data-storage-status role="status">Save a video anywhere in the library, then find it here. Clearing browser data removes saved reviews.</p><div data-garage-list><p>Your garage is ready for its first review.</p><a class="button" href="/long-videos/">Find a car to explore <span aria-hidden="true" class="atr-arrow"></span></a></div><p data-garage-feedback role="status" aria-live="polite"></p></section><section class="shell related-band"><h2>Make your next visit count.</h2><a class="text-link" href="/tools/fuel-cost-calculator/">Compare running costs</a><a class="text-link" href="/tools/test-drive-checklist/">Prepare your test drive</a></section>`;