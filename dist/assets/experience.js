(() => {
  'use strict';
  const keys={garage:'atr-garage-v1',visit:'atr-last-visit-v1',quiz:'atr-quiz-v1'};
  let persistent=true;
  function read(key,fallback){try{const raw=localStorage.getItem(key);return raw?JSON.parse(raw):fallback;}catch{persistent=false;return fallback;}}
  function write(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{persistent=false;return false;}}
  function validUrl(value){try{const u=new URL(value,location.origin);return (u.origin===location.origin&&/^\/videos\/[a-z0-9_-]+\/$/.test(u.pathname))||(u.origin==='https://www.youtube.com'&&/^\/(watch|shorts\/)/.test(u.pathname));}catch{return false;}}
  let garage=read(keys.garage,[]);if(!Array.isArray(garage))garage=[];
  garage=garage.filter(v=>v&&typeof v.id==='string'&&/^[\w-]{11}$/.test(v.id)&&typeof v.title==='string'&&typeof v.url==='string'&&validUrl(v.url)).slice(0,100);
  let toast;
  function say(message){if(!toast){toast=document.createElement('div');toast.className='storage-toast';toast.setAttribute('role','status');document.body.append(toast);}toast.textContent=message;toast.hidden=false;clearTimeout(say.timer);say.timer=setTimeout(()=>{toast.hidden=true;},4000);}
  function syncButtons(){document.querySelectorAll('[data-save-review]').forEach(b=>{const saved=garage.some(v=>v.id===b.dataset.saveReview);if(b.getAttribute('aria-pressed')!==String(saved))b.setAttribute('aria-pressed',String(saved));const label=saved?'Saved to garage':'Save review';if(b.textContent!==label)b.textContent=label;});document.querySelectorAll('[data-garage-count]').forEach(n=>{if(n.textContent!==String(garage.length))n.textContent=String(garage.length);});}
  function save(video){const exists=garage.some(v=>v.id===video.id);if(!exists&&garage.length>=100){say('Your garage has 100 reviews. Remove one to save another.');return;}garage=exists?garage.filter(v=>v.id!==video.id):[video,...garage];const kept=write(keys.garage,garage);syncButtons();renderGarage();say(kept?(exists?'Removed from your garage.':'Saved. Find it in My Garage next time.'):'Browser storage is unavailable. This watchlist will reset when you leave.');}
  function enhanceCards(){document.querySelectorAll('.video-card[data-video]').forEach(card=>{if(card.querySelector('[data-save-review]'))return;const title=card.querySelector('h3');const url=card.dataset.url;if(!title||!validUrl(url))return;const button=document.createElement('button');button.type='button';button.className='save-review';button.dataset.saveReview=card.dataset.video;button.setAttribute('aria-label','Save review: '+title.textContent);button.addEventListener('click',()=>save({id:card.dataset.video,title:title.textContent.trim().slice(0,300),url}));card.querySelector('.card-copy')?.append(button);});syncButtons();}
  function renderGarage(){const list=document.querySelector('[data-garage-list]');if(!list)return;list.replaceChildren();const note=document.querySelector('[data-storage-status]');if(!persistent&&note)note.textContent='Browser storage is unavailable. Your watchlist will reset when you leave this page.';if(!garage.length){const p=document.createElement('p');p.textContent='An empty garage is full of possibilities. Save a review to start your shortlist.';const a=document.createElement('a');a.className='button';a.href='/long-videos/';a.textContent='Find your first review ↗';list.append(p,a);return;}garage.forEach(v=>{const article=document.createElement('article');article.className='garage-item';const img=document.createElement('img');img.src='/assets/thumbnails/'+v.id+'.jpg';img.alt='';img.width=480;img.height=270;img.loading='lazy';img.addEventListener('error',()=>{img.src='/assets/new-channel-cover.svg';},{once:true});const copy=document.createElement('div');const title=document.createElement('h2');const a=document.createElement('a');a.href=v.url;a.textContent=v.title;title.append(a);const watch=document.createElement('a');watch.href=v.url;watch.className='text-link';watch.textContent='Open review ↗';copy.append(title,watch);const remove=document.createElement('button');remove.className='save-review';remove.type='button';remove.textContent='Remove';remove.setAttribute('aria-label','Remove '+v.title+' from garage');remove.addEventListener('click',()=>{save(v);const next=list.querySelector('button')||list.querySelector('a');next?.focus();});article.append(img,copy,remove);list.append(article);});}
  const prior=read(keys.visit,null);const previous=typeof prior==='number'&&Number.isFinite(prior)?prior:null;
  function welcome(){const message=document.querySelector('[data-return-message]');if(!message)return;const dates=[...document.querySelectorAll('[data-video][data-published]')].map(x=>({id:x.dataset.video,date:Date.parse(x.dataset.published)}));const unseen=new Set(dates.filter(v=>previous&&v.date>previous).map(v=>v.id)).size;const label=previous?(unseen?`Welcome back. ${unseen} new ${unseen===1?'video':'videos'} since your last visit.`:'Welcome back. Your next closer look starts here.'):'New cars. More details. Keep exploring.';if(message.textContent!==label)message.textContent=label;}
  enhanceCards();renderGarage();welcome();write(keys.visit,Date.now());
  let scheduled=false;new MutationObserver(()=>{if(scheduled)return;scheduled=true;queueMicrotask(()=>{scheduled=false;enhanceCards();welcome();});}).observe(document.querySelector('main'),{childList:true,subtree:true});
  window.addEventListener('storage',e=>{if(e.key===keys.garage){let incoming=read(keys.garage,[]);garage=Array.isArray(incoming)?incoming.filter(v=>v&&/^[\w-]{11}$/.test(v.id)&&typeof v.title==='string'&&validUrl(v.url)).slice(0,100):[];syncButtons();renderGarage();}});
  const quiz=document.querySelector('[data-car-quiz]');if(!quiz)return;
  // Evergreen questions rotate in sets of three on Mondays, using Toronto's calendar.
  const bank=[
    ['Which type of hybrid can you recharge from a wall charger?',['A conventional hybrid','A plug-in hybrid','Both, always'],1,'A plug-in hybrid (PHEV) can accept an external charge. A conventional hybrid replenishes its battery while driving.'],
    ['Regenerative braking primarily turns slowing down into…',['Energy stored in the battery','Extra fuel in the tank','More tyre pressure'],0,'An electric motor acts as a generator during deceleration, recovering some energy that would otherwise become heat.'],
    ['In L/100 km, which figure uses less fuel for the same distance?',['9.0 L/100 km','6.0 L/100 km','They are equal'],1,'Lower L/100 km means fewer litres used per 100 kilometres. Keep test conditions comparable.'],
    ['Does all-wheel drive remove the need for suitable winter tyres?',['Yes, on any road','Only in an SUV','No'],2,'AWD helps deliver power to the road. It does not replace the grip suitable tyres provide for braking and turning.'],
    ['Does a bigger infotainment screen guarantee wireless CarPlay?',['Yes','No','Only with navigation'],1,'Screen size does not confirm phone connectivity. Check the exact trim, model year and market, then connect your own phone.'],
    ['What does a lower monthly payment tell you by itself?',['The car costs less overall','The interest rate is lower','Not enough to compare total cost'],2,'A longer loan or a larger down payment can reduce the payment. Compare term, rate, fees, down payment and total paid.'],
    ['What is a blind-spot warning designed to do?',['Replace a shoulder check','Alert you to a detected vehicle','Guarantee the lane is clear'],1,'It is an assistance feature with detection limits. It does not replace checking mirrors and the surrounding road.'],
    ['Which unit describes an EV battery’s energy capacity?',['kWh','kW','km/h'],0,'Kilowatt-hours (kWh) measure energy. Kilowatts (kW) measure power, including charging power.'],
    ['Is a charger’s advertised maximum always your actual charging speed?',['Yes','No','Only above 80% charge'],1,'Actual power depends on the vehicle, battery temperature, state of charge, charger and other conditions.'],
    ['What should you bring to check a car’s phone integration?',['Only a screenshot','Your own phone and cable','A new SIM card'],1,'Try your own phone, cable, navigation and audio before buying. Compatibility and connection modes vary by vehicle.'],
    ['What is the most useful way to check boot space?',['Only compare litres','Only look at the opening','Try the items you actually carry'],2,'Cargo volume is useful, but the shape, opening, loading lip and your own luggage or stroller matter too.'],
    ['Does a Canadian trim name guarantee identical U.S. equipment?',['Yes','No','Only for SUVs'],1,'Equipment and trim names can differ by country and year. Check the specification for the market you are buying in.']
  ];
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Toronto',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const part=t=>Number(parts.find(p=>p.type===t).value);const today=new Date(Date.UTC(part('year'),part('month')-1,part('day')));const day=(today.getUTCDay()+6)%7;const monday=new Date(today.getTime()-day*86400000);const week=monday.toISOString().slice(0,10);const cycle=((Math.floor((monday-Date.UTC(2026,9,19))/604800000)%4)+4)%4;const questions=bank.slice(cycle*3,cycle*3+3);const edition=document.querySelector('[data-quiz-edition]');if(edition)edition.textContent='WEEK OF '+monday.toLocaleDateString('en-CA',{month:'short',day:'numeric',timeZone:'UTC'}).toUpperCase();
  let state=read(keys.quiz,{});if(!state||state.week!==week||!Array.isArray(state.answers))state={week,answers:[]};state.answers=state.answers.slice(0,3).filter(a=>Number.isInteger(a)&&a>=0&&a<3);
  function draw(){quiz.replaceChildren();const progress=document.createElement('p');progress.className='quiz-progress';if(state.answers.length===3){const score=state.answers.reduce((sum,a,i)=>sum+(a===questions[i][2]?1:0),0);progress.textContent='THIS WEEK / COMPLETE';const result=document.createElement('p');result.className='quiz-result';result.textContent=score+' / 3';const note=document.createElement('p');note.className='quiz-complete-note';note.textContent=(score===3?'You know your stuff. ': 'A few more details for your next car decision. ')+(persistent?'Your result is saved here. ':'This result cannot be saved in this browser. ')+'Come back Monday for the next set. Sets rotate every four weeks.';const replay=document.createElement('button');replay.type='button';replay.className='button quiz-next';replay.textContent='Try again';replay.addEventListener('click',()=>{state.answers=[];write(keys.quiz,state);draw();quiz.querySelector('button')?.focus();});quiz.append(progress,result,note,replay);return;}
    const index=state.answers.length;const [question,options,answer,explanation]=questions[index];progress.textContent=`QUESTION ${index+1} / 3`;const heading=document.createElement('p');heading.className='quiz-question';heading.textContent=question;const choices=document.createElement('div');choices.className='quiz-options';const feedback=document.createElement('p');feedback.className='quiz-explanation';feedback.setAttribute('role','status');const next=document.createElement('button');next.className='button quiz-next';next.type='button';next.hidden=true;next.textContent=index===2?'See my result ↗':'Next question ↗';next.addEventListener('click',()=>{draw();quiz.querySelector('button')?.focus();});options.forEach((option,i)=>{const b=document.createElement('button');b.type='button';b.textContent=option;b.addEventListener('click',()=>{choices.querySelectorAll('button').forEach((x,j)=>{x.disabled=true;if(j===answer)x.classList.add('correct');if(j===i&&i!==answer)x.classList.add('incorrect');});state.answers.push(i);write(keys.quiz,state);feedback.textContent=(i===answer?'Correct. ':'Not quite. Correct answer: '+options[answer]+'. ')+explanation;next.hidden=false;});choices.append(b);});quiz.append(progress,heading,choices,feedback,next);}
  draw();
})();

