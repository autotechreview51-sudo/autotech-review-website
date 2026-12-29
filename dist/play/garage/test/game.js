/* ===========================================================================
   AutoTech Garage — game engine
   AutoTech Review · autotechreview.ca
   You should not need to edit this file. Cars live in content.js.
   =========================================================================== */
'use strict';

/* ---------------------------------------------------------------- helpers */
const $  = id => document.getElementById(id);
const el = (t,c,x) => { const n=document.createElement(t); if(c) n.className=c; if(x!=null) n.textContent=x; return n; };
const clamp = (v,a,b) => v<a?a:v>b?b:v;

/* Deterministic PRNG so every player gets the same cars on the same day */
function hash32(s){ let h=2166136261>>>0; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }
function mulberry32(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }

/* Toronto date — the daily rolls over at local Toronto midnight for everyone */
function torontoDate(){
  try { return new Date().toLocaleDateString('sv-SE',{timeZone:'America/Toronto'}); }
  catch(e){ return new Date().toISOString().slice(0,10); }
}
function prettyDate(iso){
  const [y,m,d]=iso.split('-').map(Number);
  return new Date(Date.UTC(y,m-1,d)).toLocaleDateString('en-CA',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'}).toUpperCase();
}
function daysBetween(a,b){
  const t=s=>{const[y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d);};
  return Math.round((t(b)-t(a))/86400000);
}

/* ------------------------------------------------------------ persistence */
const SAVE_KEY = 'atr.preview.atg.v1';
const blank = {
  streak:0, bestStreak:0, lastPlayed:null,
  xp:0, credits:0,
  owned:['toyota-corolla'], equipped:'toyota-corolla',
  paints:['copper'], paint:'copper',
  rushBest:0, rushRuns:0, totalDistance:0, modeBest:{}, dailyRush:null, tut:false,
  up:{engine:0,tires:0,brakes:0,nitro:0}, rims:'stock', wing:0, glow:'off', parts:[],
  career:null, ctl:{ steer:null, gear:'auto', cam:0, assist:true },
  missions:[], mTier:{}, missionsDone:0, lastMission:[], ach:[], closeTotal:0, evaded:0, bestChain:0, wxSeen:[],
  freezes:0, freezeUsed:null, alias:null, pid:null, joined:false,
  dailyDone:{},                 // iso -> {score, results:[0..3 clue counts], solved:[bool]}
  daysPlayed:0, perfectDays:0, totalScore:0
};
let S = load();

function load(){
  try{
    const raw = localStorage.getItem(SAVE_KEY);
    if(!raw) return structuredClone(blank);
    const o=JSON.parse(raw), s=structuredClone(blank); if(o&&typeof o==='object') for(const k in o){ const d=blank[k]; /* a damaged field falls back to its default instead of breaking the game */
      if(d===undefined||d===null||(Array.isArray(d)?Array.isArray(o[k]):typeof o[k]===typeof d&&o[k]!==null&&!(typeof d==='number'&&!Number.isFinite(o[k])))) s[k]=o[k]; }
    return s;
  }catch(e){ return structuredClone(blank); }
}
function save(){ try{ localStorage.setItem(SAVE_KEY, JSON.stringify(S)); }catch(e){} }

/* ------------------------------------------------------------ progression */
const LEVELS = [0,300,800,1600,2800,4500,6800,9800,13500,18000,23500,30000,38000,47500,58500,71000,85000];
function levelOf(xp){ let l=1; for(let i=0;i<LEVELS.length;i++) if(xp>=LEVELS[i]) l=i+1; return l; }
function levelProgress(xp){
  const l=levelOf(xp), lo=LEVELS[l-1]??0, hi=LEVELS[l]??(lo+20000);
  return clamp((xp-lo)/(hi-lo),0,1);
}
function addXP(n){ S.xp+=Math.round(n); }
function addCredits(n){ S.credits+=Math.round(n); }

/* --------------------------------------------------------- garage / perks */
const COST = { under30:600, '30to40':1500, '40to55':3200, '55to75':6500, '75to100':11000, '100to150':18000, over100:18000 };
const TIER = { under30:1, '30to40':2, '40to55':3, '55to75':4, '75to100':5, '100to150':6, over100:6 };

const PERK = {
  speed:   t => ({ kind:'speed',   val:1+0.045*t, text:`Top speed +${Math.round(4.5*t)}%` }),
  grip:    t => ({ kind:'grip',    val:1+0.09*t,  text:`Lane changes +${Math.round(9*t)}% faster` }),
  credits: t => ({ kind:'credits', val:1+0.08*t,  text:`Credits earned +${Math.round(8*t)}%` }),
  armour:  t => ({ kind:'armour',  val:t>=4?2:1,  text:`Shrugs off ${t>=4?2:1} extra hit` })
};
/* Perks spread across body AND price tier, so the garage is not full of identical cars. */
function perkOf(car){
  const t = TIER[car.price]||1, b = car.body;
  if(b==='coupe')               return PERK.speed(t);
  if(b==='sedan'||b==='wagon')  return PERK.grip(t);
  if(b==='van')                 return PERK.credits(t);
  if(b==='hatch')               return t>=4 ? PERK.speed(t) : PERK.credits(t);
  if(b==='truck')               return t>=4 ? PERK.armour(t) : PERK.credits(t);
  /* suv */
  if(t<=2) return PERK.credits(t);
  if(t===3) return PERK.grip(t);
  if(t>=5) return PERK.speed(t);
  return PERK.armour(t);
}
/* Paint shop */
const PAINTS = [ {id:'copper',name:'Copper',hex:'#c4651c',cost:0}, {id:'silver',name:'Silver',hex:'#8f959c',cost:500}, {id:'black',name:'Black',hex:'#0a0b0e',cost:500}, {id:'white',name:'White',hex:'#dfe1e0',cost:800},
  {id:'blue',name:'Lake Blue',hex:'#123c9c',cost:1200}, {id:'red',name:'Race Red',hex:'#a30a10',cost:1200}, {id:'green',name:'Forest',hex:'#0d4a22',cost:1800}, {id:'yellow',name:'Yellow',hex:'#d99a08',cost:2500}, {id:'violet',name:'Violet',hex:'#4a1590',cost:3500}, {id:'lime',name:'Lime',hex:'#6fae08',cost:5000} ];
const paintNow = () => PAINTS.find(p=>p.id===S.paint) || PAINTS[0];
const BODY3D = { coupe:'gt', sedan:'sedan', hatch:'hatch', wagon:'hatch', suv:'suv', truck:'pickup', van:'van' };
/* half length (cm) and half width (m) of every vehicle, shared by collisions and the 3D models */
const SIZE = { gt:[234,1.03], sedan:[239,.965], hatch:[209,.975], suv:[231,.985], van:[254,1.0], pickup:[270,1.02], truck:[270,1.02], taxi:[236,.95], police:[236,.95], bus:[558,1.27], semi:[600,1.27] };
/* Engine sound per car. Add engine:"v8" (i4 i5 i6 v6 v8 ev) to a car in content.js to set it yourself. */
const ENGINE_OF = { 'hyundai-ioniq5':'ev','kia-ev6':'ev','audi-etron-gt':'ev','ford-mustang':'v8','ford-f150':'v8','chevrolet-silverado':'v8','chevrolet-corvette':'v8','mercedes-g-wagen':'v8','honda-pilot':'v6','kia-telluride':'v6','kia-carnival':'v6','nissan-z':'v6','ford-bronco':'v6','bmw-3-series':'i6','bmw-m3':'i6','bmw-x5':'i6','mazda-cx90':'i6','audi-rs3':'i5' };
const ENGINE_NAME = { i4:'Four-cylinder', i5:'Five-cylinder', i6:'Straight-six', v6:'V6', v8:'V8', ev:'Electric' };
const engineOf = car => ENGINE_KIT[car.engine] ? car.engine : ENGINE_OF[car.id] || 'i4';
const carById = id => CARS.find(c=>c.id===id);
const equippedCar = () => carById(S.equipped) || CARS[0];

/* Original vector silhouettes — drawn in code, so there is nothing to licence. */
const SILHOUETTES = {
  sedan:"M2 20h4c1-6 5-9 11-9h18c7 0 10 3 14 9h5c2 0 3 1 3 3v3c0 1-1 2-2 2h-5a6 6 0 0 1-12 0H19a6 6 0 0 1-12 0H3c-1 0-2-1-2-2v-4c0-1 .5-2 1-2z",
  hatch:"M2 20h4c1-6 5-9 11-9h17c7 0 11 4 15 11l4 1c2 .5 3 1.5 3 3v2c0 1-1 2-2 2h-6a6 6 0 0 1-12 0H19a6 6 0 0 1-12 0H3c-1 0-2-1-2-2v-5c0-1 .5-2 1-3z",
  coupe:"M2 21h5c2-6 7-10 14-10h13c8 0 12 4 17 10l4 1c2 .5 2 1.5 2 3v2c0 1-1 2-2 2h-6a6 6 0 0 1-12 0H19a6 6 0 0 1-12 0H3c-1 0-2-1-2-2v-4c0-1 .5-2 1-2z",
  suv:"M3 18h3c1-7 5-10 12-10h17c7 0 11 3 13 10h5c2 0 3 1 3 3v5c0 1-1 2-2 2h-5a6 6 0 0 1-12 0H19a6 6 0 0 1-12 0H4c-1 0-2-1-2-2v-6c0-1 .5-2 1-2z",
  truck:"M3 17h2c1-7 4-9 11-9h11c6 0 8 2 9 9h11c3 0 5 2 5 5v4c0 1-1 2-2 2h-5a6 6 0 0 1-12 0H19a6 6 0 0 1-12 0H4c-1 0-2-1-2-2v-7c0-1 .5-2 1-2z",
  van:"M3 16h2c1-7 5-9 13-9h16c8 0 12 3 13 11l5 1c2 .5 3 1.5 3 3v3c0 1-1 2-2 2h-5a6 6 0 0 1-12 0H19a6 6 0 0 1-12 0H4c-1 0-2-1-2-2v-7c0-1 .5-2 1-2z",
  wagon:"M2 20h4c1-6 5-9 11-9h20c7 0 10 4 13 9h4c2 0 3 1 3 3v3c0 1-1 2-2 2h-5a6 6 0 0 1-12 0H19a6 6 0 0 1-12 0H3c-1 0-2-1-2-2v-4c0-1 .5-2 1-2z"
};
function siloSVG(body,colour){
  const p = SILHOUETTES[body]||SILHOUETTES.sedan;
  return `<svg viewBox="0 0 60 32" aria-hidden="true"><path d="${p}" fill="${colour}"/></svg>`;
}

/* -------------------------------------------------------------- navigation */
const screens = [...document.querySelectorAll('.screen')];
let navStack = ['s-home'];
function show(id,push=true){
  screens.forEach(s=>s.classList.toggle('active',s.id===id));
  if(push && navStack[navStack.length-1]!==id) navStack.push(id);
  if(id!=='s-rush') Rush.stop();
  if(id!=='s-show') Rush.Show.close(); if(id!=='s-career') Look.close();
  if(id!=='s-drive') Drive.close();
  if(id==='s-career') Career.open();
}
function back(){
  navStack.pop();
  const to = navStack[navStack.length-1] || 's-home';
  show(to,false);
  if(to==='s-home') refreshHome();
}
document.addEventListener('click',e=>{
  if(typeof Sound!=='undefined'&&e.target.closest('button')&&!e.target.closest('#d-ui')) Sound.tick(520);
  if(e.target.closest('[data-back]')) back();
  if(e.target.closest('[data-home]')){ navStack=['s-home']; show('s-home',false); refreshHome(); }
});

/* ============================================================ HOME SCREEN */
function refreshHome(){
  const today = torontoDate();

  // streak maintenance — a missed day resets it
  if(S.lastPlayed){
    const gap = daysBetween(S.lastPlayed, today);
    if(gap > 1){                               // a streak saver covers each missed day, if you have enough
      if(S.streak>0 && S.freezes >= gap-1){ S.freezes -= gap-1; S.freezeUsed = today; const [y,m,d]=today.split('-').map(Number); S.lastPlayed = new Date(Date.UTC(y,m-1,d-1)).toISOString().slice(0,10); }
      else S.streak = 0;
    }
  }

  $('streak-n').textContent  = S.streak;
  $('level-n').textContent   = levelOf(S.xp);
  $('credits-n').textContent = S.credits.toLocaleString('en-CA');
  $('xp-fill').style.width   = (levelProgress(S.xp)*100).toFixed(1)+'%';
  $('rush-best').textContent = S.rushBest.toLocaleString('en-CA');
  $('owned-n').textContent   = S.owned.length;
  $('total-n').textContent   = CARS.length;

  const done = S.dailyDone[today];
  const card = $('go-daily');
  card.classList.toggle('done', !!done);
  $('daily-tag').textContent   = done ? 'COMPLETE' : 'TODAY';
  $('daily-state').textContent = done ? `${done.score} PTS — SEE RESULT →` : 'PLAY →';
  $('daily-sub').textContent   = done ? 'Back tomorrow for three more.' : 'Three cars. Fewer clues, more points.';
  $('saver').hidden = !(S.freezes>0 || S.freezeUsed===today);
  $('saver').textContent = S.freezeUsed===today ? 'A streak saver covered the day you missed.' : `${S.freezes} streak saver${S.freezes>1?'s':''} ready. One covers a missed day.`;
  { const k=Career.card(); $('career-sub').textContent=k.t; $('career-go').textContent=k.b; }
  const c = Rush.pending && Rush.pending(); $('chal').hidden = !c;
  if(c) $('chal').querySelector('b').textContent = `Beat ${num(c.d)} m`;
  save();
}

$('chal').onclick      = () => { show('s-rush'); Rush.prime(); };
$('go-board').onclick  = () => { show('s-board'); Boards.open(); };
$('go-daily').onclick  = () => { const d=S.dailyDone[torontoDate()]; d ? showResult(d) : Daily.start(); };
$('go-rush').onclick   = () => { show('s-rush'); Rush.prime(); };
$('go-garage').onclick = () => { show('s-garage'); Garage.render(); };
$('btn-stats').onclick = () => { show('s-stats'); renderStats(); };

/* ========================================================== DAILY  DRIVE */
const Daily = {
  cars:[], round:0, revealed:1, score:0, wrong:[], results:[], solved:[], iso:null,

  pick(iso){
    /* Work through the whole list before any car comes back, then reshuffle. */
    const day = daysBetween('2026-01-01', iso), block = Math.max(1, Math.floor(CARS.length/3));
    const cycle = Math.floor(day/block), n = day - cycle*block;
    const rnd = mulberry32(hash32('atg-cycle-'+cycle));
    const pool = CARS.slice();
    for(let i=pool.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [pool[i],pool[j]]=[pool[j],pool[i]]; }
    return pool.slice(n*3, n*3+3);
  },

  start(){
    this.iso = torontoDate();
    this.cars = this.pick(this.iso);
    this.round=0; this.score=0; this.results=[]; this.solved=[];
    $('daily-date').textContent = prettyDate(this.iso);
    show('s-daily');
    this.loadRound();
  },

  loadRound(){
    this.revealed=1; this.wrong=[];
    $('d-round').textContent = this.round+1;
    $('guess').value=''; $('suggest').innerHTML=''; $('wrongs').innerHTML='';
    $('reveal').disabled=false;
    this.renderPips(); this.renderClues(); this.updatePoints();
    if(!('ontouchstart' in window)) setTimeout(()=>$('guess').focus(),80);
  },

  renderPips(){
    const w = $('roundpips'); w.innerHTML='';
    for(let i=0;i<3;i++){
      const p = el('i');
      if(i<this.results.length) p.className = this.solved[i] ? 'good' : 'bad';
      else if(i===this.round) p.className='on';
      w.appendChild(p);
    }
  },

  renderClues(){
    const car = this.cars[this.round];
    const list = $('clues'); list.innerHTML='';
    car.clues.forEach((text,i)=>{
      const li = el('li','clue'+(i<this.revealed?'':' locked'));
      li.appendChild(el('small', null, CLUE_LABELS[i] || 'CLUE '+(i+1)));
      li.appendChild(el('p', null, i<this.revealed ? text : 'Locked clue, locked clue locked.'));
      list.appendChild(li);
    });
    if(this.revealed >= car.clues.length) $('reveal').disabled = true;
  },

  points(){
    const car = this.cars[this.round];
    const base = 600 - (this.revealed-1)*100 - this.wrong.length*75;
    return Math.max(0, base);
  },
  updatePoints(){ $('d-points').textContent = this.points(); },

  reveal(){
    const car = this.cars[this.round];
    if(this.revealed >= car.clues.length) return;
    this.revealed++;
    this.renderClues(); this.updatePoints();
    $('clues').scrollTop = $('clues').scrollHeight;
  },

  submit(id){
    const car = this.cars[this.round];
    if(id === car.id){ this.finishRound(true); return; }
    const guessed = carById(id);
    this.wrong.push(guessed ? `${guessed.make} ${guessed.model}` : id);
    const tag = el('span',null,this.wrong[this.wrong.length-1]);
    $('wrongs').appendChild(tag);
    $('guess').value=''; $('suggest').innerHTML='';
    this.updatePoints();
    if(this.wrong.length>=3 || this.points()<=0){ this.finishRound(false); return; }
    if(this.revealed < car.clues.length) this.reveal();   // a miss costs you a clue too
  },

  finishRound(ok){
    const pts = ok ? this.points() : 0;
    this.score += pts;
    this.results.push(this.revealed);
    this.solved.push(ok);
    this.round++;
    this.renderPips();
    if(this.round>=3) this.finishDay(); else setTimeout(()=>this.loadRound(),420);
  },

  finishDay(){
    const iso = this.iso, today = torontoDate();
    const rec = { score:this.score, results:this.results, solved:this.solved,
                  cars:this.cars.map(c=>({id:c.id,name:`${c.make} ${c.model}`})) };
    S.dailyDone[iso] = rec;

    // streak
    if(!S.lastPlayed) S.streak = 1;
    else {
      const gap = daysBetween(S.lastPlayed, today);
      if(gap === 1) S.streak++;            // played yesterday — streak continues
      else if(gap > 1) S.streak = 1;       // missed a day — start over
      else if(S.streak === 0) S.streak = 1;// same day, first completion
    }
    if(S.streak>0 && S.streak%7===0) S.freezes = Math.min(2, S.freezes+1);
    S.bestStreak = Math.max(S.bestStreak,S.streak);
    S.lastPlayed = today;
    S.daysPlayed++; S.totalScore += this.score;
    if(this.solved.every(Boolean)) S.perfectDays++;

    const streakBonus = Math.min(S.streak,10)*50;
    addXP(this.score/2 + streakBonus);
    addCredits(Math.round(this.score/3) + streakBonus);
    rec.bonus = streakBonus;
    save();
    showResult(rec);
  }
};

/* reveal + guessing UI */
$('reveal').onclick = () => Daily.reveal();

const guessInput = $('guess'), suggestList = $('suggest');
let hiIndex = -1;
function matches(q){
  q = q.trim().toLowerCase();
  if(!q) return [];
  return CARS.filter(c=>(`${c.make} ${c.model}`).toLowerCase().includes(q)).slice(0,7);
}
function renderSuggest(){
  const list = matches(guessInput.value);
  suggestList.innerHTML=''; hiIndex=-1;
  list.forEach((c,i)=>{
    const li = el('li'); li.innerHTML = `<b>${c.make}</b> ${c.model}`;
    li.onmousedown = e => { e.preventDefault(); Daily.submit(c.id); };
    suggestList.appendChild(li);
  });
}
guessInput.addEventListener('input', renderSuggest);
guessInput.addEventListener('keydown', e=>{
  const items = [...suggestList.children];
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault();
    if(!items.length) return;
    hiIndex = clamp(hiIndex + (e.key==='ArrowDown'?1:-1), 0, items.length-1);
    items.forEach((n,i)=>n.classList.toggle('hi',i===hiIndex));
  } else if(e.key==='Enter'){
    e.preventDefault();
    const list = matches(guessInput.value);
    const pick = hiIndex>=0 ? list[hiIndex] : list[0];
    if(pick) Daily.submit(pick.id);
  }
});

