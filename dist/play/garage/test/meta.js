/* AutoTech Garage — missions, upgrades, achievements, routes, modes, challenge links, leaderboard */
'use strict';
const SITE = 'https://autotechreview.ca/play/garage/test/';
const num = n => Math.round(n).toLocaleString('en-CA');

/* ---- modes and routes: lvl = player level that unlocks them ---- */
const MODES = {
  sprint:{ name:'SPRINT', lvl:1, text:'60 seconds in the Rush GT. Dodge traffic, beat the cyan ghost and share your run. Brake and steer to drift.' },
  endless:{ name:'ENDLESS', lvl:1, text:'Three lives. How far can you go?' },
  daily:  { name:'DAILY',   lvl:1, text:'Same road, weather and traffic order for everyone. Three tries a day, stock setup.' },
  time:   { name:'TIME ATTACK', lvl:2, text:'No lives. Each gate adds seconds, each hit costs four.' },
  jam:    { name:'RUSH HOUR', lvl:3, text:'Packed road, lower speed. Close passes pay double.' },
  police: { name:'PURSUIT', lvl:4, text:'A cruiser pulls ahead and cuts you off. Dodge it for extra chain.' }
};
const ROUTE_LIST = {
  gardiner:{ name:'GARDINER', lvl:1 }, lakeshore:{ name:'LAKE SHORE', lvl:3 }, dvp:{ name:'DON VALLEY', lvl:5 }, h401:{ name:'THE 401', lvl:7 }, tunnel:{ name:'HARBOUR TUNNEL', lvl:9 }, downtown:{ name:'DOWNTOWN', lvl:1 }
};

/* ---- upgrades apply to every car you own ---- */
const UPGRADES = {
  engine:{ name:'Engine', text:l=>`Top speed +${l*3}%` },
  tires: { name:'Tires',  text:l=>`Lane changes +${l*8}%` },
  brakes:{ name:'Brakes', text:l=>`Brake ready in ${(5-l*.6).toFixed(1)} s` },
  nitro: { name:'Nitro',  text:l=>`Nitro lasts ${(2.6+l*.35).toFixed(1)} s` }
};
const UP_COST = [400,900,1800,3500,7000];

/* ---- showroom parts ---- */
const RIMS  = [{id:'stock',name:'Stock',cost:0},{id:'gt',name:'Twin spoke',cost:900},{id:'five',name:'Five Y',cost:900},{id:'truck',name:'Six block',cost:900},{id:'mesh',name:'Gold mesh',cost:2400}];
const WINGS = [{id:0,name:'None',cost:0},{id:1,name:'Lip',cost:700},{id:2,name:'GT wing',cost:2200}];
const GLOWS = [{id:'off',name:'Off',hex:null,cost:0},{id:'orange',name:'Orange',hex:'#ff6a1a',cost:1500},{id:'blue',name:'Blue',hex:'#1440ff',cost:1500},{id:'mint',name:'Mint',hex:'#12e0a0',cost:1500},{id:'violet',name:'Violet',hex:'#8a1cff',cost:1500},{id:'red',name:'Red',hex:'#ff1020',cost:1500}];

