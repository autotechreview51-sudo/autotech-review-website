/* AutoTech Garage — Rush: modes, traffic, pickups, pursuit, crash replay and the panels around it */
'use strict';
const Rush = (() => {
  const cv = $('road'), ctx = cv.getContext('2d', {alpha:false}), gl = $('road3d');
  let W=450, H=800, dpr=1;
  const pref=(k,d)=>{ try{ return localStorage.getItem('atg.'+k)||d; }catch(e){ return d; } }, setPref=(k,v)=>{ try{ localStorage.setItem('atg.'+k,v); }catch(e){} };

  /* ------------------------------------------------ 3D renderer, loaded the first time it is needed */
  let lite=null,gfxLost=false, g3=null, loading=null, quality=pref('gfx','auto');
  const GFX=['auto','high','medium','low','classic'], GFX_N={auto:'Auto',high:'High',medium:'Medium',low:'Low',classic:'Classic 2D'};
  const WX=['auto','day','dusk','storm','snow','fog','sunrise','night'], WX_N={auto:'Surprise me',day:'Clear afternoon',dusk:'Blue hour',storm:'Thunderstorm',snow:'Snowfall',fog:'Lake fog',sunrise:'Sunrise',night:'Clear night'};
  let wxPick=pref('wx','auto'), wxNow='day'; if(!WX.includes(wxPick)) wxPick='auto'; if(!GFX.includes(quality)) quality='auto';
  function load3D(){ return loading || (loading=(window.R3D ? Promise.resolve() : new Promise((ok,no)=>{ const t=document.createElement('script'); t.src='rush3d.js?v=06'; t.onload=ok; t.onerror=no; document.head.appendChild(t); })).then(()=>{
      g3=window.R3D.create(gl); g3.onThunder=d=>{ if(st==='run') Sound.thunder(d); }; g3.quality(quality==='classic'?'auto':quality);
      /* a phone can take the graphics context away (a call, another app): hold the game and carry on when it comes back */
      gl.addEventListener('webglcontextlost',e=>{ e.preventDefault(); if(typeof Drive!=='undefined'&&Drive.on&&!gfxLost) Drive.pause(); else if(st==='run') pause(); gfxLost=true; });
      gl.addEventListener('webglcontextrestored',()=>{ gfxLost=false; if(g3&&g3.restore) g3.restore(); }); }).catch(()=>{ g3=lite=makeLite(gl); })); }
  const use3D=()=>g3&&quality!=='classic';

  /* ------------------------------------------------ run state. st: idle, run, dying, replay, paused, over */
  const SEG_LEN=200, ROAD_W=2200, CAM_H=1100, CAM_DEPTH=0.84, DRAW=170, TOTAL_SEG=1800;
  let st='idle', segs=[], raf=0, last=0, pos=0, speed=0, playerX=0, lane=0, targetX=0, dist=0, chain=0, lives=3, lives0=3, nitro=0;
  let traffic=[], pickups=[], shake=0, spark=[], inv=0, slow=1, slowT=0, slowCool=0, popT=0, brakeT=0, brakeC=0, brakeMax=5, nitroLen=2.6;
  let ph=236, pw=.95, me='sedan', paintHex=0xc4651c, speedMul=1, gripMul=1, creditMul=1;
  let mode='endless', routeId='downtown', R={}, rnd=Math.random, nextZ=0, nextP=0, run={}, clockS=0, gateN=0, cop=null, copT=0, dieT=0, tut=-1, tutT=0, buf=[], shot=null, target=null, bestAt=0;
  let pending=null;                                                      // a friend's challenge waiting to be raced
  const jam=()=>R.mode==='jam';
  /* road events, air time, nitro charge, slipstream */
  let events=[], nextE=0, air=0, airV=0, airFrom=0, charge=0, draftT=0, sling=0, over_=0, rT=Math.random, rP=Math.random, rE=Math.random; const MAXC=3;

  const sprint=()=>R.mode==='sprint';
  const ghost=()=>sprint()&&!run.ot&&st==='run'?Sprint.rival(run.secs):null;
  function gain(n,title){
    if(st!=='run')return;
    run.score+=n*4*(run.rush>0?5:1);
    if(run.rush>0){if(title)pop(title+' ×5','boost',.7);return}
    run.meter=Math.min(100,run.meter+n);
    if(run.meter===100){
      run.rush=8;run.bursts++;run.meter=0;Sound.nitro();shake=4;buzz([25,30,40]);
      pop('RUSH  ×5','boost',1.35);
    }else if(title)pop(title+'  +'+n,'good',.95)
  }
  function action(dt){
    run.slide=Math.max(0,run.slide-dt);
    run.rush=Math.max(0,run.rush-dt);
    run.score+=speed*dt/100*(run.rush>0?5:1);
    if(!sprint())return;
    const t=run.secs;
    if(!run.ot){
      Sprint.sample(t,dist,playerX);
      if(!run.first&&t>6){run.first=true;fill(1)}
      if(!run.tip&&t>14){run.tip=true;pop('BRAKE + STEER TO DRIFT','tip',1.6)}
      if(!run.racer&&t>18){
        run.racer=true;
        const side=lane===1?-1:1;
        traffic.push({z:pos+6700,x:side*.62,body:'gt',col:0xf6b214,hue:'#ffc223',sp:3050,live:true,yaw:0,racer:true});
        pop('PASS THE GOLD GT','tip',1.5)
      }
      if(t>=27&&(t<50||cop))pursuit(dt);
      if(t>51&&!run.final){run.final=true;fill(1);pop('FINAL STRETCH','boost',1.4)}
    }
  }
  function extraHUD(){
    const on=st==='run',rush=run.rush>0;
    $('surge').hidden=!on;
    $('velocity').hidden=!on||(!rush&&nitro<=0);
    if(!on)return;
    const time=run.ot?75:60,g=ghost(),gap=g?Math.round(dist-g.d):0;
    $('clock').textContent=sprint()?Math.max(0,time-run.secs).toFixed(1)+' s':use3D()?'RUSH':'2D';
    $('gap').textContent=run.ot?Math.max(0,Math.ceil(run.ot+500-dist))+' m LEFT':g?Sprint.rivalName+' '+(gap>0?'+':'')+gap+' m':run.evaded?'EVADED '+run.evaded:'BRAKE + STEER';
    $('score').textContent=num(run.score)+' PTS';
    $('rush-level').textContent=rush?'RUSH  ×5    '+run.rush.toFixed(1)+' s':'ADRENALINE   '+Math.floor(run.meter)+'%';
    $('charge').classList.toggle('active',rush);
    $('charge').style.setProperty('--fill',(rush?run.rush/8:run.meter/100)*100+'%')
  }
  // Freeze the weekly result and save all regular earnings before the optional extra leg.
  function offer(){
    run.fin=Math.round(dist); run.beat=run.fin>target;
    run.points=Math.round(run.score);Sprint.finish(run.fin,playerX);settle();
    run.pot=300+run.bursts*100;
    st='choice';hideAll();$('float-back').hidden=true;
    Sound.stop();Music.stop();$('overtime').hidden=false;
    $('final-m').textContent=num(run.fin)+' m · '+(run.beat?'YOU WON':run.fin===target?'TIE':'TIME UP');
    $('risk-info').textContent=num(res.base+res.mi.paid+res.ach.length*300)+' credits saved. Take your bonus now or drive 500 m in 15 seconds without a hit. Only the bonus is at risk.';
    $('bank').textContent='BANK +'+num(run.pot);
    $('double').textContent='GO FOR +'+num(2*run.pot);
  }
  function payout(n){
    if(run.paid)return;
    run.paid=true;res.base+=n;res.parts.push([n?'Sprint bonus':'Bonus missed',n]);addCredits(n);save()
  }
  $('bank').onclick=()=>{if(st!=='choice')return;$('overtime').hidden=true;payout(run.pot);over()};
  $('double').onclick=()=>{
    if(st!=='choice')return;
    $('overtime').hidden=true;run.ot=dist;run.secs=60;run.intro=2;run.crash=false;
    lives=1;inv=1.25;charge=Math.max(1,charge);cop=null;traffic=traffic.filter(t=>!t.cop);
    $('h-lab').textContent='LIFE';st='paused';$('rush-hud').hidden=$('brake').hidden=$('boost').hidden=$('btn-pause').hidden=false;
    lag=0;resume()
  };
  function countdown(seconds){
    let n=Math.ceil(run.intro);
    run.intro=Math.max(0,run.intro-seconds);
    $('count-in').hidden=!run.intro;
    if(run.count!==n){run.count=n;$('count-in').textContent=n;Sound.tick(320+n*80)}
    if(!run.intro){Sound.tick(880);pop(run.ot?'500 m · NO HITS':touch?(pref('ctl','tap')==='swipe'?'SWIPE TO STEER':'TAP LEFT OR RIGHT'):'←  STEER  →','tip',2.8)}
  }
  function setCar(){ if(sprint()&&!Show.on){me='gt';[ph,pw]=SIZE.gt;paintHex=0xf8731b;return} me=BODY3D[equippedCar().body]||'sedan'; [ph,pw]=SIZE[me]; paintHex=parseInt(paintNow().hex.slice(1),16); }
  const looks=()=>({ ugClass:'arcade',modelId:sprint()&&!Show.on?'gt':equippedCar().id,body:me, paint:paintHex, rims:sprint()&&!Show.on?'gt':S.rims, wing:sprint()&&!Show.on?1:S.wing, glow:sprint()&&!Show.on?0:(GLOWS.find(g=>g.id===S.glow)||{}).hex||0 });
  function resize(){ dpr=Math.min(window.devicePixelRatio||1,2); const r=cv.getBoundingClientRect(); W=Math.max(300,r.width||450); H=Math.max(220,r.height||800); cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr); ctx.setTransform(dpr,0,0,dpr,0,0); if(g3) g3.resize(Math.round(W),Math.round(H)); }
  function buildRoad(){ segs=[]; for(let i=0;i<TOTAL_SEG;i++) segs.push({ i, curve:Math.sin(i*0.016)*2.4+Math.sin(i*0.0051)*3.6+Math.sin(i*0.0017)*1.8, y:Math.sin(i*0.0083)*900+Math.sin(i*0.0029)*1500, light:(Math.floor(i/4)%2)===0 }); }
  function project(p,camX,camY,camZ){ const s=CAM_DEPTH/(p.z-camZ); p.sx=Math.round(W/2+s*(p.x-camX)*W/2); p.sy=Math.round(H/2-s*(p.y-camY)*H/2); p.sw=Math.round(s*ROAD_W*W/2); p.sc=s; }
  const buzz=p=>{ if(pref('vib','on')==='on'&&navigator.vibrate) try{ navigator.vibrate(p); }catch(e){} };

  /* ------------------------------------------------ choosing what to race */
  const level=()=>levelOf(S.xp);
  const dailySpec=()=>{ const iso=torontoDate(), r=mulberry32(hash32('rush-'+iso)); return { iso, seed:hash32('rush-'+iso), route:Object.keys(ROUTE_LIST)[Math.floor(r()*5)], wx:WX[1+Math.floor(r()*6)] }; };
  const dailyRec=()=>{ const iso=torontoDate(); if(!S.dailyRush||S.dailyRush.iso!==iso) S.dailyRush={iso,best:0,tries:0}; return S.dailyRush; };
  function nextWx(){ if(wxPick!=='auto'){ wxNow=wxPick; return; } if(!S.rushRuns){ wxNow='day'; return; } const o=WX.slice(1).filter(w=>w!==wxNow), want=S.missions.map(m=>Missions.def(m.id).wx).filter(w=>w&&w!==wxNow); wxNow=want.length&&Math.random()<.5?want[0]:o[Math.floor(Math.random()*o.length)]; }
  function plan(){                                                       // decide route, weather, seed for the next run
    if(pending) R={ ...pending, std:true, target:pending.d };
    else if(mode==='sprint') R=Sprint.course(); else if(mode==='daily'){ const d=dailySpec(); R={ mode:'daily', route:d.route, wx:d.wx, seed:d.seed, std:true }; }
    else { nextWx(); R={ mode, route:routeId, wx:wxNow, seed:(Math.random()*4294967295)>>>0||1, std:false }; }
    wxNow=R.wx; if(g3){ g3.route(R.route); g3.weather(R.wx); } }

  /* ------------------------------------------------ start panel */
  function chips(host,list,cur,pick){ host.innerHTML=''; const L=level(); Object.entries(list).sort((x,y)=>(y[0]==='downtown')-(x[0]==='downtown')).forEach(([id,m])=>{ const open=list===ROUTE_LIST||L>=m.lvl||(typeof location!=='undefined'&&/[?&]unlock\b/.test(location.search)), b=el('button','chip'+(id===cur?' on':'')+(open?'':' locked'),open?m.name:`${m.name} · LVL ${m.lvl}`); b.disabled=!open; b.onclick=()=>pick(id); host.appendChild(b); }); const on=host.querySelector('.on'); if(on) host.scrollLeft=Math.max(0,on.offsetLeft-60); }
  function panel(){
    const p=pending; $('rs-chal').hidden=!p; $('rs-pick').hidden=!!p;
    if(p) $('rs-chal').querySelector('b').textContent=`Beat ${num(p.d)} m`, $('rs-chal').querySelector('span').textContent=`${ROUTE_LIST[p.route].name} · ${WX_N[p.wx]} · same traffic order, stock setup`;
    const car=equippedCar(), perk=perkOf(car); $('rush-car').textContent=sprint()?'ATR Rush GT · weekly stock setup':R.std?`${car.make} ${car.model} · stock setup`:`${car.make} ${car.model} · ${perk.text}`;
    chips($('modes'),MODES,mode,id=>{ mode=id; plan(); setCar(); panel(); }); chips($('routes'),ROUTE_LIST,R.route,id=>{ routeId=id; plan(); panel(); }); $('routes').classList.toggle('fixed',!!R.std);
    const d=dailyRec(); let t=MODES[mode].text; if(mode==='daily') t+=d.tries?` Best today ${num(d.best)} m. ${3-d.tries>0?3-d.tries+' left.':'Come back tomorrow.'}`:''; $('mode-text').textContent=t;
    $('rs-missions').innerHTML=''; Missions.fill(); S.missions.forEach(m=>$('rs-missions').appendChild(missionRow({ text:Missions.def(m.id).text(m.goal), have:Math.min(m.have,m.goal), goal:m.goal, pay:m.pay })));
    const go=$('rush-go'); if(!go.dataset.wait){ go.disabled=!p&&mode==='daily'&&d.tries>=3; go.textContent=p?'TAKE THE CHALLENGE':'DRIVE'; } }
  function missionRow(m){ const r=el('div','mis'+(m.done?' done':'')), a=el('div'); a.appendChild(el('span',null,m.text)); a.appendChild(el('b',null,m.done?`+${m.pay}`:`${num(m.have)}/${num(m.goal)}`)); r.appendChild(a); const bar=el('i'); bar.style.setProperty('--p',Math.min(1,m.have/m.goal)); r.appendChild(bar); return r; }

  function prime(){
    $('s-rush').insertBefore(gl,$('road').nextSibling);
    if(!g3&&quality==='classic'&&!loading) load3D();
    resize(); if(!segs.length) buildRoad(); st='idle'; hideAll(); $('rush-start').hidden=false; setCar(); reset(); plan(); panel(); Music.stop();
    if(!loading&&quality!=='classic'){ const go=$('rush-go'); go.dataset.wait=1; go.disabled=true; go.textContent='LOADING…'; draw(0); requestAnimationFrame(()=>setTimeout(()=>load3D().then(()=>{ delete go.dataset.wait; if($('s-rush').classList.contains('active')&&st==='idle') prime(); else panel(); }),30)); return; }
    if(loading&&!g3&&quality!=='classic'&&$('rush-go').dataset.wait) return;
    gl.hidden=!use3D(); if(use3D()){ g3.reset(); g3.resize(Math.round(W),Math.round(H)); }
    pos=5200; draw(0); cancelAnimationFrame(raf); last=performance.now(); if(use3D()) raf=requestAnimationFrame(cruise); }
  /* The car rolls along above the start panel while the camera drifts around it */
  let orb=0; function cruise(now){ if(st!=='idle'||!$('s-rush').classList.contains('active')) return; const dt=Math.max(0,Math.min(.05,(now-last)/1000)); last=now; orb+=dt*.16; speed=1500; pos+=speed*dt; if(use3D()){ g3.measure(dt*1000); if(g3.lite)g3.frame({pos,speed,playerX:0,targetX:0,traffic:[],...looks(),orbit:.65+Math.sin(orb)*.21,preview:true});else g3.frame({ pos, speed, playerX:0, targetX:0, nitro:0, inv:0, shake:0, traffic:[], ...looks(), orbit:2.55+Math.sin(orb)*.42, or:8.3, oy:1.15, ly:-.95, of:56 },dt); raf=requestAnimationFrame(cruise); } }
  function hideAll(){ for(const i of ['surge','count-in','velocity','overtime','rush-start','rush-end','rush-pause','rush-hud','touchzones','brake','boost','replay-tag','btn-pause']) $(i).hidden=true; $('float-back').hidden=false; $('pop').className=''; }
  function reset(){ lag=0; prevPos=0; prevX=0; pos=0; speed=0; playerX=targetX=0; lane=0; dist=0; chain=0; nitro=0; shake=0; inv=0; slow=1; slowT=slowCool=popT=0; brakeT=brakeC=0; traffic=[]; pickups=[]; spark=[]; buf=[]; shot=null; cop=null; copT=6; gateN=0; dieT=0; run={ intro:0,meter:0,rush:0,score:0,slide:0,bursts:0,pass:0, close:0, coins:0, nitro:0, taxi:0, big:0, brakes:0, chain:0, hits:0, evaded:0, clean:0, cleanFrom:0, secs:0, jumps:0, air:0, draft:0 }; events=[]; nextE=0; air=airV=draftT=sling=over_=0; charge=0; }

  /* ------------------------------------------------ begin */
  function begin(){
    if(mode==='daily'&&!pending&&dailyRec().tries>=3){ prime(); return; }
    hideAll(); setCar(); reset(); if(g3){ g3.reset(); g3.route(R.route); g3.weather(R.wx); }
    const k=R.std?{kind:''}:perkOf(equippedCar()), u=R.std?{engine:0,tires:0,brakes:0,nitro:0}:S.up;
    speedMul=(k.kind==='speed'?k.val:1)*(1+u.engine*.03); gripMul=(k.kind==='grip'?k.val:1)*(1+u.tires*.08); creditMul=k.kind==='credits'?k.val:1; lives=lives0=3+(k.kind==='armour'?k.val:0); brakeMax=5-u.brakes*.6; nitroLen=2.6+u.nitro*.35;
    if(R.mode==='time'){ clockS=40; lives=lives0=9; } if(R.mode==='daily') { dailyRec().tries++; save(); }
    target=R.target||0; bestAt=(R.mode==='endless'&&!R.std)?S.rushBest:R.mode==='daily'?dailyRec().best:0;
    rnd=mulberry32(R.seed); rT=mulberry32(R.seed^0x51ed27); rP=mulberry32(R.seed^0x2c9b31); rE=mulberry32(R.seed^0x7a3d19); nextE=tutE(); tut=S.tut?-1:0; tutT=0; nextZ=tut===0?13000:5500; nextP=15000; speed=1600; st='run';
    res=null;
    if(sprint()){
      target=Sprint.start(R);nextZ=7900;nextP=11900;nextE=40000;speed=2900;tut=-1;copT=.2;
      run.intro=3;run.meter=25;lives=lives0=5;speedMul=1.065;
    }else if(!R.std){
      const [pace,turn]=({gt:[1.08,1.1],hatch:[.99,1.24],suv:[1,.89],pickup:[1.02,.84],van:[.96,.84]})[me]||[1,1];
      speedMul*=pace;gripMul*=turn;
    }
    $('rush-hud').hidden=$('touchzones').hidden=$('brake').hidden=$('boost').hidden=$('btn-pause').hidden=false; $('float-back').hidden=true; $('h-lab').textContent=R.mode==='time'?'TIME':'LIVES'; document.body.classList.toggle('swipe',pref('ctl','tap')==='swipe');
    Sound.start(sprint()?'i6':engineOf(equippedCar())); Music.start(); if(tut===0) lesson(); last=performance.now(); cancelAnimationFrame(raf); raf=requestAnimationFrame(tick); }

  /* ------------------------------------------------ traffic comes from the seed, so a shared road is the same road */
  const MIX=['sedan','sedan','suv','suv','suv','truck','truck','hatch','hatch','van','taxi','taxi','bus','semi'];
  function feed(){
    const prog=Math.min(1,dist/2600), far=pos+36000;
    while(nextZ<far&&traffic.length<(jam()?30:26)){ const a=rT(),b=rT(),c=rT(),d=rT(),e=rT(),m=rT(); const gap=(jam()?1650:5000-1900*prog-500*Math.min(1,dist/8000))*(.72+.56*d);
      traffic.push({ z:nextZ, x:sprint()&&nextZ===7900?0:(Math.floor(a*3)-1)*0.62, sp:(jam()?1250:900)+c*700+Math.min(200,dist*.02), hue:['#20304a','#3a4356','#5a3b2e','#2d4a44','#4a2d3a','#1f3a52'][Math.floor(e*6)], body:MIX[Math.floor(b*(MIX.length-(nextZ<50000?2:0)))], col:Math.floor(e*8), yaw:0, live:true, mv:m<.26&&nextZ>52000&&b<.86?(e<.5?-1:1):0 });
      nextZ=nextZ+gap; }
    if(nextZ<pos+34000) nextZ=pos+34000;
    while(nextP<pos+26000){ const a=rP(),b=rP(),c=rP(); const x=(Math.floor(a*3)-1)*0.62; if(b<.76) for(let i=0;i<5;i++) pickups.push({ z:nextP+i*620, x, type:'coin' }); else pickups.push({ z:nextP, x, type:b<.89||R.mode==='time'?'can':'kit' }); nextP+=14000+c*13000; }
    while(nextE<pos+42000){ const a=rE(),b=rE(),c=rE(), x=(Math.floor(a*3)-1)*.62, m=nextE/100-160, tunn=R.route==='tunnel'&&m>-90&&((m%720+720)%720<590||(m%720+720)%720>640), ramp=(sprint()&&nextE===40000||b<.52)&&!tunn; events.push(ramp?{ type:'ramp', z:nextE, x, len:500 }:{ type:'work', z:nextE, x, len:6500+c*4500, dir:x>.3?-1:x<-.3?1:(c<.5?-1:1) }); const E=events[events.length-1]; pickups=pickups.filter(p=>!(Math.abs(p.x-x)<.2&&p.z>E.z-900&&p.z<E.z+E.len+600)); if(ramp) for(let i=0;i<5;i++) pickups.push({ z:nextE+1350+i*620, x, type:'coin', y:[1.0,1.65,1.95,1.65,1.0][i] }); nextE+=34000+rE()*26000; }
    events=events.filter(e=>e.z+e.len>pos-1500);
    pickups=pickups.filter(p=>!p.got&&p.z>pos-1200); traffic=traffic.filter(t=>t.cop||t.z>pos-1400); }

  const tutE=()=>S.tut?26000:70000, laneOf=x=>x>.3?1:x<-.3?-1:0;
  /* a lane that is shut around z: by a ramp or by roadworks */
  const shut=(z,pad=0)=>{ const o=[]; for(const e of events) if(z>e.z-pad&&z<e.z+e.len+300) o.push(laneOf(e.x)); return o; };
  function steer(d){ if(st!=='run'||run.intro) return; const l=clamp(lane+d,-1,1); if(l!==lane){
      if(brakeT>0&&speed>1750&&!air&&!run.slide){run.slide=.68;run.side=d;gain(15,'DRIFT');sling=.8;Sound.scrape();buzz(20)}
      lane=l; targetX=lane*.62; Sound.lane(d,speed*.036,wetness()); if(tut===0){ run.tl=(run.tl||0)+1; if(run.tl>=2) lesson(1); } } }
  function brake(){ if(st!=='run'||run.intro||brakeC>0) return; brakeT=.75; brakeC=brakeMax; run.brakes++; buzz(15); if(tut===2) lesson(3); }
  const wetness=()=>({day:.3,dusk:1,storm:1.3,snow:.35,fog:.8,sunrise:.4,night:.4})[wxNow]||.6, inTun=()=>{ const s=pos/100-160; return R.route==='tunnel'&&s>=0&&s%720<520; };
  function pop(t,c,s=.9){ $('pop').textContent=t; $('pop').className='on '+c; popT=s; }
  function boost(){ if(st!=='run'||run.intro||charge<1||nitro>0) return; charge-=1; fireNitro(); }
  function fill(v){ const a=Math.floor(charge); charge=Math.min(MAXC,charge+v); if(Math.floor(charge)>a){ Sound.close(); buzz(18); pop(S.nitroSeen?'NITRO READY':touch?'NITRO READY. TAP IT':'NITRO READY. PRESS SPACE','boost',S.nitroSeen?.9:2.2); } }
  function fireNitro(){ S.nitroSeen=true; if(nitro<=0) Sound.nitro(); nitro=nitroLen; run.nitro++; pop('NITRO','boost'); burst('#5cf2c8'); buzz([20,30,20]); if(!shot&&use3D()) run.wantShot=true; }
  function addChain(n){ chain+=n; run.chain=Math.max(run.chain,chain); fill(n/5); }

  /* ------------------------------------------------ first-run lesson: one thing at a time */
  const touch='ontouchstart' in window;
  function lesson(n=0){ tut=n; tutT=0; if(n===0) pop(touch?(pref('ctl','tap')==='swipe'?'SWIPE TO CHANGE LANE':'TAP LEFT OR RIGHT SIDE'):'← → TO CHANGE LANE','tip',9); else if(n===1) pop('NOW PASS THE TRAFFIC','tip',6); else if(n===2) pop(touch?'TIGHT GAP? HIT BRAKE':'TIGHT GAP? PRESS ↓','tip',7); else { pop('5 PASSES FILL YOUR NITRO','good',2.4); tut=-1; S.tut=true; save(); } }

  /* ------------------------------------------------ frame loop */
  /* fixed 1/120 s steps; what is drawn sits between the last two, so motion is even on any screen */
  const STEP=1/120; let lag=0, prevPos=0, prevX=0;
  const lerp=(a,b,k,max)=>a===undefined||Math.abs(b-a)>max?b:a+(b-a)*k;
  function drawBetween(dt,k){ const p=pos, x=playerX, cur=traffic.map(t=>t.z); pos=lerp(prevPos,p,k,2000); playerX=lerp(prevX,x,k,.5); traffic.forEach((t,i)=>{ t.z=lerp(t._z,cur[i],k,600); }); draw(dt); pos=p; playerX=x; traffic.forEach((t,i)=>{ t.z=cur[i]; }); }
  function tick(now){ if(st!=='run'&&st!=='dying') return; const ms=now-last, real=Math.max(0,Math.min(.1,ms/1000)); last=now;
    if(run.intro>0){countdown(Math.max(0,Math.min(.15,ms/1000)));if(!run.preview){draw(0);run.preview=true}raf=requestAnimationFrame(tick);return}
    const dt=clock(real); if(use3D()) g3.measure(ms); for(lag+=dt;lag>=STEP&&(st==='run'||st==='dying');lag-=STEP){ prevPos=pos; prevX=playerX; for(const t of traffic) t._z=t.z; update(STEP,dt>0?real*STEP/dt:real); } if(st!=='run'&&st!=='dying') return; drawBetween(dt,lag/STEP); raf=requestAnimationFrame(tick); }
  function clock(real){ slowT=Math.max(0,slowT-real); slowCool=Math.max(0,slowCool-real); if(popT>0){ popT-=real; if(popT<=0) $('pop').className=''; } slow+=((slowT>0?.38:1)-slow)*Math.min(1,real*(slowT>0?16:7)); Sound.update(speed*.036,nitro>0||run.rush>0,({day:.3,dusk:1,storm:1.3,snow:.35,fog:.8,sunrise:.4,night:.4})[wxNow]||.6,({dusk:.5,storm:1.6})[wxNow]||0,slow,{ brake:brakeT>0||st==='dying', tun:inTun() }); Music.mood(nitro>0||run.rush>0?1:0); return real*slow; }

  function update(dt,real=dt){
    if(st==='run')run.secs+=dt; const ramp=1+Math.min(dist/9000,1.1);
    let top=(3600+(ramp-1)*2600)*speedMul*(run.rush>0?(nitro>0?1.61:1.44):nitro>0?1.38:1)*(jam()?.80:1)*(1+(draftT>.35?.05:0)+(sling>0?.12:0)); sling=Math.max(0,sling-dt); if(brakeT>0){ brakeT-=dt; top*=.42; } brakeC=Math.max(0,brakeC-dt);
    if(st==='dying'){ top=0; dieT-=real; } speed+=(top-speed)*dt*(st==='dying'?1.6:brakeT>0?4.2:nitro>0?2.2:.75); pos+=speed*dt; const j0=Math.floor((pos-speed*dt)/2000-.5); if(Math.floor(pos/2000-.5)>j0&&st==='run') Sound.joint(speed*.036); if(st==='run') dist+=speed*dt/100;
    if(nitro>0) nitro=Math.max(0,nitro-dt);
    const seg=segs[Math.floor(pos/SEG_LEN)%TOTAL_SEG], drift=(sprint()?Math.sin(pos/8300)*.24:use3D()?window.R3D.curvature(pos/100)*230:seg.curve*.12)*(speed/4200)*dt*.5; playerX+=(targetX-playerX)*clamp(dt*7.5*gripMul,0,1); playerX=clamp(playerX-drift,-.95,.95);
    feed();
    if(st==='run'||st==='dying') road(dt);
    if(st==='run'){ action(dt);draft(dt); if(R.mode==='police') pursuit(dt); if(R.mode==='time') timer(dt); lessons(dt); grab(); }
    traffic.forEach(t=>{
      if(!t.cop||t.struck) t.z+=t.sp*dt; const rel=t.z-pos;
      if(t.struck){ t.struck=Math.max(.001,t.struck-dt); t.yaw+=t.spin*dt; t.spin*=1-dt*1.6; t.x=clamp(t.x+t.push*dt,-.97,.97); t.sp=Math.max(500,t.sp-1700*dt); }
      if(!t.struck&&!t.cop) wander(t,rel,dt);
      if(!t.live||st!=='run') return; const sz=SIZE[t.body], big=sz[0]>500;
      if(air>.75&&Math.abs(rel)<sz[0]+120&&Math.abs(t.x-playerX)<.3&&!t.jumped){ t.jumped=true; over_++; }
      if(inv<=0&&air<(big?2.6:.75)&&Math.abs(rel)<ph+sz[0]-45&&Math.abs(t.x-playerX)<(pw+sz[1]-.15)/5.8){ t.live=false; t.struck=2; const s=t.x>=playerX?1:-1; t.push=s*(big?.19:.42); t.spin=s*(big?-.10:-2.6); t.sp=speed*.95; hit(); }
      else if(!t.cop&&rel<1700&&rel>0&&Math.abs(t.x-playerX)<.39) t.near=true;
      else if(rel<-(ph+sz[0])&&!t.counted){ t.counted=true; if(t.cop) return; const close=t.near&&inv<=0; Sound.whoosh(clamp((t.x-playerX)*1.3,-.9,.9),close,big); run.pass++; if(t.body==='taxi')run.taxi++; if(big)run.big++; if(t.racer){gain(25,'RIVAL BEATEN');fill(1)}
        if(inv<=0&&traffic.some(o=>o!==t&&o.live&&Math.abs(o.z-t.z)<1300&&(o.x-playerX)*(t.x-playerX)<0&&Math.abs(o.x-playerX)<.8&&!o.squeeze&&!t.squeeze&&(o.squeeze=t.squeeze=true)))gain(25,'SQUEEZE');
        if(close){ run.close++; gain(10,'NEAR MISS'); Sound.close(); buzz(12); shake=Math.max(shake,3); if(slowCool<=0){ slowT=.42; slowCool=4; } } addChain(close?2:1); }
    });
    spacing(dt);
    if(inv>0) inv=Math.max(0,inv-dt); if(shake>0) shake=Math.max(0,shake-dt*14);
    if(st==='run'){ run.clean=Math.max(run.clean,dist-run.cleanFrom); if(target&&dist>target&&!run.beat&&!run.ot){ run.beat=true; pop('CHALLENGE BEATEN','good',1.8); Sound.close(); buzz([30,40,30]); } else if(bestAt>50&&dist>=bestAt&&!run.rec){ run.rec=true; pop('NEW BEST','good',1.8); Sound.close(); } }
    spark=spark.filter(s=>{ s.life-=dt; s.x+=s.vx*dt; s.y+=s.vy*dt; s.vy+=600*dt; return s.life>0; });
    buf.push({ dt, pos, speed, playerX, targetX, nitro, inv, air, airV, ev:events.map(e=>({ type:e.type, z:e.z, x:e.x, len:e.len, dir:e.dir })), tr:traffic.filter(t=>Math.abs(t.z-pos)<14000).map(t=>({ id:t, z:t.z, x:t.x, yaw:t.yaw, sp:t.sp, brake:t.brake, blink:t.blink, body:t.body, col:t.col })) }); if(buf.length>150) buf.shift();
    if(st==='run'&&sprint()){
      if(run.ot){if(dist-run.ot>=500||run.secs>=75-1e-6)fatal(false)}
      else if(run.secs>=60-1e-6){offer();return}
    }
    if(st==='dying'&&dieT<=0) finish(); }

  /* cars signal, then change lane when there is room. They also merge out of a lane that is about to close. */
  function wander(t,rel,dt){ const lane_=laneOf(t.x); if(t.to!=null){ const d=t.to-t.x; t.x+=clamp(d,-dt*.72,dt*.72); t.yaw=clamp(d,-.2,.2)*-.45*Math.min(1,Math.abs(d)*6); if(Math.abs(d)<.008){ t.x=t.to; t.to=null; t.blink=0; t.yaw=0; t.mv=0; } return; }
    const ev=events.find(e=>laneOf(e.x)===lane_&&t.z>e.z-8000&&t.z<e.z+e.len); let dir=0, must=false; if(ev){ must=true; const no=shut(t.z,8000); dir=lane_?-lane_:(ev.dir||(t.col&1?1:-1)); if(no.includes(lane_+dir)) dir=-dir; if(Math.abs(lane_+dir)>1) dir=0; }
    else if(t.mv&&rel<12500&&rel>3200) dir=Math.abs(lane_+t.mv)>1?-t.mv:t.mv; if(!dir){ if(t.blink&&!t.bt) t.blink=0; return; }
    if(!must&&shut(t.z,6000).includes(lane_+dir)) { t.mv=0; t.blink=0; return; }
    if(!t.blink){ t.blink=dir; t.bt=1.15; } t.bt-=dt; if(t.bt>0) return; const L=SIZE[t.body][0], to=(lane_+dir)*.62, room=traffic.every(o=>o===t||!o.live||Math.abs((o.to??o.x)-to)>.2||Math.abs(o.z-t.z)>L+SIZE[o.body][0]+420), me_=Math.abs(rel)<L+ph+900&&Math.abs(playerX-to)<.35;
    if(me_&&!must){ t.blink=0; t.mv=0; return; } if(room&&!me_||must&&ev&&t.z>ev.z-1100&&!me_) t.to=to; else if(must&&ev&&t.z>ev.z-2600) t.sp=Math.max(420,t.sp-1500*dt); }

  /* ramps and roadworks */
  function road(dt){ const was=air; if(air>0||airV>0){ let on=events.find(e=>e.on); if(!on){ airV-=11.5*dt; air+=airV*dt; if(air<=0){ air=0; airV=0; const m=Math.round((pos-airFrom)/100); run.air=Math.max(run.air,m); shake=Math.max(shake,5); Sound.land(); buzz([30,20,45]); if(use3D()) g3.land(pos/100,playerX*5.8); if(st==='run'){ const n=over_; if(n){ addChain(n*3); pop(n>1?`${n} CARS JUMPED +${n*3}`:'JUMPED A CAR +3','good',1.3); Sound.close(); } else pop(`${m} M AIR +1`,'good'); if(!n) addChain(1); if(inv<=0)gain(20,"CLEAN LANDING"); } over_=0; } } }
    for(const e of events){ const r=pos-e.z; if(!e.told&&st==='run'&&r>-9500&&r<-1500){ e.told=true; pop(e.type==='ramp'?`RAMP ${['LEFT','AHEAD','RIGHT'][laneOf(e.x)+1]}`:`${['LEFT','MIDDLE','RIGHT'][laneOf(e.x)+1]} LANE CLOSED`,'tip',1.3); }
      const same=Math.abs(e.x-playerX)<(e.type==='ramp'?.24:.30);
      if(e.type==='ramp'){ if(!e.used&&r>=-150&&r<460&&same&&(air===0||e.on)){ if(!e.on){ e.on=true; airFrom=pos; over_=0; Sound.ramp(); } air=Math.max(.001,Math.min(1.05,(r+150)/460*1.05)); airV=speed/100*.12; } else if(e.on){ e.on=false; e.used=true; if(r>=300){ airV=5.6+Math.min(2.2,speed*.00035); run.jumps++; if(slowCool<=0){ slowT=.35; slowCool=5; } } } }
      else if(!e.hit&&st==='run'&&inv<=0&&air<.7&&r>-ph&&r<e.len&&same){ e.hit=true; hit(); if(st==='run'){ const d=laneOf(e.x)?-laneOf(e.x):(e.dir||1); lane=clamp(laneOf(e.x)+d,-1,1); targetX=lane*.62; } } } }

  /* slipstream: sit close behind something and it pulls you along and fills the nitro */
  function draft(dt){ const t=air>0?null:traffic.find(o=>o.live&&!o.cop&&Math.abs(o.x-playerX)<.17&&o.z-pos>ph+SIZE[o.body][0]&&o.z-pos<ph+SIZE[o.body][0]+1500); if(t){ draftT+=dt; if(draftT>.35){ run.draft+=dt; fill(dt*.42); if(use3D()) g3.draft(pos/100,playerX*5.8,Math.min(1,draftT)); if(!draftOn){ draftOn=true; pop('SLIPSTREAM','boost',.8); } } } else { if(draftT>.7){ sling=1.1; } draftT=0; draftOn=false; } }
  let draftOn=false;

  /* traffic keeps its distance, and three vehicles never shut all three lanes */
  function spacing(dt){ const q=traffic.filter(t=>t.live).sort((a,b)=>a.z-b.z);
    for(let i=0;i<q.length;i++){ const a=q[i], A=SIZE[a.body][0];
      for(let j=i+1;j<q.length&&q[j].z-a.z<2600;j++) if(Math.abs(q[j].x-a.x)<.2){ const b=q[j], need=A+SIZE[b.body][0]; if(b.z-a.z<need+500&&!b.cop){ if(!a.cop&&a.sp>b.sp+20){ a.brake=1; a.sp=Math.max(b.sp,a.sp-900*dt); } if(b.z-a.z<need+150) b.z=a.z+need+150; } break; }
      if(!a.cop) a.brake=Math.max(0,(a.brake||0)-dt*.9);
      const L=new Set([laneOf(a.to??a.x),...shut(a.z,11000)]); for(let j=i+1;j<q.length&&q[j].z-a.z<(shut(a.z,11000).length?3000:2000)+A+SIZE[q[j].body][0];j++){ const b=q[j]; L.add(laneOf(b.to??b.x)); if(L.size===3&&b.z-pos>600){ const c=b.cop?a:b; if(!c.cop&&c.z-pos>600) c.z+=(shut(a.z,11000).length?2600:1500)*dt; break; } } } }

  function grab(){ for(const p of pickups){ const r=p.z-pos; if(p.got||r>330||r<-330||Math.abs(p.x-playerX)>.27||Math.abs((p.y||0)-air)>1.25) continue; p.got=true; if(p.type==='coin'){ run.coins++; Sound.coin(run.coins); } else if(p.type==='can'){ fill(1); } else if(lives<lives0){ lives++; pop('REPAIRED','good'); Sound.close(); buzz(25); } else { run.coins+=5; pop('+5 COINS','good'); Sound.coin(5); } } }
  function timer(dt){ clockS-=dt; if(dist>=(gateN+1)*500){ gateN++; const add=Math.max(6,13-gateN*.55); clockS+=add; pop(`+${add.toFixed(0)} SECONDS`,'good',1.2); Sound.close(); } if(clockS<=0){ clockS=0; pop('TIME','bad',1.2); fatal(false); } }
  function lessons(dt){ if(tut<0) return; tutT+=dt; if(tut===0&&tutT>9) lesson(1); else if(tut===1&&(run.pass>=2||tutT>12)) lesson(2); else if(tut===2&&tutT>7) lesson(3); }

  /* pursuit: the cruiser overtakes, sits ahead with lights on, cuts into your lane and brakes */
  function pursuit(dt){ if(!cop){ copT-=dt; if(copT<=0){ const lanes=[-1,0,1].filter(l=>l!==lane&&Math.abs(l-lane)===1), l=lanes[Math.floor(rnd()*lanes.length)]; cop={ cop:true, body:'police', col:2, z:pos-1600, x:l*.62, sp:speed+2300, yaw:0, live:true, s:'come', t:0 }; traffic.push(cop); pop('CRUISER BEHIND','bad',1.1); Sound.siren(1.6); } return; }
    const c=cop; if(c.struck){ if(c.z<pos-1200||c.struck<=.01){ traffic=traffic.filter(t=>t!==c); cop=null; copT=5; } return; } c.t+=dt; const rel=c.z-pos;
    if(c.s==='come'){ c.sp=speed+2000; if(rel>1750){ c.s='stalk'; c.t=0; } }
    else if(c.s==='stalk'){ c.sp=speed+(1750-rel)*3; if(c.t>1.15){ c.s='cut'; c.t=0; c.to=lane*.62; Sound.siren(.7); } }
    else if(c.s==='cut'){ c.sp=speed+(1650-rel)*3; c.x+=(c.to-c.x)*Math.min(1,dt*6.5); c.yaw=(c.to-c.x)*-.25; if(c.t>.5){ c.s='brake'; c.yaw=0; c.brake=1; } }
    else { c.sp=speed*.42; c.brake=1; if(rel<-(ph+260)){ run.evaded++;const repair=sprint()&&run.evaded%2===0&&lives<lives0;if(repair)lives++;
      gain(30,repair?'ESCAPE · REPAIRED':'ESCAPE'); Sound.close(); addChain(2); traffic=traffic.filter(t=>t!==c); cop=null; copT=Math.max(2.2,5-run.evaded*.2); return; } }
    c.z+=c.sp*dt; }

  function hit(){
    if(sprint()&&!run.ot&&run.rush>0){
      run.rush=0;inv=1.25;speed*=.8;shake=6;Sound.hit();buzz(40);burst('#6df4ff');pop('RUSH SHIELD','boost');return
    }
    run.rush=run.slide=0;run.meter=Math.max(0,run.meter-12);run.hits++; run.cleanFrom=dist; chain=0; nitro=0; speed*=.55; shake=9; inv=1.4; slowT=0; burst('#ff4d63'); Sound.hit(); buzz([60,40,90]); if(use3D()) g3.hit(pos/100,playerX*5.8);
    if(R.mode==='time'){ clockS=Math.max(0,clockS-4); pop('-4 SECONDS','bad'); if(clockS<=0) fatal(true); return; } lives--; if(run.ot||lives<=0) fatal(true);else if(sprint()&&lives===1)pop('LAST LIFE','bad'); }
  function burst(c){ for(let i=0;i<16;i++) spark.push({ x:W/2+playerX*W*.34, y:H-150, vx:(Math.random()-.5)*420, vy:-Math.random()*380, life:.5+Math.random()*.4, c }); }

  /* ------------------------------------------------ the end: freeze the result, roll out, replay, panel */
  function fatal(crash){ if(st!=='run') return; st='dying'; dieT=crash?.95:.7; run.crash=crash;
    if(run.ot)payout(!crash&&dist-run.ot>=500?run.pot*2:0);
    else {run.fin=Math.round(dist);run.points=Math.round(run.score); if(sprint()){Sprint.finish(run.fin,playerX);run.beat=run.fin>target}}
    $('velocity').hidden=$('surge').hidden=true; $('touchzones').hidden=$('brake').hidden=$('boost').hidden=$('btn-pause').hidden=true; Music.stop(); }
  function finish(){ cancelAnimationFrame(raf); Sound.end(); Sound.stop(); $('rush-hud').hidden=true; $('pop').className=''; if(!run.ot)settle(); if(run.crash&&use3D()&&!g3.lite&&pref('rep','on')==='on') replay(()=>over()); else over(); }

  let rp=null; const mixn=(a,b,t)=>a+(b-a)*t;
  function replay(done,rec){ st='replay'; const f=buf.slice(-105); if(f.length<20){ done(); return; } $('replay-tag').hidden=false; $('rush-end').hidden=true; $('replay-tag').textContent=rec?'RECORDING…':'REPLAY · TAP TO SKIP'; rp={ f, i:0, t:0, el:0, done, rec }; g3.reset(); last=performance.now(); cancelAnimationFrame(raf); raf=requestAnimationFrame(reTick); }
  function reStep(real){ const r=rp; r.el+=real; const near=r.i>r.f.length-78&&r.i<r.f.length-30; const dt=real*(near?.32:.75); r.t+=dt; while(r.i<r.f.length-2&&r.t>r.f[r.i+1].dt){ r.t-=r.f[r.i+1].dt; r.i++; } const a=r.f[r.i], b=r.f[Math.min(r.i+1,r.f.length-1)], t=Math.min(1,r.t/Math.max(.001,b.dt)), p=r.el/6.2;
    const by=new Map(b.tr.map(q=>[q.id,q])); const tr=a.tr.map(q=>{ const n=by.get(q.id)||q; return { ...q, z:mixn(q.z,n.z,t), x:mixn(q.x,n.x,t), yaw:mixn(q.yaw,n.yaw,t) }; });
    g3.frame({ pos:mixn(a.pos,b.pos,t), speed:a.speed, playerX:mixn(a.playerX,b.playerX,t), targetX:a.targetX, nitro:a.nitro, air:mixn(a.air,b.air,t), airV:a.airV, events:a.ev, inv:0, shake:0, traffic:tr, ...looks(), dist, dmg:r.i>r.f.length-60?2:1, orbit:2.55-2.1*Math.min(1,p), or:9.6-3.6*Math.min(1,p), oy:1.5+.7*Math.min(1,p), ly:.85, of:52 },dt); return r.i>=r.f.length-2; }
  function reTick(now){ if(st!=='replay') return; const real=Math.max(0,Math.min(.05,(now-last)/1000)); last=now; if(reStep(real)) endReplay(); else raf=requestAnimationFrame(reTick); }
  function endReplay(){ if(!rp) return; cancelAnimationFrame(raf); const d=rp.done; rp=null; $('replay-tag').hidden=true; st='over'; d(); }
  /* save the replay as a video for a Short or a story */
  async function clip(){ if(!use3D()||!gl.captureStream||!window.MediaRecorder){ $('e-msg').textContent='This browser cannot record. Use your phone\'s screen recorder.'; return; } const type=['video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm'].find(t=>MediaRecorder.isTypeSupported(t)); if(!type){ $('e-msg').textContent='This browser cannot record.'; return; }
    const rec=new MediaRecorder(gl.captureStream(30),{mimeType:type,videoBitsPerSecond:9e6}), parts=[]; rec.ondataavailable=e=>e.data.size&&parts.push(e.data); const fin=new Promise(r=>rec.onstop=r); rec.start(); replay(async()=>{ rec.stop(); await fin; $('rush-end').hidden=false; const ext=type.includes('mp4')?'mp4':'webm'; await give(new Blob(parts,{type:type.split(';')[0]}),`autotech-rush.${ext}`,'','e-msg'); },true); }

  /* pay out once, before the replay, so closing the tab costs nothing */
  let res=null; function settle(){ const m=run.fin, old=R.mode==='daily'?dailyRec().best:R.mode==='endless'&&!R.std?S.rushBest:0; run.dist=m; run.snowM=R.wx==='snow'?m:0; run.stormM=R.wx==='storm'?m:0;
    if(R.mode==='endless'&&!R.std) S.rushBest=Math.max(S.rushBest,m); if(R.mode==='daily') dailyRec().best=Math.max(dailyRec().best,m); if(!R.std&&R.mode!=='endless') S.modeBest[R.mode]=Math.max(S.modeBest[R.mode]||0,m);
    S.rushRuns++; S.totalDistance+=m; S.closeTotal+=run.close; S.evaded+=run.evaded; S.bestChain=Math.max(S.bestChain,run.chain); if(!S.wxSeen.includes(R.wx)) S.wxSeen.push(R.wx);
    const parts=[['Distance',m/8],['Passes',run.pass*12],['Best chain',run.chain*25],['Close passes',run.close*(jam()?40:20)],['Coins',run.coins*10]]; if(run.points>m)parts.push(['Style',Math.floor((run.points-m)/7)]); if(run.jumps) parts.push(['Jumps',run.jumps*40]); if(run.draft>1) parts.push(['Slipstream',run.draft*8]); if(run.evaded) parts.push(['Evaded',run.evaded*60]); if(run.beat) parts.push(['Challenge',500]); const mult=creditMul; const base=Math.round(parts.reduce((a,b)=>a+b[1],0)*mult), l0=level(); const mi=Missions.finish(run), xp=Math.round(m/12+run.pass*6+(mi.paid?60:0)); addCredits(base+mi.paid); addXP(xp); const ach=checkAchievements(); save();
    res={ m, old, base, xp, mi, ach, parts:parts.filter(p=>p[1]>=1), up:level()>l0?level():0 }; if(R.mode==='daily') Board.send(m,Math.round(run.secs)).then(r=>{ if(r&&r.rank&&$('e-rank')) $('e-rank').textContent=`#${r.rank} today`; }); }
  function over(){ st='over'; const r=res; $('rush-end').hidden=false; $('float-back').hidden=false; const rec=r.m>r.old&&(R.mode==='daily'||R.mode==='endless'&&!R.std); $('e-top').textContent=target?(run.beat?'CHALLENGE BEATEN':'SO CLOSE'):rec?'NEW BEST':'RUN OVER'; $('e-dist').textContent=num(r.m)+' m'; $('e-rank').textContent='';
    const goal=target||r.old, left=goal-r.m; $('e-detail').textContent=target?(run.beat?`You won by ${num(r.m-target)} m`:`${num(left)} m short of ${num(target)} m`):rec&&r.old?`${num(r.m-r.old)} m further than before`:goal>r.m?`${num(left)} m from your best`:`${run.pass} passes, ${run.close} close`; $('e-bar').style.setProperty('--p',goal?Math.min(1,r.m/goal):1); $('e-bar').hidden=!goal;
    $('e-earn').innerHTML=''; r.parts.forEach(([k,v])=>{ const s=el('span',null,k+' '); s.appendChild(el('b',null,num(v))); $('e-earn').appendChild(s); }); $('e-total').textContent=`+${num(r.base+r.mi.paid+r.ach.length*300)} credits · +${r.xp} XP${r.up?` · LEVEL ${r.up}`:''}`;
    const mh=$('e-missions'); mh.innerHTML=''; r.mi.list.forEach(m=>mh.appendChild(missionRow(m))); r.ach.forEach(a=>{ const d=el('div','mis done'), x=el('div'); x.appendChild(el('span',null,'Unlocked: '+a[1])); x.appendChild(el('b',null,'+300')); d.appendChild(x); mh.appendChild(d); });
    $('e-share').textContent=sprint()?'SHARE GHOST':'CHALLENGE A FRIEND';
    $('e-share').hidden=sprint()&&!Sprint.hasLast;
    if(sprint()){
      $('e-top').textContent=run.ot?(res.parts.at(-1)[1]?'BONUS DOUBLED':'BONUS MISSED'):run.beat?Sprint.rivalName+' BEATEN':r.m===target?'TIE':run.crash?'WRECKED':'TIME UP';
      $('e-detail').textContent=num(run.points)+' pts · '+run.bursts+' Rush · '+num(Math.abs(target-r.m))+' m '+(run.beat?'ahead of ':r.m===target?'level with ':'behind ')+Sprint.rivalName.toLowerCase();
    }
    $('e-msg').textContent=''; $('e-clip').hidden=!use3D()||g3.lite||!run.crash; const q=g3?g3.info():null; $('e-fps').textContent=use3D()?g3.lite?'City graphics':`${q.fps} frames per second · ${q.tier} graphics`:''; const dr=R.mode==='daily'&&!pending; $('rush-again').textContent=dr?(dailyRec().tries<3?`TRY AGAIN (${3-dailyRec().tries} LEFT)`:'BACK TO ENDLESS'):'RUN IT AGAIN'; }

  /* ------------------------------------------------ sharing */
  async function give(blob,name,text,msg){ const file=new File([blob],name,{type:blob.type}); try{ if(navigator.canShare&&navigator.canShare({files:[file]})){ await navigator.share({files:[file],text}); return; } }catch(e){ if(e&&e.name==='AbortError') return; } try{ if(text) await navigator.clipboard.writeText(text); }catch(e){} const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),30000); $(msg).textContent=text?'Picture saved and link copied.':'Saved to your downloads.'; }
  function card(){ const c=document.createElement('canvas'), w=c.width=1080, h=c.height=1350, x=c.getContext('2d'); x.fillStyle='#0a0c15'; x.fillRect(0,0,w,h); if(shot){ const k=Math.max(w/shot.width,h/shot.height); x.drawImage(shot,(w-shot.width*k)/2,(h-shot.height*k)*.62,shot.width*k,shot.height*k); } const g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,'#0a0c15ee'); g.addColorStop(.34,'#0a0c1500'); g.addColorStop(.70,'#0a0c1500'); g.addColorStop(1,'#0a0c15f5'); x.fillStyle=g; x.fillRect(0,0,w,h); x.textAlign='left'; x.fillStyle='#ff7a2f'; x.font='800 40px Arial'; x.fillText('AUTOTECH RUSH',70,96); x.fillStyle='#fff'; x.font='800 150px Arial'; x.fillText(num(run.fin)+' m',62,240); x.font='700 38px Arial'; x.fillStyle='#d5daea'; x.fillText(`${ROUTE_LIST[R.route].name} · ${WX_N[R.wx]}`,70,300); x.fillStyle='#c5ff42'; x.font='800 66px Arial'; x.fillText('Beat me on the same road',70,h-128); x.fillStyle='#d5daea'; x.font='600 38px Arial'; x.fillText('autotechreview.ca/play/garage',70,h-66); return c; }
  function share(){ const link=Challenge.link({ seed:R.seed, d:run.fin, route:R.route, wx:R.wx, mode:R.mode }), text=`I drove ${num(run.fin)} m in AutoTech Rush. Same road, same traffic order. Beat me: ${link}`; card().toBlob(b=>give(b,'autotech-rush-challenge.png',text,'e-msg'),'image/png'); }

  /* ------------------------------------------------ pause and settings */
  function pause(){ if(st!=='run') return; $('count-in').hidden=true;st='paused'; cancelAnimationFrame(raf); Sound.stop(); Music.stop(); $('rush-pause').hidden=false; $('touchzones').hidden=true; }
  function resume(){ if(st!=='paused') return; $('rush-pause').hidden=true; $('touchzones').hidden=false; st='run'; if(!sprint())inv=Math.max(inv,1.5);else if(run.intro>0)run.preview=false; Sound.start(sprint()?'i6':engineOf(equippedCar())); Music.start(); last=performance.now(); raf=requestAnimationFrame(tick); }
  function stop(){ if(st==='run'||st==='paused') Music.stop(); st=st==='idle'?'idle':'over'; rp=null; cancelAnimationFrame(raf); Sound.stop(); Music.stop(); }
  function setGfx(q){ quality=q; setPref('gfx',q); if(g3&&q!=='classic') g3.quality(q); gl.hidden=!use3D(); if(st==='idle'&&$('s-rush').classList.contains('active')) prime(); }
  function setWx(q){ wxPick=q; setPref('wx',q); plan(); if(st==='idle') panel(); }
  const settings=()=>[
    ['Graphics',GFX_N[quality],()=>setGfx(GFX[(GFX.indexOf(quality)+1)%GFX.length])], ['Weather',WX_N[wxPick],()=>setWx(WX[(WX.indexOf(wxPick)+1)%WX.length]),st!=='idle'],
    ['Sound effects',Sound.on?'On':'Off',()=>Sound.toggle()], ['Music',Music.on?'On':'Off',()=>Music.toggle()], ['Steering',pref('ctl','tap')==='tap'?'Tap a side':'Swipe',()=>{ setPref('ctl',pref('ctl','tap')==='tap'?'swipe':'tap'); document.body.classList.toggle('swipe',pref('ctl','tap')==='swipe'); }],
    ['Vibration',navigator.vibrate?(pref('vib','on')==='on'?'On':'Off'):'Not supported here',()=>setPref('vib',pref('vib','on')==='on'?'off':'on'),!navigator.vibrate], ['Crash replay',pref('rep','on')==='on'?'On':'Off',()=>setPref('rep',pref('rep','on')==='on'?'off':'on')], ['Replay the lesson',S.tut?'Next run':'Ready',()=>{ S.tut=false; save(); }] ];
  function openSettings(){ const h=$('set-list'); h.innerHTML=''; settings().forEach(([k,v,f,off])=>{ const b=el('button','setrow'); b.appendChild(el('span',null,k)); b.appendChild(el('b',null,v)); b.disabled=!!off; b.onclick=()=>{ f(); openSettings(); }; h.appendChild(b); }); $('sheet').hidden=false; }

  /* ------------------------------------------------ showroom: the garage car, parked, yours to spin */
  const Show={ on:false, a:2.5, v:0, r:7.0,
    async open(){ show('s-show'); $('show-load').hidden=!!g3; await load3D(); $('show-load').hidden=true; if(!$('s-show').classList.contains('active')) return; if(!g3){ $('show-load').hidden=false; $('show-load').textContent='3D is not available on this device.'; return; } $('show-stage').appendChild(gl); gl.hidden=false; g3.route('gardiner'); g3.weather('dusk'); g3.reset(); const b=$('show-stage').getBoundingClientRect(); g3.resize(Math.round(b.width),Math.round(b.height)); this.on=true; last=performance.now(); raf=requestAnimationFrame(n=>this.tick(n)); },
    tick(n){ if(!this.on) return; const dt=Math.max(0,Math.min(.05,(n-last)/1000)); last=n; this.a+=this.v*dt; if(!this.drag) this.v+=(.18-this.v)*Math.min(1,dt*1.5); this.draw(dt); raf=requestAnimationFrame(q=>this.tick(q)); },
    draw(dt){ setCar(); g3.frame({ pos:4350, speed:0, playerX:0, targetX:0, nitro:0, inv:0, shake:0, traffic:[], ...looks(), orbit:this.a, or:this.r, oy:1.25, ly:.62, of:46 },dt); },
    close(){ if(!this.on) return; this.on=false; Sound.stop(); cancelAnimationFrame(raf); $('s-rush').insertBefore(gl,$('road').nextSibling); gl.hidden=true; } };
  { const s=$('show-stage'); let px=0; s.addEventListener('pointerdown',e=>{ Show.drag=true; px=e.clientX; s.setPointerCapture(e.pointerId); }); s.addEventListener('pointermove',e=>{ if(!Show.drag) return; const d=(e.clientX-px)*-.011; px=e.clientX; Show.a+=d; Show.v=d*40; }); const up=()=>{ Show.drag=false; }; s.addEventListener('pointerup',up); s.addEventListener('pointercancel',up); }

  /* ------------------------------------------------ 2D fallback drawing */
  function drawSky(){
    const g = ctx.createLinearGradient(0,0,0,H*0.56);
    g.addColorStop(0,'#141d36'); g.addColorStop(.42,'#2b2f4d'); g.addColorStop(.74,'#6d4a63'); g.addColorStop(1,'#c4764f');
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H*0.56);
  }

  function drawSkyline(shift){
    const base = H*0.455;
    // far layer
    ctx.fillStyle='#161c33';
    for(let i=0;i<26;i++){
      const seed=(i*73)%100, bw=18+ (seed%4)*10, bh=40+(seed%7)*17;
      const x = ((i*46 - shift*0.18)%(W+120)+W+120)%(W+120)-60;
      ctx.fillRect(x, base-bh, bw, bh);
    }
    // CN Tower
    const tx = ((W*0.70 - shift*0.26)%(W+300)+W+300)%(W+300)-150;
    ctx.fillStyle='#10152a';
    ctx.fillRect(tx-3, base-186, 6, 186);
    ctx.beginPath(); ctx.ellipse(tx, base-132, 15, 7, 0, 0, 7); ctx.fill();
    ctx.fillRect(tx-2, base-210, 4, 28);
    ctx.fillStyle='#ff7a2f'; ctx.fillRect(tx-1.5, base-212, 3, 5);
    // near layer with lit windows
    ctx.fillStyle='#0e1428';
    for(let i=0;i<18;i++){
      const seed=(i*131)%100, bw=26+(seed%5)*11, bh=26+(seed%9)*13;
      const x = ((i*64 - shift*0.33)%(W+160)+W+160)%(W+160)-80;
      ctx.fillRect(x, base-bh, bw, bh);
      ctx.fillStyle = '#ffb86b22';
      for(let wy=base-bh+5; wy<base-4; wy+=7)
        for(let wx=x+4; wx<x+bw-4; wx+=7)
          if(((wx*7+wy*13)|0)%5<2) ctx.fillRect(wx,wy,2.5,3);
      ctx.fillStyle='#0e1428';
    }
    // haze at the horizon
    const hz = ctx.createLinearGradient(0,base-30,0,base+26);
    hz.addColorStop(0,'#c4764f00'); hz.addColorStop(1,'#8a6a7a55');
    ctx.fillStyle=hz; ctx.fillRect(0,base-30,W,56);
  }

  function carSprite(x,y,w,h,color,bright,body,hero=false){
    if(w<3)return;
    const sport=body==='gt',high=['suv','van','bus','semi','truck'].includes(body);
    ctx.save();ctx.translate(x,y);if(hero&&run.slide)ctx.rotate(run.side*.072*Math.sin(run.slide/.68*Math.PI));
    ctx.scale(w/100,h*(high?1.29:sport?.89:1)/70);
    const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
    const path=(c,d)=>{ctx.fillStyle=c;ctx.fill(new Path2D(d))};
    if(w<20){box(-45,-48,90,48,color);box(-30,-58,60,20,'#122037');box(-41,-28,82,6,'#f64338');ctx.restore();return}
    ctx.fillStyle='#0008';ctx.beginPath();ctx.ellipse(0,0,55,8,0,0,7);ctx.fill();
    const gradient=(...c)=>{let g=ctx.createLinearGradient(0,-70,0,0);c.forEach((v,i)=>g.addColorStop(i/(c.length-1),v));return g};
    box(-48,-29,15,29,'#090b10');box(33,-29,15,29,'#090b10');
    path(gradient('#ffdec4',color,color,'#ffedd4',color,'#160f18',color,'#151625'),'M-47 -9 Q-54 -38 -44 -44 L-37 -48 L-28 -64 Q-25 -69 0 -69 Q25 -69 28 -64 L37 -48 L44 -44 Q54 -38 47 -9Z');
    path(gradient('#a5c6e0','#1d2539','#06080c'),'M-34 -47 L-25 -63 Q0 -67 25 -63 L34 -47Z');
    path('#abc7f02d','M-24 -63L2 -64L-17 -48L-32 -48Z');
    box(-9,-63,18,1.5,'#ff4433');
    path('#0c0c18','M-45 -38L45 -38L42 -28L-42 -28Z');
    box(-40,-35,80,1.55,'#ff3037');
    for(let side of [-1,1]){
      ctx.save();ctx.scale(side,1);
      box(35,-50,11,4,'#151823');
      path(bright?'#ff3447':'#d31525','M18 -36 L44 -37 L40 -29 L28 -30 L22 -32 L39 -32 L40 -34 L18 -34Z');
      box(25,-36,16,1,'#ffdbac');
      path('#090c14','M0 -15 L28 -16 L47 -22 L47 -7 L0 -5Z');
      for(let i of [1,2,3])box(i*5,-13,1.4,9,'#363942');
      for(let a of sport?[26,34]:[31]){
        ctx.beginPath();ctx.arc(a,-12,3.4,0,7);ctx.fillStyle='#080812';ctx.fill();ctx.strokeStyle='#adb5bf';ctx.lineWidth=1.2;ctx.stroke();
        if(hero&&(nitro>0||run.rush>0)){ctx.fillStyle='#36eeffb0';ctx.beginPath();ctx.moveTo(a-3,-12);ctx.lineTo(a+3,-12);ctx.lineTo(a,8+Math.random()*8);ctx.fill()}
      }
      ctx.restore();
    }
    if(body==='police'){box(-20,-72,20,5,'#f22');box(0,-72,20,5,'#36f')}
    if(sport||hero&&S.wing)box(-39,-44,78,2.4,'#101623');
    if(w>50){box(-10,-26,20,9,'#e8ecee');ctx.font='900 7px Arial';ctx.fillStyle='#243548';ctx.textAlign='center';ctx.fillText('ATR',0,-19)}
    ctx.restore();
  }
  function hud(){ if(st!=='run'&&st!=='dying') return; $('h-dist').textContent=num(run.ot?dist-run.ot:run.fin??dist); $('h-speed').textContent=Math.round(speed*.036); $('h-chain').textContent=chain; $('h-coins').textContent=run.coins; $('h-lives').textContent=R.mode==='time'?clockS.toFixed(1):sprint()?String(lives):'●'.repeat(Math.max(lives,0)); $('h-lives').classList.toggle('low',R.mode==='time'&&clockS<8); $('rush-hud').classList.toggle('boost',nitro>0); $('h-nitro').style.setProperty('--p',nitro>0?nitro/nitroLen:charge>=MAXC?1:charge%1); { const b=$('boost'), n=Math.floor(charge); b.style.setProperty('--p',nitro>0?nitro/nitroLen:charge>=MAXC?1:charge%1); b.classList.toggle('ready',n>0&&nitro<=0); b.classList.toggle('firing',nitro>0); if(b.dataset.n!==String(n)){ b.dataset.n=n; $('boost-n').textContent='●'.repeat(n)+'○'.repeat(MAXC-n); } } $('brake').style.setProperty('--p',1-brakeC/brakeMax); $('brake').classList.toggle('ready',brakeC<=0); }
  function draw(dt){
    hud();extraHUD();
    if(use3D()){ const gates=[]; if(target&&!run.beat) gates.push({ s:target, label:'BEAT THIS', color:'#ff7a2f' }); else if(bestAt>50&&!run.rec) gates.push({ s:bestAt, label:'YOUR BEST', color:'#5cf2c8' }); if(R.mode==='time') gates.push({ s:(gateN+1)*500, label:'+ TIME', color:'#c5ff42' });
      g3.frame({ yaw:clamp((targetX-playerX)*.47,-.23,.23)+(run.slide?run.side*.18*Math.sin(run.slide/.68*Math.PI):0),cam:0,pos, speed, playerX, targetX, nitro:Math.max(nitro,run.rush||0), ghost:ghost(),braking:brakeT>0,rush:Math.min(1,run.rush||0),driftAngle:run.slide?run.side*.18*Math.sin(run.slide/.68*Math.PI):0, inv:st==='dying'?0:inv, shake, traffic, pickups, events, air, airV, gates, ...looks(), dist, dmg:R.mode==='time'?(run.hits>4?2:run.hits>1?1:0):st==='dying'&&run.crash?2:lives>=lives0?0:lives<=1?2:1 },dt);
      if((run.wantShot&&nitro>0&&nitro<nitroLen-.3)||(st==='dying'&&!shot)){ run.wantShot=false; try{ shot=document.createElement('canvas'); shot.width=gl.width; shot.height=gl.height; shot.getContext('2d').drawImage(gl,0,0); }catch(e){ shot=null; } } return; }
    const sx = shake>0 ? (Math.random()-.5)*shake : 0;
    const sy = shake>0 ? (Math.random()-.5)*shake : 0;
    ctx.save(); ctx.translate(sx,sy);

    drawSky();
    drawSkyline(pos*0.02 + playerX*120);

    // ground
    ctx.fillStyle='#0a0f1c'; ctx.fillRect(-10,H*0.44,W+20,H);

    const baseIdx = Math.floor(pos/SEG_LEN);
    const camY = CAM_H + segs[baseIdx%TOTAL_SEG].y;
    let x=0, dx=0, maxY=H;

    const pts=[];
    for(let n=0;n<DRAW;n++){
      const s = segs[(baseIdx+n)%TOTAL_SEG];
      const loop = Math.floor((baseIdx+n)/TOTAL_SEG)*TOTAL_SEG*SEG_LEN;
      const p = { x:x, y:s.y, z:(baseIdx+n)*SEG_LEN + (loop?0:0) };
      project(p, playerX*ROAD_W/2, camY, pos);
      p.light = s.light; p.n = n;
      pts.push(p);
      x += dx; dx += s.curve;
    }

    // road, far to near
    for(let n=DRAW-1;n>0;n--){
      const p2 = pts[n], p1 = pts[n-1];
      if(p1.sy <= p2.sy) continue;
      if(p1.sy > H+40 && p2.sy > H+40) continue;
      const fog = clamp(1 - n/DRAW*1.25, 0, 1);

      // shoulder / barrier bed
      ctx.fillStyle = p1.light ? '#1b2134' : '#181d2e';
      ctx.beginPath();
      ctx.moveTo(p1.sx-p1.sw*1.22,p1.sy); ctx.lineTo(p1.sx+p1.sw*1.22,p1.sy);
      ctx.lineTo(p2.sx+p2.sw*1.22,p2.sy); ctx.lineTo(p2.sx-p2.sw*1.22,p2.sy);
      ctx.closePath(); ctx.fill();

      // asphalt
      const tone = p1.light ? 34 : 29;
      ctx.fillStyle = `rgb(${tone},${tone+3},${tone+9})`;
      ctx.beginPath();
      ctx.moveTo(p1.sx-p1.sw,p1.sy); ctx.lineTo(p1.sx+p1.sw,p1.sy);
      ctx.lineTo(p2.sx+p2.sw,p2.sy); ctx.lineTo(p2.sx-p2.sw,p2.sy);
      ctx.closePath(); ctx.fill();

      // rumble strips
      ctx.fillStyle = p1.light ? '#c8ccd8' : '#8d3a2a';
      const rw1=p1.sw*0.055, rw2=p2.sw*0.055;
      [-1,1].forEach(side=>{
        ctx.beginPath();
        ctx.moveTo(p1.sx+side*p1.sw-rw1,p1.sy); ctx.lineTo(p1.sx+side*p1.sw+rw1,p1.sy);
        ctx.lineTo(p2.sx+side*p2.sw+rw2,p2.sy); ctx.lineTo(p2.sx+side*p2.sw-rw2,p2.sy);
        ctx.closePath(); ctx.fill();
      });

      // lane markings
      if(p1.light){
        ctx.fillStyle='#d8dbe4';
        [-0.333,0.333].forEach(f=>{
          const w1=p1.sw*0.012, w2=p2.sw*0.012;
          ctx.beginPath();
          ctx.moveTo(p1.sx+f*p1.sw-w1,p1.sy); ctx.lineTo(p1.sx+f*p1.sw+w1,p1.sy);
          ctx.lineTo(p2.sx+f*p2.sw+w2,p2.sy); ctx.lineTo(p2.sx+f*p2.sw-w2,p2.sy);
          ctx.closePath(); ctx.fill();
        });
      }

      // wet sheen — broken reflection of the sky on the near road
      if(n<46){
        ctx.fillStyle = `rgba(150,110,170,${0.05*(1-n/46)})`;
        ctx.beginPath();
        ctx.moveTo(p1.sx-p1.sw*0.5,p1.sy); ctx.lineTo(p1.sx+p1.sw*0.5,p1.sy);
        ctx.lineTo(p2.sx+p2.sw*0.5,p2.sy); ctx.lineTo(p2.sx-p2.sw*0.5,p2.sy);
        ctx.closePath(); ctx.fill();
      }

      // fog toward the horizon
      if(fog<1){
        ctx.fillStyle=`rgba(32,34,58,${(1-fog)*0.9})`;
        ctx.beginPath();
        ctx.moveTo(p1.sx-p1.sw*1.25,p1.sy); ctx.lineTo(p1.sx+p1.sw*1.25,p1.sy);
        ctx.lineTo(p2.sx+p2.sw*1.25,p2.sy); ctx.lineTo(p2.sx-p2.sw*1.25,p2.sy);
        ctx.closePath(); ctx.fill();
      }
      maxY = Math.min(maxY,p1.sy);
    }

    // light poles + barriers
    for(let n=DRAW-1;n>2;n-=1){
      const p = pts[n];
      if(p.sy>H+20 || p.sw<2) continue;
      const idx = (baseIdx+n);
      if(idx%9!==0) continue;
      const poleH = p.sw*0.95, px = p.sx + p.sw*1.16;
      ctx.fillStyle='#161b2b';
      ctx.fillRect(px, p.sy-poleH, Math.max(1,p.sw*0.03), poleH);
      ctx.fillStyle='#ffb86b';
      ctx.fillRect(px-p.sw*0.17, p.sy-poleH, p.sw*0.19, Math.max(1,p.sw*0.035));
      const gr = ctx.createRadialGradient(px-p.sw*0.08,p.sy-poleH,0,px-p.sw*0.08,p.sy-poleH,p.sw*0.7);
      gr.addColorStop(0,'#ffb86b44'); gr.addColorStop(1,'#ffb86b00');
      ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(px-p.sw*0.08,p.sy-poleH,p.sw*0.7,0,7); ctx.fill();
    }

    // traffic — far to near
    const vis = traffic
      .map(t=>({t, rel:t.z-pos}))
      .filter(o=>o.rel> -400 && o.rel < DRAW*SEG_LEN*0.72 && o.t.live)
      .sort((a,b)=>b.rel-a.rel);
    vis.forEach(({t,rel})=>{
      const n = Math.floor(rel/SEG_LEN);
      const p = pts[clamp(n,0,DRAW-1)];
      if(!p || p.sw<1) return;
      const w = p.sw*0.40, h = w*0.78;
      const cx = p.sx + t.x*p.sw;
      carSprite(cx, p.sy, w, h, t.hue||'#263649', rel<2600,t.body);
    });

    events.forEach(e=>{ const r=e.z-pos; if(r<0||r>DRAW*SEG_LEN*0.6) return; const p=pts[clamp(Math.floor(r/SEG_LEN),0,DRAW-1)]; if(!p||p.sw<1) return; const w=p.sw*.5,h=p.sw*(e.type==='ramp'?.14:.24), x=p.sx+e.x*p.sw; ctx.fillStyle=e.type==='ramp'?'#ffb21e':'#ff5a14'; ctx.fillRect(x-w/2,p.sy-h,w,h); });

    // pickups
    pickups.forEach(k=>{ const r=k.z-pos; if(k.got||r<0||r>DRAW*SEG_LEN*0.6) return; const p=pts[clamp(Math.floor(r/SEG_LEN),0,DRAW-1)]; if(!p||p.sw<1) return; ctx.fillStyle=k.type==='coin'?'#ffc23e':k.type==='can'?'#2fe8cf':'#2fd073'; ctx.beginPath(); ctx.arc(p.sx+k.x*p.sw,p.sy-p.sw*.16,Math.max(1,p.sw*.085),0,7); ctx.fill(); });

    const pace=ghost();
    if(pace&&pace.d-dist>1&&pace.d-dist<135){
      const k=1/(1+(pace.d-dist)/12);
      ctx.globalAlpha=.46;
      carSprite(W/2+pace.x*W*.335*k,H*.51+(H*.49-92)*k,W*.30*k,W*.222*k,'#27edff',true,'gt');
      ctx.globalAlpha=1;
    }
    // player car
    const sw_ = W*0.30, sh_ = sw_*0.74, pxp = W/2 + playerX*W*0.335, pyp = H-92;
    // spray
    if(speed>1800){
      ctx.fillStyle='rgba(190,200,225,0.07)';
      for(let i=0;i<7;i++){
        const o=(Math.random()-.5)*sw_*1.1;
        ctx.beginPath(); ctx.ellipse(pxp+o, pyp+6+Math.random()*16, 9+Math.random()*16, 4+Math.random()*7,0,0,7); ctx.fill();
      }
    }
    const paint = sprint()?'#fc6a15':nitro>0 ? '#ff9a4d' : paintNow().hex;
    const blink = inv>0 && Math.floor(performance.now()/90)%2===0;
    ctx.globalAlpha = blink ? 0.45 : 1;
    carSprite(pxp, pyp, sw_, sh_, paint, true,me,true);
    ctx.globalAlpha = 1;
    // sparks
    spark.forEach(s=>{ ctx.globalAlpha=clamp(s.life,0,1); ctx.fillStyle=s.c; ctx.fillRect(s.x,s.y,3,3); });
    ctx.globalAlpha=1;

    // nitro tint
    if(nitro>0){
      ctx.fillStyle=`rgba(92,242,200,${0.05+0.05*Math.sin(performance.now()/60)})`;
      ctx.fillRect(0,0,W,H);
    }

    ctx.restore();

  }

  /* ------------------------------------------------ input */
  { const z=$('touchzones'); let sx=0, sy=0, live=false; z.addEventListener('pointerdown',e=>{ e.preventDefault(); if(document.body.classList.contains('swipe')){ sx=e.clientX; sy=e.clientY; live=true; try{ z.setPointerCapture(e.pointerId); }catch(_){} } else { const r=z.getBoundingClientRect(); sy=e.clientY; live=true; steer(e.clientX<r.left+r.width/2?-1:1); } });
    z.addEventListener('pointermove',e=>{ if(!live) return; if(e.clientY-sy>60){ live=false; brake(); return; } if(sy-e.clientY>70){ live=false; boost(); return; } if(document.body.classList.contains('swipe')&&Math.abs(e.clientX-sx)>30){ steer(e.clientX>sx?1:-1); sx=e.clientX; sy=e.clientY; } }); const up=()=>{ live=false; }; z.addEventListener('pointerup',up); z.addEventListener('pointercancel',up); }
  $('boost').addEventListener('pointerdown',e=>{ e.preventDefault(); boost(); });
  $('brake').addEventListener('pointerdown',e=>{ e.preventDefault(); brake(); });
  /* game controller in Quick Drive: stick or d-pad changes lane, A nitro, B or left trigger brakes */
  let padWas={};
  setInterval(()=>{ if(!$('s-rush').classList.contains('active')||!navigator.getGamepads) return; const g=[...navigator.getGamepads()].find(q=>q&&q.connected); if(!g) return; const d=i=>!!g.buttons[i]&&g.buttons[i].value>.5, x=g.axes[0]||0, now={ l:x<-.5||d(14), r:x>.5||d(15), a:d(0), b:d(1)||d(6), m:d(9) }; const hit=k=>now[k]&&!padWas[k]; if(hit('l')) steer(-1); if(hit('r')) steer(1); if(hit('a')) boost(); if(hit('b')) brake(); if(hit('m')) st==='paused'?resume():pause(); padWas=now; },33);
  document.addEventListener('keydown',e=>{ if(e.repeat||!$('s-rush').classList.contains('active')) return; const k=e.key; if(k==='ArrowLeft'||k==='a'){ e.preventDefault(); steer(-1); } else if(k==='ArrowRight'||k==='d'){ e.preventDefault(); steer(1); } else if(k==='ArrowDown'||k==='s'){ e.preventDefault(); brake(); } else if(k===' '||k==='ArrowUp'||k==='w'){ e.preventDefault(); boost(); } else if(k==='Escape'||k==='p'){ st==='paused'?resume():pause(); } });
  $('replay-tag').onclick=()=>{ if(rp&&!rp.rec) endReplay(); }; gl.addEventListener('pointerdown',()=>{ if(rp&&!rp.rec) endReplay(); });
  window.addEventListener('resize',()=>{ if(typeof Drive!=='undefined'&&Drive.on){ Drive.resize(); return; } if(Show.on){ const b=$('show-stage').getBoundingClientRect(); g3.resize(Math.round(b.width),Math.round(b.height)); } else if($('s-rush').classList.contains('active')){ resize(); if(st!=='run') draw(0); } });
  document.addEventListener('visibilitychange',()=>{ if(document.hidden){ pause(); Music.stop(); } });
  $('rush-go').onclick=begin; $('btn-pause').onclick=pause; $('p-resume').onclick=resume; $('p-restart').onclick=()=>{ if(R.mode==='daily'&&dailyRec().tries>=3){ prime(); return; } begin(); }; $('p-quit').onclick=()=>prime(); $('p-set').onclick=$('rs-set').onclick=openSettings; $('set-close').onclick=()=>{ $('sheet').hidden=true; if(st==='idle') panel(); };
  $('rush-again').onclick=()=>{ if(R.mode==='daily'&&!pending&&dailyRec().tries>=3){ mode='endless'; } if(!pending) plan(); begin(); }; $('e-menu').onclick=()=>{ pending=null; show('s-home',false); navStack=['s-home'];refreshHome(); }; $('e-share').onclick=()=>sprint()?Sprint.shareLast():share(); $('e-clip').onclick=clip; $('rs-drop').onclick=()=>{ pending=null; plan(); panel(); };

  /* read-only peek and controls for the test harness */
  function state(){ return { st, running:st==='run', pos, playerX, lane, chain, nitro, charge, air, draftT, events:events.map(e=>({ type:e.type, rel:e.z-pos, x:e.x, len:e.len })), block:[-1,0,1].map(l=>{ let g=1e9; for(const e of events) if(e.type==='work'&&!e.hit&&laneOf(e.x)===l&&e.z+e.len>pos-300) g=Math.min(g,Math.max(0,e.z-pos)); return g; }), lives, dist, speed, inv, slow, closeN:run.close, run, mode:R.mode, route:R.route, clockS, coins:run.coins, traffic:traffic.filter(t=>t.live).map(t=>({ rel:t.z-pos, x:t.x, body:t.body, bl:t.blink||0, cop:t.cop&&t.s })), pickups:pickups.filter(p=>!p.got).map(p=>({ rel:p.z-pos, x:p.x, type:p.type })) }; }
  return { load3D, gfx:()=>g3, glc:()=>gl, prime, begin, stop, steer, brake, boost, state, Show, setGfx, setWx, challenge(c){ pending=c; }, pending:()=>pending, step(dt,render){ if(st==='run'||st==='dying'){ update(clock(dt),dt); } if(render&&st!=='over') draw(dt); }, hold(){ cancelAnimationFrame(raf); }, reStep, info:()=>g3&&g3.info(), pick(m,r){ mode=m; if(r) routeId=r; plan(); }, card, skip:endReplay };
})();

