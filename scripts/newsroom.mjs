import fs from 'node:fs';
import path from 'node:path';

const folder = new URL('../data/news/',import.meta.url);
const posts = fs.readdirSync(folder).filter(f=>f.endsWith('.json')).map(file=>{
  const p=JSON.parse(fs.readFileSync(new URL(file,folder),'utf8'));
  const invalid = () => { throw Error('Invalid news record '+file); };
  if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug)||file!==p.slug+'.json') invalid();
  for(const k of ['title','category','market','summary','published','announced','source','url','related','cta']){
    if(typeof p[k]!=='string'||!p[k].trim())invalid();
  }
  const link=new URL(p.url);
  if(link.protocol!=='https:'||link.username||link.password||!/^\/[a-z0-9-]+(\/[a-z0-9-]+)*\/$/.test(p.related))invalid();
  if(!Number.isFinite(Date.parse(p.published))||!Number.isFinite(Date.parse(p.announced))||p.announced>p.published.slice(0,10)||Date.parse(p.published)>Date.now())invalid();
  if(!Array.isArray(p.sections)||p.sections.length<2||!p.sections.every(s=>Array.isArray(s)&&s.length===2&&s.every(t=>typeof t==='string'&&t.trim())))invalid();
  return p;
}).sort((a,b)=>Date.parse(b.published)-Date.parse(a.published));
if (new Set(posts.map(p=>p.title.toLowerCase())).size!==posts.length) throw Error('Duplicate news title');
const route=p=>'/news/'+p.slug+'/';
const date=d=>new Date(d).toLocaleDateString('en-CA',{timeZone:d.length===10?'UTC':'America/Toronto',month:'short',day:'numeric',year:'numeric'});
function cards(items,esc){
 return '<div class="press-grid">'+items.map(p=>`<a class="press-card" data-market="${esc(p.market)}" data-topic="${esc(p.category)}" href="${route(p)}"><span>${esc(p.category)} · ${esc(p.market)}</span><h2>${esc(p.title)}</h2><p>${esc(p.summary)}</p><time datetime="${esc(p.published)}">${date(p.published)}</time></a>`).join('')+'</div>';
}
export const watchPanel=()=>`<section hidden class="reader-watch" aria-label="Personal news" data-watch>
<div class="watch-top"><div><span class="kicker">MY NEWS</span><h2>Follow what matters to you</h2></div><a href="/news/#news-alerts">Get alerts ↗</a></div>
<p>Save a model, brand or topic. Come back here for matching stories. Saved in this browser only.</p>
<form><label><span class="sr-only">Model, brand or topic</span><input placeholder="Try RAV4, Kia or hybrid" maxlength="40" required></label><button>Follow</button></form>
<div class="watch-tags"></div><p role="status"></p><div class="watch-results"></div>
<button type="button" hidden class="watch-read">Mark these stories as read</button>
<template>${JSON.stringify(posts.slice(0,100).map(p=>[route(p),p.title,p.market,p.category,p.summary,date(p.published)])).replaceAll('&','&amp;').replaceAll('<','&lt;')}</template></section>`;
export const newsShelf=esc=>`<section class="shell press-block"><div class="press-heading"><h2>What’s new for drivers</h2><a href="/news/">All stories →</a></div>${cards(posts.slice(0,3),esc)}${watchPanel()}</section>`;
export function newsroom({page,esc,origin,org,out,privateSite,routes}){
 const resources=`<details class="atr-follow" id="news-alerts"><summary>Follow AutoTech Review &amp; get news alerts</summary><p><a href="https://www.google.com/preferences/favorites?q=autotechreview.ca">Find us in Google Favorites ↗</a> to see more of our coverage in Search where available.</p><p>For phone alerts, copy a feed into an RSS reader that supports notifications. Turn on alerts for that feed in your reader.</p>${[["Canada","canada"],["U.S.","us"],["All stories","feed"]].map(([label,file])=>`<div><a href="/news/${file}.xml">${label} RSS</a><button type="button" hidden data-feed-copy>Copy ${label} feed</button></div>`).join("")}<small role="status"></small></details><aside class="press-links"><a href="/news/feed.xml">Follow via RSS</a><a href="/news/recalls/">Check recalls</a><a href="/news/price-watch/">Price watch</a><a href="/news/this-week/">This week</a><a href="/transparency/">Editorial standards</a></aside>`;
 const publish=(url,title,desc,body)=>page(url,title,desc,`<section class="shell press-block"><span class="kicker">AUTOTECH REVIEW / NEWS</span><h1>${esc(title)}</h1><p class="lede">${esc(desc)}</p>${resources}${body}</section>`,{active:'/news/',pageType:'CollectionPage'});
 const topics=[...new Set(posts.map(p=>p.category))];
 publish('/news/','Auto & tech news','Compare new models, prices and software updates for Canada and the U.S.',`${watchPanel()}<div class="press-heading"><h2>Latest stories</h2></div><div class="atr-filters"><label>Market<select id="atr-market"><option value="">All markets</option><option>Canada</option><option value="US">United States</option></select></label><label>Topic <select id="press-filter"><option value="">All topics</option>${topics.map(x=>`<option>${esc(x)}</option>`).join('')}</select></label><label>Search news<input type="search" id="atr-search" placeholder="Try Honda or charging"></label><button type="button" id="atr-clear">Reset</button></div><p role="status" id="atr-count"></p>${cards(posts,esc)}<p class="press-info">The AutoTech Review desk uses AI to prepare summaries from linked sources. Announcements are separate from hands-on reviews. Send corrections to <a href="mailto:autotechreview51@gmail.com">autotechreview51@gmail.com</a>.</p>`);
 const week=posts.filter(p=>Date.now()-Date.parse(p.published)<7*86400000);
 publish('/news/this-week/','This week in cars and tech','Stories published by AutoTech Review in the past seven days.',week.length?cards(week,esc):'<a href="/news/">Catch up on earlier stories →</a>');
 publish('/news/price-watch/','Price watch','Manufacturer announcements and trim comparisons. Check the date and market before using a price.',cards(posts.filter(p=>['New cars','Prices'].includes(p.category)),esc));
 publish('/news/recalls/','Vehicle recall centre','Use the manufacturer or regulator lookup for your exact vehicle. Keep your VIN on the official site.',`<div class="press-grid"><a class="press-card" href="https://tc.canada.ca/en/road-transportation/defects-recalls-vehicles-tires-child-car-seats/find-vehicle-tire-child-car-seat-manufacturer"><span>Canada</span><h2>Find your manufacturer</h2><p>Open the Transport Canada directory to find the recall lookup for your brand.</p></a><a class="press-card" href="https://www.nhtsa.gov/recalls"><span>United States</span><h2>Check a US vehicle</h2><p>Use the official NHTSA recall search.</p></a></div>`+cards(posts.filter(p=>p.category==='Recalls'),esc));
 for(const p of posts){
  const url=route(p);
  if(!routes.includes(p.related))throw Error('Missing related page '+p.related);
  const schema={'@type':'NewsArticle',headline:p.title,description:p.summary,datePublished:p.published,author:{'@type':'Organization',name:'AutoTech Review',url:origin+'/about/'},publisher:org,mainEntityOfPage:origin+url,inLanguage:p.market==="US"?"en-US":"en-CA",articleSection:p.category,citation:p.url};
  page(url,p.title,p.summary,`<article class="shell press-story"><a href="/news/">← All news</a><div class="kicker">${esc(p.category)} / ${esc(p.market)}</div><h1>${esc(p.title)}</h1><p class="lede">${esc(p.summary)}</p><address>AutoTech Review desk · <time datetime="${esc(p.published)}">${date(p.published)}</time></address>
  ${p.sections.map(([h,s])=>`<h2>${esc(h)}</h2><p>${esc(s)}</p>`).join('')}
  <p class="press-info">Source · <a href="${esc(p.url)}">${esc(p.source)}, ${date(p.announced)}</a><br>AI-assisted analysis of a public announcement. <a href="/transparency/">Editorial policy</a> · <a href="mailto:autotechreview51@gmail.com">Report a correction</a></p>
  <a class="button" href="${esc(p.related)}">${esc(p.cta)}</a><p><a class="text-link" href="/garage/#my-news">Follow a car or topic →</a></p></article><section class="shell press-block"><div class="press-heading"><h2>More stories</h2><button type="button" data-share-story hidden>Share story</button></div>${cards(posts.filter(q=>q!==p).slice(0,3),esc)}${resources}</section>`,{active:'/news/',schema:[schema],pageType:'Article',breadcrumb:[['News','/news/'],[p.title,url]]});
 }
 const feed=path.join(out,'news/feed.xml'),map=path.join(out,'news-sitemap.xml');
 if(privateSite){for(const f of [feed,map,path.join(out,"news/canada.xml"),path.join(out,"news/us.xml")]) fs.rmSync(f,{force:true});return;}
 const xml='<?xml version="1.0" encoding="UTF-8"?>';
 for(const [file,region] of [['feed',''],['canada','Canada'],['us','US']]){
 fs.writeFileSync(path.join(out,"news/"+file+".xml"),xml+`<rss version="2.0"><channel><title>AutoTech Review News${region?" — "+region:""}</title><link>${origin}/news/</link><description>New models, Canadian pricing and car technology</description>${posts.filter(p=>!region||p.market.includes(region)).slice(0,40).map(p=>`<item><title>${esc(p.title)}</title><link>${origin}${route(p)}</link><guid>${origin}${route(p)}</guid><pubDate>${new Date(p.published).toUTCString()}</pubDate><description>${esc(p.summary)}</description></item>`).join('')}</channel></rss>`);
 }
 const recent=posts.filter(p=>Date.now()-Date.parse(p.published)<48*3600000).slice(0,1000);
 fs.writeFileSync(map,xml+`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${recent.map(p=>`<url><loc>${origin}${route(p)}</loc><news:news><news:publication><news:name>AutoTech Review</news:name><news:language>en</news:language></news:publication><news:publication_date>${esc(p.published)}</news:publication_date><news:title>${esc(p.title)}</news:title></news:news></url>`).join('')}</urlset>`);
}