/* ============================================================== RESULT */
function showResult(rec){
  const iso = torontoDate();
  $('r-date').textContent  = prettyDate(iso);
  $('r-score').textContent = rec.score;
  const solvedN = rec.solved.filter(Boolean).length;
  $('r-blurb').textContent =
    solvedN===3 ? 'Clean sweep. All three.' :
    solvedN===2 ? 'Two out of three.' :
    solvedN===1 ? 'One on the board.' : 'Rough day at the lot.';

  $('r-grid').innerHTML='';
  [['STREAK',S.streak],['SOLVED',solvedN+'/3'],['BONUS','+'+(rec.bonus||0)]].forEach(([k,v])=>{
    const d = el('div','rstat'); d.appendChild(el('b',null,String(v))); d.appendChild(el('small',null,k)); $('r-grid').appendChild(d);
  });

  $('r-cars').innerHTML='';
  (rec.cars||[]).forEach((c,i)=>{
    const row = el('div','rcar');
    const dot = el('span','dot'); dot.style.background = rec.solved[i] ? 'var(--mint)' : 'var(--red)';
    row.appendChild(dot);
    row.appendChild(el('span','nm',c.name));
    const sc = el('span','sc', rec.solved[i] ? `${rec.results[i]} clue${rec.results[i]>1?'s':''}` : 'missed');
    sc.style.color = rec.solved[i] ? 'var(--mint)' : 'var(--dim)';
    row.appendChild(sc);
    const full=carById(c.id); if(full){ const w=el('a','watch','WATCH'); w.href=watchLink(full); w.target='_blank'; w.rel='noopener'; w.setAttribute('aria-label','Find '+c.name+' on AutoTech Review'); row.appendChild(w); }
    $('r-cars').appendChild(row);
  });

  $('r-msg').textContent='';
  show('s-result');
}

