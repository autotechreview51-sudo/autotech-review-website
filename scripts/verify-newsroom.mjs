import assert from 'node:assert/strict';
import fs from 'node:fs';
import {newsroom} from './newsroom.mjs';
import os from 'node:os';
import path from 'node:path';
const out=fs.mkdtempSync(path.join(os.tmpdir(),'autotech-news-'));
const read=f=>fs.readFileSync(path.join(out,f),'utf8');
const posts=fs.readdirSync('data/news').filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync('data/news/'+f)));
const routes=posts.map(p=>p.related);
const opts={out,origin:'https://www.autotechreview.ca',org:{},routes,esc:s=>String(s).replaceAll('&','&amp;'),page:()=>{}};
try{
 fs.mkdirSync(path.join(out,'news'));
 newsroom({...opts,privateSite:false});
 const rss=read('news/feed.xml'),map=read('news-sitemap.xml');
 assert.equal((rss.match(/<item>/g)||[]).length,Math.min(40,posts.length));
 for(const post of posts){
   const age=Date.now()-Date.parse(post.published);
   if(Math.abs(age-172800000)>2000)assert.equal(map.includes('/news/'+post.slug+'/'),age<172800000);
 }
 newsroom({...opts,privateSite:true});
 for(const f of ['news/feed.xml','news-sitemap.xml'])assert(!fs.existsSync(path.join(out,f)));
 console.log('News feed, rolling 48-hour sitemap and private build checks passed');
} finally {fs.rmSync(out,{recursive:true,force:true});}