;(() => {
  const box=document.querySelector('[data-watch]');
  if(!box)return;
  const rows=JSON.parse(box.querySelector('template').content.textContent);
  const form=box.querySelector('form'),input=form.querySelector('input'),tags=box.querySelector('.watch-tags'),results=box.querySelector('.watch-results'),status=box.querySelector('[role=status]'),mark=box.querySelector('.watch-read');
  const key='atr-reader-v1',norm=x=>x.toLowerCase().replace(/[^a-z0-9]/g,'');
  let topics=[],seen=[],temporary=false;
  try{
    const saved=JSON.parse(localStorage.getItem(key)||'{}');
    if(Array.isArray(saved.topics))topics=saved.topics.filter(t=>typeof t==='string'&&norm(t)).slice(0,10);
    if(Array.isArray(saved.seen))seen=saved.seen;
  }catch{temporary=true}
  function save(){
    try{localStorage.setItem(key,JSON.stringify({topics,seen:seen.slice(-100)}))}catch{temporary=true}
    render();
  }
  function follow(term){
    term=term.trim();
    if(!norm(term)){status.textContent='Enter a brand, model or topic.';return}
    if(!topics.some(t=>norm(t)===norm(term))){
      if(topics.length>=10){status.textContent='Remove one topic to follow another.';return}
      topics.push(term);
    }
    input.value='';save();
  }
  function render(){
    tags.replaceChildren();results.replaceChildren();
    for(const t of topics.length?topics:['Hybrid','Honda','RAV4','Car tech']){
      const button=document.createElement('button');
      button.type='button';button.textContent=topics.length?t+' ×':'+ '+t;
      button.setAttribute('aria-label',(topics.length?'Unfollow ':'Follow ')+t);
      button.onclick=()=>{if(topics.length){topics=topics.filter(x=>x!==t);save()}else follow(t)};
      tags.append(button);
    }
    const hits=rows.filter(r=>topics.some(t=>[r[1],r[3],r[4]].some(x=>norm(x).includes(norm(t)))));
    const unread=hits.filter(r=>!seen.includes(r[0]));
    status.textContent=(temporary?'Storage unavailable. Changes last for this page only. ':'')+(topics.length?(hits.length?unread.length+' unread · '+hits.length+' matching':'No matches in recent coverage. Try a broader term or check back later.'):'');
    mark.hidden=!unread.length;
    mark.onclick=()=>{seen=[...new Set([...seen,...hits.map(r=>r[0])])];save()};
    for(const [url,title,market,,,date] of hits){
      const a=document.createElement('a'),meta=document.createElement('small');
      a.href=url;meta.textContent=(seen.includes(url)?'':'UNREAD · ')+market+' · '+date;
      a.addEventListener('click',()=>{if(!seen.includes(url)){seen.push(url);try{localStorage.setItem(key,JSON.stringify({topics,seen:seen.slice(-100)}))}catch{}}});
      a.append(meta,title);results.append(a);
    }
  }
  form.onsubmit=event=>{event.preventDefault();follow(input.value)};
  render();box.hidden=false;
})();


