import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buyerPicks,weeklyDigest,newsroom,freshNews,relatedNewsFor,newsPhotoEntries} from './newsroom.mjs';
import os from 'node:os';
import path from 'node:path';
const out=fs.mkdtempSync(path.join(os.tmpdir(),'autotech-news-'));
const read=f=>fs.readFileSync(path.join(out,f),'utf8');
const posts=fs.readdirSync('data/news').filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync('data/news/'+f))).sort((a,b)=>Date.parse(b.published)-Date.parse(a.published));
const routes=posts.map(p=>p.related);
const origin='https://www.autotechreview.ca';
const slug=p=>'/news/'+p.slug+'/';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pages=new Map();
const opts={out,origin,org:{},routes,esc,page:(route,title,desc,body,options)=>{assert(!pages.has(route),'duplicate route: '+route);pages.set(route,{body,title,desc,options});}};
const now=Date.now();
const sample=(market,days)=>({market,published:new Date(now-days*86400000).toISOString()});
const us=sample('US',0),ca=sample('Canada',1),both=sample('Canada & US',2),old=sample('Canada',7);
assert.deepEqual(buyerPicks([sample('Canada',-1),us,ca,both,old],now),[ca,both,us]);
assert.deepEqual(buyerPicks([us,old],now),[us,old]);
assert.deepEqual(buyerPicks([],now),[]);
try{
 fs.mkdirSync(path.join(out,'news'));
 newsroom({...opts,privateSite:false,now});
 const rss=read('news/feed.xml'),map=read('news-sitemap.xml');
 assert.equal((rss.match(/<item>/g)||[]).length,Math.min(40,posts.length));
 for(const file of ['feed','canada','us']){
  const feed=read('news/'+file+'.xml');
  assert(feed.includes('href="'+origin+'/news/'+file+'.xml" rel="self"'));
  assert(feed.includes('<link>'+origin+'/news/'+(file==='feed'?'':file+'/')+'</link>'));
  assert(feed.includes('<language>'+(file==='us'?'en-us':'en-ca')+'</language>'));
  const expected=posts.filter(p=>file==='feed'||p.market==='Canada & US'||p.market===(file==='us'?'US':'Canada')).slice(0,40);
  assert.deepEqual([...feed.matchAll(/<guid isPermaLink="true">([^<]+)<\/guid>/g)].map(m=>m[1]),expected.map(p=>origin+slug(p)));
  for(const p of expected) assert(feed.includes('<pubDate>'+new Date(p.published).toUTCString()+'</pubDate>'));
 }
 for(const [market,section,language] of [['Canada','canada','en-CA'],['US','us','en-US']]){
  const hub=pages.get('/news/'+section+'/');
  assert.equal(hub.options.language,language);
  assert(hub.body.includes('/news/'+section+'.xml'));
  const expected=posts.filter(p=>p.market===market||p.market==='Canada & US');
  if(expected.length)assert.deepEqual(hub.options.schema[0].itemListElement.map(x=>x.url),expected.map(p=>origin+slug(p)));
  for(const p of posts)assert.equal(hub.body.includes('href="'+slug(p)+'"'),expected.includes(p));
 }
 const guide='/guides/is-a-higher-trim-worth-it/';
 const story=pages.get(guide);
 assert(story.body.includes('C$'+3000/(5*50)+' per trip'));
 assert(story.body.includes('C$'+(3000/(5*50*5)).toFixed(2)+' per trip'));
 assert.equal((story.body.match(/<img /g)||[]).length,2);
 assert(!rss.includes(guide)&&!map.includes(guide));
 assert(pages.get('/news/').body.includes('href="'+guide+'"'));
 const main=pages.get('/news/');
 for(const region of ['canada','us'])assert(main.body.includes('href="/news/'+region+'/"'));
 assert.deepEqual([...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]),freshNews(posts,now).map(p=>origin+slug(p)));
 for(const p of posts){
  const page=pages.get(slug(p)),article=page.options.schema[0];
  assert(page.body.includes('class="atr-decision"'));
  assert(page.body.includes('href="#part-1"')&&page.body.includes('id="part-1"'));
  assert.equal(article.datePublished,p.published);
  assert.equal(article.citation,p.url);
  assert.equal(article.inLanguage,p.market==='US'?'en-US':'en-CA');
  const representative=p.photo&&p.photoKind!=='illustration';
  const social=representative&&p.photoSocial!==false;
  assert.equal(article.image,representative?origin+p.photo:undefined);
  assert.equal(page.options.previewImage,social?origin+p.photo:'');
  const lead=page.body.split('</article>')[0];
  assert(lead.includes('class="press-photo '),'missing story visual: '+p.slug);
  if(p.photo){
   assert(lead.includes('src="'+p.photo+'"'));
   assert(lead.includes('alt="'+esc(p.photoAlt||p.caption)+'"'));
   assert(lead.includes(esc(p.caption)));
   if(p.photoSource) assert(lead.includes('href="'+esc(p.photoSource)+'"'));
   if(p.photoWidth) assert(lead.includes('width="'+p.photoWidth+'" height="'+p.photoHeight+'"'));
   if(p.photoKind==='illustration')assert(!article.image&&!page.options.previewImage);
  }else{
   const graphic=lead.match(/src="(\/assets\/headlines\/[^"]+\.png)"/);
   assert(graphic,'missing branded fallback: '+p.slug);
   assert(fs.existsSync(path.join(out,graphic[1])));
   assert(lead.includes('verified vehicle photo unavailable'));
  }
  assert.equal(article.author.name,'AutoTech Review desk');
  assert(page.body.includes('href="'+esc(p.url)+'"'));
  assert(page.body.includes('href="'+esc(p.related)+'"'));
  const related=page.body.split('<h2>Related news</h2>')[1];
  assert(related&&!related.includes('href="'+slug(p)+'"'));
  const overlap=q=>p.market===q.market||p.market==='Canada & US'||q.market==='Canada & US';
  const score=q=>(overlap(q)?4:0)+(q.category===p.category?3:0)+(q.related===p.related?2:0);
  const expected=posts.filter(q=>q!==p).sort((a,b)=>score(b)-score(a)||Date.parse(b.published)-Date.parse(a.published)).slice(0,3);
  assert.deepEqual([...related.matchAll(/class="press-card"[^>]+href="(\/news\/[^"]+)"/g)].map(m=>m[1]),expected.map(slug));
  if(!p.related.startsWith('/news/') && posts.filter(q=>q.related===p.related).indexOf(p)<3)assert(relatedNewsFor(p.related,esc).includes('href="'+slug(p)+'"'));
 }
 assert.deepEqual(newsPhotoEntries(origin),posts.filter(p=>p.photo&&p.photoKind!=='illustration').map(p=>({url:origin+slug(p),image:origin+p.photo})));
 assert.equal((main.body.match(/class="press-photo (?:news-photo|news-headline-art)"/g)||[]).length,posts.length,'Each feed card must have an image or a labeled graphic');
 assert.equal((main.body.match(/class="press-photo news-photo"/g)||[]).length,posts.filter(p=>p.photo).length);
 assert.equal((main.body.match(/class="press-photo news-headline-art"/g)||[]).length,posts.filter(p=>!p.photo).length);
 // Exact freshness boundary, future and invalid dates must not enter a rolling news sitemap.
 const examples=[0,48*3600000-1,48*3600000,48*3600000+1,-1].map(age=>({published:new Date(now-age).toISOString()}));
 examples.push({published:'invalid'});
 assert.deepEqual(freshNews(examples,now),examples.slice(0,2));
 assert.equal(freshNews(Array(1010).fill(examples[0]),now).length,1000);
 assert(read('news/weekly.xml').includes('AutoTech Weekly'));
 const sample=[{...posts[0],title:'A & B',published:'2026-12-28T04:59:00Z'}];
 assert(!weeklyDigest(sample,Date.parse('2026-12-28T04:59:59Z'),origin,esc).includes('<item>'));
 assert(weeklyDigest(sample,Date.parse('2026-12-28T05:00:00Z'),origin,esc).includes('autotech-week-2026-12-21'));
 // Existing protected publication behavior.
 pages.clear();
 newsroom({...opts,privateSite:true,now});
 for(const f of ['news/weekly.xml','news/feed.xml','news/canada.xml','news/us.xml','news-sitemap.xml'])assert(!fs.existsSync(path.join(out,f)));
 console.log('Newsroom checks passed: market hubs, RSS metadata and exact membership, article/source/related links, credited photo handling, labeled fallbacks, social permission and illustration exclusions, freshness boundary, feed cap and private build.');
} finally {fs.rmSync(out,{recursive:true,force:true});}

