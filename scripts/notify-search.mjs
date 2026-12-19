import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {setTimeout as sleep} from 'node:timers/promises';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
export const expectedOrigin = 'https://www.autotechreview.ca';
const endpoint = 'https://api.indexnow.org/indexnow';
const receiptSchema = 1;

function canonical(address) {
  const url = new URL(address);
  if (url.origin !== expectedOrigin || url.href !== address || url.username || url.password ||
      url.search || url.hash || !url.pathname.endsWith('/')) throw new Error('Invalid canonical URL.');
  return address;
}

function pageMap(pages) {
  if (!Array.isArray(pages)) throw new Error('Invalid manifest pages.');
  const seen = new Map();
  for (const page of pages) {
    const url = canonical(page.url);
    if (seen.has(url) || !/^[a-f0-9]{64}$/.test(page.digest)) throw new Error('Invalid manifest page.');
    seen.set(url, page.digest);
  }
  return seen;
}

function validatePublicManifest(manifest) {
  if (manifest.origin !== expectedOrigin || manifest.private !== false ||
      !/^[a-f0-9]{24}$/.test(manifest.version)) throw new Error('Invalid public manifest.');
  const pages = pageMap(manifest.pages);
  if (!pages.size) throw new Error('Empty public manifest.');
  if (!Array.isArray(manifest.changed)) throw new Error('Invalid changed URLs.');
  manifest.changed.forEach(canonical);
  return pages;
}

// A receipt describes the last snapshot acknowledged by IndexNow, not the last
// build. Comparing digests across any number of builds recovers missed changes.
export function selectUrls(manifest, receipt, {all = false, useReceipt = false} = {}) {
  const current = validatePublicManifest(manifest);
  if (!useReceipt) return [...new Set(all ? current.keys() : manifest.changed)];
  const previous = receipt ? pageMap(receipt.pages) : new Map();
  const urls = new Set();
  for (const [url, digest] of current) {
    if (all || previous.get(url) !== digest) urls.add(url);
  }
  for (const url of previous.keys()) if (!current.has(url)) urls.add(url);
  // Preserve removed URLs in the latest build delta, even if no receipt exists.
  if (receipt?.version !== manifest.version || all) {
    for (const url of manifest.changed) if (!current.has(url)) urls.add(url);
  }
  return [...urls];
}

function readReceipt(filename, log) {
  if (!filename) return null;
  let raw;
  try { raw = fs.readFileSync(filename, 'utf8'); }
  catch (error) { if (error.code === 'ENOENT') return null; throw error; }
  try {
    const receipt = JSON.parse(raw);
    if (receipt.schema !== receiptSchema || receipt.origin !== expectedOrigin ||
        receipt.private !== false || !/^[a-f0-9]{24}$/.test(receipt.version) ||
        !pageMap(receipt.pages).size) throw new Error('Invalid receipt');
    return receipt;
  } catch {
    log('Invalid receipt; safely planning a full current-publication recovery.');
    return null;
  }
}

function saveReceipt(filename, manifest) {
  const receipt = {schema: receiptSchema, origin: expectedOrigin, private: false,
    version: manifest.version, pages: manifest.pages.map(({url, digest}) => ({url, digest}))};
  fs.mkdirSync(path.dirname(filename), {recursive: true});
  const temp = filename + '.tmp';
  fs.writeFileSync(temp, JSON.stringify(receipt) + '\n');
  fs.renameSync(temp, filename);
}

function retryAfter(response, now) {
  const value = response.headers?.get('retry-after');
  if (!value) return 0;
  if (/^\d+$/.test(value)) return Number(value) * 1000;
  const time = Date.parse(value);
  return Number.isFinite(time) ? Math.max(0, time - now()) : 0;
}

class Retryable extends Error {
  constructor(message, retryAfterMs = 0) { super(message); this.retryAfterMs = retryAfterMs; }
}