;(()=>{
  const form=document.getElementById('timing');
  if(!form)return;
  const fields=form.elements, output=form.querySelector('.clock-result'), feed=document.getElementById('timing-news');
  const stories=JSON.parse(document.getElementById('timing-data').content.textContent);
  const initial=output.innerHTML;
  const clean=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
  let rows=[];
  function choices(){
    const options=document.getElementById('car-options');
    options.replaceChildren();
    const values=new Set(rows.filter(r=>r[0]===fields.country.value).map(r=>r[2]+' '+r[3]));
    for(const value of values)options.append(new Option(value,value));
  }
  fetch('/data/research-directory.json').then(r=>r.json()).then(d=>{rows=d.rows;choices()}).catch(()=>{});
  function suggestions(){
    const term=clean(fields.vehicle.value),market=fields.country.value==='CA'?'Canada':'US';
    feed.replaceChildren();
    const model=rows.find(r=>r[0]===fields.country.value&&clean(r[2]+r[3])===term);
    const base=model&&clean(model[3].split(' ')[0]);
    const matches=stories.filter(([title,region])=>region.includes(market)&&(!term||clean(title).includes(term)||(base&&base.length>=3&&clean(title).includes(base))));
    const heading=document.createElement('h3');
    heading.textContent=!term?'Latest market coverage':matches.length?'Matching headlines':'No matching headline yet';
    feed.append(heading);
    for(const [title,,href] of matches.slice(0,3)){
      const link=document.createElement('a'); link.href=href;link.textContent=title; feed.append(link);
    }
  }
  suggestions();
  form.oninput=()=>{output.innerHTML=initial;suggestions()};
  fields.country.onchange=()=>{choices();for(const key of ['today','later','cost','nowRebate','futureRebate'])fields[key].value=fields[key].defaultValue;output.innerHTML=initial;suggestions()};
  form.onreset=()=>setTimeout(()=>{choices();suggestions();output.innerHTML=initial},0);
  function calculate(today,nowRebate,months,cost,later,futureRebate){
    if(nowRebate>today||later!==null&&futureRebate>later)return null;
    const net=today-nowRebate,extra=months*cost;
    return {net,extra,target:net-extra+futureRebate,difference:later===null?null:later-futureRebate+extra-net};
  }
  form.onsubmit=event=>{
    event.preventDefault();
    const cents=k=>Math.round(Number(fields[k].value)*100);
    const result=calculate(cents('today'),cents('nowRebate'),Number(fields.months.value),cents('cost'),fields.later.value?cents('later'):null,cents('futureRebate'));
    const money=n=>new Intl.NumberFormat('en-CA',{style:'currency',currency:fields.country.value==='CA'?'CAD':'USD',currencyDisplay:'code'}).format(n/100);
    const show=(tag,txt)=>{const el=document.createElement(tag);el.textContent=txt;output.append(el)};
    output.replaceChildren();
    if(!result){show('h2','Check your rebates');show('p','A rebate cannot exceed the quoted price.');output.focus();return}
    const {net,extra,target,difference}=result;
    show('span','PURCHASE COST COMPARISON');
    show('h2',difference===null?(net<=extra?'Waiting cannot save money on these figures':'Aim below '+money(target)):difference===0?'Both options cost the same':(difference>0?'Buying now':'Waiting')+' saves '+money(Math.abs(difference)));
    show('p','Net cost today: '+money(net)+'. Extra cost over '+fields.months.value+' month(s): '+money(extra)+'.');
    if(difference!==null)show('p','Later cost with rebate and waiting expenses: '+money(net+difference)+'.');
    if(net>=extra)show('p','Break-even later quote before rebates: '+money(target)+'. A lower quote favours waiting.');
    else show('p','Waiting expenses alone exceed today’s net cost.');
    show('p','Use these figures as a negotiating target. Ask for a written quote with the rebate expiry date.');
    output.focus();
  };
})();

