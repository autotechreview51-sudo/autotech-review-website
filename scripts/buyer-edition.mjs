import {photo} from './car-photos.mjs';
import {recentForRankings} from './newsroom.mjs';
import fs from 'node:fs';
const read=name=>JSON.parse(fs.readFileSync(new URL('../data/'+name+'.json',import.meta.url),'utf8'));
export function edition({page,origin,esc,org}){
 const directory=read('research-directory'),{sources,prices,regional,ranks,articles,checked}=read('buyer-edition');
 const hub='/rankings/2026/',guide='/guides/',watch='/tools/price-alerts/';
 const external=(id,text)=>`<a href="${esc(sources[id])}">${esc(text)} ↗</a>`;
 const pathFor=k=>hub+k+'/';
 const card=(url,label,title,detail='')=>`<a class="ed-card" href="${url}"><small>${esc(label)} ↗</small><strong>${esc(title)}</strong>${detail?`<span>${esc(detail)}</span>`:''}</a>`;
 const grid=items=>`<div class="ed-grid">${items.join('')}</div>`;
 const guideGrid=grid(articles.map(([slug,title],i)=>card(guide+slug+'/','Guide '+String(i+1).padStart(2,'0'),title)));
 const shortName=n=>n.replace('Mazda Mazda3 5-Door','Mazda3 Sport').replace('Wrangler JL Unlimited 4X4','Wrangler Unlimited 4x4').replace('RAV4 AWD LE','RAV4 LE AWD').replace('RS 6 Avant','RS 6 Avant performance');
 const pictures={
 'Honda CR-V Hybrid AWD':['2027-honda-cr-v','2027 CR-V Hybrid shown'],
 'Toyota RAV4 AWD LE':['2026-toyota-rav4','2026 RAV4 shown'],
 'Toyota Camry':['2026-toyota-camry-xse-awd','2026 Camry XSE AWD shown'],
 'Toyota Corolla Cross Hybrid AWD':['2026-toyota-corolla-cross-hybrid','2026 Corolla Cross Hybrid shown'],
 'Toyota Prius Plug-in Hybrid SE':['2027-toyota-prius-plug-in','2027 Prius Plug-in shown'],
 'BMW X3 30 xDrive':['2026-bmw-x3','2026 X3 shown'],
 'Mercedes-Benz GLC 300 4MATIC SUV':['2027-mercedes-benz-glc-300','2027 GLC 300 shown'],
 'Mercedes-Benz C 300 4MATIC Sedan':['2027-mercedes-benz-c300','2027 C300 shown']
 };
 function pickInfo(n,copy){
   const pic=pictures[n];
   const price=prices.find(([name,y])=>y===2026 && (name===shortName(n)||name.startsWith(shortName(n)+' ')));
   const split=copy.lastIndexOf('. ',copy.length-3);
   return (pic?`<figure class="pick-photo">${photo(pic[0])}<figcaption>${pic[1]} · Trim may vary</figcaption></figure>`:'')+
    (price?`<p>${external(price[3],price[0]+' · C$'+price[2].toLocaleString('en-CA')+' MSRP')} before freight, fees and taxes</p>`:'')+
    (split>0?`<p>${esc(copy.slice(0,split+1))}</p><p><strong>Buyer tip</strong> · ${esc(copy.slice(split+2))}</p>`:`<p>${esc(copy)}</p>`);
 }
 const picker=grid(ranks.map(([k,label,q])=>card(pathFor(k),'Top 5',label[0].toUpperCase()+label.slice(1),q)));
 const head=(tag,title,desc)=>`<header class="ed-head"><small>${esc(tag)} · CANADA</small><h1>${esc(title)}</h1><p>${esc(desc)}</p></header>`;
 const links=`<nav class="ed-nav" aria-label="Buyer shortcuts"><a href="${hub}">2026 Top 5</a><a href="/#check-deal">Check my deal</a><a href="${watch}">Price alerts</a><a href="/news/this-week/">This week</a><a href="/garage/">My Garage</a></nav>`;
 const byline=`<p class="ed-credit">AutoTech Review editorial desk · <time datetime="${checked}">December 27, 2026</time> · <a href="/transparency/">Editorial standards</a></p>`;
 const article=(url,title,desc,body,extra=[],parent=guide)=>{
   const section=parent===hub?'2026 rankings':'Buying guides';
   page(url,title,desc,`<article class="shell ed ed-story"><a href="${parent}">← ${section}</a>${head(section,title,desc)}${byline}${body}${links}</article>`,
   {active:parent,pageType:'Article',breadcrumb:[[section,parent],[title,url]],schema:[{'@type':'Article',headline:title,description:desc,url:origin+url,mainEntityOfPage:origin+url,datePublished:checked,author:{'@id':org['@id']},publisher:{'@id':org['@id']}},...extra]});
 };
 const method='These editorial shortlists use Canadian model-year 2026 listings. We rank five candidates for the use described in each article. A different routine can change the order. The government data verifies the model entries only. The order is our judgement, separate from road tests and numerical Research Scores. Confirm trim, stock and equipment locally.';
 page(hub,'2026 Top 5 car rankings for Canada','Compare 18 shortlists for Canadian buyers, from family SUVs and EVs to pickups, wagons and convertibles.',`<section class="shell ed">${head('2026 buyer’s edition','Five picks for the way you drive.','Choose a category to see our first choice, the trade-offs and the reason you might pick number five.')}<button type="button" class="button" data-share-story hidden>Share all rankings</button>${picker}${recentForRankings(esc)}<h2>How we chose</h2><p>${method}</p>${external(1,'Natural Resources Canada vehicle data')}<h2>Before signing</h2>${guideGrid}${links}</section>`,{pageType:'CollectionPage'});
 for(const [k,label,q,intro,entries] of ranks){
   if(entries.length!==5||new Set(entries.map(x=>x[0])).size!==5) throw Error(k);
   const title=`Top 5 ${label[0].toUpperCase()+label.slice(1)} for 2026 in Canada`;
   const list=entries.map(([n,copy],i)=>{
     const row=directory.rows.find(r=>r[0]==='CA'&&r[1]===2026&&(`${r[2]} ${r[3]}`===n||`${r[2]} ${r[3]}`.startsWith(n+' ')));
     if(!row)throw Error('No Canadian model record for '+n);
     const topic=['Corolla Cross','Grand Highlander','Defender','Grand Caravan','RS 6','MINI Cooper'].find(x=>n.includes(x))||n.split(' ')[1];
     return `<li id="pick-${i+1}"><div class="ed-no" aria-hidden="true">0${i+1}</div><div><h2>${esc(shortName(n))}</h2>${pickInfo(n,copy)}<button type="button" data-ed-save="${esc(shortName(n))}" data-topic="${esc(topic)}">Save to My Garage</button> <button type="button" data-send-pick hidden>Share my pick</button></div></li>`;
   }).join('');
   const next=ranks[(ranks.findIndex(r=>r[0]===k)+1)%ranks.length];
   article(pathFor(k),title,q+' Compare '+entries.slice(0,2).map(([n])=>shortName(n)).join(' and ')+' with three alternatives.',`<button type="button" class="button" data-share-story hidden>Share the Top 5</button><p>${esc(intro)}</p><ol class="ed-list">${list}</ol><h2>How we ranked them</h2><p>${method}</p><p>${external(1,'Canadian model records')} · Contains information licensed under the <a href="https://open.canada.ca/en/open-government-licence-canada">Open Government Licence – Canada</a>.</p>${grid([card(pathFor(next[0]),'Next Top 5',next[1]),card('/tools/test-drive-checklist/','In the showroom','Take the test-drive checklist')])}${recentForRankings(esc)}`,[{'@type':'ItemList',name:title,numberOfItems:5,itemListElement:entries.map(([n],i)=>({'@type':'ListItem',position:i+1,name:shortName(n),url:origin+pathFor(k)+'#pick-'+(i+1)}))}],hub);
 }
 const finder=`<section class="ed-box"><h2>Find your regional check</h2><label>Province or territory<select id="ed-region"><option value="">All of Canada</option>${regional.map(([name],i)=>`<option value="${i}">${esc(name)}</option>`).join('')}</select></label>${regional.map(([name,id,note],i)=>`<p data-region="${i}"><b>${esc(name)}</b> · ${esc(note)} ${external(id,'Check source')}</p>`).join('')}</section>`;
 const payback=`<form id="ed-pay" class="ed-box"><h2>When does your hybrid pay back?</h2>${[['Hybrid premium after tax (CAD)',1935],['Distance per year (km)',20000],['Gas model (L/100 km)',8],['Hybrid (L/100 km)',6],['Fuel (CAD per litre)',1.6]].map(([t,v],i)=>`<label>${t}<input type="number" min="0.01" max="1000000" step="any" name="n${i}" required value="${v}"></label>`).join('')}<button>Calculate break-even</button><output aria-live="polite"></output></form>`;
 for(const [slug,title,desc,a,b,c,refs,to,cta] of articles){
   const blocks=[a,b,c].map(s=>s.split('|')).map(([h,p])=>`<h2>${esc(h)}</h2><p>${esc(p)}</p>`);
   article(guide+slug+'/',title,desc,blocks[0]+(slug.startsWith('ev-')?finder:'')+blocks[1]+(slug.startsWith('kia-')?payback:'')+blocks[2]+`<p class="ed-ref">Sources · ${refs.map(([id,name])=>external(id,name)).join(' · ')}</p>`+card(to,'Your next step',cta)+(slug==='used-suvs-under-25000-canada'?card('/tools/buy-now-or-wait/','Have a quote?','See how much you could save by waiting'):''));
 }
 const bench=`<label>Canadian MSRP reference<select id="ed-bench"><option value="">Choose an exact trim</option>${prices.map(([name,y,v,id])=>`<option data-url="${esc(sources[id])}" value="${v}">${y} ${esc(name)} · C$${v.toLocaleString('en-CA')}</option>`).join('')}</select></label>`;
 const details=`<p>Published base MSRPs checked December 27, 2026. Excludes delivery, fees, tax, options and incentives. Match the exact year and trim. These figures cannot establish local market value.</p>`;
 const board=`<section class="shell ed"><h2>My 2026 shortlist</h2><div data-ed-garage></div><h2>Price alerts</h2><div data-ed-alerts></div>${links}</section>`;
 page(watch,'Canadian car price alerts and MSRP tracker','Save Canadian trim prices and check for changes when you return.',`<section class="shell ed ed-story">${head('Price watch','Track a Canadian MSRP','Save a starting price, then come back to see changes when we update the same model year and trim. Alerts appear here and in My Garage on this browser only. No email or phone notifications.')}${details}<div data-ed-alerts></div><div class="ed-prices">${prices.map(([name,y,v,id])=>`<div><strong>${y} ${esc(name)}</strong><p>C$${v.toLocaleString('en-CA')} · ${external(id,'Source')}</p><button type="button" data-price="${v}" data-model="${esc(y+' '+name)}">Watch price</button></div>`).join('')}</div>${links}</section>`);
 // The photo shows the ranked model; the caption names its place and the year pictured.
 const featured=[['suvs','2027-honda-cr-v','Honda CR-V','2027 pictured'],['crossovers','2026-toyota-corolla-cross-hybrid','Toyota Corolla Cross',''],['sedans','2026-toyota-camry-xse-awd','Toyota Camry',''],['plug-in-hybrids','2027-toyota-prius-plug-in','Toyota Prius Plug-in','2027 pictured'],['luxury-suvs','2027-mercedes-benz-glc-300','Mercedes-Benz GLC 300','2027 pictured']];
 const tiles=featured.map(([k,slug,name,note])=>{
   const [,label,,,entries]=ranks.find(r=>r[0]===k),place=entries.findIndex(([n])=>n.startsWith(name))+1;
   if(!place)throw Error('Featured car is not ranked: '+name);
   return `<a class="rank-tile" href="${pathFor(k)}">${photo(slug)}<span class="rank-no"><span class="sr-only">Ranked number </span>${place}</span><span class="rank-copy"><strong>${esc(label[0].toUpperCase()+label.slice(1))}</strong><small>${esc(name)}${note?', '+note:''}</small></span></a>`;
 }).join('');
 const rest=ranks.filter(([k])=>!featured.some(f=>f[0]===k)).slice(0,6).map(([k,label])=>`<a href="${pathFor(k)}">${esc(label[0].toUpperCase()+label.slice(1))}</a>`).join('');
 const feature=`<section class="shell section rank-board" id="top-five"><div class="section-heading"><h2>Top 5 for 2026</h2><a class="text-link" href="${hub}">See all ${ranks.length} lists</a></div><div class="rank-grid">${tiles}</div><nav class="rank-more" aria-label="More Top 5 lists">${rest}</nav></section>`;
 return function decorate(route,body){
   if(route==='/garage/')body+='<script type="application/json" id="ed-data">'+JSON.stringify(Object.fromEntries(prices.map(([n,y,v])=>[y+' '+n,v]))).replaceAll('<','\\u003c')+'</script>';
   if(route==='/')return body.replace('<!--top-five-->',()=>feature).replace('</output>\n<p>Use the final',`</output><details class="ed-compare"><summary>Compare a second loan or check MSRP</summary><p>Calculate the first loan above, keep it here, then change the inputs and calculate again.</p><button type="button" id="ed-keep">Keep first loan</button><output id="ed-diff" aria-live="polite"></output>${details}${bench}<label>Dealer base price in CAD before extras, fees and tax<input id="ed-base" type="number" min="1" step="0.01"></label><output id="ed-gap" aria-live="polite"></output><a id="ed-source" hidden>Manufacturer pricing ↗</a></details>\n<p>Use the final`);
   if(route==='/garage/')return body.replace('<div class="shell" id="my-news">',board+'<div class="shell" id="my-news">');
   if(route===guide)return body.replace('<div class="guide-grid">',`<section class="ed"><h2>Canadian buying decisions</h2>${links}${guideGrid}</section><div class="guide-grid">`);
   if(['/news/price-watch/','/tools/','/news/rebates/','/news/this-week/'].includes(route))return body.replace('</h1>',`</h1><div class="ed">${links}<a href="/guides/ev-rebates-by-province/">Find provincial EV programs →</a></div>`);
   return body;
 };
}
