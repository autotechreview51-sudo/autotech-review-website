import {extend} from './showroom.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {profiles,ratingValue,categories} from './vehicle-research.mjs';
const complete={approvedBy:'Test reviewer',testedOn:'2026-12-05',trim:'Test trim',market:'Canada',scores:{value:8,practicality:7,interior:8,technology:7,driving:8},evidence:Object.fromEntries(Object.keys(categories).map(k=>[k,'Recorded assessment']))};
assert.equal(ratingValue(complete),7.6);
for(const value of [null,undefined,NaN,Infinity,-1,11,'8'])assert.equal(ratingValue({...complete,scores:{...complete.scores,driving:value}}),null);
assert.equal(ratingValue({...complete,approvedBy:null}),null);
assert.equal(ratingValue({...complete,evidence:{...complete.evidence,driving:''}}),null);
assert.equal(ratingValue({...complete,scores:{...complete.scores,driving:0}}),6);
const data=JSON.parse(fs.readFileSync('data/publication.json'));
extend(data,profiles);
for(const [slug,p]of Object.entries(profiles)){
 assert(data.vehicles.some(v=>v.slug===slug));
 if(p.source)assert(data.videos.some(v=>v.id===p.source));
 for(const alt of p.alternatives)assert(data.vehicles.some(v=>v.slug===alt));
 const html=fs.readFileSync(`dist/vehicles/${slug}/index.html`,'utf8');
 assert.equal(html.includes('The scorecard'),ratingValue(p.rating)!==null);assert(html.includes('Is it the right car for you?'));
 if(ratingValue(p.rating)===null){assert(!html.includes('Not yet rated'));assert(!html.includes('Not scored'));assert(!html.includes('"ratingValue"'));}
}
for(const route of ['compare','how-we-rate','advertise'])assert(fs.readFileSync('dist/sitemap.xml','utf8').includes(`/${route}/`));
const advertising=JSON.parse(fs.readFileSync('data/advertising.json'));
if(!advertising.publisherId)assert(!fs.existsSync('dist/ads.txt'));
const page=fs.readFileSync('dist/videos/channel-ni7bwepb5j4/index.html','utf8');
assert(page.includes('data-ad-placement="article-after-verdict" hidden'));
assert(!page.includes('adsbygoogle.js'));
assert(fs.readFileSync('dist/privacy/index.html','utf8').includes('No website advertising network is currently active'));
console.log('PASS: rating completeness, valid zero scores, range checks, evidence, source links, pages, sitemaps and inactive ad safeguards');