;(() => {
  if(location.pathname!=='/') return;
  const news=document.querySelector('.shell.press-block');
  if(!news) return;
  const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Toronto'});
  const link='https://www.autotechreview.ca/tools/buy-now-or-wait/';
  let current='', panel;
  function refresh(){
    const date=day.format(new Date());
    if(date===current) return;
    current=date;
    panel?.remove();
    if(date<'2026-12-25'||date>'2027-01-03') return;
    const key='atr-holiday-'+date;
    try{if(localStorage.getItem(key))return;}catch{}
    const [label,title,copy]=date==='2026-12-25'
      ? ['From Rishi & AutoTech Review','Merry Christmas!','Wherever the road takes you, may it bring you closer to the people you love. Drive safe and make memories.']
      : date<'2027-01-01'
      ? ['Boxing Week','Is that deal worth it?','Ask for the total with taxes and fees. Compare it with the price you’d need in January to make waiting worthwhile.']
      : ['Happy New Year · 2027','New year, new car?','Start with a written quote. See how much the price needs to drop to cover the cost of waiting.'];
    const box=document.createElement('aside');
    panel=box;
    box.className='shell atr-season';
    box.setAttribute('aria-label',title);
    box.innerHTML='<div><button type="button" aria-label="Dismiss for today">×</button><strong>'+label+'</strong><h2>'+title+'</h2><p>'+copy+'</p><nav aria-label="Holiday tools"><a href="/tools/buy-now-or-wait/">Buy now or wait? →</a><a href="/tools/fuel-cost-calculator/">Annual fuel costs</a><a href="/guides/winter-family/">Winter test drive</a><button type="button" aria-live="polite">Share buying tool</button></nav></div>';
    box.querySelector('button').onclick=()=>{
      try{localStorage.setItem(key,'1');}catch{}
      box.remove();
    };
    const share=box.querySelector('nav button');
    share.onclick=async()=>{
      try{
        if(navigator.share) return await navigator.share({title:'Buy now or wait?',text:'How much would the price have to drop to make waiting worth it?',url:link});
        await navigator.clipboard.writeText(link);
        share.textContent='Link copied';
      }catch(e){if(e.name!=='AbortError') window.prompt('Copy the buying tool link',link);}
    };
    news.before(box);
  }
  refresh();
  if(current<='2027-01-03'){
    document.addEventListener('visibilitychange',refresh);
    setInterval(refresh,60000);
  }
})();