$('r-share').onclick = async () => {
  const iso = torontoDate(), rec = S.dailyDone[iso];
  if(!rec) return;
  const squares = rec.solved.map((ok,i)=> ok ? ['🟩','🟩','🟨','🟨','🟧','🟥'][rec.results[i]-1] || '🟥' : '⬛').join('');
  const text =
`AutoTech Garage — ${prettyDate(iso)}
${squares}  ${rec.score} pts
🔥 ${S.streak} day streak

autotechreview.ca/play/garage/`;
  try{
    if(navigator.share){ await navigator.share({text}); return; }
    await navigator.clipboard.writeText(text);
    $('r-msg').textContent = 'Result copied — paste it anywhere.';
  }catch(err){
    if(err && err.name==='AbortError') return;
    $('r-msg').textContent = 'Could not share automatically. Screenshot it instead.';
  }
};

/* =============================================================== GARAGE */
const Garage = {
  render(){
    $('g-credits').textContent = S.credits.toLocaleString('en-CA');
    const list = $('garagelist'); list.innerHTML='';
    const sr = el('button','primary showbtn','OPEN SHOWROOM'); sr.onclick=()=>Rush.Show.open().then(()=>Showroom.render()); list.appendChild(sr);
    const ups = el('div','paints'); ups.appendChild(el('small',null,'UPGRADES · EVERY CAR YOU OWN'));
    Object.entries(UPGRADES).forEach(([id,u])=>{ const l=S.up[id]||0, r=el('div','uprow'), a=el('div'); a.appendChild(el('b',null,u.name)); a.appendChild(el('span',null,l?u.text(l):'Stock')); const pips=el('div','pips'); for(let i=0;i<5;i++) pips.appendChild(el('i',i<l?'on':'')); a.appendChild(pips); r.appendChild(a);
      const b=el('button',l>=5?'on':'buy',l>=5?'MAX':num(UP_COST[l])); b.disabled=l>=5||S.credits<UP_COST[l]; b.onclick=()=>{ if(S.credits<UP_COST[l]) return; S.credits-=UP_COST[l]; S.up[id]=l+1; checkAchievements(); save(); this.render(); }; r.appendChild(b); ups.appendChild(r); });
    list.appendChild(ups);

    const sorted = CARS.slice().sort((a,b)=>(COST[a.price]||0)-(COST[b.price]||0));
    sorted.forEach(car=>{
      const owned = S.owned.includes(car.id);
      const eq    = S.equipped===car.id;
      const cost  = COST[car.price]||1000;
      const perk  = perkOf(car);

      const row = el('div','gcar'+(owned?' owned':'')+(eq?' equipped':''));
      const silo = el('div','silo');
      silo.innerHTML = siloSVG(car.body, eq ? (S.paint==='black'?'#4a4f5c':paintNow().hex) : owned ? '#ff7a2f' : '#2a3148');
      row.appendChild(silo);

      const info = el('div','info');
      info.appendChild(el('b',null,`${car.make} ${car.model}`));
      info.appendChild(el('small',null,`${PRICE_BANDS[car.price]||''}`));
      if(owned) info.appendChild(el('span','perk',perk.text));
      row.appendChild(info);

      const btn = el('button');
      if(eq){ btn.className='on'; btn.textContent='IN USE'; btn.disabled=true; }
      else if(owned){ btn.className='eq'; btn.textContent='EQUIP';
        btn.onclick=()=>{ S.equipped=car.id; save(); this.render(); }; }
      else { btn.className='buy'; btn.textContent=cost.toLocaleString('en-CA');
        btn.disabled = S.credits<cost;
        btn.onclick=()=>{
          if(S.credits<cost) return;
          S.credits-=cost; S.owned.push(car.id); S.equipped=car.id; addXP(cost/10); checkAchievements(); save(); this.render();
        }; }
      row.appendChild(btn);
      list.appendChild(row);
    });
  }
};

