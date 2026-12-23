// Cloudflare Pages only. Netlify continues to use build-publication.mjs.
import './build-publication.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const out=fileURLToPath(new URL('../dist/',import.meta.url));
const patch=(name,fn)=>{
 const file=path.join(out,name);
 fs.writeFileSync(file,fn(fs.readFileSync(file,'utf8')));
};
patch('_redirects',s=>s.trimEnd().replaceAll('301!','301')+'\n/api/youtube-feed /data/site-content.json 200\n');
patch('_headers',s=>s+'\nhttps://:project.pages.dev/*\n  X-Robots-Tag: noindex\n/data/*\n  Cache-Control: public, max-age=0, must-revalidate\n');
patch('partnerships/index.html',s=>s.replace('<html lang=', '<html data-email-only lang=')
 .replace('type="submit" id="send-brief"', 'type="button" hidden id="send-brief"')
 .replace('<form id="partner-form"', '<p>Use the email draft below to contact AutoTech Review. Your email app sends the brief.</p><form id="partner-form"')
 .replace('action="/partnerships/thank-you/"','action="/partnerships/"'));
if(fs.readFileSync(path.join(out,'_redirects'),'utf8').includes('301!'))throw Error('Invalid Pages redirects');