;(() => {
  const hero=document.querySelector('.experience-home .atr-hero');
  if(!hero || document.getElementById('snow-start')) return;
  const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Toronto'});
  const today=()=>date.format(new Date());
  if(today()<'2026-12-25'||today()>'2027-01-03')return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const read=k=>{try{return localStorage.getItem(k)}catch{return null}};
  const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
  const card=document.createElement('section');
  card.id='snow-start';
  card.className='shell';
  card.setAttribute('aria-label','Holiday reaction challenge');
  card.innerHTML='<div class="ss-track"><div class="ss-copy"><div class="ss-tag">❄ &nbsp; AutoTech Review &nbsp; / &nbsp; Holiday challenge</div><h2>Beat the lights<span>.</span></h2><p>Tap as soon as the lights turn green. Can you beat 300 ms?</p><div class="ss-board"><div class="ss-lights" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><output aria-live="polite">Ready?</output></div><div class="ss-row"><button class="ss-play">Start challenge</button><button class="ss-share">Challenge a friend ↗</button></div><div class="ss-row ss-foot"><span></span><button class="ss-snow"></button></div></div></div>';
  // Shared challenge links still open the game; other visits keep the homepage focused.
  if(location.hash==='#snow-start')hero.after(card);
  const find=s=>card.querySelector(s);
  const play=find('.ss-play'),share=find('.ss-share'),out=find('output'),bestLabel=find('.ss-foot span'),toggle=find('.ss-snow');
  const bestKey='atr-sprint-2026';
  let best=Number(read(bestKey))||0,score=0,state='idle',timer,start;
  function record(){bestLabel.textContent=best?'Personal best · '+best+' ms':'Best time saved on this device'}
  record();
  function reset(message){
    clearTimeout(timer);
    state='idle';card.dataset.phase=state;
    play.textContent='Play again';share.disabled=false;out.textContent=message;
  }
  play.onclick=()=>{
    const now=performance.now();
    if(state==='wait'){reset('Too soon!');return}
    if(state==='go'){
      score=Math.max(1,Math.round(now-start));
      if(!best||score<best){best=score;save(bestKey,String(best));record()}
      reset(score+' ms');play.textContent='Race again';
      share.textContent='Share '+score+' ms ↗';return;
    }
    share.disabled=true;state='wait';card.dataset.phase=state;
    play.textContent='Wait for green';out.textContent='Hold…';
    timer=setTimeout(()=>{
      if(document.hidden){reset('Paused');return}
      state='go';card.dataset.phase=state;out.textContent='GO!';play.textContent='TAP!';
      start=performance.now();timer=setTimeout(()=>reset('Try again'),5000);
    },1400+Math.random()*3100);
  };
  play.onkeydown=e=>{if(e.repeat)e.preventDefault()};
  share.onclick=async()=>{
    const url='https://www.autotechreview.ca/#snow-start';
    const text=score?'I clocked '+score+' ms in the AutoTech Review holiday challenge. Can you beat me?':'Can you beat 300 ms? Try the AutoTech Review holiday challenge!';
    try{
      if(navigator.share)return await navigator.share({title:'Beat the lights',text,url});
      await navigator.clipboard.writeText(text+' '+url);
      share.textContent='Copied!';
    }catch(e){if(e.name!=='AbortError')window.prompt('Copy your challenge',text+' '+url)}
  };
  const layer=document.createElement('div');
  layer.className='atr-flurries';layer.setAttribute('aria-hidden','true');
  hero.append(layer);
  let snow=read('atr-snow')!=='off'&&!reduced.matches;
  function render(){
    toggle.textContent=snow?'Turn snow off':'Turn snow on';
    layer.replaceChildren();
    if(!snow)return;
    for(let i=0;i<(innerWidth<720?18:40);i++){
      const flake=document.createElement('b'),depth=Math.random();
      flake.style.left=Math.random()*105-4+'%';
      flake.style.width=flake.style.height=2+depth*4+'px';
      flake.style.opacity=.4+.52*depth;
      flake.style.animationDuration=18-10*depth+'s';
      flake.style.animationDelay=-20*Math.random()+'s';
      layer.append(flake);
    }
  }
  if(!card.isConnected){toggle.className='hero-snow';hero.append(toggle);}
  render();
  toggle.onclick=()=>{snow=!snow;save('atr-snow',snow?'on':'off');render()};
  const motion=()=>{if(reduced.matches){snow=false;render()}};
  reduced.addEventListener('change',motion);
  function check(){
    if(document.hidden&&state!=='idle')reset('Paused');
    if(today()>'2027-01-03'){
      clearInterval(clock);clearTimeout(timer);layer.remove();toggle.remove();card.remove();
      reduced.removeEventListener('change',motion);document.removeEventListener('visibilitychange',check);
    }
  }
  const clock=setInterval(check,60000);
  document.addEventListener('visibilitychange',check);
  if(location.hash==='#snow-start')card.scrollIntoView({block:'center'});
})();

