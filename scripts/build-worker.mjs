// GitHub builds and validates dist. Keep the matching search manifest and pages together.
import fs from 'node:fs';
const root = new URL('../dist/',import.meta.url);
function patch(name,change){
 const file=new URL(name,root);
 fs.writeFileSync(file,change(fs.readFileSync(file,'utf8')));
}
const manifest=JSON.parse(fs.readFileSync(new URL('data/search-manifest.json',root)));
if (manifest.private!==false || manifest.origin!=='https://www.autotechreview.ca') throw Error('Expected public AutoTech Review build');
for(const name of ['index.html','news/index.html','tools/ownership/index.html','assets/road/gle-1651.webp','data/site-content.json']){
 if(!fs.existsSync(new URL(name,root)))throw Error('Missing asset: '+name);
}
patch('_redirects',s=>s.split('\n').filter(l=>l && !l.startsWith('/api/youtube-feed ')).join('\n').replaceAll('301!','301')+'\n/api/youtube-feed /data/site-content.json 302\n');
patch('_headers',s=>s.includes('autotech-review.autotechreview51.workers.dev')?s:s.trimEnd()+'\nhttps://autotech-review.autotechreview51.workers.dev/*\n  X-Robots-Tag: noindex\n/data/*\n  Cache-Control: public, max-age=0, must-revalidate\n');
patch('partnerships/index.html',s=>s.includes('data-email-only')?s:s.replace('<html lang=', '<html data-email-only lang=')
 .replace('type="submit" id="send-brief"', 'type="button" hidden id="send-brief"')
 .replace('<form id="partner-form"', '<p>Use the email draft below to contact AutoTech Review. Your email app sends the brief.</p><form id="partner-form"')
 .replace('action="/partnerships/thank-you/"','action="/partnerships/"'));
console.log('Worker assets prepared for version '+manifest.version);
