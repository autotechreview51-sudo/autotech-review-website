import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {notifySearch, expectedOrigin as origin} from './notify-search.mjs';

const key = '0123456789abcdef0123456789abcdef';
const version = n => n.toString(16).padStart(24,'0');
const page = (route, digest='a') => ({url:origin+route,digest:digest.repeat(64),modified:'2026-12-19'});
const manifest = (n,pages,changed=pages.map(p=>p.url)) => ({origin,private:false,version:version(n),pages,changed});
const home = page('/'), older = page('/watch/older/'), newer = page('/watch/newer/'), deleted = page('/watch/deleted/');
const m1 = manifest(1,[home,deleted]);
const m2 = manifest(2,[home,older],[older.url,deleted.url]);
const m3 = manifest(3,[page('/','b'),older,newer],[newer.url,home.url]);
const base = {config:{indexNowKey:key},publication:{origin,private:false}};
const keyURL = origin+'/'+key+'.txt';
const manifestURL = origin+'/data/search-manifest.json';
const postURL = 'https://api.indexnow.org/indexnow';
const json = value => new Response(JSON.stringify(value),{headers:{'Content-Type':'application/json'}});
const okProof = () => new Response(key+'\n');
const ack = (status=202) => new Response('',{status});
const impossible = () => {assert.fail('Unexpected network operation');};

function scenario(t, current=m3, overrides={}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'autotech-notify-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const receiptPath = path.join(dir,'receipt.json');
  const calls=[], logs=[], delays=[];
  let clock=0, live=current, proof=okProof, post=()=>ack();
  const opts={...base,manifest:current,receiptPath,wait:true,waitMs:480000,maxAttempts:4,
    now:()=>clock,pause:async(ms)=>{delays.push(ms);clock+=ms;},log:s=>logs.push(s),
    fetchImpl:async(url,init)=>{
      calls.push({url,init});
      assert.equal(init.redirect,'error');
      assert.ok(init.signal instanceof AbortSignal);
      if(url===manifestURL) {
        assert.equal(init.cache,'no-store');
        return typeof live==='function'?live():json(live);
      }
      if(url===keyURL) return proof();
      if(url===postURL) {
        assert.equal(init.method,'POST');
        const body=JSON.parse(init.body);
        assert.equal(body.host,'www.autotechreview.ca');
        assert.equal(body.keyLocation,keyURL);
        return post(body);
      }
      assert.fail('Unexpected URL '+url);
    },...overrides};
  return {opts,calls,logs,delays,receiptPath,run:extra=>notifySearch({...opts,...extra}),
    setLive:value=>{live=value;},setProof:value=>{proof=value;},setPost:value=>{post=value;},
    posts:()=>calls.filter(c=>c.url===postURL).map(c=>JSON.parse(c.init.body)),
    receipt:()=>JSON.parse(fs.readFileSync(receiptPath,'utf8'))};
}

test('cold start recovers all canonical pages even when latest delta misses older uploads',async t=>{
  const s=scenario(t);
  const result=await s.run();
  assert.deepEqual(result.urls,[home.url,older.url,newer.url]);
  assert.equal(result.status,'accepted');
  assert.equal(result.receiptUpdated,true);
  assert.equal(s.receipt().version,m3.version);
  assert.equal(s.posts().length,1);
  assert.deepEqual(s.posts()[0].urlList,result.urls);
});

test('same accepted manifest is a zero-network no-op on the next scheduled run',async t=>{
  const s=scenario(t);
  await s.run();
  const before=fs.readFileSync(s.receiptPath,'utf8');
  const result=await s.run({fetchImpl:impossible});
  assert.equal(result.status,'unchanged');
  assert.equal(result.receiptUpdated,false);
  assert.equal(fs.readFileSync(s.receiptPath,'utf8'),before);
});

