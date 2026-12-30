/* ------------------------------------------------------------------ Look: walk around a car before you pay for it.
   What you see comes from the car's real condition. Nothing here tells you the answer: you make the call. */
const Look=(()=>{
  const seed=c=>{ let h=7; for(const q of String(c.uid||c.id||'x')) h=(h*31+q.charCodeAt(0))%9973; return h/9973; };
  const wearOf=(cond,c)=>{ const w=v=>Math.max(0,Math.min(1,(.86-(v==null?1:v))/.55)); return { bod:w(cond.bod), tir:w(cond.tir), brk:w(cond.brk), eng:w(cond.eng), sus:w(cond.sus), seed:seed(c) }; };
  const STOP={
    all:['Walk around',{a:2.45,r:7.7,oy:1.35,ly:.60,lz:0,of:44},'Drag to spin. Pinch to get closer. Look for rust, dents and a door that does not match.'],
    tir:['Tires',{a:1.98,r:2.2,oy:.62,ly:.37,lz:1.42,of:34,lx:.80},'The wheel is turned so you can see the tread. Good tread has grooves. A smooth pale band down the middle means they are done.'],
    brk:['Brakes',{a:1.57,r:2.0,oy:.46,ly:.36,lz:1.38,of:34},'Look through the spokes. A clean disc is bright. Orange and pitted means it has been neglected.'],
    sus:['Stance',{a:0,r:6.2,oy:.85,ly:.66,lz:0,of:34},'Stand behind it. A healthy car sits level. A tired spring lets one corner drop.'],
    eng:['Exhaust',{a:.55,r:3.6,oy:.95,ly:.52,lz:-2.1,of:44},'The engine is idling. Clear is good. Blue-grey smoke means it is burning oil.'],
    cab:['Inside',null,'Sit in it. Check the dash for a warning light.'] };
  const LOCK=.62; let on=false, raf=0, last=0, c=null, own=false, cb=null, tab='all', V={...STOP.all[1]}, G={...V}, pts=new Map(), d0=0, idle=0, wear=null, spec=null;
  function open(o,done){ c=o.c; own=o.own; cb=done; spec=o; wear=wearOf(c.cond,c); $('look').hidden=false; $('look-load').hidden=false; $('look-name').textContent=o.name; tab='all'; V={...STOP.all[1],a:3.4,lx:0}; G={...STOP.all[1],lx:0}; ui();
    return Rush.load3D().then(()=>{ if($('look').hidden) return; const g=Rush.gfx(); if(!g){ $('look-load').textContent='This part needs 3D graphics, which this device does not allow.'; return; } $('look-load').hidden=true; const gl=Rush.glc(); $('look-stage').appendChild(gl); gl.hidden=false; g.route('gardiner'); g.weather('day'); g.reset(); on=true; resize(); last=performance.now(); raf=requestAnimationFrame(tick); }); }
  function tick(n){ if(!on) return; const dt=Math.max(0,Math.min(.05,(n-last)/1000)); last=n; step(dt); raf=requestAnimationFrame(tick); }
  function step(dt){ idle+=dt; const k=1-Math.exp(-dt*5.5); if(tab==='all'&&!pts.size&&idle>4) G.a+=dt*.12; for(const q in G) V[q]+=(G[q]-V[q])*k; const t=performance.now()/1000;
    const f={modelId:c.id,inspectionDetail:tab!=='all', pos:4350, speed:0, playerX:0, targetX:0, nitro:0, inv:0, shake:0, traffic:[], body:spec.body, paint:spec.paint, rims:'stock', wing:0, glow:0, dist:c.cond.bod<.5?900:0, dmg:0, wear, gas:.25, torch:tab==='tir'?.5:tab==='brk'?.2:0, steer:tab==='tir'?LOCK:0 };
    if(tab==='cab') Object.assign(f,{ cam:3, gauge:{ kmh:0, rpm:.11+.004*Math.sin(t*9)+(wear.eng>.5?.012*Math.sin(t*23):0), gear:'P', warn:c.cond.eng<.52 } }); else Object.assign(f,{ orbit:V.a, or:V.r, oy:V.oy, ly:V.ly, lz:V.lz, lx:V.lx||0, of:V.of });
    Rush.gfx().frame(f,dt); }
  function ui(){ const h=$('look-tabs'); h.innerHTML=''; for(const k in STOP){ const b=el('button',k===tab?'on':'',STOP[k][0]); if(!own&&c.call&&c.call[k]!=null) b.classList.add('done'); b.onclick=()=>go_(k); h.appendChild(b); } $('look-tip').textContent=STOP[tab][2];
    const q=$('look-call'); q.innerHTML=''; q.hidden=own||!['tir','brk','sus','eng'].includes(tab)||!!c.known[tab]; if(!q.hidden){ c.call=c.call||{}; for(const [v,t] of [[0,'Looks fine'],[1,'Looks worn']]){ const b=el('button',c.call[tab]===v?'on':'',t); b.onclick=()=>{ c.call[tab]=c.call[tab]===v?undefined:v; if(c.call[tab]===undefined) delete c.call[tab]; save(); ui(); }; q.appendChild(b); } } }
  function go_(k){ tab=k; idle=0; if(STOP[k][1]){ const n=STOP[k][1], turn=Math.round((V.a-n.a)/6.28319)*6.28319; G={lx:0,...n,a:n.a+turn}; } if(on) Rush.gfx().reset(); ui(); }
  function close(){ if($('look').hidden) return; $('look').hidden=true; cancelAnimationFrame(raf); if(on){ on=false; const gl=Rush.glc(); $('s-rush').insertBefore(gl,$('road').nextSibling); gl.hidden=true; } const f=cb; cb=null; if(f) f(); }
  function resize(){ if(!on) return; const b=$('look-stage').getBoundingClientRect(); if(b.width) Rush.gfx().resize(Math.round(b.width),Math.round(b.height)); }
  { const s=$('look-stage'), cl=(v,a,b)=>Math.max(a,Math.min(b,v)); const dist=()=>{ const q=[...pts.values()]; return Math.hypot(q[0].x-q[1].x,q[0].y-q[1].y); };
    s.addEventListener('pointerdown',e=>{ pts.set(e.pointerId,{x:e.clientX,y:e.clientY}); try{ s.setPointerCapture(e.pointerId); }catch(_){} if(pts.size===2) d0=dist(); });
    s.addEventListener('pointermove',e=>{ const q=pts.get(e.pointerId); if(!q) return; const dx=e.clientX-q.x, dy=e.clientY-q.y; q.x=e.clientX; q.y=e.clientY; idle=0; if(pts.size===2){ const d=dist(); G.r=cl(G.r*d0/Math.max(20,d),1.7,8.5); d0=d; } else { G.a-=dx*.010; G.oy=cl(G.oy+dy*.007,.28,2.6); } });
    const u=e=>{ pts.delete(e.pointerId); }; s.addEventListener('pointerup',u); s.addEventListener('pointercancel',u); s.addEventListener('wheel',e=>{ e.preventDefault(); idle=0; G.r=cl(G.r*(1+Math.sign(e.deltaY)*.08),1.7,8.5); },{passive:false}); $('look-x').onclick=close; window.addEventListener('resize',resize); }
  return { open, close, wearOf, get on(){ return on; }, _:{ step, go:go_, V:()=>V, snap(){ Object.assign(V,G); }, stop(){ cancelAnimationFrame(raf); } } };
})();