/* ---- missions: three at a time. run = best single run counts, total = adds up over runs ---- */
const MISSIONS = [
  { id:'dist',  run:true,  key:'dist',   base:600,  step:350, text:n=>`Drive ${num(n)} m in one run` },
  { id:'close', run:true,  key:'close',  base:2,    step:1,   text:n=>`${n} close passes in one run` },
  { id:'coins', run:false, key:'coins',  base:25,   step:15,  text:n=>`Collect ${n} coins` },
  { id:'taxi',  run:false, key:'taxi',   base:4,    step:2,   text:n=>`Pass ${n} taxis` },
  { id:'big',   run:false, key:'big',    base:3,    step:2,   text:n=>`Pass ${n} buses or transports` },
  { id:'nitro', run:true,  key:'nitro',  base:2,    step:1,   text:n=>`Fire nitro ${n} times in one run` },
  { id:'clean', run:true,  key:'clean',  base:400,  step:200, text:n=>`Drive ${num(n)} m without a hit` },
  { id:'pass',  run:false, key:'pass',   base:40,   step:20,  text:n=>`Pass ${n} vehicles` },
  { id:'chain', run:true,  key:'chain',  base:8,    step:4,   text:n=>`Reach a chain of ${n}` },
  { id:'snow',  run:true,  key:'snowM',  base:400,  step:200, text:n=>`Drive ${num(n)} m in snow`, wx:'snow' },
  { id:'storm', run:true,  key:'stormM', base:400,  step:200, text:n=>`Drive ${num(n)} m in a thunderstorm`, wx:'storm' },
  { id:'jump',  run:false, key:'jumps',  base:3,    step:2,   text:n=>`Hit ${n} jump ramps` },
  { id:'draft', run:false, key:'draft',  base:8,    step:4,   text:n=>`Slipstream for ${n} seconds` },
  { id:'brake', run:false, key:'brakes', base:3,    step:2,   text:n=>`Use the brake ${n} times` }
];
const Missions = {
  def:id=>MISSIONS.find(m=>m.id===id),
  fill(){ while(S.missions.length<3){ const have=S.missions.map(m=>m.id).concat(S.lastMission||[]); const pool=MISSIONS.filter(m=>!have.includes(m.id)); const m=pool[Math.floor(Math.random()*pool.length)]; const tier=S.mTier[m.id]||0; S.missions.push({ id:m.id, goal:m.base+m.step*tier, have:0, pay:200+tier*60 }); } },
  /* returns the list with what this run changed; finished ones are paid and swapped out */
  finish(st){ const out=S.missions.map(m=>{ const d=this.def(m.id), v=Math.floor(st[d.key]||0), before=m.have; m.have=d.run?Math.max(m.have,v):m.have+v; return { text:d.text(m.goal), have:Math.min(m.have,m.goal), goal:m.goal, before:Math.min(before,m.goal), pay:m.pay, done:m.have>=m.goal, id:m.id }; });
    let paid=0; out.filter(o=>o.done).forEach(o=>{ paid+=o.pay; S.mTier[o.id]=(S.mTier[o.id]||0)+1; S.missionsDone++; }); S.lastMission=out.filter(o=>o.done).map(o=>o.id); S.missions=S.missions.filter((m,i)=>!out[i].done); this.fill(); return { list:out, paid }; }
};

/* ---- achievements ---- */
const ACHIEVEMENTS = [
  ['first','First drive','Finish a Rush run',()=>S.rushRuns>=1], ['k1','One kilometre','Drive 1,000 m in a run',()=>S.rushBest>=1000], ['k3','Night shift','Drive 3,000 m in a run',()=>S.rushBest>=3000], ['k5','Commuter legend','Drive 5,000 m in a run',()=>S.rushBest>=5000],
  ['close25','Paint swapper','25 close passes in total',()=>S.closeTotal>=25], ['close200','Nerves of steel','200 close passes in total',()=>S.closeTotal>=200], ['chain25','Unbroken','Reach a chain of 25',()=>S.bestChain>=25], ['evade20','Clean getaway','Dodge the cruiser 20 times',()=>S.evaded>=20],
  ['m10','On the job','Finish 10 missions',()=>S.missionsDone>=10], ['m50','Overtime','Finish 50 missions',()=>S.missionsDone>=50], ['cars5','Small lot','Own 5 cars',()=>S.owned.length>=5], ['cars20','Dealer principal','Own 20 cars',()=>S.owned.length>=20],
  ['streak7','Regular','7 day Daily Drive streak',()=>S.bestStreak>=7], ['perfect5','Car brain','5 perfect Daily Drives',()=>S.perfectDays>=5], ['maxed','Fully built','Max out an upgrade',()=>Object.values(S.up).some(v=>v>=5)], ['wx6','All weather','Finish a run in all six conditions',()=>S.wxSeen.length>=6]
];
function checkAchievements(){ const fresh=ACHIEVEMENTS.filter(a=>!S.ach.includes(a[0])&&a[3]()); fresh.forEach(a=>{ S.ach.push(a[0]); addCredits(300); }); return fresh; }

