/* Original race-first career. No network, payments or paid randomness. */
'use strict';
const Underground=(()=>{
  const KEY='atr.preview.underground.v1';
  const cars=[
    {id:'rook',name:'Northline R4',body:'hatch',engine:'i4',price:'under30',cost:0,rank:0,tag:'Lightweight · FWD'},
    {id:'street',name:'Apex S6',body:'sedan',engine:'i6',price:'40to55',cost:6500,rank:2,tag:'Balanced · turbo-ready'},
    {id:'gt',name:'Copper GT',body:'coupe',engine:'v6',price:'75to100',cost:14500,rank:4,tag:'Wide sports coupe · RWD'},
    {id:'elite',name:'Storm V8',body:'coupe',engine:'v8',price:'over100',cost:27000,rank:6,tag:'Flagship · V8'}
  ];
  const events=[
    ['First ignition','downtown','night',850,'race','Mika',.70,0,1600,0],
    ['Harbour duel','lakeshore','dusk',1250,'race','Jett',.79,0,2400,0],
    ['Sideways society','dvp','fog',1450,'drift','Nova',.79,0,3000,150],
    ['Tunnel vision','tunnel','night',1750,'race','Kade',.86,1,4000,0],
    ['Storm warning','gardiner','storm',2000,'race','Mika',.89,1,5200,0],
    ['Valley king','dvp','sunrise',2200,'drift','Nova',.91,1,6500,300],
    ['Midnight express','h401','night',2600,'race','Jett',.94,2,8000,0],
    ['Northline crown','downtown','snow',2800,'race','Kade',.97,3,12500,0]
  ];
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
  let state=load(),tab='races',notice='',busy=false,raf=0,epoch=0,angle=2.4,last=0,previewing=false;
  const money=n=>n.toLocaleString('en-CA')+' CR', selected=()=>cars.find(c=>c.id===state.selected), outfit=()=>state.cars[state.selected];
  const saveState=()=>{try{localStorage.setItem(KEY,JSON.stringify(state));}catch{notice='Progress could not be saved on this browser.';}};
  const hex=s=>parseInt(s.replace('#',''),16);
  const look=u=>({paint:hex(PAINTS.find(p=>p.id===u.paint)?.hex||'#c4651c'),rims:u.rims,wing:u.wing,glow:GLOWS.find(g=>g.id===u.glow)?.hex?hex(GLOWS.find(g=>g.id===u.glow).hex):0});
  const tune=u=>({eng:u.engine,tir:u.tires,brk:u.brakes,suspension:u.suspension,turbo:u.turbo,nitro:u.nitro});
  const node=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
  function action(label,fn,disabled=false){const b=node('button','ug-action',label);b.disabled=disabled;b.onclick=fn;return b;}
  function buy(price,fn,msg){if(state.cash<price)return;state.cash-=price;fn();notice=msg;saveState();render();}
  function row(title,desc,button){const a=node('article','ug-row');const t=node('div');t.append(node('b','',title),node('small','',desc));a.append(t,button);return a;}
  function panel(h,title){h.append(node('h2','',title));}
  function equip(key,val,price){const u=outfit(),list=u.owned[key];if(list.includes(val)){u[key]=val;notice='Equipped';saveState();render();return;}buy(price,()=>{list.push(val);u[key]=val;},'Purchased and equipped');}
  function getRace(i){const r=events[i];return {title:r[0],route:r[1],wx:r[2],D:r[3],mode:r[4],rival:r[5],skill:r[6],car:r[7],purse:r[8],target:r[9]};}
  function races(h){
    panel(h,state.rank===events.length?'Champion · replay any race':'Career · '+Math.min(state.rank+1,events.length)+' / '+events.length);
    events.forEach((_,i)=>{const e=getRace(i),locked=i>state.rank,best=state.best[i];const name=(i===state.rank?'NEXT · ':i<state.rank?'✓ ':locked?'LOCKED · ':'')+e.title;
      h.append(row(name,ROUTE_LIST[e.route].name+' · '+e.wx+' · '+(e.D/1000).toFixed(2)+' km · '+(e.mode==='drift'?'Drift '+e.target+' pts':e.rival+' duel')+' · '+money(e.purse)+(best?' · Best '+best.time.toFixed(1)+'s / '+best.drift+' drift':''),action(locked?'Locked':'Race',()=>start(i),locked||busy)));
    });
  }
  function dealership(h){panel(h,'Car collection');cars.forEach(c=>{const owned=!!state.cars[c.id],locked=state.rank<c.rank;h.append(row(c.name,c.tag+' · '+ENGINE_NAME[c.engine]+(locked?' · Win '+c.rank+' events to unlock':''),action(owned?(state.selected===c.id?'Equipped':'Select'):locked?'Locked':money(c.cost),()=>{if(owned){state.selected=c.id;saveState();notice=c.name+' selected';render();}else buy(c.cost,()=>{state.cars[c.id]=defaultCar(c.id);state.selected=c.id;},c.name+' purchased');},locked||(!owned&&state.cash<c.cost)||state.selected===c.id)));});}
  function performance(h){panel(h,'Performance shop');const u=outfit();Object.entries(stages).forEach(([k,[label,costs,desc]])=>{const lvl=u[k],price=costs[lvl];h.append(row(label+' · Stage '+lvl,desc,action(price===undefined?'MAX':money(price),()=>buy(price,()=>u[k]++ ,label+' upgraded'),price===undefined||state.cash<price)));});}
  function styling(h){
    panel(h,'Exterior workshop');const u=outfit();
    const groups=[['paint','Paint',PAINTS],['rims','Rims',RIMS],['wing','Aero / rear extensions',WINGS],['glow','Underglow',GLOWS]];
    for(const [k,label,list] of groups){h.append(node('h3','',label));const grid=node('div','ug-parts');list.forEach(v=>{const owned=u.owned[k].includes(v.id),b=action(v.name+' · '+(u[k]===v.id?'Equipped':owned?'Fit':money(v.cost)),()=>equip(k,v.id,v.cost),u[k]===v.id||(!owned&&state.cash<v.cost));if(v.hex)b.style.borderLeft='5px solid '+v.hex;grid.append(b);});h.append(grid);}
    h.append(node('h3','','Complete design packages'));
    patterns.forEach(p=>{const owned=u.owned.design.includes(p.id);h.append(row(p.name,'Coordinated paint, wheels, aero and lighting',action(owned?'Fit':money(p.cost),()=>{const fit=()=>{for(const k of ['paint','rims','wing','glow']){u[k]=p[k];if(!u.owned[k].includes(p[k]))u.owned[k].push(p[k]);}if(!owned)u.owned.design.push(p.id);};if(owned){fit();saveState();render();}else buy(p.cost,fit,p.name+' installed');},!owned&&state.cash<p.cost)));});
  }
  function render(){if(!$('s-underground').classList.contains('active'))return;const c=selected(),u=outfit();$('ug-credit').textContent=money(state.cash);$('ug-car').textContent=c.name;$('ug-stats').textContent=c.tag+' · Engine '+u.engine+' · Grip '+u.tires+' · Turbo '+u.turbo;$('ug-notice').textContent=notice;$('ug-tabs').querySelectorAll('button').forEach(b=>{b.classList.toggle('selected',b.dataset.tab===tab);b.setAttribute('aria-pressed',String(b.dataset.tab===tab));});const h=$('ug-content');h.replaceChildren();({races,dealership,performance,styling})[tab](h);}
  function stopPreview(){epoch++;cancelAnimationFrame(raf);if(previewing){previewing=false;Sound.stop();const gl=Rush.glc();if(gl.parentElement===$('ug-preview')){$('s-rush').insertBefore(gl,$('road').nextSibling);gl.hidden=true;}}}
  async function preview(){
    const gen=++epoch;await Rush.load3D();const g=Rush.gfx();if(g?.ready)await g.ready;if(gen!==epoch||!$('s-underground').classList.contains('active'))return;
    if(!g){$('ug-load').textContent='3D preview unavailable on this device';return;}
    $('ug-load').hidden=true;const gl=Rush.glc();$('ug-preview').append(gl);gl.hidden=false;g.route('gardiner');g.weather('dusk');g.reset();previewing=true;last=0;
    const tick=t=>{if(!previewing||gen!==epoch)return;const dt=last?Math.min(.05,(t-last)/1000):0;last=t;angle+=dt*.2;const b=$('ug-preview').getBoundingClientRect();if(b.width&&b.height){if(gl.clientWidth!==Math.round(b.width)||gl.clientHeight!==Math.round(b.height))g.resize(Math.round(b.width),Math.round(b.height));g.frame({pos:4350,speed:0,playerX:0,targetX:0,nitro:0,inv:0,shake:0,traffic:[],body:BODY3D[selected().body],...look(outfit()),orbit:angle,or:7.1,oy:1.25,ly:.62,of:46},dt);}raf=requestAnimationFrame(tick);};const b=$('ug-preview').getBoundingClientRect();g.resize(Math.round(b.width),Math.round(b.height));raf=requestAnimationFrame(tick);
  }
  function open(){busy=false;show('s-underground');render();stopPreview();$('ug-load').hidden=false;$('ug-load').textContent='Loading your car…';preview().catch(()=>{$('ug-load').textContent='3D preview unavailable';});}
  async function start(i){if(busy||i>state.rank)return;busy=true;stopPreview();const r=getRace(i),u=outfit(),c=selected();if(!S.ctl.steer)S.ctl.steer='buttons';save();
    let done=false;
    const result=rr=>{if(done)return;done=true;busy=false;const finished=rr.how==='done',win=finished&&(r.mode==='drift'?(rr.drift||0)>=r.target:rr.place===1);
      const reward=finished?(win?r.purse:Math.round(r.purse*.30))+Math.min(350,Math.floor((rr.drift||0)/10)):0;
      state.cash+=reward;if(finished){state.races++;if(win)state.wins++;if(win&&i===state.rank)state.rank++;const prev=state.best[i];if(!prev||rr.time<prev.time||rr.drift>prev.drift)state.best[i]={time:Math.min(prev?.time??Infinity,rr.time),drift:Math.max(prev?.drift||0,rr.drift||0)};}notice=(win?'VICTORY':finished?'Race complete':rr.how==='unavailable'?'3D unavailable':'Race ended')+' · '+money(reward)+' earned'+(win&&i+1===state.rank&&state.rank<events.length?' · Next race unlocked':'')+(finished?' · Drift '+(rr.drift||0)+' pts':'');saveState();tab='races';navStack=['s-home'];open();};
    try{await Drive.start({kind:'race',underground:true,closed:true,driftTarget:r.target,title:r.title,route:r.route,wx:r.wx,D:r.D,seed:3001+i*124,car:c,tune:tune(u),...look(u),n2o:1+u.nitro,rivals:[{name:r.rival,car:cars[r.car],skill:r.skill,bold:.83,hex:0x346e9e,tune:{eng:Math.floor(i/3),tir:Math.floor(i/3)}}],tip:r.mode==='drift'?'HOLD DRIFT AND STEER · '+r.target+' POINTS':'BEAT '+r.rival.toUpperCase()+' TO UNLOCK THE NEXT RACE'},result);}catch{result({how:'unavailable',time:0,drift:0});}
  }
  $('ug-open').onclick=open;$('ug-home').onclick=()=>{stopPreview();navStack=['s-home'];show('s-home',false);refreshHome();};
  $('ug-tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;notice='';render();});
  $('ug-rev').onclick=()=>{Sound.configure(tune(outfit()));Sound.rev(selected().engine);};
  let ptr=null;$('ug-preview').addEventListener('pointerdown',e=>{ptr=e.clientX;$('ug-preview').setPointerCapture(e.pointerId);});$('ug-preview').addEventListener('pointermove',e=>{if(ptr===null)return;angle+=(ptr-e.clientX)*.012;ptr=e.clientX;});for(const ev of ['pointerup','pointercancel','lostpointercapture'])$('ug-preview').addEventListener(ev,()=>ptr=null);
  new MutationObserver(()=>{if(!$('s-underground').classList.contains('active'))stopPreview();}).observe($('s-underground'),{attributes:true,attributeFilter:['class']});
  const portrait=matchMedia('(orientation: portrait)');(portrait.addEventListener?portrait.addEventListener.bind(portrait,'change'):portrait.addListener.bind(portrait))(()=>{if(portrait.matches&&Drive.on&&!['pause','end'].includes(Drive._.state().st))Drive.pause();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&previewing){stopPreview();}else if(!document.hidden&&$('s-underground').classList.contains('active')&&!previewing&&!busy)preview().catch(()=>{});});
  return {open,get state(){return structuredClone(state);},getRace};
})();

// Preview opens directly to the new career, without changing production.
if(!location.hash.startsWith('#ghost=')) Underground.open();