test('stale deploy retries then acknowledges only the exact matching public version',async t=>{
  const s=scenario(t);
  let tries=0;
  s.setLive(()=>json(++tries<3?m2:m3));
  await s.run();
  assert.deepEqual(s.delays,[10000,20000]);
  assert.deepEqual(s.calls.map(c=>c.url),[manifestURL,manifestURL,manifestURL,keyURL,postURL]);
  assert.ok(s.logs.some(l=>l.includes('expected '+m3.version+', observed '+m2.version)));
});

test('permanently stale deploy fails, never posts or advances prior receipt',async t=>{
  const s=scenario(t,m1);
  await s.run();
  const before=fs.readFileSync(s.receiptPath,'utf8');
  s.calls.length=0;
  s.setLive(m1);
  await assert.rejects(s.run({manifest:m3}),/matching public version is not live yet/);
  assert.equal(s.calls.length,4);
  assert.equal(s.posts().length,0);
  assert.equal(fs.readFileSync(s.receiptPath,'utf8'),before);
  // A later scheduled run with no new uploads recovers BOTH intermediate changes.
  s.setLive(m3);
  await s.run({manifest:m3});
  assert.deepEqual(s.posts()[0].urlList,[home.url,older.url,newer.url,deleted.url]);
  assert.equal(s.receipt().version,m3.version);
});

test('multiple missed manifests compare to acknowledged digests and preserve removed URLs',async t=>{
  const s=scenario(t,m1);
  await s.run();
  s.calls.length=0;
  s.setLive(m3);
  await s.run({manifest:m3});
  assert.deepEqual(s.posts()[0].urlList,[home.url,older.url,newer.url,deleted.url]);
});

test('temporary transport/status failures recheck manifest and proof before resubmission',async t=>{
  const s=scenario(t);
  let tries=0;
  s.setPost(()=>{tries++; if(tries===1) throw new Error('simulated timeout'); if(tries===2) return ack(503); return ack(200);});
  await s.run();
  assert.deepEqual(s.calls.map(c=>c.url),[manifestURL,keyURL,postURL,manifestURL,keyURL,postURL,manifestURL,keyURL,postURL]);
  assert.equal(s.receipt().version,m3.version);
});

test('429 honors Retry-After; if next live version becomes private, no second POST',async t=>{
  const s=scenario(t);
  s.setPost(()=>{s.setLive({...m3,private:true});return new Response('',{status:429,headers:{'Retry-After':'35'}});});
  await assert.rejects(s.run(),/live publication is private/i);
  assert.equal(s.delays[0],35000);
  assert.equal(s.posts().length,1);
  assert.equal(fs.existsSync(s.receiptPath),false);
});

test('Retry-After exceeding retry budget does not retry early',async t=>{
  const s=scenario(t);
  s.setPost(()=>new Response('',{status:429,headers:{'Retry-After':'900'}}));
  await assert.rejects(s.run(),/Temporary IndexNow HTTP 429/);
  assert.deepEqual(s.delays,[]);
  assert.equal(s.posts().length,1);
  assert.equal(fs.existsSync(s.receiptPath),false);
});

test('permanent rejection fails immediately without recording acceptance',async t=>{
  for(const status of [400,403,422]) {
    const s=scenario(t);
    s.setPost(()=>ack(status));
    await assert.rejects(s.run(),new RegExp('HTTP '+status));
    assert.equal(s.posts().length,1);
    assert.deepEqual(s.delays,[]);
    assert.equal(fs.existsSync(s.receiptPath),false);
  }
});

test('network failure and malformed live JSON are retried; strict key proof gates POST',async t=>{
  const s=scenario(t);
  let n=0;
  s.setLive(()=>{n++;if(n===1) throw Error('network');if(n===2)return new Response('HTML');return json(m3);});
  s.setProof(()=>new Response('wrong key'));
  await assert.rejects(s.run(),/Live host verification failed/);
  assert.equal(s.posts().length,0);
  assert.equal(fs.existsSync(s.receiptPath),false);
});