;(()=>{
 const dialog=document.querySelector('#check-deal');
 if(!dialog)return;
 const form=dialog.querySelector('#quote-check'),result=dialog.querySelector('output');
 function openDeal(){if(!dialog.open)dialog.showModal()}
 document.querySelector('.drive-actions a[href="#check-deal"]').addEventListener('click',e=>{
   e.preventDefault();openDeal();
 });
 if(location.hash==='#check-deal')openDeal();
 window.addEventListener('hashchange',()=>{if(location.hash==='#check-deal')openDeal()});
 form.addEventListener('input',()=>{result.textContent=''});
 form.addEventListener('submit',e=>{
   e.preventDefault();
   const values=new FormData(form);
   const [price,extra,cash,rate,term]=['price','extra','cash','rate','term'].map(k=>Number(values.get(k)));
   if(cash>price||extra>price){result.textContent='Your down payment plus trade and your add-ons must each be within the total price.';return}
   const r=rate/1200, factor=r?r/-Math.expm1(-term*Math.log1p(r)):1/term;
   const currency=values.get('currency');
   const money=n=>new Intl.NumberFormat('en-CA',{style:'currency',currency,currencyDisplay:'code'}).format(n);
   const loan=price-cash, payment=loan*factor,interest=r?payment*term-loan:0;
   form.dispatchEvent(new CustomEvent('atr-quote',{detail:{currency,total:price+interest,term}}));
   const saved=extra+Math.min(loan,extra)*(factor*term-1);
   result.textContent=[money(payment)+' / month for '+term+' months','Amount financed  '+money(loan),'Total interest  '+money(interest),'Total including cash and trade  '+money(price+interest),extra?'If all add-ons are optional, removing them saves '+money(saved)+' including interest at the same rate and term.':'Ask for an itemized quote to check for optional fees.'].join('\n');
 });
})();

