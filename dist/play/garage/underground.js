/* Original race-first career. No network, payments or paid randomness. */
'use strict';
const Underground=(()=>{
  const KEY='atr.underground.v1';
  const cars=[
    {id:'rook',name:'Northline R4',body:'hatch',engine:'i4',price:'under30',cost:0,rank:0,tag:'Lightweight · FWD'},
    {id:'street',name:'Apex S6',body:'sedan',engine:'i6',price:'40to55',cost:6500,rank:2,tag:'Balanced · turbo-ready'},
    {id:'gt',name:'Copper GT',body:'coupe',engine:'v6',price:'75to100',cost:14500,rank:4,tag:'Wide sports coupe · RWD'},
    {id:'elite',name:'Storm V8',body:'coupe',engine:'v8',price:'over100',cost:27000,rank:6,tag:'Flagship · V8'}
  ];
  const events=[
    ['First ignition','neon','night',850,'race','Mika',.72,0,1600,0,3],
    ['Harbour run','docks','dusk',1250,'race','Jett',.77,0,2400,0,4],
    ['Sideways society','ravine','fog',1450,'drift','Nova',.79,0,3000,150,4],
    ['Tunnel vision','metro','night',1750,'race','Kade',.82,1,4000,0,5],
    ['Storm warning','express','storm',2000,'race','Mika',.85,1,5200,0,5],
    ['Valley king','summit','sunrise',2200,'drift','Nova',.87,1,6500,300,5],
    ['Midnight express','h401','night',2600,'race','Jett',.90,2,8000,0,6],
    ['Northline crown','glass','snow',2800,'race','Kade',.91,3,12500,0,6],
    ['Foundry takeover','foundry','night',2100,'race','Rex',.86,1,6600,0,5],
    ['Lakefront cup','lakeshore','dusk',2400,'race','Vega',.89,2,7400,0,6],
    ['Concrete drift','slip','storm',2350,'drift','Nova',.90,2,8200,420,6],
    ['Airport assault','airport','night',2850,'race','Rex',.93,2,9300,0,6],
    ['Downtown grid','downtown','night',2700,'race','Jett',.94,2,10200,0,7],
    ['Ridge master','cliff','fog',2900,'drift','Nova',.95,2,11000,520,7],
    ['Gardiner grand prix','gardiner','storm',3400,'race','Vega',.95,3,13500,0,7],
    ['Warehouse elite','ship','night',2600,'race','Kade',.97,3,15000,0,7],
    ['Labyrinth final','labyrinth','night',3000,'drift','Nova',.98,3,16500,680,7],
    ['Underground legend','black','storm',3500,'race','Kade',1.0,3,24000,0,7]
  ];
  const trackName=id=>window.ATR_TRACKS?.[id]?.name||ROUTE_LIST[id]?.name||id;
  const rivalNames=['Mika','Jett','Nova','Kade','Rex','Vega','Rook','Sable'];
  const rivalPaint=[0x147cf1,0xe52329,0xffad08,0x09dcc7,0x8b4df5,0xf1f4fa,0x8ac61b];
  function field(r,i){
    return Array.from({length:r.field},(_,j)=>{
      const tier=j===0?r.car:Math.max(0,r.car-(j%3===0?0:j%2===0?1:2));
      const name=j===0?r.rival:rivalNames.filter(n=>n!==r.rival)[j-1];
      const stage=Math.min(3,Math.floor(i/5));
      return {name,car:cars[tier],skill:Math.max(.62,r.skill-(j? .035+.018*j:0)),bold:.8+Math.min(.16,i*.008),hex:rivalPaint[j%rivalPaint.length],tune:{eng:Math.max(0,stage-(j%2)),tir:stage},};
    });
  }
  const stages={engine:['Engine', [900,1800,3500], 'Acceleration and top speed'],tires:['Tires',[650,1400,2600],'Cornering grip and traction'],brakes:['Brakes',[500,1200,2300],'Shorter stopping distance'],suspension:['Suspension',[750,1700,3000],'Sharper response and stability'],turbo:['Turbo',[1500,3200],'Boost power, spool and blow-off sound'],nitro:['Nitrous',[1000,2200],'Extra boost charges']};
  const patterns=[
    {id:'stock',name:'Factory',cost:0,paint:'silver',rims:'stock',wing:0,glow:'off'},
    {id:'copper',name:'Copper Attack',cost:2200,paint:'copper',rims:'gt',wing:2,glow:'orange'},
    {id:'ice',name:'Ice Circuit',cost:2200,paint:'white',rims:'five',wing:1,glow:'blue'},
    {id:'night',name:'Night Runner',cost:3000,paint:'black',rims:'mesh',wing:2,glow:'violet'}
  ];
  const defaultCar=id=>({engine:0,tires:0,brakes:0,suspension:0,turbo:0,nitro:0,paint:id==='gt'?'copper':'silver',rims:'stock',wing:0,glow:'off',owned:{paint:['silver','copper'],rims:['stock'],wing:[0],glow:['off'],design:[]}});
  function fresh(){return {cash:3000,rank:0,selected:'rook',cars:{rook:defaultCar('rook')},best:{},races:0,wins:0};}
  function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&Number.isFinite(s.cash)&&s.cash>=0&&Number.isInteger(s.rank)&&s.rank>=0&&s.rank<=events.length&&s.cars?.rook&&s.cars[s.selected]&&s.best)return s;}catch{}return fresh();}
  let state=load(),tab='races',notice='',busy=false,raf=0,epoch=0,angle=.62,last=0,previewing=false;
  const money=n=>n.toLocaleString('en-CA')+' CR', selected=()=>cars.find(c=>c.id===state.selected), outfit=()=>state.cars[state.selected];
  const saveState=()=>{try{localStorage.setItem(KEY,JSON.stringify(state));}catch{notice='Progress only lasts this session.';$('key-progress').textContent=notice;}};
  const hex=s=>parseInt(s.replace('#',''),16);
  const look=(u,id=state.selected)=>({paint:id==='gt'&&u.paint==='copper'?Fleet.models.gt.paint:hex(PAINTS.find(p=>p.id===u.paint)?.hex||'#c4651c'),rims:u.rims,wing:u.wing,glow:GLOWS.find(g=>g.id===u.glow)?.hex?hex(GLOWS.find(g=>g.id===u.glow).hex):0});
  const tune=u=>({eng:u.engine,tir:u.tires,brk:u.brakes,suspension:u.suspension,turbo:u.turbo,nitro:u.nitro});
  const node=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
  function action(label,fn,disabled=false){const b=node('button','ug-action',label);b.disabled=disabled;b.onclick=fn;return b;}
  function buy(price,fn,msg){if(state.cash<price)return;state.cash-=price;fn();notice=msg;saveState();render();}
  function row(title,desc,button){const a=node('article','ug-row');const t=node('div');t.append(node('b','',title),node('small','',desc));a.append(t,button);return a;}
  function panel(h,title){h.append(node('h2','',title));}
  function equip(key,val,price){const u=outfit(),list=u.owned[key];if(list.includes(val)){u[key]=val;notice='Equipped';saveState();render();return;}buy(price,()=>{list.push(val);u[key]=val;},'Purchased and equipped');}
  function getRace(i){const r=events[i];return {title:r[0],route:r[1],wx:r[2],D:r[3],mode:r[4],rival:r[5],skill:r[6],car:r[7],purse:r[8],target:r[9],field:r[10]};}
  let solo=false;
  function courseRow(e,title,desc,button){
    const a=row(title,desc,button),cv=node('canvas','ug-track');
    cv.width=240;cv.height=126;
    const ctx=cv.getContext('2d');ctx.scale(2,2);plotCourse(ctx,e.route,e.D,120,63);
    a.prepend(cv);if(title.startsWith('NEXT'))a.classList.add('next');
    return a;
  }
  function races(h){
    panel(h,state.rank===events.length?'Champion · replay any race':'Career · '+Math.min(state.rank+1,events.length)+' / '+events.length);
    events.forEach((_,i)=>{const e=getRace(i),locked=i>state.rank,best=state.best[i];const name=(i===state.rank?'NEXT · ':i<state.rank?'✓ ':locked?String(i+1).padStart(2,'0')+' · ':'')+e.title;
      h.append(courseRow(e,name,trackName(e.route)+' · '+(e.field+1)+' cars · '+e.wx+' · '+(e.D/1000).toFixed(2)+' km · '+(e.mode==='drift'?'Drift '+e.target+' pts':'Finish first')+' · '+money(e.purse)+(best?' · Best '+best.time.toFixed(1)+'s / '+best.drift+' drift':''),action(locked?'Locked':'Race',()=>start(i),locked||busy)));
    });
  }
  function practice(h){
    const modes=node('div','ug-modes');modes.append(action('Race rivals',()=>{solo=false;render()},!solo),action('Solo time trial',()=>{solo=true;render()},solo));h.append(modes);
    panel(h,'18 tracks · practice only');
    const seen=new Set();[17,15,8,16,5,11,7,0,1,2,3,4,6,9,12,14,10,13].forEach(i=>{const r=getRace(i);if(seen.has(r.route))return;seen.add(r.route);h.append(courseRow(r,trackName(r.route),(i>=16?'Expert · ':i===15||i===5?'Hard · ':'')+(r.D/1000).toFixed(2)+' km · '+r.wx+(solo?(state.solo?.[i]?' · Best '+state.solo[i].toFixed(2)+' s':''):' · '+(r.field+1)+' cars')+(window.ATR_TRACKS[r.route]?.hall?' · Indoor':r.route==='metro'?' · Tunnels':''),action('Drive',()=>start(i,true),busy)));});
  }
  function dealership(h){panel(h,'Car collection');cars.forEach(c=>{const owned=!!state.cars[c.id],locked=!owned&&state.rank<c.rank;h.append(row(c.name,c.tag+' · '+ENGINE_NAME[c.engine]+(locked?' · Win '+c.rank+' events to unlock':''),action(owned?(state.selected===c.id?'Equipped':'Select'):locked?'Locked':money(c.cost),()=>{if(owned){state.selected=c.id;saveState();notice=c.name+' selected';render();}else buy(c.cost,()=>{state.cars[c.id]=defaultCar(c.id);state.selected=c.id;},c.name+' purchased');},locked||(!owned&&state.cash<c.cost)||state.selected===c.id)));});}
  function performance(h){panel(h,'Performance shop');const u=outfit();Object.entries(stages).forEach(([k,[label,costs,desc]])=>{const lvl=u[k],price=costs[lvl];h.append(row(label+' · Stage '+lvl,desc,action(price===undefined?'MAX':money(price),()=>buy(price,()=>u[k]++ ,label+' upgraded'),price===undefined||state.cash<price)));});}
  function styling(h){
    panel(h,'Exterior workshop');const u=outfit();
    const groups=[['paint','Paint',PAINTS],['rims','Rims',RIMS],['wing','Aero / rear extensions',WINGS],['glow','Underglow',GLOWS]];
    for(const [k,label,list] of groups){h.append(node('h3','',label));const grid=node('div','ug-parts');list.forEach(item=>{let v=item;
      if(state.selected==='gt'){
        if(k==='paint'&&v.id==='copper')v={...v,name:'Tangerine',hex:'#ff7906'};
        if(k==='wing'&&v.id===0)v={...v,name:'Factory wing'};
        if(k==='rims'&&v.id==='stock')v={...v,name:'Cross-laced'};
      }
      const owned=u.owned[k].includes(v.id),b=action(v.name+' · '+(u[k]===v.id?'Equipped':owned?'Fit':money(v.cost)),()=>equip(k,v.id,v.cost),u[k]===v.id||(!owned&&state.cash<v.cost));if(v.hex)b.style.borderLeft='5px solid '+v.hex;grid.append(b);});h.append(grid);}
    h.append(node('h3','','Complete design packages'));
    patterns.forEach(p=>{const owned=u.owned.design.includes(p.id);h.append(row(p.name,'Coordinated paint, wheels, aero and lighting',action(owned?'Fit':money(p.cost),()=>{const fit=()=>{for(const k of ['paint','rims','wing','glow']){u[k]=p[k];if(!u.owned[k].includes(p[k]))u.owned[k].push(p[k]);}if(!owned)u.owned.design.push(p.id);};if(owned){fit();saveState();render();}else buy(p.cost,fit,p.name+' installed');},!owned&&state.cash<p.cost)));});
  }
  function render(){if(!$('s-underground').classList.contains('active'))return;const c=selected(),u=outfit();const tier=Math.floor((state.series?.chapter||0)/2);
$('ug-preview').dataset.sign=state.series?.legacy||['Five Lug • Bay 01','Five Lug • Service','Five Lug • Race prep','Five Lug • Works team','Five Lug • Champions'][tier];$('ug-credit').textContent=money(state.cash);$('ug-car').textContent=c.name;$('ug-stats').textContent=c.tag+' · Engine '+u.engine+' · Grip '+u.tires+' · Turbo '+u.turbo;$('ug-notice').textContent=notice;$('ug-tabs').querySelectorAll('button').forEach(b=>{b.classList.toggle('selected',b.dataset.tab===tab);b.setAttribute('aria-pressed',String(b.dataset.tab===tab));});const h=$('ug-content');h.replaceChildren();({races,practice,dealership,performance,styling})[tab](h);if(tab==='races'&&h.querySelector('.next'))h.scrollTop=Math.max(0,h.querySelector('.next').offsetTop-h.offsetTop-40);}
  function stopPreview(){epoch++;cancelAnimationFrame(raf);if(previewing){previewing=false;Sound.stop();const gl=Rush.glc();if(gl.parentElement===$('ug-preview')){$('s-rush').insertBefore(gl,$('road').nextSibling);gl.hidden=true;}}}
  async function preview(){
    const gen=++epoch;await Rush.load3D();const g=Rush.gfx();if(g?.ready)await g.ready;if(gen!==epoch||!$('s-underground').classList.contains('active'))return;
    if(!g){$('ug-load').textContent='3D preview unavailable on this device';return;}
    $('ug-load').hidden=true;const gl=Rush.glc();$('ug-preview').append(gl);gl.hidden=false;g.route('glass');g.weather(state.finish||'sunrise');g.quality(S.ctl.ugQuality||'auto');g.reset();previewing=true;last=0;
    let renderKey='',lastLite=0;const tick=t=>{if(!previewing||gen!==epoch)return;const dt=last?Math.min(.05,(t-last)/1000):0;last=t;if(document.getElementById('workshop')?.open){raf=requestAnimationFrame(tick);return}if(ptr===null)angle+=dt*.125;const b=$('ug-preview').getBoundingClientRect();if(b.width&&b.height){if(g.lite){const key=selected().id+outfit().paint+outfit().rims+outfit().wing+b.width+'x'+b.height;if(key===renderKey&&t-lastLite<(ptr===null?150:30)){raf=requestAnimationFrame(tick);return;}lastLite=t;renderKey=key;}if(gl.clientWidth!==Math.round(b.width)||gl.clientHeight!==Math.round(b.height))g.resize(Math.round(b.width),Math.round(b.height));g.frame({pos:4350,speed:0,playerX:0,targetX:0,nitro:0,inv:0,shake:0,traffic:[],body:BODY3D[selected().body],ugClass:selected().id,...look(outfit()),orbit:angle,or:5.65,oy:1.36,ly:.68,of:42},dt);}raf=requestAnimationFrame(tick);};const b=$('ug-preview').getBoundingClientRect();g.resize(Math.round(b.width),Math.round(b.height));raf=requestAnimationFrame(tick);
  }
  function open(){busy=false;show('s-underground');render();stopPreview();$('ug-load').hidden=false;$('ug-load').textContent='Loading your car…';preview().catch(()=>{$('ug-load').textContent='3D preview unavailable';});}
  const log=state.keyRun??=KeyRun.create();
  function describe(daily,iso=torontoDate()){
    if(!daily)return {id:'harbourGT',date:iso,daily:false,route:'harbourGT',title:'After Rain',wx:'dusk',D:1860,field:7,car:2,mode:'race',target:0,rival:'Vega',skill:.83};
    const r=getRace(KeyRun.dayIndex(iso));
    return {...r,daily:true,date:iso,id:r.route,title:trackName(r.route),mode:'race',target:0,field:0}
  }
  const timeTxt=t=>t.toFixed(2)+' s';
  const countKeys=()=>log.flags.filter(Boolean).length;
  function intro(){
    const r=describe(true),pb=log.route.harbourGT?.time;
    $('key-daily').textContent=(log.daily[r.date]?'Revisit  ·  ':'Daily  ·  ')+r.title;
    $('key-next').textContent='Tomorrow  /  '+trackName(getRace(KeyRun.dayIndex(r.date,1)).route);
    $('key-progress').textContent=log.reward?'COPPER GT  /  YOURS':countKeys()+' OF 3  /  EARN THE GT';
    $('key-copy').textContent=!pb?'Nadia found your uncle’s GT. Finish the waterfront race to earn 1,500 CR.':!log.flags[1]?'Beat '+timeTxt(pb)+' or make two clean passes on a rematch.':!log.flags[2]?'Finish the daily route to keep the Copper GT.':'The Copper GT is yours. Continue The Last Garage or try a daily route.';
    $('gt-start').textContent=pb?'Beat '+timeTxt(pb)+'   ↗':'Race After Rain   ↗';
    $('gt-garage').textContent='Garage  ·  '+money(state.cash)
  }
  function fanfare(reward){
    if(!Sound.on)return;
    const ac=Sound.ctx();if(!ac)return;
    (reward?[294,440,554,740,880]:[330,494,659]).forEach((hz,i)=>{
      const o=ac.createOscillator(),gain=ac.createGain(),t=ac.currentTime+i*.087;
      o.type='triangle';o.frequency.value=hz;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.094,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+.42);
      o.connect(gain);gain.connect(ac.destination);o.start(t);o.stop(t+.48)
    })
  }
  function results(r,rr){
    if(!['done','wreck'].includes(rr.how))return;
    const win=rr.how==='done';
    let score=null;
    if(win){
      score=KeyRun.score(log,r,rr);window.Legacy?.opening(r,rr);
      state.cash+=score.prize;
      if(score.unlocked){state.cars.gt??={...defaultCar('gt'),engine:1,tires:2,brakes:2,suspension:1,turbo:1,nitro:1};state.selected='gt'}
      saveState();intro();fanfare(score.unlocked)
    }
    const panel=node('section','key-result'),l=node('div','kr-left'),rt=node('div','kr-right');
    $('gt-launch').inert=true;panel.setAttribute('aria-label','Race results');$('s-underground').append(panel);panel.append(l,rt);
    const fmt=n=>(n>0?'+':'')+n.toFixed(2)+' s';
    const header=!win?'Bring it home':score.unlocked?'It’s yours.':score.delta<0?'New best':score.delta===0?'Dead heat':score.delta>0?'So close':r.daily?'Route clear':rr.place===1?'Victory':'Time set';
    l.append(node('small','',r.title.toUpperCase()+'   /   '+(r.daily?'DAILY RUN':rr.place+' OF '+rr.field)),node('h1','',header));
    const main=node('div','kr-main');
    main.append(node('strong','',timeTxt(rr.time)),node('b',!win?'':score.delta>0?'behind':'',!win?'DNF':score.delta==null?'First finish':fmt(score.delta)+' vs best'));l.append(main);
    const splits=node('div','kr-splits');
    if(win){
      score.splits.forEach((t,i)=>{
       let v=node('div'),diff=score.comparison[i];
       v.append(node('small','','SECTOR 0'+(i+1)),node('b','',timeTxt(t-(score.splits[i-1]||0))),node('em',diff>0?'behind':'',diff==null?'Baseline':fmt(diff)));
       splits.append(v)
      });
      l.append(splits)
    }
    let tip='Brake before the red corner signs. Start turning as the sign changes to TURN.';
    if(win){
     const worst=Math.max(0,...score.comparison),idx=score.comparison.indexOf(worst);
     tip=worst>0?'Sector '+(idx+1)+' cost you '+timeTxt(worst)+'. Try braking earlier and getting back on the gas sooner.':r.daily&&rr.dmg>=20&&log.daily[r.date]<2?'Keep damage below 20% for the clean run bonus.':!r.daily&&!log.flags[1]?'Race your ghost. A faster finish or two clean passes on the rematch earns the next mark.':'Best on this route · '+timeTxt(log.route[r.id].time);
    }
    l.append(node('p','kr-tip',tip));
    const payouts=node('div','kr-gain');
    payouts.append(node('b','',win&&score.prize?'+'+money(score.prize):Math.floor(rr.dmg)+'% damage'),node('span','','Balance  '+money(state.cash)));l.append(payouts);
    rt.append(node('small','','FIVE LUG MOTORS    /    '+countKeys()+' OF 3'));
    let quote=!win?'You can fix a dent. Take the same corner a gear lower.':score.unlocked?'The second key was in his coat. He put your name on it.':!log.flags[0]?'Good run. Your uncle left one last job on the waterfront.':!log.flags[1]?'Your uncle kept every split on a receipt. Turn it over. He left you room.':!log.flags[2]?'One road left. Bring the GT back from today’s route and I’ll hand you the keys.':'The bank called. We need to talk about the garage.';
    rt.append(node('p','kr-quote','“'+quote+'”'),node('small','kr-who','NADIA   /   SHOP MANAGER'));
    const goals=node('div','kr-goals');
    ['Finish After Rain','Beat your time or pass two cleanly on a rematch','Finish a daily route'].forEach((txt,i)=>{
      const b=node('div',log.flags[i]?'hit':'');b.append(node('i','',log.flags[i]?'✓':String(i+1)),node('span','',txt));goals.append(b)
    });
    rt.append(goals,node('b','kr-reward',log.reward?'Copper GT   /   In your garage':'Reward   /   Keep the Copper GT'));
    const buttons=node('div','kr-actions');
    const go=(text,fn)=>{let b=action(text,()=>{panel.remove();$('gt-launch').inert=false;fn()});buttons.append(b);return b};
    const restart=()=>keyRace(r.daily);
    if(!win)go('Retry',restart);
    else if(score.unlocked)go('Drive my GT',garage);
    else if(r.daily&&!log.flags[0])go('Race After Rain',()=>keyRace(false));
    else if(!log.flags[1])go('Beat my ghost',()=>keyRace(false));
    else if(!log.flags[2])go('Daily route',()=>keyRace(true));
    else go('Beat my ghost',restart);
    if(win&&(score.unlocked||r.daily&&!log.flags[1]||!r.daily&&log.flags[1]&&!log.flags[2]))go('Run again',restart);
    if(win&&log.flags[0])go('Continue story',()=>$('start-story').click());
    if(win&&rr.samples?.length)buttons.append(action('Replay',()=>Legacy.replay(r,rr,{},panel)));go('Home',spotlight);panel.append(buttons);buttons.firstChild.focus({preventScroll:true})
  }
  async function keyRace(daily=false){
    if(busy)return;busy=true;stopPreview();
    const r=describe(daily),prev=log.route[r.id];
    const u={...defaultCar('gt'),engine:1,tires:2,brakes:2,suspension:1,turbo:1,nitro:1};
    if(!S.ctl.steer)S.ctl.steer='buttons';save();
    window.Legacy?.record('start',r.daily?'daily':'opening');log.starts++;if(!log.dates.includes(r.date))log.dates.push(r.date);saveState();
    let handled=false;
    const end=rr=>{
      if(handled)return;handled=true;navStack=['s-home'];spotlight();
      if(rr.how==='unavailable'){$('key-copy').textContent='Could not start the track. Reload the game and try again.';return}
      results(r,rr)
    };
    try{
      await Drive.start({kind:'race',keyRun:true,claimed:log.daily[r.date]||0,underground:true,closed:true,title:r.title,route:r.route,wx:r.wx,D:r.D,seed:2877,car:cars[2],ugClass:'gt',tune:tune(u),...look(u,'gt'),n2o:2,solo:daily,ghostRun:prev?.samples,pb:prev?.time,benchmark:prev?.splits,rivals:daily?[]:field(r,7)},end)
    }catch(err){console.error(err);if(handled)throw err;end({how:'unavailable'})}
  }
  $('key-daily').onclick=()=>keyRace(true);
  $('key-week').onclick=()=>{navStack=['s-home'];show('s-home',false);refreshHome();document.querySelector('.playnow').click()};
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)intro()});

  function spotlight(){
    intro();
    busy=false;stopPreview();show('s-underground',false);$('gt-launch').hidden=false;
    $('gt-launch').parentElement.querySelector('.ug-header').inert=true;
    $('gt-launch').parentElement.querySelector('.ug-workspace').inert=true;
  }
  function garage(){
    $('gt-launch').hidden=true;
    $('gt-launch').parentElement.querySelector('.ug-header').inert=false;
    $('gt-launch').parentElement.querySelector('.ug-workspace').inert=false;
    tab='races';notice='';open();
  }
  function podium(r,i,free,rr,next){
    if(!['done','wreck'].includes(rr.how)||!document.createElement)return;
    const shade=node('div','ug-podium'),card=node('div','ug-score');
    shade.append(card);$('s-underground').append(shade);
    const head=rr.how==='wreck'?'Car wrecked':i!==-1&&free&&solo?'Time trial':r.mode==='drift'?(rr.drift>=r.target?'Drift target met':'Drift target missed'):rr.place===1?'Victory':'Finished '+rr.place+' / '+rr.field;
    card.append(node('small','',trackName(r.route).toUpperCase()),node('h1','',head),node('p','',notice));
    const data=node('div','ug-data');
    for(const [val,key] of [[rr.time.toFixed(2)+' s','Time'],[rr.top+' km/h','Top speed'],[Math.round(rr.dmg)+'%','Damage'],[i!==-1&&free&&solo?state.solo?.[i]?.toFixed(2)||'—':rr.passes,i!==-1&&free&&solo?'Best (s)':'Clean passes']]){
      const box=node('div');box.append(node('b','',val),node('small','',key));data.append(box);
    }
    const actions=node('div','ug-go');
    actions.append(action('Garage',()=>{shade.remove();if(i===-1)garage();}),action('Retry',()=>{shade.remove();start(i,free);}));
    if(next)actions.append(action('Next race',()=>{shade.remove();start(i+1,false);}));
    card.append(data,actions);
  }
  async function start(i,free=false){if(busy||(!free&&i>state.rank))return;busy=true;stopPreview();const gt=i===-1;
    const r=gt?{route:'harbourGT',title:'After Rain',wx:'dusk',D:1860,field:7,car:2,mode:'race',target:0,rival:'Vega',skill:.83}:getRace(i);
    const u=gt?{...defaultCar('gt'),engine:1,tires:2,brakes:2,suspension:1,turbo:1,nitro:1}:outfit(),c=gt?cars[2]:selected();if(!S.ctl.steer)S.ctl.steer='buttons';save();
    let done=false;
    const result=rr=>{if(done)return;done=true;busy=false;if(gt){
        navStack=['s-home'];spotlight();notice=rr.how==='done'?'After Rain  /  Copper GT':'Restart and brake before the turn.';
        if(rr.how==='unavailable'){garage();$('ug-notice').textContent='Renderer unavailable. Try reloading.';return;}
        podium(r,i,true,rr,false);return;
      }if(free){if(solo&&rr.how==='done'){state.solo??={};if(rr.time<(state.solo[i]??Infinity)){state.solo[i]=rr.time;state.ghosts??={};state.ghosts[i]=rr.samples;}saveState();}notice=rr.how==='done'&&solo?(state.solo[i]===rr.time?'New personal best':'Time trial complete'):rr.how==='done'?'Practice · '+rr.place+' / '+rr.field+' · '+rr.time.toFixed(1)+' s · '+(rr.drift||0)+' drift pts':rr.how==='unavailable'?'3D unavailable':'Practice ended';tab='practice';navStack=['s-home'];open();podium(r,i,true,rr,false);return;}const finished=rr.how==='done',win=finished&&(r.mode==='drift'?(rr.drift||0)>=r.target:rr.place===1);
      const reward=finished?(win?r.purse:Math.round(r.purse*.30))+Math.min(350,Math.floor((rr.drift||0)/10)):0;
      state.cash+=reward;if(finished){state.races++;if(win)state.wins++;if(win&&i===state.rank)state.rank++;const prev=state.best[i];if(!prev||rr.time<prev.time||rr.drift>prev.drift)state.best[i]={time:Math.min(prev?.time??Infinity,rr.time),drift:Math.max(prev?.drift||0,rr.drift||0)};}notice=(win?'VICTORY':finished?'Finished '+rr.place+' / '+rr.field:rr.how==='unavailable'?'3D unavailable':'Race ended')+' · '+money(reward)+' earned'+(win&&i+1===state.rank&&state.rank<events.length?' · Next race unlocked':'')+(finished?' · Drift '+(rr.drift||0)+' pts':'');saveState();tab='races';navStack=['s-home'];open();podium(r,i,false,rr,win&&i+1<events.length);};
    try{await Drive.start({kind:'race',underground:true,closed:true,driftTarget:gt||free&&solo?0:r.target,title:r.title,route:r.route,wx:r.wx,D:r.D,seed:3001+i*124,car:c,ugClass:c.id,tune:tune(u),...look(u,c.id),n2o:1+u.nitro,solo:!gt&&free&&solo,ghostRun:!gt&&free&&solo?state.ghosts?.[i]:null,pb:state.solo?.[i],rivals:gt?field(r,7):free&&solo?[]:field(r,i),tip:!gt&&free&&solo?'SOLO TIME TRIAL':r.mode==='drift'?'HOLD DRIFT AND STEER · '+r.target+' POINTS':'MANUAL STEERING · FINISH FIRST IN THE '+(r.field+1)+'-CAR FIELD'},result);}catch(err){console.error(err.stack);result({how:'unavailable',time:0,drift:0});}
  }
  $('gt-start').onclick=()=>keyRace(false);
  $('gt-garage').onclick=garage;
  $('gt-return').onclick=spotlight;
  $('ug-open').onclick=garage;$('ug-home').onclick=()=>{stopPreview();navStack=['s-home'];show('s-home',false);refreshHome();};
  $('ug-tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;notice='';render();$('ug-content').scrollTop=0;});
  $('ug-inspect').onclick=()=>window.viewModel(selected().id,look(outfit()));
  $('ug-rev').onclick=()=>{Sound.configure(tune(outfit()));Sound.rev(selected().engine);};
  let ptr=null;$('ug-preview').addEventListener('pointerdown',e=>{ptr=e.clientX;$('ug-preview').setPointerCapture(e.pointerId);});$('ug-preview').addEventListener('pointermove',e=>{if(ptr===null)return;angle+=(ptr-e.clientX)*.012;ptr=e.clientX;});for(const ev of ['pointerup','pointercancel','lostpointercapture'])$('ug-preview').addEventListener(ev,()=>ptr=null);
  new MutationObserver(()=>{if(!$('s-underground').classList.contains('active'))stopPreview();}).observe($('s-underground'),{attributes:true,attributeFilter:['class']});
  const portrait=matchMedia('(orientation: portrait)');(portrait.addEventListener?portrait.addEventListener.bind(portrait,'change'):portrait.addListener.bind(portrait))(()=>{if(portrait.matches&&Drive.on&&!['pause','end'].includes(Drive._.state().st))Drive.pause();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&previewing){stopPreview();}else if(!document.hidden&&$('s-underground').classList.contains('active')&&!previewing&&!busy&&$('gt-launch').hidden)preview().catch(()=>{});});
  function series(){return state.series??={chapter:0,pbs:{},months:{},unlocks:[],scenes:{}}}
  function victory(prize){state.cash+=prize;saveState();intro();fanfare(true)}
  function garageLook(){const u=state.cars.gt||defaultCar('gt');return look(u,'gt')}
  function styleReward(p,r,g,finish){
    for(const u of Object.values(state.cars))for(const [k,v] of Object.entries({paint:p,rims:r,glow:g})){
      if(!u.owned[k].includes(v))u.owned[k].push(v);
      if(u===outfit())u[k]=v
    }
    state.finish=finish;saveState()
  }
  function storyTune(){
    const spec=tune(state.cars.gt||defaultCar('gt')),base={eng:1,tir:2,brk:2,suspension:1,turbo:1,nitro:1};
    for(const key in base)base[key]=Math.max(base[key],spec[key]||0);
    return base
  }
  return {series,victory,garageLook,styleReward,garage,saveState,field,gt:cars[2],open,spotlight,get state(){return structuredClone(state);},getRace,storyTune};
})();

// Shared links open the corresponding event.
if(!location.hash.startsWith('#ghost=')&&!Rush.pending()) Underground.spotlight();