/* ============================================================= SHOWROOM */
const Showroom = {
  tab:'paint',
  render(){
    const T={ paint:['Paint',PAINTS,()=>S.paint,v=>S.paint=v], rims:['Rims',RIMS,()=>S.rims,v=>S.rims=v], wing:['Wing',WINGS,()=>S.wing,v=>S.wing=v], glow:['Underglow',GLOWS,()=>S.glow,v=>S.glow=v] };
    const car=equippedCar(); $('show-name').textContent=`${car.make} ${car.model}`; $('show-credits').textContent=num(S.credits)+' CREDITS'; $('show-rev').textContent='START ENGINE · '+ENGINE_NAME[engineOf(car)].toUpperCase(); $('show-rev').onclick=()=>Sound.rev(engineOf(equippedCar()));
    const tabs=$('show-tabs'); tabs.innerHTML=''; Object.entries(T).forEach(([k,v])=>{ const b=el('button','chip'+(k===this.tab?' on':''),v[0].toUpperCase()); b.onclick=()=>{ this.tab=k; this.render(); }; tabs.appendChild(b); });
    const [,items,get,set]=T[this.tab], h=$('show-items'); h.innerHTML='';
    const has=i=>this.tab==='paint'?S.paints.includes(i.id):!i.cost||S.parts.includes(this.tab+':'+i.id);
    items.forEach(i=>{ const own=has(i), on=get()===i.id, b=el('button','part'+(on?' on':'')+(own?'':' locked')); if(i.hex){ const d=el('i'); d.style.setProperty('--c',i.hex); b.appendChild(d); } b.appendChild(el('b',null,i.name)); b.appendChild(el('span',null,on?'FITTED':own?'FIT':num(i.cost))); b.disabled=!own&&S.credits<i.cost;
      b.onclick=()=>{ if(!own){ if(S.credits<i.cost) return; S.credits-=i.cost; if(this.tab==='paint') S.paints=[...S.paints,i.id]; else S.parts.push(this.tab+':'+i.id); } set(i.id); save(); this.render(); }; h.appendChild(b); });
  }
};