;(function enhancements(){
 const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
 const key='atr-picks-v1',cad=v=>new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD',currencyDisplay:'code'}).format(v);
 let state={saved:[],watch:{}};
 try{const s=JSON.parse(localStorage.getItem(key));if(Array.isArray(s?.saved)&&s.watch&&typeof s.watch==='object')state=s}catch{}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));return true}catch{return false}};
 const prices=JSON.parse($('#ed-data')?.textContent||'{}');
 for(const b of all('[data-price]'))prices[b.dataset.model]=Number(b.dataset.price);
 const row=(box,label,remove,topic)=>{
   const p=document.createElement('p'),b=document.createElement('button');
   p.textContent=label+' ';b.type='button';b.textContent='Remove';b.onclick=()=>{remove();save();render()};p.append(b);
   if(topic){
     const follow=document.createElement('button');follow.type='button';follow.textContent='Follow '+topic;
     follow.onclick=()=>{const f=$('[data-watch] form');if(f){f.querySelector('input').value=topic;f.requestSubmit();f.scrollIntoView({block:'center'})}};
     p.append(' ',follow);
   }
   box.append(p);
 };
 const render=()=>{
   const garage=$('[data-ed-garage]');
   if(garage){
     garage.textContent=state.saved.length?'':'Save models from the rankings to compare your shortlist here.';
     state.saved.forEach(([n,t])=>row(garage,n,()=>state.saved=state.saved.filter(([x])=>x!==n),t));
   }
   const alerts=$('[data-ed-alerts]');
   if(alerts){
     alerts.textContent=Object.keys(state.watch).length?'':'No prices saved yet. Choose a trim in Price alerts.';
     for(const [name,v] of Object.entries(state.watch)){
       const now=prices[name],change=now-v;
       row(alerts,name+' · '+(!Number.isFinite(now)?'Price unavailable':change===0?'Unchanged at '+cad(v):(change<0?'Down ':'Up ')+cad(Math.abs(change))+' since saved · now '+cad(now)),()=>delete state.watch[name]);
     }
   }
   for(const b of all('[data-price],[data-ed-save]')){
     const n=b.dataset.edSave||b.dataset.model,model=!!b.dataset.edSave;
     const active=model?state.saved.some(([x])=>x===n):Object.hasOwn(state.watch,n);
     b.setAttribute('aria-pressed',String(active));b.textContent=active?(model?'Saved · Remove':'Watching · Remove'):(model?'Save to My Garage':'Watch price');
     b.onclick=()=>{
       if(model){if(active)state.saved=state.saved.filter(([x])=>x!==n);else state.saved.push([n,b.dataset.topic])}
       else if(active)delete state.watch[n];else state.watch[n]=Number(b.dataset.price);
       const ok=save();render();if(!ok)b.textContent='Storage unavailable · this page only';
       if(ok&&!active)document.dispatchEvent(new CustomEvent('atr-action',{detail:model?'save_vehicle':'watch_price'}));
     }
   }
 };
 render();
 const region=$('#ed-region');
 if(region)region.onchange=()=>all('[data-region]').forEach(p=>p.hidden=!!region.value&&region.value!==p.dataset.region);
 const pay=$('#ed-pay');
 if(pay)pay.onsubmit=e=>{
   e.preventDefault();const [premium,km,gas,hybrid,price]=Array.from(new FormData(pay).values(),Number),perKm=(gas-hybrid)*price/100;
   pay.querySelector('output').textContent=perKm>0?`${cad(km*perKm)} saved per year · ${Math.ceil(premium/perKm).toLocaleString('en-CA')} km to break even · ${(premium/(km*perKm)).toFixed(1)} years`:'No fuel savings at these consumption figures.';
 };
 const bench=$('#ed-bench'),base=$('#ed-base');
 if(bench){
   const update=()=>{
     const a=$('#ed-source');a.hidden=!bench.value;if(bench.value)a.href=bench.selectedOptions[0].dataset.url;
     const gap=base.valueAsNumber-Number(bench.value);
     $('#ed-gap').textContent=bench.value&&base.valueAsNumber>0?(gap===0?'Matches MSRP':cad(Math.abs(gap))+(gap>0?' above':' below')+' the published MSRP'):'';
   };
   bench.onchange=base.oninput=update;
   const f=$('#quote-check'),diff=$('#ed-diff'),keep=$('#ed-keep');
   let first,current;
   function show(){
     diff.textContent=!first?'Calculate your first quote above.':`First total ${first.currency} ${first.total.toFixed(2)} · ${first.term} months. `+(!current?'Enter the next quote above.':first.currency!==current.currency?'Choose the same currency.':`Current total ${current.currency} ${current.total.toFixed(2)} · ${current.term} months. `+(first.total===current.total?'Equal totals.':`Current costs ${current.currency} ${Math.abs(first.total-current.total).toFixed(2)} ${current.total>first.total?'more':'less'}.`));
   }
   f.addEventListener('input',()=>{current=null;show()});
   f.addEventListener('atr-quote',e=>{current=e.detail;show();if(!first)diff.textContent='Select Keep first loan to compare.'});
   keep.onclick=()=>{if(current){first=current;current=null;show()}else diff.textContent='Calculate a valid loan above first.'};
 }
})();
;(function metrics(){
 const panel=document.querySelector('[data-ed-metrics]');
 if(!panel)return;
 const {ga,cf}=panel.dataset,key='atr-stats-choice-v1';
 let choice='';try{choice=localStorage.getItem(key)}catch{}
 const status=panel.querySelector('output');
 status.textContent=choice==='yes'?'Optional analytics on':'Optional analytics off';
 panel.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{
   try{localStorage.setItem(key,btn.value);location.reload()}catch{status.textContent='Unable to save this choice.'}
 });
 if(choice!=='yes')return;
 if(cf&&!location.search){
   const tag=document.createElement('script');
   tag.src='https://static.cloudflareinsights.com/beacon.min.js';
   tag.dataset.cfBeacon=JSON.stringify({token:cf,spa:false});document.head.append(tag);
 }
 if(!ga)return;
 const tag=document.createElement('script');tag.src='https://www.googletagmanager.com/gtag/js?id='+ga;
 window.dataLayer=window.dataLayer||[];
 function gtag(){window.dataLayer.push(arguments)}
 gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
 gtag('js',new Date());
 let ref='';try{ref=new URL(document.referrer).origin}catch{}
 const tags=new URLSearchParams(location.search),campaign={};
 const source=tags.get('utm_source'),medium=tags.get('utm_medium'),name=tags.get('utm_campaign');
 if(['instagram','facebook','youtube','reader'].includes(source)&&['social','video'].includes(medium)&&['story_news','story_rankings','story_start'].includes(name)){
   Object.assign(campaign,{campaign_source:source,campaign_medium:medium,campaign_name:name});
 }
 gtag('config',ga,{...campaign,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+location.pathname,page_referrer:ref});
 document.head.append(tag);
 document.addEventListener('atr-action',e=>{if(['save_vehicle','watch_price','copy_story_link','save_story_card','compare_five_year_costs'].includes(e.detail))gtag('event',e.detail)});
 document.addEventListener('click',e=>{
   const a=e.target.closest?.('a');
   if(a?.pathname==='/follow/weekly/')gtag('event','weekly_open');
   if(a?.protocol==='mailto:'&&location.pathname==='/follow/weekly/')gtag('event','invitation_request_click');
   if(a?.pathname?.startsWith('/rankings/')&&location.pathname.startsWith('/news/'))gtag('event','news_to_rankings');
 });
 document.querySelector('#quote-check')?.addEventListener('atr-quote',()=>gtag('event','calculate_loan'));
 document.querySelector('#ed-pay')?.addEventListener('submit',()=>gtag('event','calculate_hybrid'));
 document.querySelector('#ed-region')?.addEventListener('change',()=>gtag('event','filter_rebates'));
})();

