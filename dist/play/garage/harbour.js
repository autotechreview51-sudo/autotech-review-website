// Golden Horseshoe. The overview, live GPS and patrols all use the same graph.
const Harbour=(()=>{
 const G=Golden,{sin,cos,atan2,min,max,abs,round,PI}=Math;
 const deck=document.createElement('dialog');deck.id='harbour';deck.setAttribute('aria-label','Golden Horseshoe');
 deck.innerHTML=`<canvas id="hs-road"></canvas><div id="hs-game">
 <header><div><button id="hs-pause" aria-label="Pause">Ⅱ</button> <button id="hs-view">Camera</button></div><b id="hs-town"></b><span id="hs-dir"></span></header>
 <button id="hs-map" aria-label="Open route map"><canvas id="hs-radar"></canvas><span>MAP &nbsp; / &nbsp; M</span></button>
 <div id="hs-police"></div><div id="hs-speed"></div><div id="hs-tip"></div>
 <div class="hs-touch"><button data-k="a">◀</button><button data-k="d">▶</button><i></i><button data-k=" ">Drift</button><button data-k="s">Brake</button><button data-k="w">Gas</button></div></div>
 <section id="hs-plan"><div id="hs-plot"><canvas id="hs-atlas"></canvas><span>● You &nbsp; <b>━ GPS</b> &nbsp; <em>━ Cover</em></span></div>
 <aside><small id="hs-kicker">AUTOTECH RUSH / 10</small><h2>Golden<br>Horseshoe</h2><p id="hs-blurb"></p>
 <label for="hs-ride" id="hs-label">CAR</label><select id="hs-ride"></select><label for="hs-choice">DESTINATION</label><select id="hs-choice"></select><p id="hs-total"></p>
 <button class="hs-go" id="hs-route">Set GPS</button><button id="hs-free">Free roam</button><button id="hs-back">Exit</button></aside></section>
 <section id="hs-screen" hidden><article><small id="hs-chapter"></small><h2 id="hs-title"></h2><p id="hs-stats"></p><button id="hs-play" class="hs-go"></button><button id="hs-recover">Reset car</button><button id="hs-exit">Exit to garage</button></article></section>`;
 document.body.append(deck);
 const el=k=>deck.querySelector('#hs-'+k),choice=el('choice'),air=$('air-unit'),before=air.parentNode;
 for(const c of G.city.slice().sort((a,b)=>a.name.localeCompare(b.name)))choice.add(new Option(c.name,c.name));
 for(const car of Object.values(Fleet.models))if(!car.id.startsWith('patrol-'))el('ride').add(new Option(car.name,car.id));
 let w,engine,raf,prev,mode,view,keys={},marks=[],ready,painted=0,lastHUD=-1;
 const units=d=>d>=1000?(d/1000).toFixed(2)+' km':round(d)+' m';
 function path(to){return to?[w.p,...G.route(w.road,G.snap(to.hub)),to]:[]}
 function length(a){let d=0;for(let i=1;i<a.length;i++)d+=G.dist(a[i-1],a[i]);return d}
 function chart(big){
  const cv=el(big?'atlas':'radar'),W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;
  const r=min(2,devicePixelRatio||1);if(cv.width!==round(W*r)||cv.height!==round(H*r)){cv.width=round(W*r);cv.height=round(H*r)}
  const c=cv.getContext('2d'),s=big?min(W/7010,H/5150):W/(395+abs(w.p.v)*3);
  c.setTransform(r,0,0,r,0,0);c.fillStyle='#193d54';c.fillRect(0,0,W,H);
  const origin=big?{x:3370,z:2440}:w.p,X=p=>W*.5+(p.x-origin.x)*s,Y=p=>H*.5+(p.z-origin.z)*s;
  function line(pts,col,stroke){
    c.beginPath();for(const p of pts)c.lineTo(X(p),Y(p));
    if(stroke){c.lineCap='round';c.strokeStyle=col;c.lineWidth=stroke;c.stroke()}else{c.fillStyle=col;c.fill()}
  }
  function dot(p,a,col){c.beginPath();c.arc(X(p),Y(p),a,0,2*PI);c.fillStyle=col;c.fill()}
  const shore=G.coast.map(([x,z])=>({x:x*G.scale,z:z*G.scale}));
  line(shore,'#111c29');line(shore,'#457a88',1);
  if(!big)for(const b of G.blocks)if(G.dist(b,w.p)<440){c.fillStyle='#2d4052';c.fillRect(X(b)-b.r*s,Y(b)-b.r*s,2*b.r*s,2*b.r*s)}
  for(const road of G.roads){
   if(!big&&(min(X(road.a),X(road.b))>W||max(X(road.a),X(road.b))<0||min(Y(road.a),Y(road.b))>H||max(Y(road.a),Y(road.b))<0))continue;
   line([road.a,road.b],road.wide?'#b9cddd':'#617790',big?road.wide?2.4:1.1:road.width*2*s)
  }
  for(const road of G.covers)line([G.at(road,(road.len-road.roof)/2),G.at(road,(road.len+road.roof)/2)],'#46e2db',big?3:road.width*2*s);
  const to=big?G.places[choice.value]:w.goal,nav=to?(big?path(to):[w.p,...w.nav,to]):[];
  if(to){line(nav,'#422711',big?7:5);line(nav,'#ff923c',big?4:3);dot(to,big?7:5,'#ff923c')}
  if(big){
   const tags=[[1060,235,'401'],[887,148,'407'],[382,614,'401'],[646,580,'403'],[938,1039,'QEW'],[369,155,'10'],[269,736,'6']];
   c.font='bold '+max(9,min(W/72,14))+'px Arial';c.textAlign='center';
   for(const [x,z,str] of tags){
    const p={x:x*4,z:z*4},a=X(p),b=Y(p);
    if(W<660&&['403','407'].includes(str))continue;
    c.fillStyle='#263953';c.fillRect(a-15,b-9,30,16);c.fillStyle='#badaec';c.fillText(str,a,b+3)
   }
   marks=[];const fs=max(9,min(17,W/52,H/32));c.textAlign='center';c.font='italic 600 '+fs+'px Arial';c.fillStyle='#94cbdb';c.fillText('L A K E    O N T A R I O',X({x:4770}),Y({z:2430}));
   for(const town of G.city){
    let x=X(town),y=Y(town),name=town.name;
    let dy=['Toronto','Mississauga','Oakville','Vaughan','Pickering','St. Catharines','Bowmanville','Hamilton','Halton Hills'].includes(name)?fs*1.6:-fs*.86;
    if(name==='Brampton')dy=-fs*.9;
    if(name==='Milton')dy=fs*1.7;
    if(name==='Oakville')dy=-fs*.95;
    if(name==='Oshawa')dy=fs*2.7;
    if(name==='King City'||name==='Orangeville')dy=fs*1.7;
    if(name==='Niagara Falls')dy=fs*1.55;
    if(name==='Niagara-on-the-Lake')name='Niagara-on-the-Lake';
    c.font='bold '+fs+'px Arial';let width=c.measureText(name).width,tx=G.clamp(x,width*.5+4,W-width*.5-4);
    c.strokeStyle='#071221';c.lineWidth=3.7;c.strokeText(name,tx,y+dy);
    c.fillStyle=town===to?'#ffac60':'#f1f8fe';c.fillText(name,tx,y+dy);dot(town,2.8,c.fillStyle);
    marks.push({town,x,y,tx,ty:y+dy-fs*.33,width,fs})
   }
   el('total').textContent=units(length(nav))+'  ·  '+w.visited.size+' / '+G.city.length+' visited';
  }else{
   for(const u of w.units){dot(u,5,'#081224');dot(u,3.5,sin(w.t*9)>0?'#ff315a':'#5296ff')}
   if(w.chase&&!w.seen)dot(w.last,3,'#ff5268');
   c.fillStyle='white';c.font='bold 11px Arial';c.fillText('N',8,15)
  }
  c.save();c.translate(X(w.p),Y(w.p));c.rotate(w.p.h);c.beginPath();c.moveTo(10,0);c.lineTo(-7,-6);c.lineTo(-4,0);c.lineTo(-7,6);c.closePath();c.strokeStyle='#0a161e';c.lineWidth=3;c.stroke();c.fillStyle='white';c.fill();c.restore()
 }
 el('atlas').onclick=e=>{
  const x=e.offsetX,y=e.offsetY;
  const score=m=>min(Math.hypot(x-m.x,y-m.y),Math.hypot(max(0,abs(x-m.tx)-m.width/2),y-m.ty));
  const m=marks.slice().sort((a,b)=>score(a)-score(b))[0];if(m&&score(m)<26){choice.value=m.town.name;chart(true)}
 };
 choice.onchange=()=>chart(true);
 function change(to){
  mode=to;keys={};cancelAnimationFrame(raf);Sound.stop();AirUnit.hide();
  el('game').hidden=to!=='run';el('plan').hidden=to!=='map';el('screen').hidden=to!=='pause';
 }
 function map(){
  change('map');el('ride').hidden=el('label').hidden=!!w.t||w.chase;choice.value=w.goal?.name||(w.town.name==='Mississauga'?'Niagara Falls':'Mississauga');
  el('kicker').textContent=w.chase?'POLICE CHASE  /  PAUSED':'OPEN WORLD  /  ONTARIO';
  el('blurb').textContent=w.chase?'Break sight for 8 seconds. Cyan roofs block the helicopter.':'Explore 21 cities and towns. Pick a destination or drive your own route.';
  el('free').textContent=w.goal?'Clear GPS':w.chase?'Resume chase':'Free roam';
  el('route').textContent=w.t?'Set GPS & resume':'Drive with GPS';
  el('back').textContent=w.t||w.chase?'Back to drive':'Exit to garage';
  chart(true)
 }
 function pause(){
  change('pause');
  el('chapter').textContent=w.chase?'POLICE CHASE  /  HEAT '+w.heat:'GOLDEN HORSESHOE';
  el('title').textContent=w.end||'Paused';
  el('stats').textContent=w.town.name+'  ·  '+units(w.trip)+'  ·  '+w.t.toFixed(1)+' s  ·  '+w.visited.size+' places visited'+(w.end==='Busted'?' — Patrol held you for 3 seconds.':w.end==='Escaped'?' — Out of sight for 8 seconds.':w.end==='Wrecked'?' — Too much impact damage.':'');
  el('play').textContent=w.end?'Try again':'Resume';el('recover').hidden=w.chase;
 }
 function close(){
  change('exit');before.append(air);deck.close();w=null;
  if(['#city','#pursuit'].includes(location.hash))history.replaceState(null,'',location.pathname+location.search)
 }
 function launch(){
  if(!w.chase&&ready){
   w.car=el('ride').value||'gt';w.paint=w.car==='gt'?Fleet.models.gt.paint:Fleet.models[w.car].paint
  }
  change('run');Music.stop();Sound.configure({turbo:1});
  Sound.start(({gt:'v6',elite:'v8',street:'i6',rook:'i4'})[w.car]||ENGINE_OF[w.car]||'i4');
  if(!engine)try{engine=Skyline.make(el('road'))}catch(err){
   const cv=document.createElement('canvas');cv.id='hs-road';el('road').replaceWith(cv);engine=Skyline.make(cv,true)
  }
  prev=0;painted=0;lastHUD=-1;raf=requestAnimationFrame(frame)
 }
 function open(chase){
  if(!deck.open)deck.showModal();deck.insertBefore(air,el('game'));Music.stop();
  w=G.begin(chase);w.paint=Fleet.models.gt.paint;w.car='gt';ready=true;view=0;
  if(chase)launch();else map()
 }
 function drive(gps){
  w.goal=gps?G.places[choice.value]:null;w.timer=0;
  if(!w.chase&&!w.t){
   const to=path(w.goal)[1],west=to&&to.x<w.p.x;
   w.camera=w.p.h=west?PI:0;w.p.z=w.town.z+(west?-2:2);w.road=G.snap(w.p)
  }
  w.nav=w.goal?path(w.goal).slice(1,-1):[];launch()
 }
 function hud(){
  el('town').textContent=w.town.name+' / '+w.road.r.name;
  let guide=w.road.under?'Under cover':w.arrival&&w.t-w.arrival<5?'Arrived · '+w.arrived:'';
  if(w.goal){
   const pts=[w.p,...w.nav,w.goal];let cue='↑',d=0;
   for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i];d+=G.dist(a,b);if(d<5)continue;
    const dir=atan2(b.z-a.z,b.x-a.x),turn=G.angle(dir-w.p.h);
    if(i===1&&abs(turn)>2.44){cue='↶ Turn around';d=0;break}
    if(i===1&&abs(turn)>.49){cue=turn>0?'→':'←';d=0;break}
    const n=pts[i+1];if(!n||G.dist(n,b)<1)continue;
    const diff=G.angle(atan2(n.z-b.z,n.x-b.x)-dir);
    if(abs(diff)>.36){cue=diff>0?'→':'←';break}
   }
   guide=cue+' '+(d?units(d):'Now')+' · '+w.goal.name
  }
  el('dir').textContent=guide;
  el('speed').innerHTML='<b>'+(w.p.v<-.2?'R ':'')+round(abs(w.p.v)*3.6)+'</b> KM/H &nbsp; / &nbsp; '+units(w.trip);
  el('police').hidden=!w.chase;
  if(w.chase){
   const state=w.pin>.1?'PINNED · '+(3-w.pin).toFixed(1)+' s':w.search?'HIDDEN · '+(8-w.search).toFixed(1)+' s':w.lit?'SPOTLIGHT':w.road.under?'COVER · PATROL IN SIGHT':'IN SIGHT';
   el('police').innerHTML='<b>'+state+'</b><br>Heat '+w.heat+' / 5 &nbsp; · &nbsp; Damage '+round(w.damage)+'%';
   el('police').style.borderColor=w.search?'#53ecc9':'#ff515c'
  }
  el('tip').hidden=w.t>4;
  el('tip').textContent=ready?('Press gas to start  ·  '+(matchMedia('(pointer:coarse)').matches?'Hold brake to reverse':'WASD or arrows  ·  Space to drift  ·  M for map')):w.chase?'Lose sight for 8 s  ·  Cyan roofs block air support  ·  Keep moving':'Hold brake to reverse  ·  Tap the map to reroute';
  chart(false)
 }
 function frame(now){
  if(mode!=='run')return;
  let dt=prev?min(.18,(now-prev)/1000):0;prev=now;
  let pad;try{pad=navigator.getGamepads?.()[0]}catch{}
  const axis=pad?.axes[0]||0;
  const input={gas:keys.w||keys.arrowup||pad?.buttons[7]?.value>.1?1:0,brake:keys.s||keys.arrowdown||pad?.buttons[6]?.value>.1?1:0,
   drift:keys[' ']||pad?.buttons[0]?.pressed,turn:abs(axis)>.12?axis:Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft))};
  if(input.gas||input.brake)ready=false;
  w.look=!!keys.v;w.brake=!!input.brake;
  if(!ready)while(dt>0&&!w.end){
   const d=min(1/60,dt);G.step(w,d,input);dt-=d;
   w.camera=G.angle(w.camera+G.angle(w.p.h-w.camera)*(1-Math.exp(-d*6.5)))
  }
  if(w.end){
   if(w.end==='Escaped'){S.evaded++;save()}
   pause();return
  }
  if(!ready||!painted||painted!==innerWidth||w.look||lastHUD<0){
   engine.render(w,view);painted=innerWidth;
   if(w.air)AirUnit.draw({wide:true,beam:true,seen:w.seen,scan:w.scan*.5,lit:w.lit},{x:0},w.t,{lite:true});else AirUnit.hide();
   Sound.update(abs(w.p.v)*3.6,false,.57,0,1,{brake:w.brake,thr:input.gas,slide:!!input.drift,tun:w.road.under});
   if(w.chase){Sound.sirens(max(0,1-(w.closest||18)/110)*.8,0);if(w.air)Sound.rotor(w.t,w.seen);else Sound.quietAir()}
   if(w.t-lastHUD>.07){hud();lastHUD=w.t}
  }
  raf=requestAnimationFrame(frame)
 }
 el('view').onclick=()=>{view=1-view;painted=0};el('map').onclick=map;el('pause').onclick=pause;
 el('exit').onclick=close;el('play').onclick=()=>w.end?open(true):launch();
 el('back').onclick=()=>w.t||w.chase?launch():close();el('free').onclick=()=>drive(false);el('route').onclick=()=>drive(true);
 el('recover').onclick=()=>{let r=w.road;Object.assign(w.p,{x:r.x,z:r.z,v:0,h:G.angle(r.r.h+(cos(w.p.h-r.r.h)<0?PI:0)),steer:0,slip:0});w.camera=w.p.h;launch()};
 deck.oncancel=e=>{e.preventDefault();if(mode==='run')pause();else if(mode==='map')el('back').click();else if(w.end)close();else launch()};
 for(const b of deck.querySelectorAll('[data-k]')){
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[b.dataset.k]=1};
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>delete keys[b.dataset.k]
 }
 function control(e){
  if(!deck.open)return;
  let k=e.key.toLowerCase();if(k==='escape'||k==='tab'||e.ctrlKey||e.metaKey)return;
  if(mode!=='run'&&k!=='m'&&k!=='p')return;
  e.stopImmediatePropagation();e.preventDefault();
  if(e.type==='keyup'){delete keys[k];if(k==='v')painted=0;return}
  if(e.repeat)return;
  if(k==='m'){if(mode==='map')el('back').click();else if(mode==='run')map()}
  else if(k==='p'){if(mode==='run')pause();else if(mode==='pause'&&!w.end)launch()}
  else if(k==='c')el('view').click();else keys[k]=1
 }
 window.addEventListener('keydown',control,true);window.addEventListener('keyup',control,true);
 window.addEventListener('blur',()=>{keys={};if(mode==='run')pause()});
 window.addEventListener('resize',()=>{painted=0;if(mode==='map')chart(true)});
 $('harbor-go').onclick=()=>open(false);
 if(['#city','#pursuit'].includes(location.hash))Promise.resolve(Skyline.ready).then(()=>{if(!deck.open)open(location.hash==='#pursuit')});
 return {open}
})();