/* ========================================================== LEADERBOARD */
const Boards = {
  range:'day',
  async open(){
    $('board-name').textContent = S.joined ? Board.name(S.alias) : 'Not joined'; $('board-join').hidden=S.joined; $('board-roll').hidden=!S.joined;
    document.querySelectorAll('#board-tabs button').forEach(b=>b.classList.toggle('on',b.dataset.r===this.range));
    const h=$('board-list'); h.innerHTML=''; h.appendChild(el('p','note','Loading…')); let d=null; try{ d=await Board.get(this.range); }catch(e){}
    h.innerHTML=''; if(!d){ h.appendChild(el('p','note','The online board is not switched on here yet. Your own results:')); const mine=[['Best endless run',S.rushBest],['Daily Rush today',S.dailyRush&&S.dailyRush.iso===torontoDate()?S.dailyRush.best:0],...Object.entries(S.modeBest).map(([k,v])=>['Best '+MODES[k].name.toLowerCase(),v])]; mine.forEach(([k,v])=>{ const r=el('div','srow'); r.appendChild(el('span',null,k)); r.appendChild(el('b',null,num(v)+' m')); h.appendChild(r); }); return; }
    if(!d.top.length) h.appendChild(el('p','note','Nobody has posted a Daily Rush yet. Yours could be first.'));
    d.top.forEach((e,i)=>{ const r=el('div','srow'+(e.me?' me':'')); r.appendChild(el('span',null,`${i+1}. ${Board.name(e.alias)}`)); r.appendChild(el('b',null,num(e.dist)+' m')); h.appendChild(r); });
    if(d.me&&d.me.rank>d.top.length){ const r=el('div','srow me'); r.appendChild(el('span',null,`${d.me.rank}. You`)); r.appendChild(el('b',null,num(d.me.dist)+' m')); h.appendChild(r); }
  }
};
$('board-join').onclick=()=>{ Board.join(); Boards.open(); }; $('board-roll').onclick=()=>{ Board.roll(); Boards.open(); };
document.querySelectorAll('#board-tabs button').forEach(b=>b.onclick=()=>{ Boards.range=b.dataset.r; Boards.open(); });