test('wrong live origin, missing privacy, mismatched digest and invalid local inputs fail closed',async t=>{
  const s=scenario(t);
  for(const live of [{...m3,origin:'https://foreign.example'},{...m3,private:undefined},
    {...m3,pages:[page('/','f'),older,newer]}]) {
    s.setLive(live);
    await assert.rejects(s.run({wait:false}));
  }
  assert.equal(s.posts().length,0);
  for(const changed of [['https://foreign.example/x/'],[origin+'/bad?x=1'],[origin+'/bad#x'],[origin+'/bad'],
    ['https://user@www.autotechreview.ca/reviews/']]) {
    await assert.rejects(s.run({manifest:{...m3,changed},fetchImpl:impossible}),/Invalid canonical URL/);
  }
  await assert.rejects(s.run({config:{indexNowKey:'bad'},fetchImpl:impossible}),/Invalid verification key/);
  await assert.rejects(s.run({publication:{private:false,origin:'https://foreign.example'},fetchImpl:impossible}),/authorized website/);
});

test('private local flags and dry run make no requests and do not write a receipt',async t=>{
  const s=scenario(t);
  for(const extra of [{publication:{...base.publication,private:true}},{manifest:{...m3,private:true}}]) {
    assert.equal((await s.run({...extra,fetchImpl:impossible})).status,'private');
  }
  const preview=await s.run({dryRun:true,fetchImpl:impossible});
  assert.deepEqual(preview.urls,[home.url,older.url,newer.url]);
  assert.equal(fs.existsSync(s.receiptPath),false);
});

test('invalid/missing cache receipt recovers only current authorized URLs, including latest deletion',async t=>{
  const s=scenario(t,m2);
  fs.writeFileSync(s.receiptPath,'invalid json');
  await s.run();
  assert.deepEqual(s.posts()[0].urlList,[home.url,older.url,deleted.url]);
  assert.equal(s.receipt().version,m2.version);
});

test('manual --all/dry-run compatibility and deduplication of legacy manifest delta',async t=>{
  const s=scenario(t);
  const preview=await s.run({receiptPath:undefined,dryRun:true,fetchImpl:impossible,
    manifest:{...m3,changed:[newer.url,newer.url]}});
  assert.deepEqual(preview.urls,[newer.url]);
  const all=await s.run({receiptPath:undefined,all:true,dryRun:true,fetchImpl:impossible});
  assert.deepEqual(all.urls,[home.url,older.url,newer.url]);
  assert.equal(fs.existsSync(s.receiptPath),false);
});

test('forced full recovery uses current pages even with a valid receipt',async t=>{
  const s=scenario(t);
  await s.run();
  const before=fs.readFileSync(s.receiptPath,'utf8');
  const preview=await s.run({all:true,dryRun:true,fetchImpl:impossible});
  assert.deepEqual(preview.urls,[home.url,older.url,newer.url]);
  assert.equal(fs.readFileSync(s.receiptPath,'utf8'),before);
});

test('workflow wiring schedules retries on main, persists only acknowledged receipts, and avoids duplicate notifier',()=>{
  const workflow=fs.readFileSync(new URL('../.github/workflows/search-discovery.yml',import.meta.url),'utf8');
  const refresh=fs.readFileSync(new URL('../.github/workflows/refresh-youtube.yml',import.meta.url),'utf8');
  assert.match(workflow,/schedule:\s*\n(?:\s*#.*\n)*\s*- cron: '7,37 \* \* \* \*'/);
  assert.match(workflow,/ref: main/);
  assert.match(workflow,/if: github.event_name != 'pull_request' && github.ref == 'refs\/heads\/main'/);
  assert.match(workflow,/test-pr:\s*\n\s*if: github.event_name == 'pull_request'/);
  assert.match(workflow,/cancel-in-progress: false/);
  assert.match(workflow,/actions\/cache\/restore@v4/);
  assert.match(workflow,/if: steps\.notify\.outputs\.receipt_updated == 'true'\s*\n\s*uses: actions\/cache\/save@v4/);
  assert.match(workflow,/node --test scripts\/verify-notify-search.mjs/);
  assert.doesNotMatch(refresh,/node scripts\/notify-search\.mjs/);
  assert.match(refresh,/git rev-parse origin\/main/);
});
