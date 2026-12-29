(() => {
  'use strict';
  function protectThumbnail(img) {
    const id = img.dataset.thumbnailId;
    if (!/^[\w-]{11}$/.test(id || '')) return;
    const remote = `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
    function fallback() { img.src = '/assets/new-channel-cover.svg'; img.classList.add('image-unavailable'); img.alt = 'Thumbnail unavailable; open the video to watch.'; }
    const recover = () => {
      if (img.getAttribute('src') === remote) return fallback();
      img.addEventListener('error', fallback, { once: true });
      img.src = remote;
    };
    img.addEventListener('error', recover, { once: true });
    if (img.complete && img.naturalWidth === 0) recover();
  }
  document.querySelectorAll('[data-thumbnail-id]').forEach(protectThumbnail);
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#primary-nav');
  if (menu && nav) {
    menu.hidden = false;
    nav.classList.add('is-collapsed');
    menu.addEventListener('click', () => {
      const open = menu.getAttribute('aria-expanded') !== 'true';
      menu.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
        menu.setAttribute('aria-expanded', 'false');
        nav.classList.remove('is-open');
        menu.focus();
      }
    });
  }

  const discovery = document.querySelector('[data-discovery]');
  if (discovery) {
    const form = discovery.querySelector('.filters');
    const fields = ['make', 'type', 'year', 'format'];
    const controls = Object.fromEntries(fields.map(key => [key, form.elements.namedItem(key)]));
    const cards = [...discovery.querySelectorAll('[data-video]')];
    const fixedFormat = discovery.dataset.fixedFormat || '';
    const baseMake = controls.make.value;
    const count = discovery.querySelector('[data-result-count]');
    const empty = discovery.querySelector('[data-empty]');
    const search = form.elements.namedItem('q');
    const sort = form.elements.namedItem('sort');
    const grid = discovery.querySelector('.video-grid');
    const sortLabel = discovery.querySelector('[data-sort-label]');
    const pick = discovery.querySelector('[data-pick]');
    const params = new URLSearchParams(location.search);
    if (search) search.value = (params.get('q') || '').slice(0, 120);
    if (sort) sort.value = params.get('sort') === 'oldest' ? 'oldest' : 'newest';
    for (const key of fields) {
      const value = params.get(key);
      if (value && !controls[key].disabled && [...controls[key].options].some(o => o.value === value)) controls[key].value = value;
    }
    function applyFilters(updateUrl = true) {
      const state = Object.fromEntries(fields.map(key => [key, key === 'format' && fixedFormat ? fixedFormat : controls[key].value]));
      let found = 0;
      const query = (search?.value || '').trim().toLocaleLowerCase();
      for (const card of cards) {
        const matches = fields.every(key => !state[key] || (card.dataset[key] || '').split('|').includes(state[key])) &&
          query.split(/\s+/).every(word => (card.dataset.search || card.textContent || '').toLocaleLowerCase().includes(word));
        card.hidden = !matches;
        if (matches) found++;
      }
      count.textContent = `${found} ${found === 1 ? 'video' : 'videos'}`;
      empty.hidden = found !== 0;
      const oldest = sort?.value === 'oldest';
      cards.sort((a,b) => (oldest ? 1 : -1) * (Date.parse(a.dataset.published) - Date.parse(b.dataset.published)));
      if (grid) cards.forEach(card => grid.append(card));
      if (sortLabel) sortLabel.textContent = oldest ? 'Oldest first' : 'Newest first';
      if (pick) { pick.hidden = false; pick.disabled = found === 0; }
      if (updateUrl) {
        const url = new URL(location.href);
        fields.forEach(key => {
          if (state[key] && !(key === 'format' && fixedFormat)) url.searchParams.set(key, state[key]);
          else url.searchParams.delete(key);
        });
        if (query) url.searchParams.set('q', search.value.trim()); else url.searchParams.delete('q');
        if (oldest) url.searchParams.set('sort', 'oldest'); else url.searchParams.delete('sort');
        history.replaceState(null, '', url.pathname + url.search + url.hash);
      }
      return { filters: {...state,q:search?.value||'',sort:sort?.value||'newest'}, count: found, videos: cards.filter(card => !card.hidden).map(card => card.dataset.video) };
    }
    function reset() {
      fields.forEach(key => { controls[key].value = key === 'format' ? fixedFormat : key === 'make' ? baseMake : ''; });
      if (search) search.value = '';
      if (sort) sort.value = 'newest';
      applyFilters();
    }
    form.addEventListener('submit', event => event.preventDefault());
    form.addEventListener('change', () => applyFilters());
    search?.addEventListener('input', () => applyFilters());
    pick?.addEventListener('click', () => {
      const choices = cards.filter(card => !card.hidden);
      if (!choices.length) return;
      const target = choices[Math.floor(Math.random() * choices.length)].dataset.url;
      if (target && (target.startsWith('/videos/') || /^https:\/\/www\.youtube\.com\/(watch\?|shorts\/)/.test(target))) window.location.assign(target + (target.startsWith('/') ? '#watch' : ''));
    });
    form.addEventListener('reset', event => { event.preventDefault(); reset(); });
    discovery.querySelector('[data-clear]').addEventListener('click', () => { reset(); controls.make.focus(); });
    applyFilters(false);
    // Live updates supplement the crawlable catalogue between hourly rebuilds.
    if (typeof fetch === 'function' && ['/', '/reviews/', '/long-videos/', '/shorts/'].includes(location.pathname)) {
      let refreshing = false;
      const feedStatus = discovery.querySelector('[data-feed-status]');
      const titleText = v => (v.automatic || !v.slug ? v.title.replace(/\s*#\S+/g, '').trim() : v.title);
      const videoUrl = v => v.slug ? `/videos/${v.slug}/` : v.isShort === true ? `https://www.youtube.com/shorts/${v.id}` : `https://www.youtube.com/watch?v=${v.id}`;
      const dateText = value => new Date(value).toLocaleDateString('en-CA',{day:'numeric',month:'short',year:'numeric',timeZone:'America/Toronto'});
      function createCard(v) {
        const title = titleText(v), url = videoUrl(v);
        const node = document.createElement('article');
        node.className = 'video-card' + (v.format === 'short' ? ' short-card' : '');
        Object.assign(node.dataset,{video:v.id,published:v.published,make:(v.makes||[]).join('|'),year:(v.years||[]).join('|'),type:(v.types||[]).join('|'),format:v.format,search:(v.originalTitle||v.title)+' '+(v.description||''),url});
        const link=document.createElement('a');link.className='card-image';link.href=url+(url.startsWith('/')?'#watch':'');link.setAttribute('aria-label','Watch '+title);
        const img=document.createElement('img');
        const saved=document.querySelector(`[data-thumbnail-id="${v.id}"]`);
        img.src=saved?.getAttribute('src')||`https://img.youtube.com/vi/${v.id}/hqdefault.jpg`;
        img.alt='YouTube thumbnail for '+(v.originalTitle||v.title);img.width=480;img.height=360;img.loading='lazy';img.dataset.thumbnailId=v.id;protectThumbnail(img);
        const badge=document.createElement('span');badge.className='image-label';badge.textContent=v.format==='short'?'Short':v.format==='long'?'Long video':'Video';
        const play=document.createElement('span');play.className='play-icon';play.setAttribute('aria-hidden','true');play.textContent='▶';link.append(img,badge,play);
        const copy=document.createElement('div');copy.className='card-copy';
        const meta=document.createElement('div');meta.className='meta';const label=document.createElement('span');label.textContent=v.kind||'New upload';const timestamp=document.createElement('time');timestamp.dateTime=v.published;timestamp.textContent=dateText(v.published);meta.append(label,timestamp);
        const heading=document.createElement('h3');const headingLink=document.createElement('a');headingLink.href=url;headingLink.textContent=title;heading.append(headingLink);copy.append(meta,heading);
        if(v.format==='long'&&v.description){const description=document.createElement('p');description.textContent=v.description;copy.append(description);}
        const tags=document.createElement('div');tags.className='card-tags';
        for(const make of v.makes||[]){const tag=document.createElement('a');tag.href='/reviews/?make='+encodeURIComponent(make);tag.textContent=make;tags.append(tag);}
        for(const year of v.years||[]){const tag=document.createElement('a');tag.href='/reviews/?year='+encodeURIComponent(year);tag.textContent=year;tags.append(tag);}
        copy.append(tags);
        node.append(link,copy);return node;
      }
      function addFilterOptions() {
        for(const key of ['make','type','year']) {
          const selected=controls[key].value;
          const values=[...new Set(cards.flatMap(card=>(card.dataset[key]||'').split('|').filter(Boolean)))].sort((a,b)=>key==='year'?Number(b)-Number(a):a.localeCompare(b));
          for(const value of values) if(![...controls[key].options].some(option=>option.value===value)) {
            const option=document.createElement('option');option.value=value;option.textContent=value;controls[key].append(option);
          }
          // Honour a bookmarked new make/year once its upload has arrived.
          const requested=new URLSearchParams(location.search).get(key);
          if(!selected&&requested&&values.includes(requested)) controls[key].value=requested;
        }
      }
      async function refreshChannel() {
        if(refreshing||document.visibilityState==='hidden')return;
        refreshing=true;
        try {
          const catalogueResponse=await fetch('/data/publication.json',{signal:AbortSignal.timeout(10000)});
          if(!catalogueResponse.ok)throw new Error('Catalogue unavailable');
          const catalogue=await catalogueResponse.json();
          let response;
          try{response=await fetch('/api/youtube-feed',{signal:AbortSignal.timeout(12000)});}catch{}
          if(!response?.ok)response=await fetch('/data/site-content.json',{signal:AbortSignal.timeout(8000)});
          if(!response.ok)throw new Error('Feed unavailable');
          const feed=await response.json();
          const merged=new Map(catalogue.videos.map(v=>[v.id,{...v,isShort:v.format==='short'?true:v.format==='long'?false:null}]));
          const live=new Map([...(feed.latestLongVideos||[]),...(feed.latestShorts||[]),...(feed.latestVideos||[])].map(v=>[v.id,v]));
          for(const v of live.values()) {
            if(!/^[\w-]{11}$/.test(v.id)||typeof v.title!=='string'||!Number.isFinite(Date.parse(v.published)))continue;
            const old=merged.get(v.id);
            const contentFormat=v.isShort===true?'short':v.isShort===false?'long':old?.format||'unclassified';
            merged.set(v.id,{...old,...v,description:(old?.editorial||old?.description?.startsWith("Buyer check"))?old.description:v.description||old?.description,format:contentFormat,originalTitle:v.title,title:old&&(!old.automatic||old.editorial)?old.title:v.title,makes:old&&(!old.automatic||old.editorial)?old.makes:v.makes||old?.makes||[],years:old&&(!old.automatic||old.editorial)?old.years:v.years||old?.years||[],types:old&&(!old.automatic||old.editorial)?old.types:v.types||old?.types||[]});
          }
          const current=[...merged.values()].sort((a,b)=>Date.parse(b.published)-Date.parse(a.published));
          for(const v of current) {
            const existing=cards.find(card=>card.dataset.video===v.id);
            if(existing) {
              // Refresh renamed automatic imports, format and link without losing the current filters.
              const fresh=createCard(v);
              if(Object.entries(fresh.dataset).every(([key,value])=>existing.dataset[key]===value)&&existing.querySelector('h3')?.textContent===titleText(v))continue;
              if(typeof existing.replaceWith==='function'){existing.replaceWith(fresh);cards[cards.indexOf(existing)]=fresh;}
              continue;
            }
            if(discovery.dataset?.feedOnly!==undefined||fixedFormat&&v.format!==fixedFormat)continue;
            const node=createCard(v);grid.append(node);cards.push(node);
          }
          addFilterOptions();applyFilters(false);
          document.querySelectorAll('[data-latest-format]').forEach(section=>{
            const strip=section.querySelector('.video-grid');
            const items=current.filter(v=>v.format===section.dataset.latestFormat).slice(Number(section.dataset.skip||0),Number(section.dataset.skip||0)+Number(section.dataset.limit));
            const old=[...strip.querySelectorAll('[data-video]')];
            if(old.length===items.length&&old.every((card,index)=>card.dataset.video===items[index].id&&card.querySelector('h3')?.textContent===titleText(items[index])))return;
            strip.replaceChildren(...items.map(createCard));
          });
          const lead=document.querySelector('[data-lead-video]');
          const newest=current.find(v=>v.format==='long');
          if(lead&&newest&&(newest.id!==lead.dataset.leadVideo||newest.automatic)) {
            const url=videoUrl(newest),imageLink=lead.querySelector('.lead-image'),img=createCard(newest).querySelector('img');
            img.loading='eager';img.fetchPriority='high';imageLink.href=url;imageLink.querySelector('img').replaceWith(img);
            lead.querySelector('.lead-index').textContent='01 / LATEST LONG VIDEO';
            lead.querySelector('.kicker').textContent='LATEST FULL VIDEO';const heading=lead.querySelector('[data-feature-title]')||lead.querySelector('h1');const titleLink=heading.querySelector('a');if(titleLink){titleLink.textContent=titleText(newest);titleLink.href=url;}else heading.textContent=titleText(newest);
            lead.querySelector('.lead-copy p').textContent=newest.description||'The newest full video from AutoTech Review. Watch the complete discussion on YouTube.';
            lead.querySelector('.lead-actions .button').href=url+(url.startsWith('/')?'#watch':'');lead.querySelector('.lead-actions .button').textContent='Watch the full video';lead.querySelector('.lead-date').textContent=dateText(newest.published)+' · Long video';lead.dataset.leadVideo=newest.id;lead.dataset.published=newest.published;
          }
          if(feedStatus)feedStatus.textContent=feed.stale||feed.source==='saved-catalogue'||!feed.source?'Showing saved coverage. Live channel checks retry automatically.':'Channel checked '+new Date(feed.updatedAt).toLocaleTimeString('en-CA',{hour:'numeric',minute:'2-digit',timeZone:'America/Toronto'})+' ET · Updates automatically';
        } catch {if(feedStatus)feedStatus.textContent='Showing saved coverage. Live channel checks retry automatically.';}
        finally{refreshing=false;}
      }
      refreshChannel();
      if(typeof setInterval==='function') {
        const timer=setInterval(refreshChannel,300000);
        document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refreshChannel();});
        window.addEventListener('pagehide',()=>clearInterval(timer),{once:true});
      }
    }
    window.addEventListener('popstate', () => {
      const next = new URLSearchParams(location.search);
      if (search) search.value = (next.get('q') || '').slice(0,120);
      if (sort) sort.value = next.get('sort') === 'oldest' ? 'oldest' : 'newest';
      fields.forEach(key => { const val=next.get(key)||''; controls[key].value=key==='format'&&fixedFormat?fixedFormat:[...controls[key].options].some(o=>o.value===val)?val:''; });
      applyFilters(false);
    });
    if (document.modelContext?.registerTool) {
      const lifecycle = new AbortController();
      const validInput = input => {
        if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Expected a filters object.');
        for (const [key, value] of Object.entries(input)) {
          if (key === 'q' && typeof value === 'string' && value.length <= 120) continue;
          if (key === 'sort' && ['newest','oldest'].includes(value)) continue;
          if (!fields.includes(key) || typeof value !== 'string' || ![...controls[key].options].some(o => o.value === value)) throw new Error('Unsupported filter: ' + key);
          if (key === 'format' && fixedFormat && value !== fixedFormat) throw new Error('This library has a fixed content format.');
        }
        return input;
      };
      try {
        Promise.resolve(document.modelContext.registerTool({
          name: 'filter_review_library', title: 'Filter AutoTech Review videos',
          description: 'Set the visible library filters and return matching video IDs. Changes only this page’s filters; does not publish or submit data.',
          inputSchema: { type: 'object', properties: { ...Object.fromEntries(fields.map(key=>[key,{type:'string',enum:key==='format'&&fixedFormat?[fixedFormat]:[...controls[key].options].map(o=>o.value)}])),q:{type:'string',maxLength:120},sort:{type:'string',enum:['newest','oldest']} }, additionalProperties:false },
          annotations: { readOnlyHint:false, untrustedContentHint:false },
          execute(input) { const parsed=validInput(input);Object.entries(parsed).forEach(([key,value])=>{const control=key==='q'?search:key==='sort'?sort:controls[key];if(control)control.value=value;});return applyFilters(); }
        }, {signal:lifecycle.signal})).catch(() => {});
        window.addEventListener('pagehide', () => lifecycle.abort(), {once:true});
      } catch { /* Browsers without the proposed API keep the normal controls. */ }
    }
  }

  document.querySelectorAll('[data-load-video]').forEach(button => {
    button.addEventListener('click', () => {
      const player = button.closest('[data-player]');
      const id = player.dataset.id;
      if (!/^[\w-]{11}$/.test(id)) return;
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;
      iframe.title = document.querySelector('h1')?.textContent || 'AutoTech Review video';
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      player.replaceChildren(iframe);
    });
  });

  document.querySelector('[data-print]')?.addEventListener('click', () => window.print());

  document.querySelectorAll('[data-share]').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', async () => {
      const status = button.closest('.share-tools, .watch-details, article')?.querySelector('[data-share-status]');
      const canonical = document.querySelector('link[rel="canonical"]')?.href;
      if (!canonical) return;
      try {
        if (typeof navigator.share === 'function') {
          await navigator.share({title:document.querySelector('h1')?.textContent || 'AutoTech Review',url:canonical});
          if(status) status.textContent = 'Share completed.';
        } else {
          await navigator.clipboard.writeText(canonical);
          if(status) status.textContent = 'Link copied.';
        }
      } catch(error) {
        if(error?.name==='AbortError') return;
        if(status) status.textContent = 'Copy this page’s address from your browser to share it.';
      }
    });
  });
  const copyFeed = document.querySelector('[data-copy-feed]');
  if(copyFeed) {
    copyFeed.hidden = false;
    copyFeed.addEventListener('click',async () => {
      const status = document.querySelector('[data-feed-copy-status]');
      try {
        const address = document.querySelector('.feed-address')?.href;
        if(!address) return;
        await navigator.clipboard.writeText(address);
        status.textContent = 'RSS address copied. Add it to your feed reader.';
      } catch { status.textContent = 'Copy the RSS address shown above and add it to your feed reader.'; }
    });
  }

  const filter=document.querySelector('#press-filter');
  const market=document.querySelector('#atr-market'), search=document.querySelector('#atr-search');
  if(filter && market && search){
    const cards=[...document.querySelectorAll('.press-card[data-market]')];
    try{market.value=localStorage.getItem('atr-market')||''}catch{}
    function update(){
      let count=0;
      const words=search.value.toLowerCase().trim().split(/\s+/);
      for(const card of cards){
        card.hidden=!(card.dataset.market.includes(market.value)&&(!filter.value||card.dataset.topic===filter.value)&&words.every(w=>card.textContent.toLowerCase().includes(w)));
        if(!card.hidden)count++;
      }
      document.querySelector('#atr-count').textContent=count?count+(count===1?' story':' stories'):'No matches. Try another search or reset the filters.';
    }
    function save(){try{localStorage.setItem('atr-market',market.value)}catch{} update()}
    market.onchange=save;filter.onchange=update;search.oninput=update;
    document.querySelector('#atr-clear').onclick=()=>{market.value=filter.value=search.value='';save()};
    update();
  }
  if(navigator.clipboard)for(const b of document.querySelectorAll('[data-feed-copy]')){
    b.hidden=false;
    b.onclick=async()=>{
      const url=b.previousElementSibling.href,status=b.closest('details').querySelector('small');
      try{await navigator.clipboard.writeText(url);status.textContent='Copied. Paste into your RSS reader.'}catch{status.textContent=url}
    };
  }
  const share=document.querySelector('[data-share-story]');
  if(share){
    share.hidden=false;
    share.addEventListener('click',async()=>{
      try {
        if(navigator.share)await navigator.share({title:document.title,url:document.querySelector('link[rel="canonical"]')?.href||location.href});
        else {await navigator.clipboard.writeText(location.href);share.textContent='Link copied';}
      } catch(error){if(error.name!=='AbortError')share.textContent='Copy the address from your browser';}
    });
  }
  const brief = document.querySelector('#partner-form');
  if (brief) {
    // Netlify removes this attribute after detecting the form at deploy time.
    // Until then, keep the usable email flow and do not offer an unregistered submission.
    if (brief.getAttribute('data-netlify') === 'true') {
      document.querySelector('#send-brief').hidden = true;
      document.querySelector('#submission-status').textContent = 'Use the email option below to send your brief directly to Rishi.';
    }
    function prepareBrief() {
      if (!brief.reportValidity()) return;
      const fd = new FormData(brief);
      const read = key => String(fd.get(key) || '').trim();
      const subject = `AutoTech Review partnership — ${read('company').replace(/[\r\n]/g, ' ')}`;
      const body = ['Hi Rishi,', '', 'We would like to discuss a campaign with AutoTech Review.', '', ...[['Name','name'],['Work email','email'],['Brand / agency','company'],['Website','website'],['Campaign type','campaign'],['Primary market','market'],['Budget and currency','budget'],['Timing','timing'],['Campaign details','details'],['Usage rights / exclusivity','rights']].map(([label,key])=>`${label}: ${read(key)||'Not specified'}`), '', 'We understand that paid campaigns use 50% before production and 50% after delivery or publication, as agreed. Usage rights and exclusivity are scoped separately.'].join('\n');
      document.querySelector('#prepared-brief').value = body;
      document.querySelector('#open-brief').href = `mailto:autotechreview51@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      document.querySelector('.draft-result').hidden = false;
      document.querySelector('.draft-result').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});
    }
    document.querySelector('#prepare-email')?.addEventListener('click',prepareBrief);
    brief.addEventListener('submit', async event => {
      event.preventDefault();
      if(location.hostname.endsWith('.pages.dev') || document.documentElement.hasAttribute('data-email-only')){prepareBrief();return;}
      if (!brief.reportValidity() || brief.dataset.sending === 'true') return;
      const status=document.querySelector('#submission-status');
      const button=document.querySelector('#send-brief');
      const fd=new FormData(brief);
      if (String(fd.get('bot-field')||'').trim()) return;
      brief.dataset.sending='true';button.disabled=true;
      status.textContent='Sending your brief…';
      try {
        const response=await fetch('/', {method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(fd).toString(),signal:AbortSignal.timeout(20000)});
        if(!response.ok)throw new Error('Submission not accepted');
        status.textContent='Your campaign brief has been submitted. Thank you — keep a copy for your records.';
        button.textContent='Brief submitted';
        status.focus();
      } catch {
        status.textContent='We could not confirm delivery. Your details are still here. Please use “Prepare email instead” and send the brief directly to autotechreview51@gmail.com.';
        button.disabled=false;brief.dataset.sending='false';status.focus();
      }
    });
    document.querySelector('#copy-brief')?.addEventListener('click', async () => {
      const text = document.querySelector('#prepared-brief');
      const status = document.querySelector('.copy-status');
      try { await navigator.clipboard.writeText(text.value); status.textContent = 'Brief copied. Paste it into your email.'; }
      catch { text.focus();text.select();status.textContent = 'Copy is unavailable here. The draft is selected so you can copy it manually.'; }
    });
  }
})();

;(()=>{
 const bar=document.querySelector('.brief');
 if(!bar)return;
 const items=[...bar.querySelectorAll('.brief-slots a')];
 const news=document.querySelector('.press-block .press-card');
 if(news){
  items[0].href=news.href;
  const label=document.createElement('b');
  label.textContent='Latest news';
  items[0].replaceChildren(label,news.querySelector('h2').textContent);
 }
 const controls=bar.querySelector('.brief-btns');
 const [prev,pause,next]=controls.querySelectorAll('button');
 controls.hidden=false;
 let current=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,timer;
 function update(delta){
  current=(current+delta+items.length)%items.length;
  items.forEach((a,i)=>a.hidden=i!==current);
  pause.textContent=playing?'Pause':'Play';
  clearTimeout(timer);
  if(playing&&!document.hidden)timer=setTimeout(()=>{
    if(bar.matches(':hover')||items[current].matches(':focus'))update(0);
    else update(1);
  },8000);
 }
 prev.onclick=()=>{playing=false;update(-1)};
 next.onclick=()=>{playing=false;update(1)};
 pause.onclick=()=>{playing=!playing;update(0)};
 document.addEventListener('visibilitychange',()=>update(0));
 update(0);
})();

;(()=>{
 const button=document.querySelector('[data-share-story]');
 if(!button)return;
 const canonical=document.querySelector('link[rel="canonical"]');
 if(!canonical)return;
 const url=new URL(canonical.href);
 if(!/^\/(news|rankings|start)\//.test(url.pathname))return;
 const headline=document.querySelector('main h1');
 if(!headline)return;
 const picks=Array.from(document.querySelectorAll('.ed-list li h2'),el=>el.textContent.trim());
 const isNews=url.pathname.startsWith('/news/');
 const published=document.querySelector('.press-story time');
 const heading=url.pathname==='/start/'?'Rishi’s picks & buyer tools':headline.textContent.trim();
 const box=document.createElement('div');
 box.className='atr-export';
 const status=document.createElement('span');
 status.setAttribute('role','status');
 function action(label,fn){
  const el=document.createElement('button');
  el.type='button';el.textContent=label;el.addEventListener('click',fn);box.append(el);
 }
 action('Save Story image',()=>{
  try{
   const canvas=document.createElement('canvas');
   canvas.width=1080;canvas.height=1920;
   const ctx=canvas.getContext('2d');
   const sky=ctx.createLinearGradient(0,0,1080,1800);
   sky.addColorStop(0,'#28588a');sky.addColorStop(.48,'#101d35');sky.addColorStop(1,'#060b16');
   ctx.fillStyle=sky;ctx.fillRect(0,0,1080,1920);
   ctx.fillStyle='#fa375e';ctx.fillRect(76,244,15,48);
   ctx.fillStyle='white';ctx.font='bold 46px sans-serif';ctx.fillText('AutoTech Review',111,284);
   ctx.fillStyle='#aedfff';ctx.font='bold 32px sans-serif';
   ctx.fillText(isNews?'CAR NEWS  /  '+(published?.textContent||''):picks.length?'CANADA  /  '+url.pathname.split('/')[2]:'BUYER GUIDE',76,392);
   function block(str,y,maxHeight,start){
    let size=start,lines;
    do{
     ctx.font='bold '+size+'px sans-serif';lines=[''];
     for(const word of str.trim().split(/\s+/)){
      const i=lines.length-1,test=(lines[i]+' '+word).trim();
      if(lines[i]&&ctx.measureText(test).width>920)lines.push(word);
      else lines[i]=test;
     }
     if(lines.length*size*1.14<=maxHeight)break;
     size-=2;
    }while(size>22);
    ctx.fillStyle='white';
    for(const line of lines){y+=size*1.14;ctx.fillText(line,76,y,920)}
   }
   block(heading,445,picks.length?346:530,90);
   if(picks.length){
    picks.slice(0,5).forEach((name,i)=>{
     const y=926+i*114;
     ctx.fillStyle='#ff708b';ctx.font='bold 50px sans-serif';ctx.fillText('0'+(i+1),76,y);
     ctx.fillStyle='#fff';ctx.font='bold 51px sans-serif';ctx.fillText(name,184,y,810);
    });
   }else{
    const detail=document.querySelector('.press-story .lede,.ed-head p')?.textContent||'Check your deal, see the Canadian Top 5 or watch the latest review.';
    block(detail,1040,385,45);
   }
   ctx.fillStyle='#ff4567';ctx.fillRect(76,1500,920,6);
   ctx.font='bold 46px sans-serif';ctx.fillStyle='#fff';ctx.fillText('autotechreview.ca',76,1590);
   const link=document.createElement('a');
   link.href=canvas.toDataURL('image/png');link.download='autotech-'+url.pathname.split('/').filter(Boolean).pop()+'.png';link.click();document.dispatchEvent(new CustomEvent('atr-action',{detail:'save_story_card'}));
   status.textContent='Add the PNG to your Story, then paste the copied URL into a link sticker.';
  }catch{status.textContent='Image export unavailable. Use the share button instead.'}
 });
 const source=document.createElement('select');
 source.setAttribute('aria-label','Where will you share this link?');
 for(const [value,label] of [['reader','Share anywhere'],['instagram','Instagram'],['facebook','Facebook'],['youtube','YouTube']])source.add(new Option(label,value));
 box.append(source);
 action('Copy Story link',async()=>{
  const target=new URL(url.href);
  target.searchParams.set('utm_source',source.value);
  target.searchParams.set('utm_medium',source.value==='youtube'?'video':'social');
  target.searchParams.set('utm_campaign','story_'+url.pathname.split('/')[1]);
  try{await navigator.clipboard.writeText(target.href);document.dispatchEvent(new CustomEvent('atr-action',{detail:'copy_story_link'}));status.textContent='Copied for your Story link sticker.'}
  catch{status.textContent=target.href}
 });
 box.append(status);button.after(box);
})();