// Recheck BOTH live safeguards before every POST, including transport retries.
// Time and fetch are injectable so regression tests never touch the network.
async function sendWithRetry({manifest, body, wait, fetchImpl, pause, now, log, waitMs,
  maxAttempts}) {
  const deadline = now() + (wait ? waitMs : 50000);
  const options = (limit) => ({
    signal: AbortSignal.timeout(Math.max(1, Math.min(limit, deadline - now()))),
    redirect: 'error', cache: 'no-store',
    headers: {'Cache-Control': 'no-cache'}
  });
  async function request(url, init) {
    if (now() >= deadline) throw new Retryable('Retry budget exhausted.');
    try { return await fetchImpl(url, init); }
    catch { throw new Retryable('Network error or timeout while contacting ' + new URL(url).host + '.'); }
  }

  let last;
  for (let attempt = 1; attempt <= (wait ? maxAttempts : 1) && now() < deadline; attempt++) {
    try {
      const manifestResponse = await request(expectedOrigin + '/data/search-manifest.json', options(15000));
      if (!manifestResponse.ok) {
        throw new Retryable('Live manifest HTTP ' + manifestResponse.status, retryAfter(manifestResponse, now));
      }
      let live;
      try { live = await manifestResponse.json(); }
      catch { throw new Retryable('Live manifest is not valid JSON.'); }
      if (live?.origin !== expectedOrigin || live.private !== false) {
        throw new Retryable('Live publication is private or has an unexpected origin.');
      }
      if (live.version !== manifest.version) {
        const observed = /^[a-f0-9]{24}$/.test(live.version) ? live.version : '(invalid)';
        throw new Retryable('The matching public version is not live yet (expected ' +
          manifest.version + ', observed ' + observed + ').');
      }
      // A matching identifier must also describe the identical canonical URLs and digests.
      try {
        const expected = pageMap(manifest.pages), actual = pageMap(live.pages);
        if (expected.size !== actual.size ||
            [...expected].some(([url, digest]) => actual.get(url) !== digest)) throw new Error();
      } catch { throw new Retryable('Live manifest page list does not match the committed publication.'); }

      const proof = await request(body.keyLocation, options(15000));
      let keyText;
      try { keyText = await proof.text(); }
      catch { throw new Retryable('Unable to read live host verification.'); }
      if (!proof.ok || keyText.trim() !== body.key) {
        throw new Retryable('Live host verification failed (HTTP ' + proof.status + ').', retryAfter(proof, now));
      }

      const response = await request(endpoint, {
        ...options(20000), method: 'POST',
        headers: {'Content-Type': 'application/json; charset=utf-8'}, body: JSON.stringify(body)
      });
      const status = response.status;
      if ([200, 202].includes(status)) {
        log(JSON.stringify({engine:'IndexNow',status,urlCount:body.urlList.length,
          version:manifest.version,meaning:'Received for processing; does not guarantee indexing or ranking.'}));
        return;
      }
      if (status === 408 || status === 429 || status >= 500 && status <= 599) {
        throw new Retryable('Temporary IndexNow HTTP ' + status, retryAfter(response, now));
      }
      // Do not hammer the endpoint on bad credentials, malformed URLs, etc.
      throw new Error('Search notification rejected: HTTP ' + status + '; receipt not advanced.');
    } catch (error) {
      if (!(error instanceof Retryable)) throw error;
      last = error;
      log('Search notification attempt ' + attempt + ': ' + error.message);
      const delay = Math.max(error.retryAfterMs, Math.min(10000 * 2 ** (attempt - 1), 60000));
      if (!wait || attempt === maxAttempts || now() + delay >= deadline) break;
      await pause(delay);
    }
  }
  throw new Error((last?.message || 'Retry budget exhausted.') +
    ' Notification not acknowledged; receipt unchanged. A later scheduled run will retry.');
}

export async function notifySearch({config, manifest, publication, receiptPath, all = false,
  dryRun = false, wait = false, fetchImpl = fetch, pause = sleep, now = Date.now,
  log = console.log, waitMs = 8 * 60 * 1000, maxAttempts = 12}) {
  if (publication.private || manifest.private) {
    log('Private publication: no search-engine notification.');
    return {status:'private', receiptUpdated:false};
  }
  if (publication.private !== false || manifest.private !== false ||
      typeof publication.origin !== 'string' || publication.origin.replace(/\/$/, '') !== expectedOrigin ||
      manifest.origin !== expectedOrigin) throw new Error('Origin or privacy is outside the authorized website.');
  if (!/^[a-f0-9]{32}$/.test(config.indexNowKey)) throw new Error('Invalid verification key.');
  const receipt = readReceipt(receiptPath, log);
  const urls = selectUrls(manifest, receipt, {all, useReceipt: Boolean(receiptPath)});
  if (urls.length > 10000) throw new Error('More than 10,000 URLs; split the recovery into approved batches.');
  const body = {host:new URL(expectedOrigin).host, key:config.indexNowKey,
    keyLocation:expectedOrigin+'/'+config.indexNowKey+'.txt', urlList:urls};
  if (dryRun) {
    log(JSON.stringify({dryRun:true,host:body.host,urlCount:urls.length,version:manifest.version,
      receiptVersion:receipt?.version ?? null,urls}));
    return {status:'dry-run',receiptUpdated:false,urls};
  }
  if (!urls.length) {
    log('No unacknowledged URL changes.');
    return {status:'unchanged', receiptUpdated:false};
  }
  log(JSON.stringify({version:manifest.version,receiptVersion:receipt?.version ?? null,
    urlCount:urls.length,mode:all || receiptPath && !receipt ? 'full recovery' : 'changed URLs'}));
  await sendWithRetry({manifest, body, wait, fetchImpl, pause, now, log, waitMs, maxAttempts});
  // Only 200/202 may advance the receipt; crashes/cache failures safely replay.
  if (receiptPath) saveReceipt(receiptPath, manifest);
  return {status:'accepted',receiptUpdated:Boolean(receiptPath),urls};
}

async function main() {
  const args = process.argv.slice(2);
  const receiptIndex = args.indexOf('--receipt');
  const receiptPath = receiptIndex < 0 ? undefined : args[receiptIndex + 1];
  if (receiptIndex >= 0 && (!receiptPath || receiptPath.startsWith('--'))) throw new Error('--receipt requires a file path.');
  const result = await notifySearch({
    config:JSON.parse(fs.readFileSync(path.join(root,'data/search-discovery.json'),'utf8')),
    manifest:JSON.parse(fs.readFileSync(path.join(root,'dist/data/search-manifest.json'),'utf8')),
    publication:JSON.parse(fs.readFileSync(path.join(root,'data/publication.json'),'utf8')),
    all:args.includes('--all'), dryRun:args.includes('--dry-run'), wait:args.includes('--wait'), receiptPath
  });
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT,
    'receipt_updated=' + result.receiptUpdated + '\n');
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