/* ---- challenge links: the road, weather and traffic order travel in the link ---- */
const Challenge = {
  link:c=>`${SITE}?race=${[c.seed,c.d,c.route,c.wx,c.mode==='jam'?'jam':'endless'].join('.')}`,
  parse(search){ const v=new URLSearchParams(search).get('race'); if(!v) return null; const p=v.split('.'); const seed=+p[0]>>>0, d=Math.round(+p[1]); if(!seed||!(d>0&&d<60000)||!ROUTE_LIST[p[2]]||!['day','dusk','storm','snow','fog','sunrise','night'].includes(p[3])) return null; return { seed, d, route:p[2], wx:p[3], mode:p[4]==='jam'?'jam':'endless' }; }
};

/* ---- leaderboard: names are picked from lists, so nobody can type anything rude or personal ---- */
const NAME_A=['Copper','Midnight','Turbo','Frosty','Silver','Neon','Lakeside','Quiet','Rapid','Golden','Stormy','Lucky','Diesel','Electric','Northern','Velvet'], NAME_B=['Falcon','Moose','Raccoon','Otter','Coyote','Heron','Badger','Lynx','Beaver','Loon','Fox','Owl','Marten','Bison','Wolf','Trout'];
const Board = {
  url:'/.netlify/functions/scores', off:true,
  name:n=>`${NAME_A[n[0]]} ${NAME_B[n[1]]} ${n[2]}`,
  roll(){ const r=k=>Math.floor(Math.random()*k); S.alias=[r(16),r(16),10+r(90)]; save(); },
  join(){ if(!S.alias) this.roll(); if(!S.pid) S.pid=(crypto.randomUUID?crypto.randomUUID():String(Math.random()).slice(2)+Date.now()); S.joined=true; save(); },
  async call(opt,q=''){ throw new Error('Leaderboard disabled in preview'); /* preview only */ if(!location.protocol.startsWith('http')) throw 0; const c=new AbortController(), t=setTimeout(()=>c.abort(),6000); try{ const r=await fetch(this.url+q,{...opt,signal:c.signal}); if(!r.ok||!/json/.test(r.headers.get('content-type')||'')) throw 0; return await r.json(); } finally{ clearTimeout(t); } },
  async send(dist,secs){ if(!S.joined) return null; try{ return await this.call({method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({pid:S.pid,alias:S.alias,dist,secs,day:torontoDate()})}); }catch(e){ return null; } },
  async get(range){ return this.call({},`?range=${range}&pid=${S.pid||''}`); }
};

/* ---- save code: move progress to another phone without an account ---- */
const SaveCode = {
  make:()=>'ATGTEST1.'+btoa(unescape(encodeURIComponent(JSON.stringify(S)))),
  load(code){ try{ if(!code.trim().startsWith('ATGTEST1.')) return false; const o=JSON.parse(decodeURIComponent(escape(atob(code.trim().slice(9))))); if(typeof o.credits!=='number'||!Array.isArray(o.owned)) return false; for(const k in blank) if(k in o && typeof o[k]===typeof blank[k] || blank[k]===null) S[k]=k in o?o[k]:blank[k]; if(!carById(S.equipped)) S.equipped='toyota-corolla'; save(); return true; }catch(e){ return false; } }
};
const watchLink = c => c.video || `https://www.youtube.com/@autotechreview51/search?query=${encodeURIComponent(c.make+' '+c.model)}`;
