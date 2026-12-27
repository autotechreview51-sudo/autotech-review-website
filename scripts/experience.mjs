import {newsShelf,watchPanel} from './newsroom.mjs';
import {links} from './showroom.mjs';
export function experienceHome({scoreHome,researchShelf,feature,href,image,esc,date,thumbnailAttributes,grid,longs,shorts,sectionTitle,discovery,videos,buyerToolCards,guideCards}) {
return `<div class="experience-home">
<section class="atr-hero drive-front">
<div class="drive-stage"><img src="/assets/road/gle-1645.webp" width="1500" height="844" alt="Mercedes-Benz GLE 450" fetchpriority="high">
<div class="shell drive-copy"><div class="drive-tag">CAR BUYING GUIDE &nbsp; / &nbsp; CANADA + U.S.</div>
<h1>Find the right car.<br>Know the <em>real cost.</em></h1>
<p>Compare models, check a dealer quote and see when it pays to wait.</p>
<form class="model-search drive-search" role="search" action="/reviews/" method="get"><label class="model-field"><span class="sr-only">Search reviews by model or feature</span><input type="search" name="q" maxlength="120" placeholder="Try RAV4, CR-V or hybrid" required></label><button type="submit">Search</button></form>
<div class="drive-links"><a href="/play/">Play Arcade</a><a href="/news/">Latest news</a><a href="/news/recalls/">Check recalls</a><a href="/garage/#my-news">My news</a></div></div>
<a class="drive-photo" href="/vehicles/2027-mercedes-benz-gle-450/">Mercedes-Benz GLE 450 &nbsp; / &nbsp; View photos ↗</a></div>
<div class="shell drive-actions"><a href="/match/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M3 15l2-7h14l2 7v5h-3v-2H6v2H3z M4 13h16 M7 15v1m10-1v1"/></svg><span><strong>Find my car</strong><small>Start with your budget</small></span></a><a href="#check-deal"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M5 2h14v20H5z M8 6h8v3H8z M8 13h1m3 0h1m3 0h1M8 17h1m3 0h1m3 0h1"/></svg><span><strong>Check my deal</strong><small>See the full loan cost</small></span></a><a href="/tools/buy-now-or-wait/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 .01 0M12 7v5l4 2"/></svg><span><strong>Buy now or wait?</strong><small>Find your break-even price</small></span></a><a href="/news/rebates/"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 10-13h-8z"/></svg><span><strong>EV rebates</strong><small>Check eligibility</small></span></a></div></section>
<section class="shell trade-story" aria-labelledby="trade-title">
  <div>
    <strong class="trade-tag">DEALER QUOTE CHALLENGE · CAD</strong>
    <h2 id="trade-title">The SUV dropped $400.<br>Did you save money?</h2>
    <p>Last week the SUV was $30,000. The dealer offered $15,000 for your car. Today the SUV is $29,600.</p>
    <details>
      <summary>Reveal today’s trade-in offer</summary>
      <p>Your trade is now worth <b>$14,200</b>. The $800 drop wipes out the discount. You’d pay <b>$400 more</b> to switch cars.</p>
      <a href="/guides/compare-car-quotes/">Compare your own quotes →</a>
    </details>
    <small>Example before taxes, fees and financing. Assumes no balance owing on your trade.</small>
  </div>
  <div class="trade-graphic" aria-hidden="true">
    <svg viewBox="0 0 420 124" fill="none">
      <circle cx="312" cy="57" r="45" fill="#ffc857"/>
      <path d="M0 99L82 37L118 65L185 15L269 81L312 51L392 99" stroke="#718295" stroke-width="2"/>
      <path d="M0 100L88 61L140 88L234 48L349 89L420 58V109H0Z" fill="#354659"/>
      <path d="M0 111H420" stroke="#95a4b5" stroke-width="2"/>
      <g class="trade-car">
        <path d="M89 97V66L111 61L127 37H218L258 65L296 72L307 87V98Z" fill="#f5f7fb"/>
        <path d="M120 61L133 43H171V61ZM178 43H215L242 62H178Z" fill="#162333"/>
        <path d="M91 74H111M277 79H300" stroke="#ff7748" stroke-width="6"/>
        <path d="M121 94H275" stroke="#131c28" stroke-width="6"/>
        <g fill="#142032" stroke="#a9b7c6" stroke-width="5"><circle cx="133" cy="94" r="15"/><circle cx="264" cy="94" r="15"/></g>
      </g>
    </svg>
    <div>Last week <b>$15,000 gap</b></div><i></i>
    <div>Today <b class="trade-hidden">?</b><b class="trade-answer">$15,400 gap</b></div><i></i>
  </div>
</section>
<dialog id="check-deal" aria-labelledby="deal-title"><form method="dialog"><button aria-label="Close" class="deal-x">×</button></form>
<h2 id="deal-title">Check my deal</h2><p>See what a fixed-rate loan costs with and without optional extras. Your numbers stay on this page.</p>
<form id="quote-check"><label>Currency<select name="currency"><option>CAD</option><option>USD</option></select></label>
<label>Total incl. tax & fees<input required type="number" name="price" min="1" max="10000000" step="0.01" value=""></label><label>Add-ons in total incl. tax<input required type="number" name="extra" min="0" max="10000000" step="0.01" value="0"></label><label>Down payment + net trade<input required type="number" name="cash" min="0" max="10000000" step="0.01" value="0"></label><label>Annual interest (%)<input required type="number" name="rate" min="0" max="100" step="0.01" value=""></label><label>Loan months<input required type="number" name="term" min="1" max="120" step="1" value="60"></label>
<button>Calculate cost</button></form><output id="quote-result" aria-live="polite"></output>
<p>Use the final purchase price before down payment and trade. Assumes monthly payments, annual rate divided by 12 and no balloon payment. Estimates only. No market price rating.</p><a href="/tools/buy-now-or-wait/">Compare the cost of waiting →</a></dialog>
${newsShelf(esc)}
${links}
<section class="shell section research-home">${researchShelf}<a class="text-link" href="/research-scores/">Explore Research Scores <span aria-hidden="true" class="atr-arrow"></span></a></section>
<section class="shell section review-shelf">${sectionTitle('VIDEO','Latest reviews','/long-videos/','All full reviews <span aria-hidden="true" class="atr-arrow"></span>')}<div data-latest-format="long" data-limit="3">${grid(longs.slice(0,3))}</div></section>
<section class="short-band"><div class="shell section">${sectionTitle('SHORTS','Quick takes','/shorts/','Watch all Shorts <span aria-hidden="true" class="atr-arrow"></span>')}<div data-latest-format="short" data-limit="4">${grid(shorts.slice(0,4),'short-grid')}</div></div></section>
<section class="shell section">${sectionTitle('BEFORE YOU BUY','Buying guides','/guides/','Read the guides <span aria-hidden="true" class="atr-arrow"></span>')}${guideCards}</section>
<section class="shell section library-drawer"><details><summary><span><span class="kicker">LOOKING FOR SOMETHING SPECIFIC?</span><strong>Search the complete video library</strong></span><span aria-hidden="true">＋</span></summary>${discovery(videos)}</details></section>
</div>`;
}
export const garageBody = `<header class="page-intro shell"><span class="kicker">YOUR PERSONAL WATCHLIST</span><h1>My garage.</h1><p class="lede">Your news and saved reviews in one place. No sign-in required.</p></header><div class="shell" id="my-news">${watchPanel()}</div><section class="shell section garage-page"><h2>Saved reviews</h2><p class="storage-notice" data-storage-status role="status">Save a video anywhere in the library, then find it here. Clearing browser data removes saved reviews.</p><div data-garage-list><p>Your garage is ready for its first review.</p><a class="button" href="/long-videos/">Find a car to explore <span aria-hidden="true" class="atr-arrow"></span></a></div><p data-garage-feedback role="status" aria-live="polite"></p></section><section class="shell related-band"><h2>Make your next visit count.</h2><a class="text-link" href="/tools/fuel-cost-calculator/">Compare running costs</a><a class="text-link" href="/tools/test-drive-checklist/">Prepare your test drive</a></section>`;