;document.querySelectorAll('[data-send-pick]').forEach(button=>{
 button.hidden=false;
 button.addEventListener('click',async()=>{
  const row=button.closest('li');
  const url=document.querySelector('link[rel="canonical"]').href+'#'+row.id;
  const text='My pick is the '+row.querySelector('h2').textContent+'. Which of these five would you choose?';
  try{
   if(navigator.share)return await navigator.share({title:document.title,text,url});
   await navigator.clipboard.writeText(text+' '+url);button.textContent='Pick copied';
  }catch(e){if(e.name!=='AbortError')window.prompt('Copy your pick',text+' '+url)}
 });
});

;(()=>{
 // The section takes its light from the video the visitor is looking at.
 const band=document.querySelector('.latest-band'),lights=band?[...band.querySelectorAll('.ambient img')]:[];
 if(lights.length<2)return;
 let on=0,current=lights[0].getAttribute('src');
 function light(card){
  const src=card?.querySelector('.card-image img')?.getAttribute('src');
  if(!src||src===current)return;
  current=src;const next=lights[1-on];
  next.onload=()=>{next.classList.add('is-on');lights[on].classList.remove('is-on');on=1-on};
  next.src=src;
 }
 lights[0].classList.add('is-on');
 for(const type of ['pointerover','focusin'])band.addEventListener(type,e=>light(e.target.closest('.video-card')));
 band.addEventListener('pointerleave',()=>light(band.querySelector('.video-card')));
})();

;(()=>{
 const form=document.getElementById('compare-five');
 if(!form)return;
 const result=form.querySelector('output');
 const cad=cents=>(cents/100).toLocaleString('en-CA',{style:'currency',currency:'CAD'});
 form.oninput=()=>{result.textContent=''};
 form.onsubmit=e=>{
  e.preventDefault();
  if(!form.reportValidity())return;
  const [a,b]=[0,1].map(i=>{
   const [price,interest,annual,resale]=[0,1,2,3].map(j=>Math.round(form.elements['q'+i+j].valueAsNumber*100));
   return price+interest+5*annual-resale;
  });
  result.textContent=(a===b?'Same estimated cost.':'Offer '+(a<b?'A':'B')+' saves '+cad(Math.abs(a-b))+' over five years.')+' A totals '+cad(a)+'. B totals '+cad(b)+'. All amounts in CAD.';
  document.dispatchEvent(new CustomEvent('atr-action',{detail:'compare_five_year_costs'}));
 };
})();
