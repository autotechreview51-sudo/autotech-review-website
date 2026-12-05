import fs from 'node:fs';
export const advertising=JSON.parse(fs.readFileSync(new URL('../data/advertising.json',import.meta.url),'utf8'));
if(advertising.publisherId!==null&&!/^ca-pub-\d{16}$/.test(advertising.publisherId))throw new Error('AdSense publisher ID must use the ca-pub- followed by 16 digits format.');
// Verification is separate from serving: adding an ID must never silently activate ads.
if(advertising.servingEnabled)throw new Error('Ad serving is not activated. Complete site approval, consent integration, ad-unit and CSP testing before enabling serving.');
export const advertisingHead=advertising.publisherId?`<meta name="google-adsense-account" content="${advertising.publisherId}">`:'';
export function writeAdvertisingFiles(out){
 const target=new URL('../dist/ads.txt',import.meta.url);
 if(advertising.publisherId)fs.writeFileSync(target,`google.com, ${advertising.publisherId.replace('ca-','')}, DIRECT, f08c47fec0942fa0\n`);
 else if(fs.existsSync(target))fs.unlinkSync(target);
}
// Reserved integration points take no space and make no external requests until configured.
export const adPlacement=name=>`<div data-ad-placement="${name}" hidden aria-label="Advertisement"></div>`;