/* ================================================================ STATS */
function renderStats(){
  const w = $('statswrap'); w.innerHTML='';
  const rows = [
    ['DAILY DRIVE', [
      ['Current streak', S.streak+' days'],
      ['Best streak', S.bestStreak+' days'],
      ['Days played', S.daysPlayed],
      ['Perfect days', S.perfectDays],
      ['Average score', S.daysPlayed ? Math.round(S.totalScore/S.daysPlayed) : 0]
    ]],
    ['RUSH', [
      ['Best distance', S.rushBest.toLocaleString('en-CA')+' m'],
      ['Total distance', S.totalDistance.toLocaleString('en-CA')+' m'],
      ['Runs', S.rushRuns],
      ['Best chain', S.bestChain],
      ['Close passes', num(S.closeTotal)],
      ['Missions finished', S.missionsDone]
    ]],
    ['GARAGE', [
      ['Cars owned', S.owned.length+' / '+CARS.length],
      ['Credits', S.credits.toLocaleString('en-CA')],
      ['Level', levelOf(S.xp)],
      ['Total XP', Math.round(S.xp).toLocaleString('en-CA')]
    ]]
  ];
  rows.forEach(([group,items])=>{
    w.appendChild(el('div','sgroup',group));
    items.forEach(([k,v])=>{
      const r = el('div','srow'); r.appendChild(el('span',null,k)); r.appendChild(el('b',null,String(v))); w.appendChild(r);
    });
  });
  w.insertBefore(achList(), w.firstChild);
  const sc=el('div','paints'); sc.appendChild(el('small',null,'MOVE TO ANOTHER PHONE')); const p=el('p','note','Copy your save code, then paste it on the other phone.'); sc.appendChild(p); const r=el('div','two'); const c=el('button','ghost','COPY CODE'), l=el('button','ghost','PASTE CODE'); c.onclick=async()=>{ try{ await navigator.clipboard.writeText(SaveCode.make()); p.textContent='Save code copied.'; }catch(e){ p.textContent='Copying was blocked by the browser.'; } }; l.onclick=()=>{ if(sc.querySelector('textarea')) return; const t=el('textarea'); t.placeholder='Paste your save code here'; t.setAttribute('aria-label','Save code'); const ok=el('button','primary','REPLACE MY PROGRESS'); ok.onclick=()=>{ if(SaveCode.load(t.value)){ refreshHome(); renderStats(); } else p.textContent='That code does not look right. Nothing was changed.'; }; sc.appendChild(t); sc.appendChild(ok); }; r.appendChild(c); r.appendChild(l); sc.appendChild(r); w.appendChild(sc);
}
function achList(){ const h=el('div','paints'); h.appendChild(el('small',null,`ACHIEVEMENTS · ${S.ach.length} OF ${ACHIEVEMENTS.length}`)); const g=el('div','achs'); ACHIEVEMENTS.forEach(a=>{ const d=el('div','ach'+(S.ach.includes(a[0])?' on':'')); d.appendChild(el('b',null,a[1])); d.appendChild(el('span',null,a[2])); g.appendChild(d); }); h.appendChild(g); return h; }
