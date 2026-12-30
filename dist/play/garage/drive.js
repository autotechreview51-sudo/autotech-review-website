/* AutoTech Garage — Drive: real steering, pedals, gears, grip and damage. Used by the career for test drives, deliveries and races.
   Units are metres, seconds and radians. x is metres right of the centre of our three lanes. */
'use strict';
const Drive = (() => {
  const LANE=3.6, WX_GRIP={day:1,dusk:.90,storm:.74,snow:.56,fog:.86,sunrise:1,night:1}, WALL=5.55;
  const BODY={ coupe:{a:4.9,v:252,mu:1.03,br:10.6}, sedan:{a:3.8,v:218,mu:.92,br:9.7}, wagon:{a:3.8,v:215,mu:.91,br:9.6}, hatch:{a:4.1,v:216,mu:.95,br:9.9}, suv:{a:3.5,v:202,mu:.84,br:9.3}, truck:{a:3.6,v:190,mu:.78,br:8.8}, van:{a:3.0,v:182,mu:.78,br:8.8} };
  const curv=s=>window.R3D?window.R3D.curvature(s):0;
  let rnd=Math.random;

  /* what a car can do, from its class, its health (0-1) and its stage parts */
  function spec(car,cond={},tune={}){ const b=BODY[car.body]||BODY.sedan, t=(TIER[car.price]||1)-1, ev=engineOf(car)==='ev', c={eng:1,brk:1,tir:1,sus:1,bod:1,...cond}, u={eng:0,brk:0,tir:0,...tune};
    const a=b.a*(1+.075*t)*(ev?1.15:1)*(.66+.34*c.eng)*(1+.085*u.eng)*(1+.11*(u.turbo||0)), v=b.v*(1+.030*t)*(.84+.16*c.eng)*(1+.022*u.eng)*(1+.025*(u.turbo||0))/3.6;
    return { a, v, mu:b.mu*(1+.018*t)*(.76+.24*c.tir)*(1+.045*u.tir)*(1+.025*(u.suspension||0)), br:b.br*(.56+.44*c.brk)*(1+.05*u.brk), pull:(1-c.sus)*.030, loose:(1-c.sus), ev, body:BODY3D[car.body]||'sedan', engine:engineOf(car), wide:SIZE[BODY3D[car.body]||'sedan'][1], len:SIZE[BODY3D[car.body]||'sedan'][0]/100, misfire:c.eng<.55?(.55-c.eng):0 }; }
  const TOP=[0,.215,.36,.52,.69,.86,1.04], KG=[1,1,.80,.63,.50,.41,.34];
  const torque=r=>r<.06?.42:.50+.50*Math.sin(Math.PI*Math.pow(clamp(r,0,1),.85)*.82+.12);
  /* forward pull at speed v in gear g with full throttle */
  function pull(sp,v,g){ if(sp.ev) return Math.min(sp.a*1.08,sp.a*1.08*.40*sp.v/Math.max(v,1)); const r=v/(TOP[g]*sp.v); if(r>1.0) return -1.4; return sp.a*KG[g]*torque(r); }
  const drag=(sp,v)=>.12+(sp.ev?sp.a*.40:sp.a*KG[6]*torque(.96))*Math.pow(v/sp.v,2);
  /* the fastest a car can take the road that is coming, looking far enough ahead to brake for it */
  function safe(sp,s,v,grip,bold=1){ let best=99; for(let d=0;d<220;d+=11){ const k=Math.abs(curv(s+d)); if(k<.0004) continue; const vc=Math.sqrt(sp.mu*9.81*grip*.93*bold/k), dec=sp.br*grip*.62; best=Math.min(best,Math.sqrt(vc*vc+2*dec*d)); } return best; }

  /* --------------------------------------------------------- state */
  let on=false, raf=0, last=0, ev=null, sp=null, P=null, traffic=[], rivals=[], st='idle', T=0, cd=0, dmg=0, nextZ=0, acc=0, done=null, wx='dusk', grip=1, shake=0, msgT=0, checks={}, spd=0, hands=0, best=0, shot=0, rec={};
  const inp={ steer:0, raw:0, gas:0, brake:0 }, job={ meter:0, n2o:0, boost:0 }, ctl=()=>S.ctl;
  const blankP=()=>({ s:0, x:LANE, v:0, h:0, r:0, g:1, sh:0, slide:0, lat:0, rpm:.2, st:0 });

  /* --------------------------------------------------------- one step of physics, shared by the player and the par-time driver */
  // Local velocities are m/s. h is the travel direction relative to
  // the asphalt tangent. drift is the angle from travel to the nose.
  function corner(p,sp,u,dt,grip,ax,hb){
    const v=p.v, mu=sp.mu*9.81*grip;
    const hatch=sp.body==='hatch',coupe=sp.body==='gt';
    const setup=ev.tune||{},length=hatch?2.54:coupe?2.63:2.86;
    const sense=[.78,1,1.26][ctl().response??1]||1;
    const demand=u.steer;
    const back=Math.abs(demand)<Math.abs(p.st)||p.st*demand<0;
    p.st+=(demand-p.st)*(1-Math.exp(-dt*(back?35:21)*sense*(1+.04*(setup.suspension||0))));
    const transfer=clamp(-ax/9.81*(hatch?.176:coupe?.143:.16),-.12,.16);
    p.load=((p.load||0)-transfer)*Math.exp(-dt*10)+transfer;
    const front=clamp((hatch?.6:coupe?.46:.53)+p.load,.34,.73);
    const rear=1-front,braking=Math.max(0,-ax),thrust=Math.max(0,ax);
    const circle=n=>Math.sqrt(Math.max(.13,1-n*n));
    const frontCap=mu*front*circle((.64*braking+thrust*(hatch?.85:.23))/(mu*front));
    const rearCap=mu*rear*circle((.36*braking+thrust*(hatch?.15:.77))/(mu*rear));
    const steerMax=Math.min(.55,Math.atan(length*mu*1.28/Math.max(v*v,18)));
    p.wheel=steerMax*p.st;
    const lateral=Math.tan(p.wheel)*v*v/length;
    // Load on the outside tire reduces combined grip. Suspension upgrades
    // shorten the transient without rotating the car toward the road.
    const lateralLoad=clamp((p.lat||0)/mu,-1,1);
    const rollGoal=lateralLoad*(hatch?.066:coupe?.046:.057)/(1+.1*(setup.suspension||0));
    const hz=12+1.25*(setup.suspension||0);
    p.rollV=(p.rollV||0)+(hz*hz*(rollGoal-(p.roll||0))-1.58*hz*(p.rollV||0))*dt;
    p.roll=(p.roll||0)+p.rollV*dt;
    const rearLoss=hb?.73:Math.min(.24,(p.load>0?p.load*.58:0)+Math.abs(p.drift||0)*.47);
    const goal=(1-Math.abs(p.roll)*.55)*(clamp(lateral*front,-frontCap,frontCap)+clamp(lateral*rear,-rearCap*(1-rearLoss),rearCap*(1-rearLoss)));
    const surplus=Math.max(0,Math.abs(lateral)-Math.abs(goal))/mu;
    const slide=clamp((hb?.62:0)+surplus*1.9+Math.abs(p.drift||0)*1.2,0,1);
    p.slide+=(slide-p.slide)*(1-Math.exp(-dt*12));
    const old=p.drift||0, unwind=old*p.st<0;
    const angle=(hb?.47:surplus*(coupe?.19:.11))*p.st*clamp((v-5)/10,0,1);
    p.drift=old+(angle-old)*(1-Math.exp(-dt*(unwind?10:hb?6.6:4.9)));
    // Rear breakaway reduces grip. Catching the slide requires countersteer.
    const target=clamp(goal+p.drift*mu*(hb?.32:.72),-mu,mu)/Math.max(v,1);
    const response=(hatch?18:coupe?16:14)*(1+.045*(setup.suspension||0));
    p.r+=(target-p.r)*(1-Math.exp(-dt*(p.r*target<=0?response*1.45:response)));
    p.lat=p.r*v;
    p.v=Math.max(0,p.v-dt*(Math.abs(p.drift)*3.1+surplus*1.3));
    // Chassis pitch and camera inertia are presentation only.
    p.cameraH=(p.cameraH||0)+(p.h+.26*p.drift+clamp(p.r*.10,-.045,.045)-(p.cameraH||0))*(1-Math.exp(-dt*11));
    p.cameraY=(p.cameraY||0)+(clamp(p.ax,-11,7)*.0016-(p.cameraY||0))*(1-Math.exp(-dt*7));
    const k=curv(p.s),ds=p.v*Math.cos(p.h)*dt/(1-k*p.x);
    p.h=clamp(p.h+(p.r+sp.pull*clamp(p.v/14,0,1)*.35)*dt-curv(p.s+ds*.5)*ds,-1.15,1.15);
    p.x+=p.v*Math.sin(p.h)*dt;
    p.s+=ds;
  }
  function step(p,sp,u,dt,grip,assist=true){ const wasG=p.g; const mu=sp.mu*9.81*grip;
    let ax=0; p.sh=Math.max(0,p.sh-dt); if(!sp.ev){ const r=p.v/(TOP[p.g]*sp.v); if(u.auto!==false){ if(r>.94&&p.g<6&&u.gas>.05){ p.g++; p.sh=.10; } else if(p.g>1&&(r<.40||u.gas>.9&&r<.52&&p.v/(TOP[p.g-1]*sp.v)<.88)){ p.g--; p.sh=.10; } } p.rpm=clamp(p.v/(TOP[p.g]*sp.v),.10,1.02); } else p.rpm=p.v/sp.v;
    const mis=sp.misfire&&Math.sin(p.s*.9+Math.sin(p.s*.31)*3)>1-sp.misfire*1.8?.25:1;
    { const f=pull(sp,p.v,p.g)*(ev?.underground?1+.31*Math.max(0,1-p.v/25):1); ax+=f<0?f:f*u.gas*mis*(p.sh>0&&!sp.ev?.55:1); }
    if(u.gas<.05&&p.v>2) ax-=sp.ev?1.3:.55+.7*p.rpm;
    const hb=u.hb&&p.v>8; if(hb) ax-=ev?.underground?5.2:3.4;
    ax-=drag(sp,p.v); const bk=u.brake*sp.br*grip; ax=Math.min(ax,mu*.72); ax-=bk; const long=Math.min(.96,Math.abs(ax)/mu); if(p.v<.4&&ax<0&&u.brake>0) { p.v=0; ax=0; }
    p.v=Math.max(0,p.v+ax*dt); p.ax=ax;
    if((ev?.underground||ev?.kind==='police'||ctl().assist===false)&&p===P){corner(p,sp,u,dt,grip,ax,hb);return p.g!==wasG;}
    const k=curv(p.s), v=Math.max(p.v,.5), lim=mu*Math.sqrt(Math.max(.12,1-long*long*.85)), rmax=Math.min(.62,1.22*mu/v);
    p.st+=(u.steer-p.st)*Math.min(1,dt*(11-Math.min(4,p.v*.09)));
    let want=p.st*rmax+sp.pull*Math.min(1,p.v/14)*(p.v>3?1:0);
    /* lane assist on: your thumb chooses how fast you move across; let go and the car runs straight with the road */
    if(assist&&!hb){ const aim=p.st*Math.min(.42,Math.atan(6.2/Math.max(v,6))), cap=Math.min(.62,lim*.8/v); want=k*p.v+clamp((aim-p.h)*4.2,-cap,cap)+sp.pull*.35*Math.min(1,p.v/14)*(p.v>3?1:0); } if(sp.loose>.45) want+=Math.sin(p.s*.35)*.010*sp.loose;
    if(p.v<1) want*=p.v; if(hb) want*=1.3;
    const need=want*p.v, over=Math.abs(need)-lim; const slide=Math.max(over>0?Math.min(1,over/(lim*.35)):0,hb?.55+.45*Math.min(1,Math.abs(p.st)*2):0); p.slide+=(slide-p.slide)*Math.min(1,dt*7); if(over>0){ want=Math.sign(want)*lim/v*(1-.10*p.slide); p.v-=p.slide*3.2*dt; }
    p.r+=(want-p.r)*Math.min(1,dt*8.5); p.lat=p.r*p.v; p.h+=(p.r-k*p.v)*dt; p.h=clamp(p.h,-.5,.5); /* the tail steps out and is caught again: visual slip angle */
    const out=clamp(p.st*(hb?.42:p.slide*.16),-.42,.42); p.drift=(p.drift||0)+(out-(p.drift||0))*Math.min(1,dt*(hb?5:3.2)); p.s+=p.v*Math.cos(p.h)*dt; p.x+=p.v*Math.sin(p.h)*dt;
    return p.g!==wasG; }

  /* a decent driver's time over a distance with no traffic: the target times come from this, not from a guess */
  function par(sp,D,route,wx_){ const g=WX_GRIP[wx_]||.9, p=blankP(); p.x=0; let t=0; while(p.s<D&&t<400){ const vs=Math.min(safe(sp,p.s,p.v,g,.80),sp.v*.97); step(p,sp,{ steer:clamp(-p.x*.12,-.4,.4), gas:p.v<vs?1:0, brake:p.v>vs+1.5?.7:0 },.05,g); p.x=clamp(p.x,-5,5); t+=.05; } return t; }

  /* --------------------------------------------------------- traffic and rivals */
  const KINDS=['sedan','sedan','suv','suv','suv','truck','hatch','van','taxi','bus','semi'];
  function feed(){ if(ev.closed)return; while(nextZ<P.s+380&&traffic.length<26){ const a=rnd(),b=rnd(),c=rnd(),d=rnd(); const lane=Math.floor(a*3)-1; traffic.push({ s:nextZ, x:lane*LANE, tx:lane*LANE, v:18+c*7.5-(lane>0?2:0)+(lane<0?2:0), body:KINDS[Math.floor(b*KINDS.length)], col:Math.floor(d*8), yaw:0, bt:0, blink:0, think:4+rnd()*9 }); nextZ+=(ev.gap||70)*(.55+.9*rnd()); } if(nextZ<P.s+330) nextZ=P.s+330; traffic=traffic.filter(t=>t.s>P.s-70); }
  const L=t=>SIZE[t.body][0]/100, W=t=>SIZE[t.body][1];
  function flow(dt){ for(const t of traffic){ t.brake=Math.max(0,(t.brake||0)-dt*1.6); if(t.hit){ t.hit-=dt; t.v=Math.max(0,t.v-7*dt); t.x=clamp(t.x+t.push*dt,-5.3,5.3); t.push*=1-dt*2; t.yaw+=t.spin*dt; t.spin*=1-dt*2; t.s+=t.v*dt; continue; }
      const a=traffic.find(o=>o!==t&&o.s>t.s&&o.s-t.s<L(t)+L(o)+6+t.v*.7&&Math.abs(o.x-t.x)<1.7); if(a&&a.v<t.v){ t.v=Math.max(a.v-.5,t.v-5*dt); t.brake=1; } else if(!a) t.v+=((t.v0??(t.v0=t.v))-t.v)*dt*.4;
      t.think-=dt; if(t.think<0&&!t.blink){ t.think=7+rnd()*10; const d=t.x<-1?1:t.x>1?-1:rnd()<.5?-1:1; t.blink=d; t.bt=1.4; }
      if(t.blink){ if(t.bt>0){ t.bt-=dt; if(t.bt<=0){ const to=clamp(Math.round(t.x/LANE)+t.blink,-1,1)*LANE, ok=[...traffic,...rivals,{s:P.s,x:P.x,body:sp.body}].every(o=>o===t||Math.abs(o.x-to)>1.9||Math.abs(o.s-t.s)>L(t)+(SIZE[o.body][0]/100)+(o.s<t.s?16:6)); if(ok) t.tx=to; else t.blink=0; } } else if(Math.abs(t.tx-t.x)<.03){ t.x=t.tx; t.blink=0; t.yaw=0; } }
      const d=t.tx-t.x; if(Math.abs(d)>.02){ const m=clamp(d,-1.5*dt,1.5*dt); t.x+=m; t.yaw=clamp(d*.04,-.05,.05); } t.s+=t.v*dt; } }
  // Damp street, with a gradual transition at the sheltered concrete aprons.
  function surfaceGrip(s){
    if(ev.route!=='harbourGT') return grip;
    const [start,len,repeat]=window.ATR_TRACKS.harbourGT.tun;
    const z=(s-start)%repeat;
    return .86+.13*clamp(Math.min(z,len-z)/14,0,1);
  }
  function race(dt){ for(const r of rivals){ if(r.fin) { r.v=Math.max(12,r.v-6*dt); r.s+=r.v*dt; continue; } const gap=r.s-P.s, band=clamp(-gap*.00035,-.05,.055), vs=Math.min(safe(r.sp,r.s,r.v,surfaceGrip(r.s),r.bold),r.sp.v*.985)*(1+band)*r.skill;
      /* pick the lane with the most room */ const room=l=>{ let m=260; for(const o of [...traffic,...rivals.filter(q=>q!==r),{s:P.s,x:P.x,v:P.v,body:sp.body}]){ const ds=o.s-r.s; if(Math.abs(o.x-l*LANE)<2.0&&ds>-(L(o)+r.sp.len+1)&&ds<m) m=ds<L(o)+r.sp.len+1?0:ds; } return m; }; r.re-=dt; if(r.re<0){ r.re=.35; const c=Math.round(r.tx/LANE); let b=c,bs=room(c)+(room(c)>60?34:0); for(const l of [c-1,c+1]) if(Math.abs(l)<2){ const q=room(l); if(q>bs&&q>14){ b=l; bs=q; } } r.tx=b*LANE; }
      const ah=[...traffic,...rivals.filter(q=>q!==r),{s:P.s,x:P.x,v:P.v,body:sp.body}].filter(o=>o.s>r.s&&Math.abs(o.x-r.x)<1.95).sort((a,b)=>a.s-b.s)[0]; let lim=r.role==='hunter'&&gap<-45?Math.min(vs*1.12,r.sp.v):vs; if(ah){ const free=ah.s-r.s-L(ah)-r.sp.len; lim=Math.min(lim,Math.sqrt(Math.max(0,ah.v*ah.v+2*6.5*Math.max(0,free-2)))); if(free<1.2) lim=Math.min(lim,ah.v-1); }
      if(r.v<lim){ if(!r.sp.ev){ while(r.g<6&&r.v>TOP[r.g]*r.sp.v*.94) r.g++; while(r.g>1&&r.v<TOP[r.g-1]*r.sp.v*.8) r.g--; } r.v=Math.min(lim,r.v+(pull(r.sp,r.v,r.g)*.96*(ev.underground?1+.30*Math.max(0,1-r.v/25):1)-drag(r.sp,r.v))*dt); r.brake=0; } else { r.v=Math.max(lim,r.v-r.sp.br*surfaceGrip(r.s)*.85*dt); r.brake=r.v>lim+1?1:Math.max(0,(r.brake||0)-dt*4); }
      if(r.role==='hunter'){ r.aim=(r.aim||0)-dt; if(r.aim<0){ r.aim=1.1; r.tx=clamp(Math.round(P.x/LANE),-1,1)*LANE; } if(gap<-60) r.v=Math.min(r.sp.v*1.06,r.v+Math.min(5,-gap*.06)*dt); }
      if(ev.underground){
        // Start wide then cut to the inside. Leave room for overtakes and
        // avoid merging through a car that is already alongside.
        const apex=clamp(curv(r.s+9)*175-curv(r.s+65)*86,-2.65,2.65);
        const busy=rivals.some(o=>o!==r&&Math.abs(o.s-r.s)<14)||Math.abs(P.s-r.s)<14;
        const aim=busy?r.tx:clamp(apex+r.tx*.22,-4,4);
        const vx=r.vx||0,command=clamp((aim-r.x)*1.65,-3.9,3.9);
        r.vx=vx+clamp(command-vx,-7*dt,7*dt);
        let nx=r.x+r.vx*dt;
        for(const o of rivals)if(o!==r&&Math.abs(o.s-r.s)<o.sp.len+r.sp.len+.7&&Math.abs(o.x-nx)<2.23&&Math.abs(o.x-nx)<Math.abs(o.x-r.x)){nx=r.x;r.vx=0;}
        r.x=nx;r.yaw=clamp(Math.atan2(r.vx,Math.max(6,r.v)),-.17,.17);r.v=Math.max(0,r.v);
      }else{const d=r.tx-r.x, m=clamp(d,-3.4*dt,3.4*dt);r.x+=m;r.yaw=clamp(d*.05,-.07,.07);}
      r.s+=r.v*dt; if(r.s>=ev.D&&!r.fin&&!r.role){ r.fin=T; } } }

  /* --------------------------------------------------------- contact */
  function harm(n,why){ if(n<=0) return; dmg=Math.min(100,dmg+n); rec.hits=(rec.hits||0)+(n>2?1:0); if(n>1.5){ shake=Math.min(10,3+n*.5); say(n>14?'HEAVY CONTACT':why,'bad'); { const g=[...(navigator.getGamepads?navigator.getGamepads():[])].find(q=>q&&q.vibrationActuator); if(g&&n>2) g.vibrationActuator.playEffect('dual-rumble',{duration:140,strongMagnitude:Math.min(1,n/15),weakMagnitude:.5}).catch(()=>{}); }
      if(navigator.vibrate&&n>2) try{ navigator.vibrate(Math.min(120,20+n*5)); }catch(e){} } if(dmg>=100&&st==='run') finish('wreck'); }
  const near_=[];
  function touch_(){ if(Math.abs(P.x)>WALL){ const s=Math.sign(P.x), into=Math.max(0,P.v*Math.sin(P.h)*s); P.x=s*WALL; if(ev.underground){P.r*=.18;P.drift=(P.drift||0)*.39;} if(into>.35){ const n=ev.underground?Math.min(48,into*into*.28+into*.6):into*into*1.15+into*.9; Sound[n>8?'hit':'scrape'](); const g=Rush.gfx(); if(g) g.hit(P.s,P.x); harm(n,'BARRIER'); P.v*=1-Math.min(.45,into*.05); P.h=-s*Math.min(.10,into*.011); } else { P.h*=s*P.h>0?.2:1; } P.v=Math.max(0,P.v-(ev.underground?Math.max(2,P.v*.2)/120:2.2/60)); if(P.v>12&&(rec.sc=(rec.sc||0)+1)%22===0) { Sound.scrape(); harm(.5,'BARRIER'); } }
    near_.length=0; for(const o of traffic) near_.push(o); for(const o of rivals) near_.push(o); if(pc&&!pc.turn){ for(const o of pc.cops) near_.push(o); for(const o of pc.blocks) near_.push(o); }
    for(const o of near_){ if(o.fin) continue; const ol=o.hl||(o.sp?o.sp.len:L(o)), ow=o.hw||(o.sp?o.sp.wide:W(o)), dz=o.s-P.s, dx=o.x-P.x, oz=ol+sp.len-.15-Math.abs(dz), ox=ow+sp.wide-.12-Math.abs(dx); if(oz<=0||ox<=0||o.cool>T) continue; if(o.role&&st==='run') job.meter=Math.min(1,job.meter+(o.role==='target'?.09:.07)); o.cool=T+(o.cop?1.3:.55); const s=dx>=0?1:-1, big=ol>5; const g=Rush.gfx(); if(g) g.hit(P.s,P.x);
      if(o.cop){ const dv=dz>0?P.v-o.v:o.v-P.v;
        if(o.block){ if(ox<.5&&oz>.5){ P.x-=s*ox; P.h=-s*.02; Sound.scrape(); harm(6,'ROADBLOCK'); P.v*=.9; } else if(dz>0&&P.v>0){ harm(Math.min(24,P.v*.8),'ROADBLOCK'); Sound.hit(); P.s=o.s-ol-sp.len-.05; P.v*=.3; o.x+=s*1.6; o.yaw+=s*.35; } }
        else if(ox<.55&&oz>.5){ P.x-=s*ox*.7; P.h=-s*.03; P.r=0; o.x=clamp(o.x+s*ox*.6,-5.3,5.3); o.ram=0; o.rc=Math.max(o.rc,3); o.x=clamp(o.x+s*.5,-5.3,5.3); Sound.scrape(); harm(o.heavy?4:2.5,o.heavy?'SUV RAM':'RAMMED'); P.v*=.95; pc.heat+=.1; }
        else { if(dv<=0) continue; if(dz>0){ P.v=o.v+dv*.35; o.v+=dv*.4; P.s=Math.min(P.s,o.s-ol-sp.len); o.stun=dv>7?2.2:.5; harm(Math.min(22,dv*.8),'POLICE HIT'); } else { P.v+=dv*.35; o.v-=dv*.8; o.ram=0; P.h+=(rnd()-.5)*.06; harm(Math.min(9,dv*.6+2),'RAMMED'); o.rc=Math.max(o.rc,3); o.v=Math.max(0,o.v-3); } if(dv>4) Sound.hit(); else Sound.scrape(); pc.heat+=.15; }
        continue; }
      if(ox<.55&&oz>.5){ const side=Math.abs(P.v*Math.sin(P.h))+1.2; P.x-=s*ox*.7; P.h=-s*.02; P.r=0; if(o.sp){ o.x=clamp(o.x+s*ox*.6,-5.3,5.3); } else { o.hit=big?0:1.4; o.push=s*1.8; o.spin=s*.35; } Sound.scrape(); harm(2.5+side*1.4,'SIDESWIPE'); P.v*=.965; }
      else { const dv=dz>0?P.v-o.v:o.v-P.v; if(dv<=0) continue; if(dz>0){ const m=big?.12:.42; const v1=P.v; P.v=o.v+dv*(big?-.02:.16); o.v+=dv*m; P.s=Math.min(P.s,o.s-ol-sp.len); if(!o.sp){ o.hit=2; o.push=s*(big?0:1.6); o.spin=s*(big?0:.8)*Math.min(1,dv/12); } } else { P.v+=dv*.3; o.v-=dv*.6; } if(dv>4) Sound.hit(); else Sound.scrape(); harm(ev.underground?Math.min(32,dv*dv*.065+dv*.25):dv*dv*.105*(big?1.35:1)+dv*.35,dz>0?'REAR IMPACT':'HIT FROM BEHIND'); } } }

  /* --------------------------------------------------------- the test drive: feel out the four systems */
  const CHECK={ eng:['ENGINE','Full gas for four seconds'], brk:['BRAKES','Brake hard from 90 km/h'], sus:['SUSPENSION','Hands off above 70 km/h'], tir:['TIRES','Change lanes hard above 80 km/h'] };
  function testing(dt){ const k=P.v*3.6, c=checks; if(!c.eng&&inp.gas>.9&&k>12){ c._e=(c._e||0)+dt; if(c._e>4) tick('eng'); } else c._e=0; if(!c.brk){ if(inp.brake>.6&&(c._b||k>88)){ if(!c._b) c._b=k; if(k<c._b-42) tick('brk'); } else c._b=0; } if(!c.sus&&Math.abs(inp.steer)<.04&&k>70){ c._s=(c._s||0)+dt; if(c._s>3.2) tick('sus'); } else c._s=0; if(!c.tir&&k>78&&Math.abs(P.lat)>sp.mu*9.81*grip*.52){ c._t=(c._t||0)+dt; if(c._t>.35) tick('tir'); } if(['eng','brk','sus','tir'].every(q=>c[q])&&!c.all){ c.all=true; say('ALL FOUR CHECKED. PULL OVER ANY TIME','good',3); } }
  /* chase: stay on them until they give up. escape: do not let them sit on you. */
  function mission(dt){ const r=rivals[0]; if(!r) return; const gap=r.s-P.s;
    if(ev.kind==='chase'){ const near=gap>-8&&gap<38; job.meter=clamp(job.meter+dt*(near?.045+.05*(1-clamp(gap/38,0,1)):gap>75||gap<-30?-.05:0),0,1); if(job.meter>=1) finish('caught'); else if(gap>260||gap<-160) finish('lost'); else if(P.s>=ev.D) finish('lost'); }
    else { const near=Math.abs(gap)<16; job.meter=clamp(job.meter+dt*(near?.085:-.055),0,1); if(job.meter>=1) finish('busted'); } }
  function boost(){ if(st!=='run'||job.n2o<1||job.boost>0) return; job.n2o--; job.boost=2.6+(ev.tune?.nitro||0)*.35;Sound.nitro(); say('NITROUS','good',.8); Sound.shift(); }
  function tick(k){ checks[k]=true; const h=ev.cond[k]; const w={ eng:['Engine pulls clean','Engine is a little flat','Engine misfires under load'], brk:['Brakes bite hard','Brakes are worn','Brakes fade. They need work'], sus:['Tracks straight','Pulls slightly','Wanders and pulls to one side'], tir:['Plenty of grip','Tires are half gone','Tires let go early'] }[k]; Sound.tick(h>.8?784:h>.45?587:392); say(w[h>.8?0:h>.45?1:2],h>.8?'good':h>.45?'':'bad',2.6); marks(); }

  /* --------------------------------------------------------- loop */
  const STEP=1/120; let lag=0;
  const movers=f=>{ for(const o of traffic) f(o); for(const o of rivals) f(o); if(pc){ for(const o of pc.cops) f(o); } };
  const keep=o=>{ o._s=o.s; o._x=o.x; };
  const mix=(prev,cur,a)=>prev===undefined||Math.abs(cur-prev)>3?cur:prev+(cur-prev)*a; /* a jump of metres is a placement, not motion */
  // Adapt software rendering to the measured cost. Keep the 120 Hz physics clock
  // independent of compositor throttling on devices without acceleration.
  let softTimer=0,frameCost=14;
  function stopFrame(){cancelAnimationFrame(raf);clearTimeout(softTimer);raf=softTimer=0;}
  function scheduleFrame(){
    if(Rush.gfx()?.lite){
      const cost=performance.now()-last;
      frameCost+=.095*(Math.min(45,cost)-frameCost);
      const budget=st==='pause'?65:frameCost<11?16.67:frameCost<18?22:33;
      softTimer=setTimeout(()=>tickF(performance.now()),Math.max(4,budget-cost));
    }else raf=requestAnimationFrame(tickF);
  }
  function tickF(now){ if(!on) return; const ms=now-last, dt=clamp(ms/1000,0,ev.underground?.125:.05); last=now; const g=Rush.gfx(); if(g) g.measure(ms); if(st==='pause'){
      const gp=[...(navigator.getGamepads?navigator.getGamepads():[])].find(q=>q&&q.connected);
      const down=(gp?.buttons[9]?.value||0)>.5;
      if(down&&!pad.was[9])pause();
      pad.was[9]=down;
    }else{ lag+=dt; while(lag>=STEP&&on){ keep(P); P._h=P.h+(P.drift||0); movers(keep); sim(STEP); lag-=STEP; } if(on) draw(dt,lag/STEP); } if(on) scheduleFrame(); }
  function sim(dt){ if(!Number.isFinite(P.v+P.s+P.x+P.h+P.r)){ P.v=0; P.h=0; P.r=0; P.x=0; if(!Number.isFinite(P.s)) P.s=2; }
    if(st==='count'){ const a=Math.ceil(cd); cd-=dt; if(Math.ceil(cd)!==a&&cd>0) { Sound.tick(520); say(String(Math.ceil(cd)),'',1); } if(cd<=0){ st='run'; say('GO','good',.8); Sound.tick(880); } }
    keys(dt); const live=st==='run'; if(live) T+=dt; const u=st==='run'?{ steer:inp.steer, gas:inp.gas, brake:inp.brake, hb:!!(held[' ']||held._x||pad.hb), auto:ctl().gear!=='manual' }:st==='end'?{ steer:0, gas:0, brake:ev.kind==='race'?.35:.55, auto:true }:{ steer:0, gas:0, brake:1, auto:true };
    const gearWas=P.g;
    if(step(P,sp,u,dt,surfaceGrip(P.s),!ev.underground&&ctl().assist!==false)) Sound.shift(P.g<gearWas);
    if(live&&P.v>10&&ev.underground){
      const kerb=Math.abs(P.x)>5.1,mark=Math.floor(P.s/(kerb?4:42));
      if(rec.joint!==mark&&rec.joint!==undefined&&(kerb||inTunnel(ev.route,P.s)))Sound.joint(P.v*3.6);
      rec.joint=mark;
    } if(ctl().gear==='auto'&&P.v<.2) P.g=1; feed(); flow(dt); if(st!=='count') race(dt); if(st!=='count') touch_(); if(live&&ev.kind==='test') testing(dt); if(live&&street) streets(dt); if(live&&pc) chase(dt); if(st!=='count') for(const o of [...traffic,...rivals]){ const ah=o.s>P.s; if(o.wasAhead&&!ah&&P.v>12){ const dx=o.x-P.x; if(ev.underground&&live&&!o.pass&&(o.sp||ev.tour)&&T>3&&Math.abs(dx)<4.3&&Math.abs(dx)>1.9&&!(o.cool>T-1)){
        o.pass=true;rec.passes=(rec.passes||0)+1;
        if(rec.passes%2===0){job.n2o++;say('CLEAN PASS  +1 NITRO','good',1);}
        else say('CLEAN PASS  1 / 2','good',.7);
      } if(Math.abs(dx)<8) Sound.whoosh(clamp(dx/6,-.9,.9),Math.abs(dx)<3,o.body==='truck'||o.body==='bus'||o.body==='semi',P.v*3.6); } o.wasAhead=ah; } if(live&&(ev.kind==='chase'||ev.kind==='escape')) mission(dt); if(job.boost>0&&live){ job.boost-=dt; P.v=Math.min(sp.v*1.14,P.v+sp.a*.75*dt*(1-u.brake)); }
    if(live){ if((P.drift||0)*(P.drift||0)>.02&&P.v>10){ if(!job.drift)job.base=rec.drift||0;job.drift=(job.drift||0)+dt; if(ev.underground) rec.drift=(rec.drift||0)+dt*P.v*Math.abs(P.drift)*9; } else { if((job.drift||0)>.9) say('DRIFT '+Math.round(ev.underground?rec.drift-job.base:job.drift*P.v*4),'good',1.1); job.drift=0; } }
    shake=Math.max(0,shake-dt*13); if(msgT>0){ msgT-=dt; if(msgT<=0) $('d-msg').className=''; }
    if(live&&ev.keyRun){
      rec.splits??=[];
      if(rec.splits.length<2 && P.s>=ev.D*(rec.splits.length+1)/3){
        const j=rec.splits.length;rec.splits.push(T);const gap=Number.isFinite(ev.benchmark?.[j])?T-ev.benchmark[j]:null;
        rec.splitText='S'+(j+1)+'   '+(gap===null?T.toFixed(2)+' s':(gap<0?'−':'+')+Math.abs(gap).toFixed(2)+' s');
        rec.splitUntil=T+2.6;rec.ahead=gap===null||gap<0;
        Sound.tick(rec.ahead?890:490)
      }
    }
    if(live&&(ev.solo||ev.keyRun)){
      rec.samples??=[];
      if(rec.samples.length<=Math.floor(T*8)*2)rec.samples.push(Math.round(P.s*10),Math.round(P.x*100));
    }
    if(live){ rec.top=Math.max(rec.top||0,P.v); if(ev.D&&P.s>=ev.D&&ev.kind!=='chase') finish('done'); else if(ev.limit&&T>ev.limit) finish('late'); }
    if(st==='end'){ shot-=dt; if(shot<=0) close_(); }
    Sound.update(P.v*3.6,job.boost>0,({day:.2,dusk:.9,storm:1.3,snow:.35,fog:.7,sunrise:.3,night:.2})[wx]||.6,({dusk:.4,storm:1.6})[wx]||0,1,{ rpm:sp.ev?P.rpm*12000:clamp(P.rpm*(1-(P.sh>0?.12:0)),.12,1.02)*Sound.redline()+(st==='count'?inp.gas*2600:0), thr:P.sh>0?.1:u.gas, slide:Math.max(P.slide,u.brake>.85&&P.v>14?.35:0), brake:u.brake>.2, tun:inTunnel(ev.route,P.s), pop:u.gas<.05&&P.rpm>.72 }); }
  const pool=[], tr=[]; let used=0;
  function put(s_,x,body,col,yaw,v,brake,blink){ const o=pool[used]||(pool[used]={}); used++; o.modelId=null;o.patrol=false;o.slot=null;o.z=s_*100; o.x=x/5.8; o.body=body; o.col=col; o.yaw=yaw; o.sp=v*100; o.brake=brake; o.blink=blink; tr.push(o); }
  function shadowAt(t){
    const a=ev.ghostRun,u=t*8,i=Math.floor(u);
    if(!(ev.solo||ev.keyRun)||!a||i*2+3>=a.length)return null;
    const f=u-i,j=i*2;
    return {d:(a[j]*(1-f)+a[j+2]*f)/10,x:(a[j+1]*(1-f)+a[j+3]*f)/580};
  }
  function draw(dt,alpha=1){ const g=Rush.gfx(); const Ps=mix(P._s,P.s,alpha), Px=mix(P._x,P.x,alpha), Ph=mix(P._h,P.h+(P.drift||0),alpha); hud(); if(!g) return; tr.length=0; used=0;
    for(const t of traffic) put(mix(t._s,t.s,alpha),mix(t._x,t.x,alpha),t.body,t.col,t.yaw,t.v,t.brake,t.blink);
    for(const r of rivals) if(!ev.underground||r.s-P.s>=-2.5||r.s-P.s < -12||Math.abs(r.x-P.x)>2) {put(mix(r._s,r.s,alpha),mix(r._x,r.x,alpha),r.sp.body,r.hex,r.yaw,r.v,r.brake);Object.assign(tr[tr.length-1],{modelId:r.car.id,slot:rivals.indexOf(r)});}
    if(pc){ for(const c of pc.cops){ const gap=c.s-P.s; if(!pc.wide&&gap<-2.5&&gap>-13&&Math.abs(c.x-P.x)<2) continue; put(mix(c._s,c.s,alpha),mix(c._x,c.x,alpha),c.body,c.col,c.yaw,c.v,c.brake);Object.assign(tr[tr.length-1],{patrol:true,slot:8+pc.cops.indexOf(c),modelId:c.heavy?'patrol-u':'patrol-s'}); } for(const c of pc.blocks) put(c.s,c.x,'police',c.col,c.yaw,0,1); chaseHud(); } ;
    const turnY=pc&&pc.turn?pc.turn.d*1.15*Math.sin(Math.PI*Math.min(1,pc.turn.t/.9)):0; const gates=pc&&pc.exitAt?[{s:pc.exitAt,label:'EXIT',color:'#55ffcb'}]:ev.D?[{ s:ev.D, label:'FINISH', color:'#f4f1ea' }]:[]; g.frame({modelId:ev.car.id, roll:P.roll||0,load:P.load||0, travel:P.cameraH,pitch:P.cameraY,ghost:shadowAt(T),pos:Ps*100, speed:P.v*100, playerX:Px/5.8, targetX:Px/5.8, nitro:job.boost>0?1:0, inv:0, shake, traffic:tr, pickups:[], events:[], gates, body:sp.body, ugClass:ev.ugClass||(pc?"patrol":"career"), pursuit:pc?.wide, time:T, paint:ev.paint??0xc4651c, rims:ev.rims||'stock', wing:ev.wing||0, glow:ev.glow||0, dist:ev.dirt?1800:200, dmg:Math.min(2.4,dmg/34), yaw:Ph+turnY, slide:Math.max(P.slide,inp.brake>.85&&P.v>14?.4:0)*(P.v>7?1:0), lat:P.lat, steer:(P.wheel??P.st*.42), braking:inp.brake>.05||st==='end', cam:pc?pc.cam:ctl().cam|0, gas:inp.gas, wear:ev.cond?Look.wearOf(ev.cond,ev.wid||ev.car):null, gauge:{ kmh:P.v*3.6, rpm:clamp(sp.ev?P.rpm:P.rpm+(st==='count'?inp.gas*.35:0),0,1), gear:sp.ev?'D':P.v<.3&&st!=='run'?'N':P.g, warn:!!ev.cond&&ev.cond.eng<.52 } },dt); if(pc&&window.AirUnit){AirUnit.draw(pc,P,T,g);Sound.rotor(T,pc.seen)} }

  // Render the same road-space transform as the camera and race cars.
  let mapStamp=-1;
  /* --------------------------------------------------------- dash */
  const shown=new Map(), txt=(id,v)=>{ const e=$(id), t=String(v); if(e.textContent!==t) e.textContent=t; }, css=(id,k,v)=>{ const e=$(id), t=String(typeof v==='number'?Math.round(v*500)/500:v), key=id+k; if(shown.get(key)===t) return; shown.set(key,t); if(k[0]==='-') e.style.setProperty(k,t); else e.style[k]=t; };
  function inTunnel(route,s){const a=window.ATR_TRACKS?.[route]?.tun||(route==='tunnel'?[160,520,720]:null);return !!(a&&a[2]&&s>=a[0]&&(s-a[0])%a[2]<a[1]);}
  function drawMap(){
    const cv=$('ug-map');cv.hidden=!ev.underground&&!pc;
    if((!ev.underground&&!pc)||!window.R3D?.point||mapStamp>=0&&T>=mapStamp&&T-mapStamp<.065)return;
    mapStamp=T;
    const ctx=cv.getContext('2d'), w=156,h=150;
    ctx.setTransform(cv.width/w,0,0,cv.height/h,0,0);
    ctx.clearRect(0,0,w,h);ctx.fillStyle='#08101ce3';ctx.fillRect(0,0,w,h);
    ctx.font='bold 12px sans-serif';
    if(!pc&&ctl().whole){
      ctx.save();ctx.translate(0,18);plotCourse(ctx,ev.route,ev.D,w,h-20,P,rivals);ctx.restore();
      ctx.fillStyle='#f6f7ff';ctx.fillText(Math.max(0,Math.ceil(ev.D-P.s))+' m',9,16);
      ctx.fillStyle='#50edd5';ctx.fillText('FULL',113,16);return;
    }
    const base=P.s-58,end=Math.min(ev.D||Infinity,P.s+210+P.v*2),origin=R3D.point(P.s);
    const cs=Math.cos(origin.h),sn=Math.sin(origin.h);
    const sample=(s,x=0)=>{
      const p=R3D.point(s,x),dx=p.x-origin.x,dz=p.z-origin.z;
      return {x:dx*cs+dz*sn,y:dz*cs-dx*sn,s};
    };
    const path=[];let width=0,height=0;
    for(let s=base;s<end;s+=3)path.push(sample(s));
    path.push(sample(end));
    for(const q of path){width=Math.max(width,Math.abs(q.x));height=Math.max(height,-q.y);}
    const scale=Math.min(.58,68/width,92/height),X=q=>78+q.x*scale,Y=q=>117+q.y*scale;
    ctx.strokeStyle='#ffffff0e';ctx.lineWidth=1;
    for(let i=0;i<w;i+=22){ctx.strokeRect(i,0,0.1,h);ctx.strokeRect(0,i,w,.1);}
    ctx.beginPath();path.forEach((q,i)=>i?ctx.lineTo(X(q),Y(q)):ctx.moveTo(X(q),Y(q)));
    ctx.lineJoin='round';ctx.lineCap='round';
    for(const [color,weight] of [['#05080f',14],['#dae3ea',10],['#526071',7]]){
      ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.stroke();
    }
    ctx.strokeStyle='#eb9340';ctx.lineWidth=7;ctx.beginPath();
    for(const q of path)if(inTunnel(ev.route,q.s))ctx.lineTo(X(q),Y(q));else ctx.moveTo(X(q),Y(q));
    ctx.stroke();
    if(end===ev.D){const q=path.at(-1);for(let i=0;i<6;i++)for(let j=0;j<2;j++){
      ctx.fillStyle=(i+j)%2?'#fff':'#06080c';ctx.fillRect(X(q)-9+3*i,Y(q)+3*j-3,3,3);
    }}
    ctx.lineWidth=1.3;ctx.strokeStyle='#090c13';
    for(const r of pc?[...pc.cops,...pc.blocks]:rivals){
      if(r.fin||r.s<base||r.s>end)continue;
      const q=sample(r.s,r.x*2.8);ctx.beginPath();ctx.arc(X(q),Y(q),3.55,0,Math.PI*2);
      ctx.fillStyle='#ff6163';ctx.fill();ctx.stroke();
    }
    ctx.save();ctx.translate(78+P.x*scale*2.8,117);ctx.rotate(P.h);
    ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(6,6);ctx.lineTo(0,3);ctx.lineTo(-6,6);ctx.closePath();
    ctx.fillStyle='#4ffff0';ctx.fill();ctx.stroke();ctx.restore();
    ctx.fillStyle='#f4f7fc';ctx.font='bold 12px sans-serif';ctx.fillText(pc?'PATROL  /  '+pc.cops.length:Math.max(0,Math.ceil(ev.D-P.s))+' m',8,16);
    if(inTunnel(ev.route,P.s)){ctx.fillStyle='#ffb45f';ctx.textAlign='right';ctx.fillText('INDOOR',148,16);ctx.textAlign='left';}
  }
  function hud(){ drawMap();
    if(ev.underground){
      $('d-msg').classList.toggle('start-light',st==='count'||st==='run'&&T<.75);wheel.style.transform='rotate('+(inp.raw*96).toFixed(1)+'deg)';
      $('d-l').classList.toggle('pressed',inp.steer<-.05);$('d-r').classList.toggle('pressed',inp.steer>.05);
      txt('ug-time',Math.floor(T/60)+':'+(Math.floor(T*100)%6000/100).toFixed(2).padStart(5,'0'));
    } const drift=$('ug-drift'); drift.hidden=!ev.underground;if(ev.underground)drift.textContent='DRIFT '+Math.floor(rec.drift||0)+' pts'+(ev.driftTarget?' / '+ev.driftTarget:''); if(ev.keyRun){
     const ghost=shadowAt(T),section=T<rec.splitUntil,lead=ghost&&P.s>=ghost.d;
     drift.textContent=section?rec.splitText:ghost?(lead?'+':'−')+Math.abs(P.s-ghost.d).toFixed(1)+' m vs best':ev.series?ev.goal:ev.solo?(ev.claimed===2?'DAILY REPLAY':'CLEAN BONUS   /   <20% DMG'):ev.pb?'BEAT   '+ev.pb.toFixed(2)+' s':'FIRST FINISH   /   1,500 CR';
     drift.style.borderLeftColor=section?rec.ahead?'#4effd9':'#ffa668':lead?'#4effd9':'#ffa668';
   }else drift.style.borderLeftColor='';
   const kmh=Math.round(P.v*3.6); txt('d-kmh',kmh); txt('d-gear',sp.ev?'D':P.v<.3&&st!=='run'?'N':P.g); css('d-tach','--p',clamp(sp.ev?P.rpm:P.rpm+(st==='count'?inp.gas*.35:0),0,1)); $('d-tach').classList.toggle('red',!sp.ev&&P.rpm>.93); txt('d-dmg',dmg<1?'NO DAMAGE':`DAMAGE ${Math.round(dmg)}%`); $('d-dmg').classList.toggle('bad',dmg>24);
    const f=t=>`${Math.floor(t/60)}:${(t%60).toFixed(1).padStart(4,'0')}`; $('d-n2o').hidden=!(job.n2o||job.boost>0); txt('d-n2o-n',job.n2o); if(ev.kind==='chase'||ev.kind==='escape'){ const r=rivals[0], g_=r.s-P.s; css('d-meter','--p',job.meter); txt('d-main',`${Math.round(Math.abs(g_))} m`); txt('d-sub',`${r.name} ${g_>0?'ahead':'behind'} · ${Math.max(0,(ev.D-P.s)/1000).toFixed(1)} km ${ev.kind==='chase'?'left':'to safety'}`); } else if(ev.kind==='race'){ txt('d-main',`${place()} / ${rivals.length+1}`); const near=[...rivals].sort((a,b)=>Math.abs(a.s-P.s)-Math.abs(b.s-P.s))[0]; if(near){ const d=near.s-P.s; txt('d-sub',`${near.name} ${Math.abs(d)<400?Math.round(Math.abs(d))+' m ':''}${d>0?'ahead':'behind'}`); } } else if(ev.limit){ const l=ev.limit-T; txt('d-main',f(Math.max(0,l))); $('d-main').classList.toggle('bad',l<8); txt('d-sub',`${Math.max(0,(ev.D-P.s)/1000).toFixed(1)} km to go`); } else { txt('d-main','TEST DRIVE'); txt('d-sub',`${(P.s/1000).toFixed(1)} km`); }
    $('d-prog').hidden=!ev.D; if(ev.D){ css('d-prog','--p',clamp(P.s/ev.D,0,1)); const ds=$('d-prog').children; rivals.forEach((r,i)=>{ if(ds[i+1]) ds[i+1].style.left=clamp(r.s/ev.D,0,1)*100+'%'; }); ds[0].style.left=clamp(P.s/ev.D,0,1)*100+'%'; }
    const c=$('d-bend');
    if(ev.underground){
      const turn=ATR_TRACKS[ev.route].bends.find(b=>b.s<ev.D&&b.s+b.length-12>P.s);
      const dist=turn?turn.s-P.s:Infinity;
      c.hidden=P.v<4||dist>Math.min(240,85+P.v*2.6);
      if(!c.hidden){
        const speed=Math.sqrt(sp.mu*9.81*surfaceGrip(P.s+dist)*.88/Math.abs(turn.k));
        const brake=P.v>speed+1.4&&dist<(P.v*P.v-speed*speed)/(1.56*sp.br*surfaceGrip(P.s))+P.v*.46;
        txt('d-bend-a',turn.k>0?'↱':'↰');txt('d-bend-n',Math.floor(speed*3.6/5)*5);
        txt('ug-approach',brake?'BRAKE':dist<=0?'TURN':Math.ceil(dist/5)*5+' m');c.classList.toggle('bad',brake);
      }
      if(ev.series&&ev.solo){txt('d-main',Math.floor(100*P.s/ev.D)+'%');txt('d-sub',ev.pb?'Target '+ev.pb.toFixed(2)+' s':'Set your time')}else if(ev.keyRun&&ev.solo&&!ev.series){txt('d-main',Math.round(100*P.s/ev.D)+'%');txt('d-sub',ev.claimed===2?'Rewards collected':dmg<20?'Clean bonus  +500 CR':ev.claimed?'Finish reward collected':'Daily finish  500 CR')}else if(ev.tour){txt('d-main',Math.round(P.s/ev.D*100)+'%');txt('d-sub',Math.ceil(Math.max(0,ev.D-P.s))+' m');}else if(!rivals.length){txt('d-main','SOLO');const ghost=shadowAt(T);
        txt('d-sub',ghost?(P.s>=ghost.d?'+':'−')+Math.abs(P.s-ghost.d).toFixed(1)+' m vs best':ev.pb?'Best '+ev.pb.toFixed(2)+' s':'Time trial');}
    }else{const vs=safe(sp,P.s,P.v,grip,.97); let k=0; for(let d=0;d<150;d+=15){ const q=curv(P.s+d); if(Math.abs(q)>Math.abs(k)) k=q; } const vc=Math.sqrt(sp.mu*9.81*grip*.90/Math.max(1e-5,Math.abs(k)))*3.6; const show_=vc<P.v*3.6*1.12&&P.v>12; c.hidden=!show_; if(show_){ txt('d-bend-n',Math.floor(vc/10)*10); txt('d-bend-a',k>0?'↱':'↰'); c.classList.toggle('bad',P.v>vs); }} css('d-gasb','--v',inp.gas); css('d-brkb','--v',inp.brake); css('d-knob','transform',`translateX(${(inp.steer*34).toFixed(1)}px)`); }
  const place=()=>1+rivals.filter(r=>r.fin||r.s>P.s).length;
  function say(t,c='',s=1.4){ const m=$('d-msg'); m.textContent=t; m.className='on '+c; msgT=s; }
  function marks(){ const h=$('d-checks'); h.hidden=ev.kind!=='test'; if(h.hidden) return; h.innerHTML=''; for(const k in CHECK){ const r=el('div',checks[k]?(ev.cond[k]>.86?'ok':ev.cond[k]>.45?'mid':'bad'):''); r.appendChild(el('b',null,CHECK[k][0])); r.appendChild(el('span',null,checks[k]?(ev.cond[k]>.86?'Good':ev.cond[k]>.66?'Fair':ev.cond[k]>.45?'Worn':'Bad'):CHECK[k][1])); h.appendChild(r); } }

  /* --------------------------------------------------------- start and finish
     ev: { kind:'race'|'run'|'test', title, route, wx, D, limit, gap, car, cond, tune, paint, rivals:[{name,car,skill,bold,hex,tune}], seed } */
  async function start(e,cb){ if(!S.ctl.steer)S.ctl.steer='wheel';if(!S.ctl.assistSet)S.ctl.assist=false; $('d-stage').dataset.underground=e.underground?'yes':'no';show('s-drive'); $('d-load').hidden=false; $('d-ui').hidden=true; await Rush.load3D(); if(!$('s-drive').classList.contains('active')) return; const g=Rush.gfx(); if(g&&g.ready) await g.ready; if(!$('s-drive').classList.contains('active')) return; if(!g){ if(e.underground){cb({how:'unavailable',time:0,drift:0});return;} $('d-load').textContent='This part needs 3D graphics, which this device or setting does not allow. In Quick Drive settings, set Graphics to Auto.'; return; }
    ev=e; done=cb; begin(); $('d-load').hidden=true; $('d-ui').hidden=false; const gl=Rush.glc(); $('d-stage').appendChild(gl); gl.hidden=false; on=true; resize(); draw(0); if(g.warm){ g.warm(); draw(0); } stopFrame(); last=performance.now(); scheduleFrame(); }
  /* street events on deliveries and races: speed traps that build police heat, and a paid passing dare.
     They use their own random stream so the traffic of a given seed stays the same. */
  let street=null, srnd=null;
  function streets(dt){ const q=street, d=q.trap-P.s, kmh=Math.round(P.v*3.6);
    if(!q.warned&&d<280&&d>0){ q.warned=1; say('SPEED TRAP AHEAD · LIMIT 130','bad',2.2); Sound.tick(660); }
    if(d<=0){ if(q.warned){ if(kmh>130){ q.stars=Math.min(3,q.stars+1); const f=115*q.stars; q.fine+=f; say(`${'★'.repeat(q.stars)} CAUGHT AT ${kmh} · −$${f}`,'bad',2.6); shake=Math.max(shake,3); Sound.tick(330); } else say('SLIPPED PAST','good',1.2); } q.trap=P.s+900+srnd()*700; q.warned=0; }
    const c=q.ch; if(!c){ if(P.s>=q.at&&(!ev.D||P.s<ev.D-500)&&!q.warned&&d>320){ q.ch={ t:20, n:0, ahead:new WeakSet() }; say('DARE: PASS 3 CARS IN 20 s · $150','good',2.6); } return; }
    c.t-=dt; for(const t of traffic){ if(t.s>P.s+3) c.ahead.add(t); else if(t.s<P.s-3&&c.ahead.has(t)){ c.ahead.delete(t); c.n++; } }
    if(c.n>=3){ q.bonus+=150; say('DARE DONE · +$150','good',2); Sound.tick(990); q.ch=null; q.at=P.s+1100; } else if(c.t<=0){ say('DARE MISSED','',1.2); q.ch=null; q.at=P.s+900; } }
  /* ------------------------------------------- police chase, downtown only.
     Five wanted stars, cars that pursue and ram, roadblocks, side streets, and hiding at the curb. */
  let pc=null;
  const crossNext=s=>Math.ceil((s-90)/160)*160+90;
  function addCop(s){ const n=pc.n++,heavy=pc.stars>=4; pc.cops.push({ cop:1, heavy, body:heavy?'suv':'police', s, x:n?(n%2?-LANE:LANE):0, tx:0, v:Math.max(12,P.v), col:heavy?0x182138:0xe4e4e0, yaw:0, stun:0, ram:0, rc:3, brake:0 }); }
  function chaseStart(){ pc={ wide:true,cam:0,stars:1, heat:0, cops:[], blocks:[], seen:true, unseen:0, escape:0, pin:0, nextBlock:P.s+420, turn:null, arm:0, cross:0, turns:0, n:0, near:30, spot:false }; addCop(P.s-6.1);pc.cops[0].x=-3.25;addCop(P.s-7.45);pc.cops[1].x=3.25; }
  function sideStreet(d){ pc.turns++;pc.lastTurn=d; traffic=[]; nextZ=P.s+75; pc.blocks=[]; pc.nextBlock=P.s+460; P.x=d*1.8; P.h=0; P.r=0; P.v=Math.min(P.v,14);
    /* a car on your bumper follows you round; the rest overshoot and have to search */
    let follow=false, i=0; for(const c of pc.cops){ const g=c.s-P.s;
      // A unit on the outside of a tight turn overshoots. A second turn
      // back across its lane breaks contact if there is room to turn.
      if(!follow&&g<=2&&g>-(pc.stars>=3?16:10)&&c.stun<=0&&(d*c.x>0||g>-3)){
        follow=true;c.x=clamp(P.x-d*.8,-4,4);c.s=P.s-8.3;c.v=Math.min(P.v+1,15);c.ram=0;
      } else { c.s=P.s-135-35*i++; c.v=13; c.ram=0; } }
    if(!follow){ pc.seen=false; pc.unseen=9; say('THEY LOST SIGHT · HIDE AT THE CURB','good',3); } else say('ONE LEFT  •  TAKE THE OPPOSITE TURN','bad',2.6); }
  function chase(dt){ const q=pc;
    if(q.turn){ q.turn.t+=dt; if(!q.turn.done&&q.turn.t>=.45){ q.turn.done=1; sideStreet(q.turn.d); } if(q.turn.t>=.9) q.turn=null;q.cross=0; }
    else { const cs=crossNext(P.s-6), d=cs-P.s; q.cross=d<70&&d>-6?cs:0; if(q.arm&&d<=5){ if(P.v<25){ q.turn={ t:0, d:q.arm }; Sound.scrape(); } else say('TOO FAST TO TURN','bad',1.4); q.arm=0; } }
    if(q.arm&&!q.cross&&!q.turn)q.arm=0;
    q.spot=P.v<1.5&&Math.abs(P.x)>3.4;
    q.near=Math.min(999,...q.cops.map(c=>Math.abs(c.s-P.s)));
    q.beam=!q.turn&&q.seen&&(T%10<5.2||q.stars<3);
    q.scan=4.5*Math.sin(T*1.52);
    q.lit=q.stars>=3&&q.beam&&Math.abs(q.scan-P.x)<1.75;
    if(q.stars===5&&P.s>=q.exitAt)return finish('done');
    const sees=q.lit||!(q.spot&&!q.seen)&&q.cops.some(c=>Math.abs(c.s-P.s)<(q.seen?95:34));
    if(sees){ if(!q.seen) say('SPOTTED','bad',1.4); q.seen=true; q.unseen=0; } else { q.unseen+=dt; if(q.unseen>2.5&&q.seen){ q.seen=false; say('THEY LOST SIGHT · HIDE AT THE CURB','good',3); } }
    if(q.seen){ q.escape=Math.max(0,q.escape-dt/2); if(q.stars<5){ q.heat+=dt/16; if(q.heat>=1){ q.stars++; q.heat=0; if(q.stars>2)addCop(P.s-40); if(q.stars===5)q.exitAt=P.s+620;
      say(['','','ROADBLOCKS','HELICOPTER · DODGE THE LIGHT','SUV PATROL','CITYWIDE · REACH THE EXIT'][q.stars],'bad',2); Sound.tick(330); } } }
    else { const need=4+2*q.stars; q.escape=Math.min(1,q.escape+dt/(q.spot?need:need*4)); if(q.escape>=1) return finish('done'); }
    const cap=sp.v*(.80+.05*q.stars);
    for(const c of q.cops){ const g=c.s-P.s; c.rc-=dt; c.brake=0;
      if(c.stun>0){ c.stun-=dt; c.v=Math.max(0,c.v-9*dt); c.s+=c.v*dt; continue; }
      let want, lane;
      if(q.seen){ want=g<-40?Math.max(P.v+9,16):g<-9?P.v+3.5:q.stars===1&&P.v>3?P.v+clamp((-g-5.8)*1.9,-4,4):g<9?P.v+(c.ram>0?5:.4):Math.max(0,P.v-4);
        if(q.stars>=2&&c.rc<=0&&g>-4&&g<6){ c.ram=c.heavy?1.45:1.2; c.rc=7-q.stars; }
        if(c.ram>0){ c.ram-=dt; lane=P.x; } else if(g>9) lane=P.x; else if(g<-30) lane=P.x; else { const side=P.x>1.8?-1:P.x<-1.8?1:(c.x>=P.x?1:-1); lane=clamp(P.x+side*3.2,-4.6,4.6); }
        if(q.turns===1&&q.stars<3&&c.ram<=0&&g<0&&g>-13){lane=q.lastTurn*3.35;want=P.v+clamp((-g-7)*1.3,-3,3)}
        if(c.ram<=0&&g<0&&g>-9&&Math.abs(c.x-P.x)<2.3) want=Math.min(want,P.v-1); }
      else { want=13; lane=c.x>1.8?LANE:c.x<-1.8?-LANE:0; if(g>130||g<-165){ c.s=P.s-75-rnd()*60; c.x=[-LANE,0,LANE][rnd()*3|0]; lane=c.x; } }
      if(c.ram<=0){ const a=[...traffic,...q.blocks].find(o=>o.s>c.s&&o.s-c.s<8+c.v*.7&&Math.abs(o.x-lane)<2.3); if(a){ const free=[0,-LANE,LANE].find(l=>![...traffic,...q.blocks].some(o=>o.s>c.s-5&&o.s-c.s<10+c.v*.8&&Math.abs(o.x-l)<2.3)); if(free!==undefined) lane=free; else want=Math.min(want,a.v); } }
      want=Math.min(want,cap); if(want<c.v-1) c.brake=1; c.v+=clamp(want-c.v,-12*dt,6.5*dt); c.v=Math.max(0,c.v);
      const dx=lane-c.x, rate=c.ram>0?4.6:2.8; c.x+=clamp(dx,-rate*dt,rate*dt); c.yaw=clamp(dx*.05,-.13,.13); c.s+=c.v*dt;
      for(const o of traffic) if(Math.abs(o.s-c.s)<L(o)+2.2&&Math.abs(o.x-c.x)<1.8&&!o.hit){ o.hit=1.1; o.push=(o.x>=c.x?1:-1)*2.4; o.spin=(o.x>=c.x?1:-1)*.3; c.v*=.94; } }
    for(let i=0;i<q.cops.length;i++) for(let j=i+1;j<q.cops.length;j++){ const a=q.cops[i], b=q.cops[j]; if(Math.abs(a.s-b.s)<5&&Math.abs(a.x-b.x)<2){ const back=a.s<b.s?a:b; back.s-=6*dt; back.v*=1-dt; } }
    if(q.seen&&q.stars>=2&&!q.turn&&P.s>=q.nextBlock){ const s=P.s+230, open=rnd()*3|0; traffic=traffic.filter(t=>Math.abs(t.s-s)>60); [-LANE,0,LANE].forEach((x,i)=>{ if(i!==open) q.blocks.push({ cop:1, block:1, body:'police', s, x, v:0, yaw:1.45, hl:1.0, hw:2.0, col:0xe4e4e0, brake:1 }); }); q.nextBlock=s+(q.stars>2?250:380); say('ROADBLOCK · '+['GO LEFT','GO CENTRE','GO RIGHT'][open],'bad',2); }
    q.blocks=q.blocks.filter(b=>b.s>P.s-60); if(q.blocks.length) traffic=traffic.filter(t=>!q.blocks.some(b=>Math.abs(b.s-t.s)<14&&b.s-P.s>170));
    const pinned=q.seen&&P.v<3&&q.cops.some(c=>Math.abs(c.s-P.s)<9&&Math.abs(c.x-P.x)<4.6);
    q.pin=clamp(q.pin+dt*(pinned?1/2.8:-1),0,1); if(q.pin>=1) return finish('busted');
    const c0=q.cops.reduce((a,c)=>Math.abs(c.s-P.s)<Math.abs(a.s-P.s)?c:a,q.cops[0]); Sound.sirens(Math.max(0,1-q.near/170),clamp((c0.x-P.x)/6,-.8,.8)); }
  function chaseHud(){ const q=pc, m=$('d-meter'); $('d-main').textContent='★'.repeat(q.stars)+'☆'.repeat(5-q.stars); $('searchlight').hidden=true;
    if(q.beam)$('searchlight').style.setProperty('--x',clamp(50+7*(q.scan-P.x),5,95)+'%');
    $('d-sub').textContent=q.stars===5?'EXIT · '+Math.max(0,Math.ceil(q.exitAt-P.s))+' m':q.lit?'HELICOPTER LOCK':q.seen?`SPOTTED · police ${Math.round(q.near)} m`:q.spot?'HIDING · stay still':'SEARCHING · stop at the curb';
    const bust=q.pin>.02; m.hidden=!(bust||!q.seen); m.className=bust?'escape':'chase'; $('d-meter-t').textContent=bust?'BEING BOXED IN · MOVE':'LOSING THEM'; m.style.setProperty('--p',bust?q.pin:q.escape);
    for(const [id,d] of [['d-turnl',-1],['d-turnr',1]]){ const b=$(id); b.hidden=!q.cross||!!q.turn||st!=='run'; b.classList.toggle('armed',q.arm===d); }
    for(const [id,d] of [['d-copl',-1],['d-copr',1]]) $(id).classList.toggle('on',st==='run'&&q.cops.some(c=>{ const g=c.s-P.s; return g<5&&g>-30&&(c.x-P.x)*d>1.2; }));
    $('d-copb').classList.toggle('on',st==='run'&&q.cops.some(c=>c.s-P.s<-2.5&&c.s-P.s>-30&&Math.abs(c.x-P.x)<=1.2)); const t=q.turn?q.turn.t:0; $('d-fade').style.opacity=q.turn?Math.max(0,1-Math.abs(t-.45)/.3):0; }
  const arm=d=>{ if(pc&&pc.cross&&!pc.turn&&st==='run'){ pc.arm=pc.arm===d?0:d; if(pc.arm) say(P.v<25?'TURNING AT THE CORNER':'BRAKE BELOW 90 TO TURN',P.v<25?'good':'bad',1.4); } };
  $('d-turnl').onclick=()=>arm(-1); $('d-turnr').onclick=()=>arm(1); document.addEventListener('keydown',e=>{ if(!on||!pc) return; if(e.key==='f') arm(-1); if(e.key==='g') arm(1); });

  function begin(){ $('searchlight').hidden=true;lag=0; shown.clear(); const e=ev, g=Rush.gfx(); srnd=mulberry32((e.seed||1)+99); street=!e.tour&&!e.closed&&(e.kind==='run'||e.kind==='race')&&e.D>1500?{ trap:650+srnd()*500, warned:0, stars:0, fine:0, bonus:0, at:280+srnd()*250, ch:null }:null; rnd=mulberry32(e.seed||1); wx=e.wx||'dusk'; grip=WX_GRIP[wx]||.9; if(g){ g.route(e.route); g.weather(wx); if(e.underground&&g.quality)g.quality(S.ctl.ugQuality||'auto'); g.reset(); } sp=spec(e.car,e.cond,e.tune); if(e.slack) e.limit=Math.max(par(sp,e.D,e.route,wx)*e.slack,e.D/27.5)+8; P=blankP(); tilt0=null;tiltV=0;T=0; dmg=0; shake=0; checks={}; rec={}; traffic=[]; nextZ=e.tour?43:e.kind==='race'?170:120; inp.gas=inp.brake=inp.steer=inp.raw=0; for(const k in held)held[k]=false; feet.clear(); press(); pads.clear&&pads.clear();
    rivals=(e.rivals||[]).map((r,i)=>({ ...r, body:BODY3D[r.car.body]||'sedan', sp:spec(r.car,{},r.tune), s:10+i*9, x:(i%2?LANE:-LANE*(i?1:0)), tx:(i%2?LANE:-LANE*(i?1:0)), v:0, g:1, re:.5+i*.2, yaw:0, fin:0 })); P.x=e.kind==='race'?LANE:0; P.s=2; if(e.kind==='race'){ if(e.underground){ P.x=0; rivals.forEach((r,i)=>{if(i===0||i===2||i===4){
        const model=(i===2?'gt':i===0?'sedan':'hatch');
        r.sp={...r.sp,body:model,len:SIZE[model][0]/100,wide:SIZE[model][1]};r.body=model;
      } r.x=r.tx=i===6?0:i%2?LANE:-LANE; r.s=i===6?34:4+Math.floor(i/2)*9+(i%2)*1.05; }); } else { rivals.forEach((r,i)=>{ r.s=2+Math.floor((i+1)/2)*9; r.x=r.tx=i%2?LANE:-LANE*0; }); if(rivals[0]){ rivals[0].x=rivals[0].tx=0; rivals[0].s=2; }} st='count'; cd=3.2; } else { st='run'; P.v=14; P.g=2; if(e.kind==='chase'||e.kind==='escape'){ const r=rivals[0]; r.role=e.kind==='chase'?'target':'hunter'; { const f_=r.role==='target'?[.90,.92]:[.965,.96]; r.sp={ ...r.sp, v:sp.v*f_[0], a:sp.a*f_[1], mu:sp.mu*.98, br:sp.br, ev:sp.ev }; r.skill=Math.max(r.skill,.93); r.bold=.9; if(r.role==='hunter'){ r.skill=.97; r.bold=.84; } } r.x=r.tx=0; r.s=e.kind==='chase'?P.s+48:P.s-34; r.v=17; r.g=2; } } pc=null; if(e.kind==='police') chaseStart(); for(const id of ['d-turnl','d-turnr']) $(id).hidden=true; $('d-fade').style.opacity=0; for(const id of ['d-copl','d-copr','d-copb']) $(id).classList.remove('on'); job.meter=e.kind==='chase'?.08:0; job.boost=0;job.base=0;job.drift=0; mapStamp=-1; job.n2o=e.n2o||0; $('d-meter').hidden=!(e.kind==='chase'||e.kind==='escape'); $('d-meter').className=e.kind; $('d-meter-t').textContent=e.kind==='chase'?'STAY ON THEM':'THEY ARE ON YOU'; $('d-n2o').hidden=!job.n2o;
    $('d-prog').innerHTML=''; $('d-prog').appendChild(el('i','me')); rivals.forEach(()=>$('d-prog').appendChild(el('i'))); $('d-title').textContent=e.title; $('d-main').classList.remove('bad'); $('d-msg').className=''; msgT=0; $('d-endtest').hidden=e.kind!=='test'; $('d-pause').hidden=true; marks(); layout(); Sound.configure(e.underground?e.tune:null); Sound.start(sp.engine); if(e.underground){say('3','',1.16);}else if(e.tip) say(e.tip,'',3.2); }
  function finish(how){ if(st==='end') return; const p=place(); st='end'; shot=how==='test'?.6:ev.underground?1.05:1.9; done.res={ splits:rec.splits||[],samples:rec.samples,passes:rec.passes||0,stars:pc?pc.stars:0, turns:pc?pc.turns:0, how, time:T, drift:Math.floor(rec.drift||0), dmg, place:p, fine:street?street.fine:0, bonus:street?street.bonus:0, checks:{ eng:!!checks.eng, brk:!!checks.brk, sus:!!checks.sus, tir:!!checks.tir }, top:Math.round((rec.top||0)*3.6), field:rivals.length+1 }; if(pc){ say(how==='quit'?'CHASE ENDED':how==='done'?'YOU LOST THEM':how==='busted'?'BUSTED':'CAR IS DONE',how==='done'?'good':'bad',3); Sound.sirens(0,0); } else if(how==='wreck') say('CAR IS DONE','bad',3); else if(how==='late') say('OUT OF TIME','bad',3); else if(how==='caught') say('THEY PULLED OVER','good',3); else if(how==='lost') say('THEY GOT AWAY','bad',3); else if(how==='busted') say('THEY BOXED YOU IN','bad',3); else if(ev.kind==='escape'&&how==='done') say('YOU LOST THEM','good',3); else if(ev.solo)say(!ev.pb||T<ev.pb?'PERSONAL BEST':'TIME TRIAL COMPLETE','good',2);else if(ev.underground&&ev.driftTarget) say(done.res.drift>=ev.driftTarget?'DRIFT TARGET MET':'DRIFT TARGET MISSED',done.res.drift>=ev.driftTarget?'good':'bad',3); else if(ev.kind==='race') say(p===1?'YOU WIN':`FINISHED ${p}${['','st','nd','rd'][p]||'th'}`,p===1?'good':'',3); else if(how==='done') say('ARRIVED','good',3); $('d-ui').classList.add('ended'); }
  function close_(){ const cb=done, r=cb.res; close(); $('d-ui').classList.remove('ended'); navStack=navStack.filter(x=>x!=='s-drive'); cb(r); }
  function close(){ if(window.AirUnit)AirUnit.hide();$('searchlight').hidden=true;if(!on) return; on=false; stopFrame(); Sound.stop(); const gl=Rush.glc(); $('s-rush').insertBefore(gl,$('road').nextSibling); gl.hidden=true; }
  function resize(){ const g=Rush.gfx(), b=$('d-stage').getBoundingClientRect(); if(g&&b.width) g.resize(Math.round(b.width),Math.round(b.height)); }

  /* --------------------------------------------------------- controls: drag, tilt or buttons, plus keyboard */
  const held={}; let pads=new Map(), tilt0=null, tiltV=0;
  const pad={ hb:false, was:[] };
  // Put touch controls back on the first pointer movement or screen tap.
  let hardware=false;
  function inputDisplay(value){
    if(hardware===value)return;
    hardware=value;$('d-ui').dataset.hardware=value?'on':'off';
  }
  document.addEventListener('pointerdown',()=>inputDisplay(false),true);
  document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')inputDisplay(false);});
  function gamepad(){ const g=[...(navigator.getGamepads?navigator.getGamepads():[])].find(q=>q&&q.connected); if(!g){ pad.on=false; pad.hb=false; return null; } pad.on=true;
    const v=i=>g.buttons[i]?g.buttons[i].value:0, hit=i=>{ const d=v(i)>.5, n=d&&!pad.was[i]; pad.was[i]=d; return n; };
    if(hit(9)) pause(); if(hit(3)) camera(); if(hit(5)) shiftG(1); if(hit(4)) shiftG(-1); if(hit(2)) boost(); pad.hb=v(0)>.5||v(1)>.5;
    let x=g.axes[0]||0; x=Math.abs(x)<.12?0:(x-Math.sign(x)*.12)/.88; if(v(14)>.5) x=-1; if(v(15)>.5) x=1; if(Math.abs(x)>.08||v(7)>.12||v(6)>.12)inputDisplay(true);return { x, gas:v(7), brake:v(6) }; }
  function keys(dt){
    const k=(held.ArrowRight||held.d||held._r?1:0)-(held.ArrowLeft||held.a||held._l?1:0);
    const mode=ctl().steer,ug=ev.underground;
    if(k||mode==='buttons'||held._k){
      const speed=clamp(P.v/52,0,1),gain=[.73,1,1.35][ctl().response??1]||1;
      const rate=ug?(!k?17:k*inp.raw<0?13:(6.35-speed*3.43+Math.abs(inp.raw)*.74)*gain):(k?2.9-Math.min(1.5,P.v*.025):5.2);
      inp.raw+=clamp(k-inp.raw,-rate*dt,rate*dt);
      if(!k&&Math.abs(inp.raw)<.01){inp.raw=0;held._k=false;}
      if(k&&mode!=='buttons')held._k=true;
    }else if(mode==='tilt')inp.raw+=(tiltV-inp.raw)*Math.min(1,dt*16);
    const q=gamepad(),r=q&&Math.abs(q.x)>.01?q.x:inp.raw;
    const analog=mode!=='buttons'&&!held._k||q&&Math.abs(q.x)>.01;
    const power=ug?(analog?[1.6,1.23,1][ctl().response??1]||1.23:1.09):1.35;
    inp.steer=Math.sign(r)*Math.pow(Math.abs(r),power);
    const br=held.ArrowDown||held.s||held._b?1:q?.brake||0;
    const gas=held.ArrowUp||held.w||held._g||ctl().gear==='autogas'?1:q?.gas||0;
    inp.gas+=clamp((ug?gas*(1-br):gas)-inp.gas,-dt*(ug?15:6),dt*(ug?8:4.5));
    inp.brake+=clamp(br-inp.brake,-dt*13,dt*(ug?(inp.brake<.34?12:7.8):4.2));
  }
  const shiftG=d=>{ if(ctl().gear!=='manual'||sp.ev) return; const g=clamp(P.g+d,1,6); if(d<0&&P.v>TOP[g]*sp.v*1.04){ say('TOO FAST FOR THAT GEAR','bad',.8); return; } if(g!==P.g){ P.g=g; P.sh=.16; Sound.shift(d<0); } };
  document.addEventListener('keydown',e=>{ if(!on) return; const k=e.key.length===1?e.key.toLowerCase():e.key; if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','a','d','w','s'].includes(k)){ e.preventDefault(); inputDisplay(true); held[k]=true; } if(e.repeat) return; if(k==='e') shiftG(1); if(k==='q') shiftG(-1); if(k==='c') camera();if(k==='m'&&ev.underground)toggleMap(); if(k==='Escape'||k==='p') pause(); });
  document.addEventListener('keyup',e=>{ const k=e.key.length===1?e.key.toLowerCase():e.key; held[k]=false; });
  const hold=(id,k)=>{ const b=$(id); b.addEventListener('pointerdown',e=>{ e.preventDefault(); inputDisplay(true); held[k]=true; try{ b.setPointerCapture(e.pointerId); }catch(_){} }); const u=()=>{ held[k]=false; }; b.addEventListener('pointerup',u); b.addEventListener('pointercancel',u); b.addEventListener('lostpointercapture',u); };
  /* pedals: every finger on the pedal side counts, sliding from gas to brake works, and a near miss is still gas */
  const feet=new Map();
  const press=()=>{ let g=false,b=false; for(const k of feet.values()){ if(k==='_g') g=true; else b=true; } held._g=g; held._b=b; $('d-gasb').classList.toggle('down',g); $('d-brkb').classList.toggle('down',b); };
  const pedalAt=x=>{ const b=$('d-brkb').getBoundingClientRect(); return x<b.right+5?'_b':'_g'; };
  const footDown=e=>{ e.preventDefault(); try{ e.target.setPointerCapture(e.pointerId); }catch(_){} feet.set(e.pointerId,pedalAt(e.clientX)); press(); };
  const footMove=e=>{ if(feet.has(e.pointerId)){ feet.set(e.pointerId,pedalAt(e.clientX)); press(); } };
  const footUp=e=>{ if(feet.delete(e.pointerId)) press(); };
  for(const id of ['d-gasb','d-brkb']){ $(id).addEventListener('pointerdown',footDown); }
  for(const ev_ of ['pointermove']) document.addEventListener(ev_,footMove);
  for(const ev_ of ['pointerup','pointercancel']) document.addEventListener(ev_,footUp);
  window.addEventListener('blur',()=>{if(on&&ev.underground&&['run','count'].includes(st))pause();feet.clear();press();});
  const wheel=$('ug-wheel');
  let wheelId=null,previousAngle=0;
  function angleAt(e){const b=wheel.getBoundingClientRect();return Math.atan2(e.clientY-b.top-b.height/2,e.clientX-b.left-b.width/2);}
  wheel.addEventListener('pointerdown',e=>{
    if(wheelId!==null)return;
    e.preventDefault();wheelId=e.pointerId;previousAngle=angleAt(e);wheel.setPointerCapture(e.pointerId);
  });
  wheel.addEventListener('pointermove',e=>{
    if(wheelId!==e.pointerId)return;
    const a=angleAt(e),d=a-previousAngle;previousAngle=a;
    inp.raw=clamp(inp.raw+Math.atan2(Math.sin(d),Math.cos(d))/1.68,-1,1);
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])wheel.addEventListener(name,e=>{
    if(e.pointerId===wheelId){inp.raw=0;wheelId=null;}
  });
  function toggleMap(){if(pc)return;ctl().whole=!ctl().whole;mapStamp=-1;save();if(on)drawMap();}
  $('ug-map').onclick=toggleMap;
  $('ug-retry').onclick=()=>{if(st!=='pause'||(!ev.underground&&!pc))return;Sound.stop();begin();last=performance.now();draw(0);};

  $('s-drive').addEventListener('contextmenu',e=>e.preventDefault());
  hold('d-hb','_x');
  // A thumb can cross between the arrow buttons without being lifted.
  for(const id of ['d-l','d-r']){
    const b=$(id);
    const point=e=>{
      const edge=$('d-r').getBoundingClientRect().left-5;
      pads.set(e.pointerId,e.clientX<edge?'_l':'_r');
      held._l=Array.from(pads.values()).includes('_l');held._r=Array.from(pads.values()).includes('_r');
    };
    b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);point(e);});
    b.addEventListener('pointermove',e=>{if(pads.has(e.pointerId))point(e);});
    for(const k of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(k,e=>{
      if(!pads.delete(e.pointerId))return;
      held._l=Array.from(pads.values()).includes('_l');held._r=Array.from(pads.values()).includes('_r');
    });
  }
   $('d-up').onclick=()=>shiftG(1); $('d-dn').onclick=()=>shiftG(-1);
  { const z=$('d-drag'); let x0=0,id=null; z.addEventListener('pointerdown',e=>{ const r_=z.getBoundingClientRect(); if(e.clientX>r_.left+r_.width*.56&&e.clientY>r_.top+r_.height*.68) return footDown(e); if(ctl().steer!=='drag'||id!==null||e.clientX>r_.left+r_.width*.56) return; e.preventDefault(); id=e.pointerId; x0=e.clientX; try{ z.setPointerCapture(id); }catch(_){} }); z.addEventListener('pointermove',e=>{ if(e.pointerId!==id) return; const span=clamp(innerWidth*.102,63,118);let d=(e.clientX-x0)/span; if(d>1){ x0=e.clientX-span; d=1; } if(d<-1){ x0=e.clientX+span; d=-1; } inp.raw=Math.abs(d)<.05?0:(d-Math.sign(d)*.05)/.95; }); const u=e=>{ if(e.pointerId===id){ id=null; inp.raw=0; } }; z.addEventListener('pointerup',u); z.addEventListener('pointercancel',u); }
  window.addEventListener('deviceorientation',e=>{ if(!on||ctl().steer!=='tilt'||e.gamma==null) return; const angle=screen.orientation?.angle??window.orientation??0,land=Math.abs(angle)%180===90,g=land?(angle===90?e.beta:-e.beta):e.gamma;if(!Number.isFinite(g))return; if(tilt0==null) tilt0=g; const d=g-tilt0; tiltV=clamp((Math.abs(d)<1.5?0:d-Math.sign(d)*1.5)/22,-1,1); });
  async function tiltOK(){ try{ if(typeof DeviceOrientationEvent!=='undefined'&&DeviceOrientationEvent.requestPermission) return await DeviceOrientationEvent.requestPermission()==='granted'; }catch(e){ return false; } return 'DeviceOrientationEvent' in window; }
  const STEER={ wheel:['Thumb wheel','Drag around the wheel to steer.'],drag:['Slide your thumb','Rest your left thumb anywhere and slide. Most precise.'], buttons:['Left and right buttons','Simple. Steering eases in while you hold.'], tilt:['Tilt the phone','Like a wheel. Sit still first.'] };
  function choose(){ return new Promise(ok=>{ const s=$('d-choose'), h=$('d-choose-list'); h.innerHTML=''; for(const k in STEER){ const b=el('button','opt'); b.appendChild(el('b',null,STEER[k][0])); b.appendChild(el('span',null,STEER[k][1])); b.onclick=async()=>{ if(k==='tilt'&&!await tiltOK()){ b.querySelector('span').textContent='This phone did not allow motion access. Pick another.'; return; } S.ctl.steer=k; tilt0=null; save(); s.hidden=true; ok(); }; h.appendChild(b); } s.hidden=false; }); }
  function layout(){ const c=ctl();$('d-msg').style.top=pc?'40%':'';$('ug-map').setAttribute?.('aria-label',pc?'Nearby patrol cars':'Switch full route and nearby turns');$('d-ui').dataset.police=pc?'yes':'no';$('d-ui').dataset.ug=ev.underground?'on':'off'; $('d-ui').dataset.steer=c.steer||'drag'; $('d-ui').dataset.cam=pc?pc.cam:c.cam|0; $('d-ui').dataset.gear=sp&&sp.ev&&c.gear==='manual'?'auto':c.gear; }
  function camera(){ if(pc){
    pc.cam=(pc.cam+1)%4;pc.wide=pc.cam===0;layout();say(['WIDE PURSUIT','CLOSE VIEW','BONNET VIEW','DRIVER VIEW'][pc.cam],'',.85);return;
  } S.ctl.cam=((S.ctl.cam|0)+1)%4; save(); layout(); say(['CHASE VIEW','CLOSE VIEW','BONNET VIEW','DRIVER\'S SEAT'][S.ctl.cam],'',.8); }
  function pause(){ if(st==='end') return; if(st==='pause'){ st=pause.was; $('d-pause').hidden=true; last=performance.now(); Sound.configure(ev.underground?ev.tune:null); Sound.start(sp.engine); return; } pause.was=st; st='pause'; Sound.stop(); for(const k in held) held[k]=false;feet.clear();pads.clear();press();wheelId=null;inp.raw=inp.gas=inp.brake=0;opts(); $('d-pause').hidden=false; }
  function opts(){ const h=$('d-opts'); h.innerHTML=''; const row=(k,v,f)=>{ const b=el('button','setrow'); b.appendChild(el('span',null,k)); b.appendChild(el('b',null,v)); b.onclick=async()=>{ await f(); save(); layout(); opts(); }; h.appendChild(b); }; const c=S.ctl; row('Steering',STEER[c.steer||'drag'][0],async()=>{ const o=['drag','wheel','buttons','tilt']; let n=o[(o.indexOf(c.steer)+1)%o.length]; if(n==='tilt'&&(!navigator.maxTouchPoints||!await tiltOK())) n='drag'; c.steer=n; tilt0=null; inp.raw=0; }); if(ev.underground){
      row('Steering response',['Smooth','Sport','Quick'][c.response??1],()=>c.response=((c.response??1)+1)%3);
      row('Route display',c.whole?'Full course':'Next bends',()=>{c.whole=!c.whole;mapStamp=-1;});
    }
    row('Gears',{auto:'Automatic',manual:'Manual',autogas:'Automatic, gas always on'}[c.gear],()=>{ c.gear={auto:'manual',manual:'autogas',autogas:'auto'}[c.gear]; }); if(!ev.underground&&ev.kind!=='police')row('Lane assist',c.assist!==false?'On':'Off',()=>{ c.assist=c.assist===false;c.assistSet=true; }); if(pc)row('View',['Wide pursuit','Close','Bonnet','Driver'][pc.cam],camera);else row('View',['Chase','Close','Bonnet','Driver\'s seat'][c.cam|0],()=>{ c.cam=((c.cam|0)+1)%4; }); row('Engine sound',Sound.on?'On':'Off',()=>Sound.toggle()); if(ev.underground&&!Rush.gfx()?.lite)row('Graphics quality',c.ugQuality||'auto',()=>{const levels=['auto','high','medium','low'];c.ugQuality=levels[(levels.indexOf(c.ugQuality||'auto')+1)%levels.length];Rush.gfx()?.quality(c.ugQuality);}); }
  $('d-menu').onclick=pause; $('d-n2o').onclick=boost; document.addEventListener('keydown',e=>{ if(on&&!e.repeat&&e.key.toLowerCase()==='n') boost(); }); $('d-resume').onclick=pause; $('d-cam').onclick=camera; $('d-endtest').onclick=()=>{ if(st==='run') finish('test'); }; $('d-quit').onclick=()=>{ st='run'; $('d-pause').hidden=true; finish(ev.kind==='test'?'test':'quit'); shot=.05; };
  document.addEventListener('visibilitychange',()=>{ if(document.hidden&&on&&st!=='pause'&&st!=='end') pause(); });

  return { get on(){return on;}, start, close, resize, spec, par, choose, CHECK, WX_GRIP, pause,
    /* for the tests */ _:{ hurt:n=>harm(n,'TEST'), arm, begin(e,cb){ ev=e; done=cb||(()=>{}); begin(); on=false; }, sim, draw, inp, held, state:()=>({ pc, street, job, st, P, sp, traffic, rivals, T, dmg, checks, ev, res:done&&done.res, place:place() }), safe:(b)=>safe(sp,P.s,P.v,grip,b), setOn(v){ on=v; stopFrame(); } } };
})();


