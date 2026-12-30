/* AutoTech Garage — sound. Every sound is generated in the browser: no recordings, nothing to license.
   Engines are built the way a real one makes noise: one pressure pulse per cylinder firing, in firing order,
   rung through the resonances of an exhaust. Four loops per engine cover idle to redline. */
'use strict';
const ENGINE_KIT = {
  i4:{ fire:[1,.93,.97,.90], modes:[[92,.020,1],[188,.014,.8],[372,.009,.55],[735,.006,.34],[1480,.003,.18]], red:6800, idle:850, pulse:.0036, hiss:.22, turbo:1, lvl:1 },
  i5:{ fire:[1,.86,.97,.90,.94], modes:[[84,.024,1],[166,.018,.9],[318,.012,.7],[655,.008,.45],[1250,.004,.22]], red:7000, idle:850, pulse:.0040, hiss:.20, turbo:1, lvl:1 },
  i6:{ fire:[1,.96,.99,.95,.98,.96], modes:[[98,.022,.9],[205,.018,1],[430,.012,.62],[860,.007,.40],[1700,.003,.20]], red:7200, idle:750, pulse:.0032, hiss:.18, turbo:1, lvl:.95 },
  v6:{ fire:[1,.80,.96,.82,.98,.79], modes:[[78,.026,1],[156,.020,.85],[325,.012,.60],[640,.007,.34],[1220,.004,.16]], red:6500, idle:750, pulse:.0040, hiss:.18, turbo:0, lvl:1 },
  v8:{ fire:[1,.62,.66,1,.60,.98,1,.64], skew:[0,.018,-.012,0,.016,0,-.008,.014], modes:[[56,.040,1.15],[112,.030,1],[226,.018,.70],[418,.011,.44],[905,.006,.22]], red:6300, idle:700, pulse:.0052, hiss:.24, turbo:0, lvl:1.1 },
  ev:{ ev:true, red:14000, idle:0, lvl:.8 }
};
const Sound = (() => {
  let ac=null, master, dry, wetBus, verb, road, roadG, wetF, wetG, windG, nitG, noiseBuf, squeal, sqG, on=true, live=false, kit=null, layers=[], evo=[], engG, engF, bite, kitName='', cache={}, blades=null, sirG=null, sirP=null, rpm=900, gear=1, cut=0, load=1, popAt=0, revT=0, revI=0;
  try{ on=localStorage.getItem('atg.snd')!=='off'; }catch(e){}
  let tuning=null, turboG=null, turboOsc=null, boostPressure=0; const turboLevel=()=>kit&&!kit.ev?(tuning?Number(tuning.turbo)||0:kit.turbo||0):0;
  const BASE=[1000,2300,4000,6200];
  function loop(k,base,ld){                               // one seamless loop at a fixed engine speed
    const sr=ac.sampleRate, cyc=120/base, K=Math.max(6,Math.round(1.25/cyc)), N=Math.round(K*cyc*sr), x=new Float32Array(N), n=k.fire.length; let sd=base*7+n*131+(ld*10|0); const r=()=>{ sd=(sd*1664525+1013904223)>>>0; return sd/4294967296; };
    const L=Math.floor(sr*.016), tau=k.pulse*(1.35-.35*ld)*Math.sqrt(2600/Math.max(1400,base));
    for(let c=0;c<K;c++) for(let i=0;i<n;i++){ const ph=(c+(i+(k.skew?k.skew[i]*n:0))/n+(r()-.5)*.010)*cyc*sr, a=k.fire[i]*(.86+.28*r())*(.45+.55*ld), s0=Math.floor(ph), hs=k.hiss*(.35+.65*ld);
      for(let j=0;j<L;j++){ const t=j/sr, e=Math.exp(-t/tau), up=1-Math.exp(-t/.00035); const v=a*up*(e-.42*Math.exp(-t/(tau*2.6)))+a*hs*(r()-.5)*Math.exp(-t/(tau*1.25)); x[(((s0+j)%N)+N)%N]+=v; } }
    const y=new Float32Array(N); for(const [f,d,g] of k.modes){ const R=Math.exp(-1/(d*sr)), w=2*Math.PI*f/sr, a1=2*R*Math.cos(w), a2=-R*R, b=(1-R)*g*2.2*(f>600?.55+.45*ld:1); let y1=0,y2=0; for(let p=0;p<2;p++) for(let i=0;i<N;i++){ const o=b*x[i]+a1*y1+a2*y2; y2=y1; y1=o; if(p) y[i]+=o; } }
    let mean=0; for(let i=0;i<N;i++){ y[i]+=x[i]*.20; mean+=y[i]; } mean/=N; let pk=0; for(let i=0;i<N;i++){ y[i]-=mean; pk=Math.max(pk,Math.abs(y[i])); } let rms=0; for(let i=0;i<N;i++){ y[i]=Math.tanh(y[i]/pk*(1.3+1.1*ld)); rms+=y[i]*y[i]; } rms=Math.sqrt(rms/N); const b=ac.createBuffer(1,N,sr), d=b.getChannelData(0); for(let i=0;i<N;i++) d[i]=Math.max(-1,Math.min(1,y[i]*.24/rms)); return b; }
  function build(name){ if(kitName===name&&kit) return; stopEngine(); kit=ENGINE_KIT[name]||ENGINE_KIT.i4; kitName=name; bite.gain.value=kit.ev?.10:.85; if(kit.ev){ [[1,.34,'sine'],[1.502,.18,'sine'],[2.01,.14,'triangle'],[4.03,.05,'sine'],[7.98,.025,'sine']].forEach(([m,g,t])=>{ const o=ac.createOscillator(), a=ac.createGain(); o.type=t; o.frequency.value=80; a.gain.value=g; o.connect(a); a.connect(engF); o.start(); evo.push([o,m,a]); }); return; }
    const c=cache[name]||(cache[name]=BASE.map(b=>[loop(kit,b,1),loop(kit,b,.18)])); c.forEach((p,i)=>p.forEach((buf,j)=>{ const s=ac.createBufferSource(), g=ac.createGain(); s.buffer=buf; s.loop=true; g.gain.value=0; s.connect(g); g.connect(engF); s.start(0,j*.07); layers.push({s,g,base:BASE[i],on:j===0}); })); }
  function stopEngine(){ layers.forEach(l=>{ try{ l.s.stop(); }catch(e){} l.g.disconnect(); }); evo.forEach(o=>{ try{ o[0].stop(); }catch(e){} o[2].disconnect(); }); layers=[]; evo=[]; kit=null; }
  function init(){ if(ac) return true; const C=window.AudioContext||window.webkitAudioContext; if(!C) return false; ac=new C(); master=ac.createGain(); master.gain.value=0; const comp=ac.createDynamicsCompressor(); comp.threshold.value=-14; comp.ratio.value=4; comp.attack.value=.004; comp.release.value=.16; const out=ac.createGain(); out.gain.value=.86; master.connect(comp); comp.connect(out); out.connect(ac.destination); dry=ac.createGain(); dry.connect(master);
    noiseBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate); const d=noiseBuf.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
    /* tunnel echo */ verb=ac.createConvolver(); const n=Math.floor(ac.sampleRate*1.9), ir=ac.createBuffer(2,n,ac.sampleRate); for(let c=0;c<2;c++){ const q=ir.getChannelData(c); let lp=0; for(let i=0;i<n;i++){ const t=i/n; lp+=((Math.random()*2-1)-lp)*(.42-.30*t); q[i]=lp*Math.pow(1-t,2.6)*(i<ac.sampleRate*.012?0:1); } } verb.buffer=ir; wetBus=ac.createGain(); wetBus.gain.value=0; dry.connect(wetBus); wetBus.connect(verb); verb.connect(master);
    engF=ac.createBiquadFilter(); engF.type='lowpass'; engF.frequency.value=900; engF.Q.value=.6; engG=ac.createGain(); engG.gain.value=0; /* phone speakers play almost nothing under 400 Hz: add overtones and lift the mids so the engine still reads there */ const drv=ac.createWaveShaper(), cv=new Float32Array(1025); for(let i=0;i<1025;i++){ const x=i/512-1; cv[i]=Math.tanh(x*3.2+.25)-Math.tanh(.25); } drv.curve=cv; const hp=ac.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=380; const pr=ac.createBiquadFilter(); pr.type='peaking'; pr.frequency.value=950; pr.Q.value=.7; pr.gain.value=7; bite=ac.createGain(); bite.gain.value=.85; engF.connect(engG); engF.connect(drv); drv.connect(hp); hp.connect(pr); pr.connect(bite); bite.connect(engG); engG.connect(dry);
    const lp=(type,f,q)=>{ const s=ac.createBufferSource(); s.buffer=noiseBuf; s.loop=true; const b=ac.createBiquadFilter(); b.type=type; b.frequency.value=f; b.Q.value=q; const g=ac.createGain(); g.gain.value=0; s.connect(b); b.connect(g); g.connect(dry); s.start(0,Math.random()); return [g,b]; };
    [roadG,road]=lp('bandpass',190,.7); [wetG,wetF]=lp('bandpass',4200,.45); [windG]=lp('lowpass',520,.3); [nitG]=lp('highpass',2600,.6); [sqG,squeal]=lp('bandpass',1050,9); turboOsc=ac.createOscillator(); turboOsc.type='sine'; turboOsc.frequency.value=850; turboG=ac.createGain(); turboG.gain.value=0; turboOsc.connect(turboG); turboG.connect(dry); turboOsc.start(); return true; }
  const to=(p,v,t=.06)=>p.setTargetAtTime(v,ac.currentTime,t);
  const pan=(v,p)=>{ if(ac.createStereoPanner){ const s=ac.createStereoPanner(); s.pan.value=p; v.connect(s); s.connect(dry); } else v.connect(dry); };
  function burst({f0,f1,q=1,type='bandpass',g=.5,d=.4,a=.01,p=0,at=0}){ if(!ac||!on)return; const t=ac.currentTime+at, s=ac.createBufferSource(); s.buffer=noiseBuf; s.loop=true; const b=ac.createBiquadFilter(); b.type=type; b.Q.value=q; b.frequency.setValueAtTime(f0,t); b.frequency.exponentialRampToValueAtTime(f1,t+d); const v=ac.createGain(); v.gain.setValueAtTime(.0001,t); v.gain.exponentialRampToValueAtTime(g,t+a); v.gain.exponentialRampToValueAtTime(.0001,t+d); s.connect(b); b.connect(v); pan(v,p); s.start(t,Math.random()); s.stop(t+d+.05); }
  function tone(f0,f1,d,g,type='sine',at=0,p=0,a=.004){ if(!ac||!on)return; const t=ac.currentTime+at,o=ac.createOscillator(),v=ac.createGain(); o.type=type; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d); v.gain.setValueAtTime(.0001,t); v.gain.exponentialRampToValueAtTime(g,t+a); v.gain.exponentialRampToValueAtTime(.0001,t+d); o.connect(v); pan(v,p); o.start(t); o.stop(t+d+.02); }
  /* a horn passing by: the pitch drops as the car goes past */
  function horn(p,big){ if(!ac||!on)return; const t=ac.currentTime, F=big?[196,247,294]:[415,523], v=ac.createGain(), l=ac.createBiquadFilter(); l.type='lowpass'; l.frequency.value=big?1300:2400; v.gain.setValueAtTime(.0001,t); v.gain.linearRampToValueAtTime(big?.17:.11,t+.05); v.gain.setValueAtTime(big?.17:.11,t+.24); v.gain.exponentialRampToValueAtTime(.0001,t+(big?1.05:.72)); F.forEach(f=>{ const o=ac.createOscillator(); o.type='sawtooth'; o.frequency.setValueAtTime(f*1.06,t); o.frequency.setTargetAtTime(f*.90,t+.16,.07); o.connect(l); o.start(t); o.stop(t+1.1); }); l.connect(v); pan(v,p); }
  const pops=n=>{ for(let i=0;i<n;i++){ const at=.03+i*.07+Math.random()*.06; burst({f0:900+Math.random()*700,f1:130,q:.7,g:.34+.22*Math.random(),d:.055+.04*Math.random(),a:.002,at}); tone(150,60,.07,.20,'sine',at); } };
  function setEngine(r,thr,nitro,slow,vol){ if(!kit) return; if(kit.ev){ const f=(70+r*.062)*slow; evo.forEach(([o,m])=>to(o.frequency,f*m,.04)); to(engF.frequency,900+r*.28,.08); to(engG.gain,vol*(.10+.16*Math.min(1,r/9000)+(nitro?.06:0))*kit.lvl,.08); return; }
    const x=r*slow; layers.forEach(l=>{ const i=BASE.indexOf(l.base), lo=BASE[i-1]||0, hi=BASE[i+1]||1e9, w=x<=l.base?(i?Math.max(0,(x-lo)/(l.base-lo)):1):Math.max(0,1-(x-l.base)/(hi-l.base)); to(l.s.playbackRate,Math.max(.25,Math.min(2.4,x/l.base)),.025); to(l.g.gain,Math.sqrt(w)*(l.on?thr:1-thr*.85),.035); });
    to(engF.frequency,(700+x*.62*(.45+.55*thr)+(nitro?1500:0)+(tuning?.eng||0)*160)*(.55+.45*slow),.05); to(engG.gain,vol*(.34+.34*Math.min(1,r/kit.red))*(.62+.38*thr)*kit.lvl*(nitro?1.12:1)*(1+.055*(tuning?.eng||0)),.05); }
  const G=[0,42,74,110,148,188,260];
  return {
    quietAir(){if(blades)to(blades.gain,0,.1)},
    rotor(t,seen){
      if(!live||!ac)return;
      if(!blades){
        const src=ac.createBufferSource(),buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),x=buf.getChannelData(0);
        for(let i=0;i<x.length;i++){
          const t=i/ac.sampleRate,beat=(t*21)%1;
          x[i]=(.53*Math.sin(t*2*Math.PI*84)+.26*Math.sin(t*2*Math.PI*126)+.16*(Math.random()-.5))*(.11+.89*Math.exp(-beat*5.8));
        }
        blades=ac.createGain();blades.gain.value=0;src.buffer=buf;src.loop=true;src.connect(blades);blades.connect(dry);src.start()
      }
      to(blades.gain,seen?.19+.049*Math.sin(t*1.5):.04,.18)
    },
    /* police sirens: a wail that swells as they close in, placed left or right */
    sirens(level,p){ if(!ac||!live) return; if(!sirG){ if(!level) return; const o=ac.createOscillator(), o2=ac.createOscillator(), lfo=ac.createOscillator(), dp=ac.createGain(), bp=ac.createBiquadFilter(); o.type='sawtooth'; o2.type='square'; o.frequency.value=900; o2.frequency.value=1350; lfo.type='triangle'; lfo.frequency.value=1.4; dp.gain.value=290; lfo.connect(dp); dp.connect(o.frequency); dp.connect(o2.frequency); bp.type='bandpass'; bp.frequency.value=1250; bp.Q.value=.9; sirG=ac.createGain(); sirG.gain.value=0; sirP=ac.createStereoPanner?ac.createStereoPanner():null; o.connect(bp); o2.connect(bp); bp.connect(sirG); if(sirP){ sirG.connect(sirP); sirP.connect(dry); } else sirG.connect(dry); o.start(); o2.start(); lfo.start(); }
      to(sirG.gain,level*level*.20+(level>0?.012:0),.12); if(sirP) to(sirP.pan,p,.15); },
    configure(t){tuning=t||null;boostPressure=0;if(ac&&turboG)to(turboG.gain,0,.03);},
    get on(){return on;}, ctx(){ return init()?ac:null; },
    toggle(){ on=!on; try{ localStorage.setItem('atg.snd',on?'on':'off'); }catch(e){} if(ac) to(master.gain,on&&live?.9:0,.05); return on; },
    start(name){ if(!init())return; build(name||'i4'); live=true; gear=1; cut=0; rpm=kit.ev?500:2500; if(ac.state!=='running') ac.resume().catch(()=>{}); to(master.gain,on?.9:0,.12); if(!kit.ev) burst({f0:300,f1:90,q:.6,g:.3,d:.25,a:.02}); },
    stop(){ if(blades){blades.gain.cancelScheduledValues(ac.currentTime);blades.gain.value=0}live=false; tuning=null; boostPressure=0;if(ac&&turboG)to(turboG.gain,0,.04); clearInterval(revI); if(sirG) sirG.gain.value=0; if(ac){ to(master.gain,0,.22); } },
    pause(p){ if(ac&&live) p?ac.suspend():ac.resume().catch(()=>{}); },
    update(kmh,nitro,wet,rain,slow,x={}){ if(!ac||!live||!kit)return; const brake=!!x.brake; let thr=x.thr!=null?x.thr:brake?0:1; if(x.rpm!=null){ rpm=x.rpm; cut=0; load+=(thr-load)*.35; setEngine(Math.max(kit.ev?0:kit.idle,rpm),load,false,slow,1); if(x.pop&&!kit.ev&&ac.currentTime>popAt){ popAt=ac.currentTime+.8; pops(kitName==='v8'?3:2); } } else { cut=Math.max(0,cut-.016);
      if(kit.ev) rpm+=(Math.min(13000,kmh*52)-rpm)*.2; else { if(kmh>G[gear]&&gear<6&&!brake){ gear++; cut=.11; if(kit.turbo) burst({f0:3400,f1:1300,q:1.6,g:.20,d:.20,a:.006}); if(kitName==='v8'||kitName==='i5') pops(1); } else if(gear>1&&kmh<G[gear-1]*.80){ gear--; } const f=Math.max(0,(kmh-G[gear-1]*.40)/(G[gear]-G[gear-1]*.40)), tg=kit.idle*1.5+f*(kit.red*.93-kit.idle*1.5)+(nitro?350:0); rpm+=(tg-rpm)*(cut>0?.34:.16); if(cut>0) thr=.1; }
      load+=(thr-load)*.30; setEngine(rpm,load,nitro,slow,1); } if(x.rpm==null&&brake&&!kit.ev&&ac.currentTime>popAt){ popAt=ac.currentTime+.9; pops(kitName==='v8'?4:2); }
      const turbo=turboLevel(), prev=boostPressure, target=turbo*Math.max(0,Math.min(1,(rpm-1500)/4200))*thr; boostPressure+=(target-boostPressure)*(target>boostPressure?.04:.15); if(turboG){to(turboG.gain,Math.min(.105,boostPressure*.052),.06);to(turboOsc.frequency,850+boostPressure*1150+Math.min(650,rpm*.07),.06);} if(turbo&&prev>.30&&thr<.12&&prev-boostPressure>.04&&ac.currentTime>popAt){popAt=ac.currentTime+.28;burst({f0:4100,f1:700,q:1.8,g:.30,d:.26,a:.008});} const v=Math.min(1,kmh/200); to(roadG.gain,v*.30); to(road.frequency,(130+v*190)*slow); to(wetG.gain,(v*v*.13*wet+rain*.020)*(x.tun?.5:1)); to(windG.gain,v*v*.26); to(nitG.gain,nitro?.075:0,.12); to(sqG.gain,x.slide!=null?.34*x.slide*(1-.55*Math.min(1,wet)):brake&&kmh>60?.16*(1-.6*Math.min(1,wet)):0,.05); to(squeal.frequency,900+v*340,.05); to(wetBus.gain,x.tun?.55:0,.15); },
    /* tires: a short scrub on every lane change, the da-dum of a road joint */
    lane(d,kmh,wet){ const g=Math.min(1,kmh/170); burst({f0:1250,f1:820,q:5,g:.16*g*(1-.55*Math.min(1,wet)),d:.17,a:.02,p:d*.25}); burst({f0:3600,f1:2600,q:.8,g:.09*g*wet,d:.24,a:.03,p:d*.35}); },
    joint(kmh){ const k=Math.max(.045,2.8/(Math.max(30,kmh)/3.6)); for(const at of [0,k]){ tone(74,42,.085,.30,'sine',at); burst({f0:240,f1:110,q:.8,g:.15,d:.05,a:.002,at}); } },
    whoosh(p,close,heavy,kmh=120){ burst({f0:heavy?460:980,f1:heavy?120:240,q:.75,g:close?.85:.36,d:close?.52:.38,a:.06,p}); tone(heavy?96:148,heavy?58:92,heavy?.55:.36,heavy?.24:.10,'sawtooth',0,p,.08); if(close&&Math.random()<.45) horn(p,heavy); },
    close(){ tone(784,784,.09,.09,'triangle'); tone(1175,1175,.18,.10,'triangle',.07); },
    nitro(){ burst({f0:500,f1:5600,q:.8,g:.55,d:.75,a:.05}); burst({f0:140,f1:60,q:.6,type:'lowpass',g:.9,d:.5,a:.01}); tone(62,120,.5,.28); },
    hit(){ tone(92,34,.42,.85); burst({f0:3200,f1:140,q:.5,g:1.2,d:.34,a:.002,type:'lowpass'}); [312,487,711,1043,1519,2210,3170].forEach((f,i)=>tone(f*(.94+Math.random()*.12),f*.97,.16+Math.random()*.42-i*.02,.11-.010*i,'triangle',Math.random()*.02)); for(let i=0;i<5;i++) burst({f0:1500+Math.random()*1800,f1:700,q:3.2,g:.26,d:.05+Math.random()*.07,a:.002,at:.03+Math.random()*.20,p:Math.random()-.5}); for(let i=0;i<16;i++){ const f=3600+Math.random()*5200; tone(f,f*.99,.05+Math.random()*.16,.030,'sine',.07+Math.pow(Math.random(),.7)*.65,Math.random()*1.4-.7); } burst({f0:950,f1:640,q:6,g:.22,d:.75,a:.05,at:.10}); },
    coin(n){ const s=[0,2,4,7,9][n%5]; tone(988*Math.pow(2,s/12),988*Math.pow(2,s/12),.05,.07,'triangle'); tone(1319*Math.pow(2,s/12),1319*Math.pow(2,s/12),.22,.08,'triangle',.05); },
    siren(d){ if(!ac||!on)return; const t=ac.currentTime,o=ac.createOscillator(),v=ac.createGain(),l=ac.createBiquadFilter(); o.type='square'; l.type='bandpass'; l.frequency.value=1100; l.Q.value=1.2; for(let i=0;i<=d/.36;i++){ o.frequency.setValueAtTime(620,t+i*.36); o.frequency.linearRampToValueAtTime(1180,t+i*.36+.18); o.frequency.linearRampToValueAtTime(620,t+i*.36+.359); } v.gain.setValueAtTime(.0001,t); v.gain.linearRampToValueAtTime(.09,t+.12); v.gain.setValueAtTime(.09,t+d*.7); v.gain.exponentialRampToValueAtTime(.0001,t+d); o.connect(l); l.connect(v); v.connect(dry); o.start(t); o.stop(t+d+.05); },
    shift(down=false){
    if(down&&kit&&!kit.ev){
      const fundamental=kitName==='v8'?86:kitName==='i4'?156:119;
      tone(fundamental,fundamental*1.84,.17,.126,'triangle');
      tone(fundamental*2,fundamental*3.6,.13,.051,'sine');
      burst({f0:450,f1:1290,q:.92,g:.16,d:.145,a:.025});return
    }
    if(turboLevel()) burst({f0:4100,f1:950,q:1.8,g:.18+.06*turboLevel(),d:.25,a:.006}); burst({f0:350,f1:110,q:.8,g:.27,d:.09,a:.002}); if(tuning&&kit&&!kit.ev) pops(1); },
    scrape(){ burst({f0:2600,f1:1500,q:1.6,g:.30,d:.20,a:.01}); burst({f0:700,f1:420,q:3,g:.22,d:.24,a:.01}); },
    redline:()=>kit?kit.red:7000, tick(f=660){ tone(f,f,.12,.14,'triangle'); },
    ramp(){ tone(120,320,.22,.22,'sawtooth'); burst({f0:600,f1:2400,q:1.2,g:.25,d:.2}); for(let i=0;i<4;i++) tone(210,150,.04,.22,'square',i*.035); },
    land(){ tone(70,32,.30,.75); burst({f0:900,f1:140,q:.6,g:.7,d:.22,a:.002}); burst({f0:1300,f1:820,q:5,g:.24,d:.22,a:.01,at:.04}); },
    end(){ tone(220,55,.8,.16,'triangle'); },
    thunder(at){ burst({f0:240,f1:38,q:.4,type:'lowpass',g:1.4,d:3.4,a:.12,at}); burst({f0:150,f1:45,q:.5,type:'lowpass',g:1.0,d:2.2,a:.3,at:at+.7}); burst({f0:1100,f1:90,q:.4,type:'lowpass',g:.45,d:.6,a:.015,at}); },
    click(){ if(live||!on||!ac||ac.state!=='running') return; },
    /* showroom: start it up and give it two blips */
    rev(name){ if(!init())return; build(name); clearInterval(revI); live=true; if(ac.state!=='running') ac.resume().catch(()=>{}); to(master.gain,on?.9:0,.05); to(roadG.gain,0);to(wetG.gain,0);to(windG.gain,0);to(nitG.gain,0);to(sqG.gain,0);to(wetBus.gain,.16); const ev=kit.ev, t0=ac.currentTime; if(!ev) for(let i=0;i<4;i++) burst({f0:420,f1:200,q:2,g:.24,d:.09,a:.01,at:i*.10}); rpm=ev?0:300; load=1; let popped=0; const f=()=>{ const t=ac.currentTime-t0; let tg=kit.idle, th=.15; if(ev){ tg=t<.5?200:t<2.2?200+9500*Math.pow((t-.5)/1.7,1.4):0; th=1; } else if(t<.42) tg=300; else if(t>1.1&&t<1.55||t>2.15&&t<3.05){ tg=kit.red*(t<2?.62:.95); th=1; } rpm+=(tg-rpm)*(tg>rpm?.17:.085); load+=(th-load)*.3; if(!ev&&t>3.1&&!popped){ popped=1; pops(kitName==='v8'||kitName==='i5'?5:3); if(turboLevel()) burst({f0:4200,f1:900,q:1.5,g:.26,d:.28,a:.005}); } if(turboG){const b=turboLevel()*Math.max(0,(rpm-2200)/5200)*th;to(turboG.gain,Math.min(.1,b*.05),.08);to(turboOsc.frequency,850+b*1500,.08);} setEngine(Math.max(ev?0:280,rpm),load,false,1,t>4.6?Math.max(0,1-(t-4.6)/.5):1); if(t>5.2){ clearInterval(revI); this.stop(); } }; revI=setInterval(f,16); f(); }
  };
})();

