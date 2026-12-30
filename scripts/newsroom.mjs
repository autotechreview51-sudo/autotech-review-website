import fs from 'node:fs';
import path from 'node:path';
import {cover} from './headline.mjs';

const folder = new URL('../data/news/',import.meta.url);
const markets=['Canada','US','Canada & US'];
const regional=[
 {market:'Canada',slug:'canada',name:'Canadian car news',description:'New Canadian models, CAD pricing, incentives and ownership updates. Check the market, trim and delivery dates before making a decision.',language:'en-CA'},
 {market:'US',slug:'us',name:'U.S. car news',description:'New vehicles, USD pricing, ownership and technology updates verified for the United States. Check the state and model before acting.',language:'en-US'}
];
const reserved=new Set(['canada','us','rebates','family-suv-test','this-week','price-watch','recalls']);
const matchesMarket=(p,market)=>!market||p.market===market||p.market==='Canada & US';
const sharesMarket=(p,q)=>regional.some(r=>matchesMarket(p,r.market)&&matchesMarket(q,r.market));
const marketLabel=market=>market==='US'?'U.S.':market==='Canada & US'?'Canada & U.S.':market;
const regionNav=(esc,current='')=>`<nav class="clock-shortcuts" aria-label="News by market"><a href="/news/"${current==='/news/'?' aria-current="page"':''}>All news</a>${regional.map(r=>`<a href="/news/${r.slug}/"${current==='/news/'+r.slug+'/'?' aria-current="page"':''}>${esc(r.name)}</a>`).join('')}</nav>`;
export const freshNews=(items,now=Date.now())=>items.filter(p=>{const age=now-Date.parse(p.published);return age>=0&&age<48*3600000;}).slice(0,1000);
const posts = fs.readdirSync(folder).filter(f=>f.endsWith('.json')).map(file=>{
  const p=JSON.parse(fs.readFileSync(new URL(file,folder),'utf8'));
  const invalid = () => { throw Error('Invalid news record '+file); };
  if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)||file!==p.slug+'.json'||reserved.has(p.slug)) invalid();
  for(const k of ['title','category','market','summary','published','announced','source','url','related','cta']){
    if(typeof p[k]!=='string'||!p[k].trim())invalid();
  }
  if(!markets.includes(p.market))invalid();
  const link=new URL(p.url);
  if(link.protocol!=='https:'||link.username||link.password||!/^\/[a-z0-9-]+(\/[a-z0-9-]+)*\/$/.test(p.related))invalid();
  if(!Number.isFinite(Date.parse(p.published))||!Number.isFinite(Date.parse(p.announced))||p.announced>p.published.slice(0,10)||Date.parse(p.published)>Date.now())invalid();
  if(!Array.isArray(p.sections)||p.sections.length<2||!p.sections.every(s=>Array.isArray(s)&&s.length===2&&s.every(t=>typeof t==='string'&&t.trim())))invalid();
  const photoFields=['caption','photoAlt','photoWidth','photoHeight','photoSource','photoRights','photoKind','photoSocial'];
  if(p.photo!==undefined){
    if(typeof p.photo!=='string'||!/^\/assets\/(?:road|cars|news)\/[a-z0-9-]+\.(?:webp|jpg|jpeg)$/.test(p.photo)||typeof p.caption!=='string'||!p.caption.trim()||!fs.existsSync(new URL('../dist'+p.photo,import.meta.url)))invalid();
    // Preserve legacy road-photo records, but require a provenance trail and dimensions for new assets.
    const legacy=/^\/assets\/road\/[a-z0-9-]+\.webp$/.test(p.photo)&&photoFields.slice(1).every(k=>p[k]===undefined);
    if(!legacy){
      if(!['exact','context','illustration'].includes(p.photoKind)||typeof p.photoAlt!=='string'||!p.photoAlt.trim()||typeof p.photoRights!=='string'||!p.photoRights.trim()||typeof p.photoSocial!=='boolean'||(p.photoKind==='illustration'&&p.photoSocial))invalid();
      if(![p.photoWidth,p.photoHeight].every(n=>Number.isInteger(n)&&n>0&&n<=10000))invalid();
      if(typeof p.photoSource!=='string')invalid();
      const source=new URL(p.photoSource);
      if(source.protocol!=='https:'||source.username||source.password)invalid();
    }
  } else if(photoFields.some(k=>p[k]!==undefined))invalid();
  if(p.takeaway!==undefined&&(typeof p.takeaway!=='string'||!p.takeaway.trim()))invalid();
  return p;
}).sort((a,b)=>Date.parse(b.published)-Date.parse(a.published));
if (new Set(posts.map(p=>p.title.toLowerCase())).size!==posts.length) throw Error('Duplicate news title');
const route=p=>'/news/'+p.slug+'/';
const representativePhoto=p=>Boolean(p.photo&&p.photoKind!=='illustration');
const socialPhoto=p=>representativePhoto(p)&&p.photoSocial!==false;
export const newsPhotoEntries=(origin)=>posts.filter(representativePhoto).map(p=>({url:origin+route(p),image:origin+p.photo}));
let visualOut,headlineVisuals=new Map();
export function prepareNewsVisuals(out){
 if(visualOut===out)return;
 visualOut=out;
 headlineVisuals=new Map(posts.filter(p=>!p.photo).map(p=>[p.slug,cover(out,p.title,'AUTOTECH REVIEW / '+marketLabel(p.market).toUpperCase())]));
}
export function relatedNewsFor(url,esc){
 const matches=posts.filter(p=>p.related===url).slice(0,3);
 if(!matches.length||url.startsWith('/news/'))return '';
 return `<section class="shell press-block"><div class="press-heading"><h2>Related car news</h2><a href="/news/">All news →</a></div>${cards(matches,esc)}</section>`;
}
function moreStories(p){
 const score=q=>(sharesMarket(p,q)?4:0)+(q.category===p.category?3:0)+(q.related===p.related?2:0);
 return posts.filter(q=>q!==p).sort((a,b)=>score(b)-score(a)||Date.parse(b.published)-Date.parse(a.published)).slice(0,3);
}
const date=d=>new Date(d).toLocaleDateString('en-CA',{timeZone:d.length===10?'UTC':'America/Toronto',month:'short',day:'numeric',year:'numeric'});
const readerChecks={
  "2027-cadillac-lyriq-onstar-ai-us-rollout": "Ask the dealer to show OnStar AI working on the LYRIQ you’ll take home before you add a paid plan.",
  "2027-camry-xle-vs-xse-canada": "Price winter tires for both trims. A difference of more than C$105 could change which Camry costs less.",
  "2027-civic-sport-l-vs-hybrid-canada": "Keeping the Civic for three years? At 9,000 km a year, the hybrid would save about C$864 in fuel at C$1.60/L. That leaves C$436 of the price gap.",
  "2027-geely-e5-canada-test-drive-dates": "If your lease is ending, ask for a confirmed delivery date before giving up your backup car.",
  "2027-mini-countryman-canada-boxing-week-credit-december-2026": "Ask for the handover date in writing. A deposit alone won’t secure the Boxing Week credit.",
  "2027-rav4-canada-price-charging": "If C$40,000 is your ceiling, Toyota’s estimate for the LE already puts you C$2,538 over budget before tax.",
  "android-auto-gemini-personal-intelligence": "Unplug your phone and disconnect wireless Android Auto. Can the car still do the task you’re paying extra for?",
  "canada-2027-business-mileage-allowance-rates": "Ask payroll which rate applies after 5,000 business kilometres. Using the first rate all year could inflate your estimate.",
  "canada-used-car-asking-prices-trade-in-december-2026": "Subtract the trade-in offer from the replacement price on each quote. A cheaper listing can still leave you paying more.",
  "us-december-2026-new-car-payments-60-vs-84-months": "Multiply each monthly payment by the number of payments. Compare those totals before accepting two extra years of debt.",
  "us-gas-prices-vs-public-ev-charging-december-2026": "Check your charging stops. In this example, above about US$0.447 per kWh the gas car costs less to fuel."
};
function decision(p,esc){
 const check=p.takeaway||readerChecks[p.slug];
 return `<aside class="atr-decision"><strong>${check?'What to check today':'Your next step'}</strong>${check?esc(check):''}<a href="${esc(p.related)}">${esc(p.cta)} →</a></aside>`;
}
// Monday through Sunday in Toronto. One stable RSS item per completed week.
export function weeklyDigest(items,now,origin,esc){
 const day=t=>new Date(new Date(t).toLocaleDateString('sv-SE',{timeZone:'America/Toronto'})+'T00:00:00Z');
 const monday=t=>{const d=day(t);d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return d.toISOString().slice(0,10)};
 const current=monday(now),groups=new Map();
 for(const p of items){
  const key=monday(p.published);
  if(key>=current)continue;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(p);
 }
 const link=origin+'/news/this-week/';
 return '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>AutoTech Weekly</title><link>'+link+'</link><description>Car buying news from Canada and the U.S.</description><language>en-ca</language>'+
 [...groups].slice(0,8).map(([key,stories])=>{
  const picks=stories.slice().sort((a,b)=>Number(a.market==='US')-Number(b.market==='US')).slice(0,5);
  const body=picks.map(p=>`<p><a href="${origin+route(p)}">${esc(p.title)}</a> · ${esc(marketLabel(p.market))} · ${date(p.published)}<br>${esc(p.summary)}</p>`).join('');
  return `<item><guid isPermaLink="false">autotech-week-${key}</guid><title>Week of ${date(key)} — ${esc(picks[0].title)}</title><link>${origin+route(picks[0])}</link><description>${esc(body)}</description></item>`;
 }).join('')+'</channel></rss>';
}
function art(p,esc,article=false){
 const src=p.photo||headlineVisuals.get(p.slug);
 if(!src)throw Error('News visuals not prepared: '+p.slug);
 const caption=p.photo?p.caption:'AutoTech Review headline graphic · verified vehicle photo unavailable';
 const alt=p.photo?(p.photoAlt||caption):'AutoTech Review headline graphic: '+p.title;
 const width=p.photo?(p.photoWidth||1500):1200,height=p.photo?(p.photoHeight||844):630;
 const link=article&&p.photoSource?` · <a href="${esc(p.photoSource)}">Photo source</a>`:'';
 return `<figure class="press-photo ${p.photo?'news-photo':'news-headline-art'}"><img ${article?'fetchpriority="high"':'loading="lazy"'} width="${width}" height="${height}" src="${esc(src)}" alt="${esc(alt)}"><figcaption>${esc(caption)}${link}</figcaption></figure>`;
}
function cards(items,esc){
 return '<div class="press-grid">'+items.map(p=>`<a class="press-card" data-market="${esc(p.market)}" data-topic="${esc(p.category)}" href="${route(p)}">${art(p,esc)}<span>${esc(p.category)} · ${esc(p.market)}</span><h2>${esc(p.title)}</h2><p>${esc(p.summary)}</p><time datetime="${esc(p.published)}">Published ${date(p.published)}</time></a>`).join('')+'</div>';
}
export const watchPanel=()=>`<section hidden class="reader-watch" aria-label="Personal news" data-watch>
<div class="watch-top"><div><span class="kicker">MY NEWS</span><h2>Follow what matters to you</h2></div><a href="/news/#news-alerts">Get alerts ↗</a></div>
<p>Save a model, brand or topic. Come back here for matching stories. Saved in this browser only.</p>
<form><label><span class="sr-only">Model, brand or topic</span><input placeholder="Try RAV4, Kia or hybrid" maxlength="40" required></label><button>Follow</button></form>
<div class="watch-tags"></div><p role="status"></p><div class="watch-results"></div>
<button type="button" hidden class="watch-read">Mark these stories as read</button>
<template>${JSON.stringify(posts.slice(0,100).map(p=>[route(p),p.title,p.market,p.category,p.summary,date(p.published)])).replaceAll('&','&amp;').replaceAll('<','&lt;')}</template></section>`;
export const recentForRankings=esc=>'<section class="press-block"><h2>Latest car news</h2>'+cards(posts.filter(p=>p.market.includes('Canada')).slice(0,3),esc)+'<a class="text-link" href="/news/">All Canadian and U.S. stories →</a></section>';
// Reserve space for recent Canadian decisions without changing the feed or publication dates.
export function buyerPicks(items,now=Date.now()){
 const available=items.filter(p=>Date.parse(p.published)<=now);
 const local=available.filter(p=>p.market!=='US' && now-Date.parse(p.published)<7*86400000);
 const lead=local.slice(0,2);
 return [...lead,...available.filter(p=>!lead.includes(p))].slice(0,3);
}
const buyingLinks=`<nav class="ed-nav" aria-label="Canadian buying guides"><a href="/guides/is-a-higher-trim-worth-it/">Is a C$3,000 upgrade worth it?</a><a href="/rankings/2027/family-suvs/">Top family SUVs for 2027</a><a href="/tools/fuel-cost-calculator/">Compare fuel costs</a><a href="/guides/zero-percent-financing-canada/">Is 0% financing worth it?</a></nav>`;
export const newsShelf=(esc,panel=true)=>`<section class="shell press-block"><div class="press-heading"><h2>Car news for buyers</h2><a href="/news/">All stories →</a></div>${cards(buyerPicks(posts),esc)}${buyingLinks}${panel?watchPanel():''}</section>`;
export function newsroom({page,esc,origin,org,out,privateSite,routes,now=Date.now()}){
 prepareNewsVisuals(out);
 const directory=JSON.stringify(posts.map(p=>[p.title,p.market,route(p)])).replaceAll('&','&amp;').replaceAll('<','&lt;');
 page('/tools/buy-now-or-wait/','Buy now or wait? Car price calculator','Compare your car quote, rebates and waiting costs in Canada or the US. Find the price that makes waiting worthwhile.',`<article class="shell timing">
<div class="clock-heading"><div><span class="kicker">BUYING TOOLS / CANADA + U.S.</span><h1>Buy now or wait?</h1><p>Find the price that would make waiting worth it. Use a dealer quote for any car, new or used.</p></div><figure><img src="/assets/road/gle-1645.webp" alt="Mercedes-Benz GLE 450 from the front" width="1500" height="844"><figcaption>Mercedes-Benz GLE 450 · AutoTech Review</figcaption></figure></div>
<form id="timing" class="clock-layout">
<div class="clock-inputs"><h2>1. Your next car</h2>
<label>Market<select name="country"><option value="CA">Canada · CAD</option><option value="US">United States · USD</option></select></label>
<label>Model or keyword (optional)<input name="vehicle" type="search" list="car-options" maxlength="80" placeholder="Try RAV4 or enter your own"><datalist id="car-options"></datalist></label>
<p>Suggestions come from our vehicle directory. You can enter any model.</p>
<h2>2. Compare the quotes</h2><p>Use the same trim and currency. Include tax and fees, before trade-in and down payment. If the rebate is already in your quote, leave its box at zero.</p>
<label>Today’s total before rebates ($)<input type="number" name="today" required min="0.01" max="10000000" step="0.01" inputmode="decimal" placeholder="e.g. 42000"></label>
<label>Confirmed rebate today ($)<input type="number" name="nowRebate" value="0" min="0" max="10000000" step="0.01" inputmode="decimal"></label>
<label>Months to wait<input type="number" name="months" required min="1" max="60" value="3" inputmode="numeric"></label>
<label>Extra cost per month to wait ($)<input type="number" name="cost" required min="0" max="100000" step="0.01" inputmode="decimal" placeholder="e.g. 150"></label>
<p>Use only extra expenses such as a lease extension or repairs, after subtracting costs you avoid by waiting. Enter 0 if none.</p>
<label>Later total before rebates ($) · optional<input name="later" type="number" min="0.01" max="10000000" step="0.01" inputmode="decimal" placeholder="Leave blank for a target price"></label>
<label>Confirmed rebate later ($)<input type="number" name="futureRebate" value="0" min="0" max="10000000" step="0.01" inputmode="decimal"></label>
<div class="clock-actions"><button class="button">Compare costs</button><button type="reset">Reset</button></div></div>
<div><section class="clock-result" aria-live="polite" tabindex="-1"><span>YOUR BREAK-EVEN PRICE</span><h2>How low would the price need to go?</h2><p>Enter today’s total and the cost of waiting to see your target.</p></section>
<div class="clock-links"><a href="/news/rebates/">Check rebate rules →</a><a href="/guides/compare-car-quotes/">Read a dealer quote →</a><a href="/tools/ownership/">Check five-year costs →</a></div>
<h2>What could change your decision?</h2><p>This compares purchase costs only. It doesn’t forecast prices or calculate loan interest, resale value or the risk of losing a particular car. Compare financing terms and confirm delivery before committing.</p>
<div id="timing-news"></div><a class="text-link" href="/garage/#my-news">Follow a model in My News →</a></div></form>
<noscript>Subtract today’s rebate and the total extra cost of waiting from today’s quote. Add any confirmed later rebate. That’s the future quote that would leave you even.</noscript>
<section class="clock-example"><h2>Would a $1,000 discount be worth three months?</h2><p>Suppose the car costs $42,000 now. Waiting three months costs an extra $150 a month, or $450. With no rebates, a later quote of $41,550 breaks even. A $41,000 quote saves $550 after waiting costs.</p><p>Now suppose a $2,000 rebate is available only today. The same $41,000 offer would leave you paying $1,450 more by waiting.</p></section></article><template id="timing-data">${directory}</template>`,{active:'/tools/',previewImage:origin+'/assets/road/gle-1645.webp'});
 page('/news/rebates/','EV rebates in Canada and the US','Check federal rules, Québec registration dates and US state incentives before comparing quotes.',`<article class="shell press-story">
<a href="/news/">← All news</a><span class="kicker">INCENTIVE GUIDE / CANADA + U.S.</span><h1>Which rebates belong in your car quote?</h1>
<p class="lede">A December order and a January delivery can count differently. Before signing, ask which date sets the incentive and who gets paid.</p>
<address>AutoTech Review desk · Rules checked December 23, 2026 · Government sources below</address>
<h2>Canada · Will waiting until January cost you $5,000?</h2>
<p>Crossing into 2027 alone won’t lower the federal maximum under Transport Canada’s published EVAP schedule. For 2026 and 2027, eligible new battery-electric and hydrogen fuel-cell vehicles qualify for up to C$5,000. The plug-in hybrid maximum is C$2,500. A conventional hybrid doesn’t qualify.</p>
<p>Ask the dealer when they’ll submit your eligibility assessment. That year determines the rate. For leases, the minimum term is 12 months. Terms below 48 months get a prorated amount. Funding and transaction eligibility still matter.</p>
<p><a href="https://tc.canada.ca/en/road-transportation/innovative-technologies/electric-vehicles/electric-vehicle-affordability-program/overview">Transport Canada · Rates and timing ↗</a> · <a href="https://tc.canada.ca/en/road-transportation/innovative-technologies/electric-vehicles/electric-vehicle-affordability-program/vehicle-list">Check the vehicle list ↗</a></p>
<h2>Québec · Check registration and MSRP</h2><p>Québec uses the date the car is registered in your name. For 2027, the province lists up to C$2,000 for an eligible new fully electric car. Additional help of up to C$1,000 applies to eligible new all-electric vehicles below C$40,000 MSRP registered from January 1, 2027 through December 31, 2030. Exactly C$40,000 misses the extra amount. Check the exact trim and lease term.</p>
<p><a href="https://www.quebec.ca/en/transports/electric-transportation/financial-assistance-electric-vehicle/new-vehicle/amount-financial-assistance">Québec · Roulez vert amounts and eligibility ↗</a></p>
<h2>United States · Check the acquisition date</h2><p>The IRS says the federal new and previously owned clean vehicle credits ended for vehicles acquired after September 30, 2025. If you’re buying now, leave those credits out. A state incentive, utility rebate or dealer discount needs its own written terms.</p>
<p><a href="https://www.irs.gov/clean-vehicle-tax-credits">IRS · Federal credit rules ↗</a> · <a href="https://afdc.energy.gov/laws/state">Find incentives by state ↗</a></p>
<h2>Ask for two numbers</h2><p>Get the final amount due with and without the incentive. Confirm whether it comes off at the dealership or requires a later application. Check that two offers can be combined before adding them together.</p>
<a class="button" href="/tools/buy-now-or-wait/">Compare buying now with waiting</a><p class="press-info">AI-assisted guide to selected programs. Rules and funding can change. Verify eligibility before signing. <a href="/transparency/">Editorial standards</a></p></article>`,{active:'/news/'});
 page('/news/family-suv-test/','Will an SUV fit your family? Three dealership checks','A photo guide for comparing back seats, luggage space and phone controls before buying.',`<article class="shell press-story"><a href="/news/">← All news</a><div class="kicker">BUYING GUIDE / FAMILY CARS</div><h1>Will the SUV fit your family? Bring three things to the dealer</h1><p class="lede">A big cargo number won’t tell you if your stroller fits with the grocery bags. Take your everyday gear and spend ten minutes with the car parked.</p><address>AutoTech Review desk · Photography by AutoTech Review · Mercedes-Benz GLE 450 shown for illustration</address>
<figure class="press-photo"><img width="1500" height="844" src="/assets/road/gle-1654.webp" alt="GLE 450 rear seats"><figcaption>Start in the second row with the front seat set for the driver.</figcaption></figure>
<h2>1. Your usual passenger</h2><p>Set the driver’s seat first. Have your passenger sit behind you and try getting out again with the door only halfway open. That’s closer to a crowded parking space than a wide-open showroom.</p>
<figure class="press-photo"><img loading="lazy" width="1500" height="844" src="/assets/road/gle-1657.webp" alt="Rear view of the GLE 450"><figcaption>The height of the liftgate matters in a low garage.</figcaption></figure>
<h2>2. Your stroller or largest bag</h2><p>Keep every seat you normally use upright. Load the stroller, then add two grocery bags. Note whether you had to remove a wheel or fold a seat. Repeat in the cheaper SUV before paying for more space.</p>
<figure class="press-photo"><img loading="lazy" width="1500" height="844" src="/assets/road/gle-1651.webp" alt="GLE 450 dashboard and controls"><figcaption>Try the controls on the exact trim you’re considering.</figcaption></figure>
<h2>3. Your phone</h2><p>With the car parked, connect your phone, load a familiar destination and switch back to the climate controls. Remove your pairing and saved destination before leaving.</p>
<h2>What’s worth paying for?</h2><p>Write down the one task each car made easier. If both pass all three checks, ask for itemized quotes on each and compare the difference.</p><a class="button" href="/tools/buy-now-or-wait/">Compare timing and price</a><p><a href="/vehicles/2027-mercedes-benz-gle-450/">See the full GLE photo gallery →</a></p></article>`,{active:'/news/',previewImage:origin+'/assets/road/gle-1654.webp'});
 page('/guides/is-a-higher-trim-worth-it/','Is a higher trim worth C$3,000? A five-year test','Compare the price of an upgrade with how often you’ll use it. Try two everyday tasks in both cars before you sign.',`<article class="shell press-story"><a href="/guides/">← Buying guides</a>
<div class="kicker">CANADA / THE REAL PRICE</div>
<h1>Would you pay C$12 every time you used that SUV upgrade?</h1>
<p class="lede">You went in for a power liftgate. The dealer showed you a package with bigger wheels, a different screen and a C$3,000 price jump. If the liftgate is the only thing you want, how often will you actually use it?</p>
<address>AutoTech Review desk · Original photography by AutoTech Review · Illustrative Canadian example</address>
<figure class="press-photo"><img fetchpriority="high" width="1500" height="844" src="/assets/road/gle-1657.webp" alt="Rear of a 2027 Mercedes-Benz GLE 450"><figcaption>2027 Mercedes-Benz GLE 450, photographed by AutoTech Review. The hypothetical package and prices below do not describe this vehicle.</figcaption></figure>
<h2>Same package, two different answers</h2>
<p>Imagine two quotes for the same SUV with the same engine. The lower trim is C$40,000 and the higher one is C$43,000. Over five years, the C$3,000 difference works out to C$50 a month before borrowing costs.</p>
<ul><li><strong>One big grocery run a week.</strong> At 50 trips a year, that’s 250 trips in five years. You’re paying C$12 per trip for the convenience.</li><li><strong>A stroller in and out every weekday.</strong> Five trips a week for 50 weeks a year gives you 1,250 trips. The same upgrade works out to C$2.40 per trip.</li></ul>
<p>Count a round trip once. These figures assign the entire premium to one feature and exclude tax, fees, financing, running costs and resale. If you want several extras, judge them together. Don’t charge each one the full C$3,000.</p>
<h2>Try the cheaper trim first</h2>
<p>Bring the bag you usually carry and park both vehicles in the same spot. With the keys where you normally keep them, open the hatch, load the bag and close the hatch. Did you have to put anything on the ground? That’s the moment you’re paying to avoid.</p>
<figure class="press-photo"><img loading="lazy" width="1500" height="844" src="/assets/road/gle-1651.webp" alt="Dashboard and centre controls of a Mercedes-Benz GLE 450"><figcaption>2027 Mercedes-Benz GLE 450 interior. Photo by AutoTech Review. Try a task you repeat on every drive before paying for a different screen.</figcaption></figure>
<h2>What else would you miss?</h2>
<p>While parked, set a destination and then change the fan speed. Repeat on the other trim. If both feel equally easy, cross the screen off your reasons to spend more. If the lower trim already solves your daily problem, keep the money.</p>
<h2>Ask for the cheapest way to get the feature</h2>
<p>“Can you show me the least expensive configuration with that feature, and the total price difference with the same fees, down payment and loan term?”</p>
<p>Divide that difference by the number of trips you expect to use it for before selling. If you’re unsure, count actual uses for a week before signing.</p>
<a class="button" href="/guides/compare-car-quotes/">Compare two dealer quotes</a>
<p><a href="/news/family-suv-test/">Check stroller and rear-seat fit</a> · <a href="/rankings/2027/family-suvs/">Compare family SUVs</a> · <a href="/vehicles/2027-mercedes-benz-gle-450/">View the original GLE gallery</a></p></article>`,{active:'/guides/',language:'en-CA',breadcrumb:[['Guides','/guides/'],['Trim upgrade test','/guides/is-a-higher-trim-worth-it/']]});
 const resources=`<div class="clock-shortcuts"><a href="/tools/buy-now-or-wait/">Buy now or wait?</a><a href="/news/rebates/">EV rebates</a><a href="/news/family-suv-test/">Family SUV photo guide</a></div><details class="atr-follow" id="news-alerts"><summary>Get news alerts and AutoTech Weekly</summary><p><a href="https://www.google.com/preferences/favorites?q=autotechreview.ca">Find us in Google Favorites ↗</a> to see more of our coverage in Search where available.</p><p>For phone alerts, copy a feed into an RSS reader that supports notifications. Turn on alerts for that feed in your reader.</p>${[["Canada","canada"],["U.S.","us"],["All stories","feed"],["AutoTech Weekly","weekly"]].map(([label,file])=>`<div><a href="/news/${file}.xml">${label} RSS</a><button type="button" hidden data-feed-copy>Copy ${label} feed</button></div>`).join("")}<small role="status"></small></details><aside class="press-links"><a href="/news/feed.xml">Follow via RSS</a><a href="/news/recalls/">Check recalls</a><a href="/news/price-watch/">Price watch</a><a href="/news/this-week/">This week</a><a href="/transparency/">Editorial standards</a></aside>`;
 const publish=(url,title,desc,body,options={})=>page(url,title,desc,`<section class="shell press-block"><span class="kicker">AUTOTECH REVIEW / NEWS</span><h1>${esc(title)}</h1><p class="lede">${esc(desc)}</p>${regionNav(esc,url)}${resources}${body}</section>`,{active:'/news/',pageType:'CollectionPage',...options});
 const itemList=items=>({'@type':'ItemList',itemListElement:items.map((p,i)=>({'@type':'ListItem',position:i+1,url:origin+route(p),name:p.title}))});
 const topics=[...new Set(posts.map(p=>p.category))];
 publish('/news/','Car news, pricing and technology for Canada and the U.S.','Compare new models, prices and software updates for Canada and the U.S.',`${buyingLinks}<div class="press-heading"><h2>Latest stories</h2></div><div class="atr-filters"><label>Market<select id="atr-market"><option value="">All markets</option><option>Canada</option><option value="US">United States</option></select></label><label>Topic <select id="press-filter"><option value="">All topics</option>${topics.map(x=>`<option>${esc(x)}</option>`).join('')}</select></label><label>Search news<input type="search" id="atr-search" placeholder="Try Honda or charging"></label><button type="button" id="atr-clear">Reset</button></div><p role="status" id="atr-count"></p>${cards(posts,esc)}${watchPanel()}<a class="press-card" href="/news/family-suv-test/"><img class="news-art" loading="lazy" width="1500" height="844" src="/assets/road/gle-1654.webp" alt="GLE rear seats"><span>PHOTO GUIDE</span><h2>Will the SUV fit your family? Three things to bring to the dealer →</h2></a><p class="press-info">The AutoTech Review desk uses AI to prepare summaries from linked sources. Announcements are separate from hands-on reviews. Send corrections to <a href="mailto:autotechreview51@gmail.com">autotechreview51@gmail.com</a>.</p>`,{newsFeed:"all",schema:posts.length?[itemList(posts)]:[]});
 for(const r of regional){
  const items=posts.filter(p=>matchesMarket(p,r.market));
  const url='/news/'+r.slug+'/';
  publish(url,r.name,r.description,`<div class="press-heading"><h2>Latest ${esc(marketLabel(r.market))} stories</h2><a href="/news/${r.slug}.xml">Subscribe to RSS →</a></div>${items.length?cards(items,esc):'<p>No published stories for this market yet.</p>'}<p class="press-info"><a href="/news/">All North American coverage</a> · <a href="/transparency/#newsroom">How we cover automotive news</a></p>`,{language:r.language,newsFeed:r.slug,schema:items.length?[itemList(items)]:[],breadcrumb:[['News','/news/'],[r.name,url]]});
 }
 const week=posts.filter(p=>now-Date.parse(p.published)>=0&&now-Date.parse(p.published)<7*86400000);
 publish('/news/this-week/','AutoTech Weekly','Read the past seven days here. For up to five stories from each completed week, open Get news alerts and copy the AutoTech Weekly feed.',week.length?cards(week,esc):'<a href="/news/">Catch up on earlier stories →</a>');
 publish('/news/price-watch/','Price watch','Manufacturer announcements and trim comparisons. Check the date and market before using a price.',cards(posts.filter(p=>['New cars','Prices'].includes(p.category)),esc));
 publish('/news/recalls/','Vehicle recall centre','Use the manufacturer or regulator lookup for your exact vehicle. Keep your VIN on the official site.',`<div class="press-grid"><a class="press-card" href="https://tc.canada.ca/en/road-transportation/defects-recalls-vehicles-tires-child-car-seats/find-vehicle-tire-child-car-seat-manufacturer"><span>Canada</span><h2>Find your manufacturer</h2><p>Open the Transport Canada directory to find the recall lookup for your brand.</p></a><a class="press-card" href="https://www.nhtsa.gov/recalls"><span>United States</span><h2>Check a US vehicle</h2><p>Use the official NHTSA recall search.</p></a></div>`+cards(posts.filter(p=>p.category==='Recalls'),esc));
 for(const p of posts){
  const url=route(p);
  if(!routes.includes(p.related))throw Error('Missing related page '+p.related);
  const schema={'@type':'NewsArticle','@id':origin+url+'#article',...(representativePhoto(p)?{image:origin+p.photo}:{}),headline:p.title,description:p.summary,datePublished:p.published,author:{'@type':'Organization','@id':origin+'/transparency/#newsroom',name:'AutoTech Review desk',url:origin+'/transparency/#newsroom'},publisher:org,mainEntityOfPage:{'@id':origin+url+'#webpage'},inLanguage:p.market==='US'?'en-US':'en-CA',articleSection:p.category,citation:p.url};
  page(url,p.title,p.summary,`<article class="shell press-story"><a href="/news/">← All news</a><div class="kicker">${esc(p.category)} / ${esc(p.market)}</div><h1>${esc(p.title)}</h1><p class="lede">${esc(p.summary)}</p><address><a href="/transparency/#newsroom">AutoTech Review desk</a> · Published <time datetime="${esc(p.published)}">${date(p.published)}</time> · Announced ${date(p.announced)} by <a href="${esc(p.url)}">${esc(p.source)}</a></address>${art(p,esc,true)}<button class="button" type="button" data-share-story hidden>Share story</button>
  ${decision(p,esc)}
  ${p.market==='Canada'&&['Prices','New cars'].includes(p.category)?'<p><a href="/guides/is-a-higher-trim-worth-it/">Choosing a trim? Work out the cost per use →</a></p>':''}
  <details class="atr-jump"><summary>Jump to a question or skip ahead</summary>${p.sections.map(([h],i)=>`<a href="#part-${i+1}">${esc(h)}</a>`).join('')}</details>
  ${p.sections.map(([h,s],i)=>`<h2 id="part-${i+1}">${esc(h)}</h2><p>${esc(s)}</p>`).join('')}
  <p class="press-info">Source · <a href="${esc(p.url)}">${esc(p.source)}, ${date(p.announced)}</a><br>AI-assisted analysis of a public announcement. <a href="/transparency/">Editorial policy</a> · <a href="mailto:autotechreview51@gmail.com">Report a correction</a></p>
  ${p.slug==='canada-used-car-asking-prices-trade-in-december-2026'?'<p><a class="text-link" href="/guides/used-suvs-under-25000-canada/">Explore five used SUVs under C$25,000 in Canada →</a></p>':''}
  ${p.slug==='2027-geely-e5-canada-test-drive-dates'?'<p>Canadian E5 rebate eligibility is unconfirmed. <a class="text-link" href="/guides/ev-rebates-by-province/">Check EV rebate rules in your province →</a></p>':''}
  <aside class="atr-decision"><strong>Still deciding?</strong><a href="/garage/#my-news">Follow a car or topic in this browser</a><a href="/news/this-week/">Read AutoTech Weekly</a><a href="https://www.youtube.com/@autotechreview51?sub_confirmation=1">Subscribe to Rishi’s reviews on YouTube ↗</a></aside><nav class="ed-nav" aria-label="Canadian rankings"><a href="/rankings/2026/">All 2026 Canadian Top 5 picks</a><a href="/rankings/2026/suvs/">Top 5 SUVs</a><a href="/rankings/2026/hybrids/">Top 5 hybrids</a><a href="/rankings/2026/evs/">Top 5 EVs</a></nav></article><section class="shell press-block"><div class="press-heading"><h2>Related news</h2></div>${cards(moreStories(p),esc)}${regionNav(esc)}${resources}</section>`,{active:'/news/',schema:[schema],pageType:'Article',previewImage:socialPhoto(p)?origin+p.photo:'',previewAlt:socialPhoto(p)?(p.photoAlt||p.caption):'',language:schema.inLanguage,newsFeed:p.market==='US'?'us':p.market==='Canada'?'canada':'feed',breadcrumb:[['News','/news/'],[p.title,url]]});
 }
 const feed=path.join(out,'news/feed.xml'),map=path.join(out,'news-sitemap.xml');
 const weekly=path.join(out,'news/weekly.xml');
 if(privateSite){for(const f of [weekly,feed,map,path.join(out,"news/canada.xml"),path.join(out,"news/us.xml")]) fs.rmSync(f,{force:true});return;}
 const xml='<?xml version="1.0" encoding="UTF-8"?>';
 for(const [file,region] of [['feed',''],['canada','Canada'],['us','US']]){
  const r=regional.find(item=>item.market===region);
  const items=posts.filter(p=>matchesMarket(p,region)).slice(0,40);
  const channel=origin+'/news/'+(r?r.slug+'/':'');
  fs.writeFileSync(path.join(out,'news/'+file+'.xml'),xml+`<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>AutoTech Review News${r?' — '+esc(marketLabel(region)):''}</title><link>${channel}</link><description>${esc(r?r.description:'New vehicles, pricing, ownership and automotive technology for Canada and the U.S.')}</description><language>${r?r.language.toLowerCase():'en-ca'}</language><atom:link href="${origin}/news/${file}.xml" rel="self" type="application/rss+xml"/>${items.map(p=>`<item><title>${esc(p.title)}</title><link>${origin}${route(p)}</link><guid isPermaLink="true">${origin}${route(p)}</guid><pubDate>${new Date(p.published).toUTCString()}</pubDate><category>${esc(p.category)}</category><description>${esc(p.summary)}</description></item>`).join('')}</channel></rss>`);
 }
 fs.writeFileSync(weekly,weeklyDigest(posts,now,origin,esc));
 const recent=freshNews(posts,now);
 fs.writeFileSync(map,xml+`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${recent.map(p=>`<url><loc>${origin}${route(p)}</loc><news:news><news:publication><news:name>AutoTech Review</news:name><news:language>en</news:language></news:publication><news:publication_date>${esc(p.published)}</news:publication_date><news:title>${esc(p.title)}</news:title></news:news></url>`).join('')}</urlset>`);
}