/* An original looped track, sequenced live: bass, arpeggio, pad and drums. Opens up while nitro burns. */
const Music = (() => {
  let on=true, out=null, flt=null, timer=0, step=0, next=0, mood=0; try{ on=localStorage.getItem('atg.mus')!=='off'; }catch(e){}
  const BPM=106, S16=60/BPM/4, ROOT=[45,41,48,43,45,41,50,40], MIN=[1,0,0,0,1,0,1,0], hz=m=>440*Math.pow(2,(m-69)/12);
  function note(ac,t,m,d,g,type,to){ const o=ac.createOscillator(), v=ac.createGain(); o.type=type; o.frequency.value=hz(m); v.gain.setValueAtTime(.0001,t); v.gain.exponentialRampToValueAtTime(g,t+.012); v.gain.exponentialRampToValueAtTime(.0001,t+d); o.connect(v); v.connect(to); o.start(t); o.stop(t+d+.03); }
  function drum(ac,t,f0,f1,d,g){ const o=ac.createOscillator(), v=ac.createGain(); o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(f1,t+d*.6); v.gain.setValueAtTime(g,t); v.gain.exponentialRampToValueAtTime(.0001,t+d); o.connect(v); v.connect(out); o.start(t); o.stop(t+d+.02); }
  let nb=null; function hiss(ac,t,d,g,f){ if(!nb){ nb=ac.createBuffer(1,ac.sampleRate/2,ac.sampleRate); const q=nb.getChannelData(0); for(let i=0;i<q.length;i++)q[i]=Math.random()*2-1; } const s=ac.createBufferSource(), b=ac.createBiquadFilter(), v=ac.createGain(); s.buffer=nb; b.type='highpass'; b.frequency.value=f; v.gain.setValueAtTime(g,t); v.gain.exponentialRampToValueAtTime(.0001,t+d); s.connect(b); b.connect(v); v.connect(out); s.start(t); s.stop(t+d+.02); }
  function play(ac,t,n){ const bar=Math.floor(n/16)%8, i=n%16, r=ROOT[bar], th=MIN[bar]?3:4, full=n>=64; if(i%2===0) note(ac,t,r-12+(i===14?12:0),S16*1.7,.20,'sawtooth',flt); if(full||n%128>=32){ const arp=[0,th,7,12,7,th,12,7]; note(ac,t,r+24+arp[(n*3)%8],S16*1.3,.045,'square',flt); } if(i===0) [0,th,7].forEach(k=>note(ac,t,r+12+k,S16*15,.040,'triangle',out)); if(i%8===0||(full&&i===10)) drum(ac,t,130,42,.24,.5); if(i%8===4){ hiss(ac,t,.13,.16,1500); drum(ac,t,210,120,.10,.12); } if(i%2===(full?0:1)) hiss(ac,t,.035,.05,7500); }
  function tick(){ const ac=Sound.ctx(); if(!ac||!out) return; flt.frequency.setTargetAtTime(mood?3800:1150+500*Math.sin(step*.02),ac.currentTime,.12); if(next<ac.currentTime) next=ac.currentTime+.05; while(next<ac.currentTime+.22){ play(ac,next,step++); next+=S16; } }
  return { get on(){return on;}, mood(m){ mood=m; }, toggle(){ on=!on; try{ localStorage.setItem('atg.mus',on?'on':'off'); }catch(e){} if(!on) this.stop(); return on; },
    start(){ if(!on||timer) return; const ac=Sound.ctx(); if(!ac) return; if(!out){ out=ac.createGain(); out.connect(ac.destination); flt=ac.createBiquadFilter(); flt.type='lowpass'; flt.Q.value=3; flt.connect(out); } out.gain.cancelScheduledValues(ac.currentTime); out.gain.setTargetAtTime(.21,ac.currentTime,.3); timer=setInterval(tick,60); tick(); },
    stop(){ if(timer) clearInterval(timer); timer=0; if(out){ const ac=Sound.ctx(); out.gain.setTargetAtTime(0,ac.currentTime,.15); } } };
})();

