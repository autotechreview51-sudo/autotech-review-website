/* The Last Garage. Local progress, optional anonymous playtest summary and unranked time challenges. */
window.Legacy=(()=>{
 const U=Underground,L=League,a=U.series(),home=$('gt-launch'),stateKey='atr.lg.test.1',ch=L.chapters;
 const club=window.RUSH_CLUB||{},host='https://www.autotechreview.ca/play/garage/';
 const dialog=document.createElement('dialog');dialog.id='lg';dialog.setAttribute('aria-label','The Last Garage');document.body.append(dialog);
 const elem=(tag,cls,txt)=>{const e=document.createElement(tag);e.className=cls||'';if(txt!==undefined)e.textContent=txt;return e};
 const btn=(label,fn,cls='')=>{const b=elem('button',cls,label);b.onclick=fn;return b};
 const clock=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0'),num=i=>String(i).padStart(2,'0');
 let clean=()=>{},lastPage='story',busy=false,back=null,guest=null;
 const route=r=>ATR_TRACKS[r.route].name;
 function record(event,kind){
  try{
   const iso=torontoDate(),m=JSON.parse(localStorage.getItem(stateKey)||'null')||{v:1,first:iso,starts:0,finishes:0,shares:0,partner:0,second:false,d1:false,d7:false};
   if(event==='start'){const day=daysBetween(m.first,iso);if(day===1)m.d1=true;if(day===7)m.d7=true;
     m.starts++;if(m.starts===2&&m.first===iso)m.second=true}
   if(event==='finish'){m.finishes++;if(m.starts===1)m.firstFinish=true}
   if(event==='share')m.shares++;
   if(event==='partner')m.partner++;
   if(event)localStorage.setItem(stateKey,JSON.stringify(m));return m
  }catch{return null}
 }
 function opening(r,rr){record('finish','opening');if(!r.daily&&a.chapter===0)a.chapter=1}
 function close(){
   clean();clean=()=>{};dialog.replaceChildren();if(dialog.open)dialog.close();back=null
 }
 function page(cls,onBack=close){
   clean();clean=()=>{};dialog.replaceChildren();dialog.className=cls;back=onBack;
   if(!dialog.open)dialog.showModal();
   const wrap=elem('section','lg-wrap');dialog.append(wrap);return wrap
 }
 dialog.addEventListener('cancel',e=>{e.preventDefault();back?.()});
 function top(root,label,fn=close){
   const h=elem('header','lg-head');h.append(btn('←  Back',fn),elem('b','',label),elem('span','','TORONTO   /   10'));root.append(h)
 }
 const themes=[['Night shift','blue','five','blue','night'],['Redline','red','gt','red','dusk'],['Founders’ gold','black','mesh','orange','sunrise'],['Aurora','violet','mesh','mint','storm']];
 function cosmetics(){
   const box=page('pit',()=>hub(lastPage));top(box,'FIVE LUG   /   REWARDS',()=>hub(lastPage));
   const body=elem('div','lg-cos');
   body.append(elem('h2','','Club pass'),elem('p','','Free permanent designs. Apply to your selected garage car and change the garage lighting. No performance advantage.'));
   themes.forEach(([label,p,r,g,light],i)=>{
    const need=[2,4,8,0][i],ok=i===3?a.unlockedCup:a.chapter>=need;
    const b=btn(label+'   /   '+(ok?(a.theme===i?'Fitted':'Fit design'):need?'Chapter '+need:'Finish a monthly cup'),()=>{
      a.theme=i;U.styleReward(p,r,g,light);close();U.garage()
    },'lg-reward');b.disabled=!ok;b.style.setProperty('--colour',PAINTS.find(c=>c.id===p).hex);body.append(b)
   });
   body.append(btn('My playtest summary',report));box.append(body)
 }
 function report(){
   const box=page('pit',cosmetics);top(box,'ON THIS BROWSER ONLY',cosmetics);
   const m=record(),body=elem('div','lg-cos');
   body.append(elem('h2','','My runs'),elem('p','','Opening, daily, story, cup and weekly time trials. No account or automatic upload. If you’re testing the game, you can send this summary to the organizer once.'));
   if(m){
    body.append(elem('b','',m.finishes+' finishes   /   '+m.starts+' starts   /   '+m.shares+' shares'));
    const out=elem('textarea','');out.readOnly=true;out.value=JSON.stringify({...m,age:daysBetween(m.first,torontoDate()),first:undefined});body.append(out,btn('Select summary',()=>{out.focus();out.select()}))
   }else body.append(elem('p','','Storage is unavailable on this device.'));
   box.append(body)
 }
 function story(i){
  const row=ch[i],r=i?U.getRace(row[1]):{route:'harbourGT',D:1860,wx:'dusk',field:7,car:2,rival:'Vega',skill:.83};
  return {...r,kind:'story',i,title:row[0],id:'s'+i,goal:row[6],rival:['Vega','Theo','Mina','Cole','Elise','Cole','Hale','Mina'][i],skill:[.83,.65,.69,.72,.73,.76,.77,.8][i],field:[7,3,4,4,4,5,4,0][i],car:2}
 }
 function weekly(){
   const w=L.week(torontoDate()),r=U.getRace(L.course(w)),p=L.unpack(club.hostRun?.split('#trial=').pop(),w,r.D);
   const guestRun=L.unpack(guest,w,r.D);
   return {...r,kind:'week',id:'w'+w,w,field:0,title:guestRun?'Beat a friend':p?'Beat Rishi':'Weekly time trial',targetRun:guestRun||p,goal:'Set a time'}
 }
 function cup(i,month=torontoDate().slice(0,7)){
   const slot=L.cup(month)[i];return {...U.getRace(slot),kind:'cup',i,month,title:'Toronto Cup  /  '+(i+1),id:'c'+month+'-'+i,goal:'Finish for points',field:6,skill:.72+.035*i,car:2}
 }
 function partner(row,r){
   const p=club.partner;if(!p||!['cup','week'].includes(r.kind)||!p.start||!p.end||!p.name||p.end<torontoDate()||p.start>torontoDate())return;
   const b=btn('Sponsored by '+p.name+'  ↗',()=>{
    try{const url=new URL(p.url);if(url.protocol!=='https:')return;record('partner');window.open(url.href,'_blank','noopener,noreferrer')}catch{}
   },'lg-partner');row.append(b)
 }
 function hub(k='story',i){
   lastPage=k;const month=torontoDate().slice(0,7),m=a.months[month]||{stage:0,points:0};
   const j=i??(k==='story'?Math.min(7,a.chapter):Math.min(2,m.stage));
   const r=k==='week'?weekly():k==='cup'?cup(j):story(j);
   const root=page('pit');top(root,'THE LAST GARAGE');
   if(k==='story')root.append(elem('div','lg-portrait poster '+ch[j][3]));
   const body=elem('div','lg-layout'),rail=elem('nav','lg-tabs'),box=elem('article','lg-main');
   for(const [id,title] of [['story','Story races'],['week','Time trial'],['cup','Monthly cup']])rail.append(btn(title,()=>hub(id),id===k?'picked':''));
   rail.append(btn('Club pass',cosmetics),btn('Manage shop',()=>{close();$('go-career').click()}),btn('60s sprint',()=>{close();navStack=['s-home'];show('s-home',false);refreshHome();document.querySelector('.playnow').click()}));
   const head=k==='story'?'CHAPTER '+num(j+1)+' / 08   •   '+(a.legacy||['Shuttered','First repair','Lights on','Workshop','Two lifts','Service bay','Full crew','Race shop','Open for business'][a.chapter]):k==='week'?'WEEK '+r.w+'   /   SAME GT · SAME SETUP':month+'   /   '+m.points+' PTS   •   '+m.stage+' / 3 FINISHED';
   box.append(elem('small','',head),elem('h2','',r.title));
   let hint=k==='story'?ch[j][4]:k==='cup'?'Complete all three rounds to earn the Aurora design. Finish higher for more points.':r.targetRun?'Chase the recorded line. Target time '+clock(r.targetRun.time)+'.':'Set a time, then share your ghost. Friends have until Monday in Toronto to beat it.';
   if(k==='week'&&guest&&!r.targetRun)hint='This challenge has expired or is invalid. Set a time on this week’s new route.';
   box.append(elem('p','',hint));
   const line=elem('div','lg-course'),map=elem('canvas');map.width=276;map.height=122;plotCourse(map.getContext('2d'),r.route,r.D,276,122);
   const info=elem('div');info.append(elem('b','',route(r)+'  ·  '+(r.D/1000).toFixed(2)+' km'),elem('span','',r.wx.toUpperCase()+'  /  '+r.goal+(a.pbs[r.id]?'  /  '+clock(a.pbs[r.id].time):'')));
   line.append(map,info);box.append(line);
   const chapters=elem('div','lg-list');
   if(k!=='week'){
     for(let n=0;n<(k==='story'?8:3);n++){
      const rank=k==='story'?a.chapter:m.stage,b=btn((n<rank?'✓ ':'')+num(n+1),()=>hub(k,n),j===n?'picked':'');
      b.disabled=n>rank;chapters.append(b)
     }
   }
   const actions=elem('div','lg-buttons');
   actions.append(btn(k==='story'?'Play chapter':'Start race',()=>k==='story'?film(r):run(r),'orange'));
   if(k==='story')actions.append(btn('Skip intro',()=>run(r)));
   if(k==='week'&&a.pbs[r.id])actions.append(btn('Share best',()=>share(r,a.pbs[r.id],box)));
   if(k==='week'&&guest)actions.append(btn('Leave link',()=>{guest=null;history.replaceState(null,'',location.pathname+location.search);hub('week')}));
   box.append(chapters,actions);partner(box,r);
   if(k==='story'&&a.chapter===8)box.append(btn('Garage dedication',dedicate));
   body.append(rail,box);root.append(body)
 }
 function dedicate(){
  const root=page('pit',()=>hub('story'));top(root,'THE DEED   /   FIVE LUG MOTORS',()=>hub('story'));
  const body=elem('div','lg-cos');body.append(elem('h2','','The other key'),elem('p','','Who will run the shop beside you? Choose the sign that appears in your garage.'));
  for(const title of ['Nadia & Co.','Mina Racing','Five Lug Academy'])body.append(btn(title,()=>{a.legacy=title;U.saveState();close();U.garage()}));
  root.append(body)
 }
 function speak(text){
  if(!a.voice||!window.speechSynthesis)return;
  const voice=speechSynthesis.getVoices().find(x=>x.localService&&/^en/i.test(x.lang));
  if(!voice)return;
  speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.rate=1.04;speechSynthesis.speak(u)
 }
 function film(r){
   const row=ch[r.i],root=page('lg-film',()=>hub('story',r.i)),v=elem('video','lg-reel');
   v.muted=true;v.playsInline=true;v.loop=true;v.src='story'+row[2]+'.mp4';
   const title=elem('div','lg-title'),sub=elem('h2','',row[0]);title.append(elem('small','','FIVE LUG MOTORS   /   '+num(r.i+1)),sub);
   const lower=elem('div','lg-dialogue'),line=elem('p','',row[4]),next=btn('Continue  →',advance,'orange');
   const voice=btn(a.voice?'Voice on':'Voice off',()=>{a.voice=!a.voice;U.saveState();voice.textContent=a.voice?'Voice on':'Voice off';if(a.voice){speak(line.textContent);if(!window.speechSynthesis?.getVoices().some(x=>x.localService&&/^en/i.test(x.lang)))voice.textContent='No local voice'}else window.speechSynthesis?.cancel()});
   lower.append(elem('small','',row[3]),line,next,voice);const shot=elem('div','lg-portrait '+row[3]);root.append(v,shot,title,lower,btn('Skip  ›',()=>run(r),'lg-skip'));
   v.play().catch(()=>{});let scene=0;
   function advance(){
    if(scene++)return run(r);line.textContent=row[5];next.textContent='Race  →';speak(row[5]);title.classList.add('fade');if(v.readyState>1)shot.classList.add('cut');else shot.className='lg-portrait'
   }
   speak(row[4]);clean=()=>{v.pause();v.removeAttribute('src');v.load();if(a.voice)window.speechSynthesis?.cancel()}
 }
 async function run(r){
   if(busy)return;close();busy=true;lastPage=r.kind;
   if(r.kind==='story'&&!r.i){busy=false;$('gt-start').click();return}
   if(r.kind==='week'&&r.w!==L.week(torontoDate())||r.kind==='cup'&&r.month!==torontoDate().slice(0,7)){busy=false;return hub(r.kind)}
   const pb=a.pbs[r.id],t=r.targetRun||pb;
   const look=r.kind==='story'?U.garageLook():{paint:Fleet.models.gt.paint,rims:'stock'};
   const cfg={kind:'race',underground:true,closed:true,keyRun:true,series:true,title:r.title,goal:r.goal,route:r.route,wx:r.wx,D:r.D,seed:2877,car:U.gt,ugClass:'gt',...look,n2o:2,solo:!r.field,ghostRun:t?.samples,pb:t?.time,benchmark:t?.splits,rivals:r.field?U.field(r,5):[],tune:r.kind==='story'?U.storyTune():{eng:1,tir:2,brk:2,suspension:1,turbo:1,nitro:1}};
   record('start',r.kind);if(!S.ctl.steer)S.ctl.steer='buttons';
   let done=false;function end(rr){
    if(done)return;done=true;busy=false;navStack=['s-home'];U.spotlight();
    if(rr.how==='quit')return hub(r.kind,r.i);
    if(rr.how==='unavailable'){hub(r.kind,r.i);dialog.querySelector('.lg-main p').textContent='3D is unavailable. Switch graphics to Auto in settings.';return}
    const outcome=L.settle(a,r,rr);
    if(rr.how==='done'){record('finish',r.kind);U.victory(outcome.prize)}
    result(r,rr,outcome)
   }
   try{await Drive.start(cfg,end)}catch(e){if(done)throw e;console.error(e);end({how:'unavailable'})}
 }
 async function share(r,rr,where){
   const str=L.pack(r.w,rr);if(!str){where.append(elem('p','','This run exceeds four minutes. Try a shorter run to share.'));return}
   const url=host+'#trial='+str,text='Can you beat '+clock(rr.time)+' on '+route(r)+'? Same Copper GT. Same setup.';
   try{
    if(navigator.share)await navigator.share({url,text,title:'AutoTech Rush'});
    else {await navigator.clipboard.writeText(url);where.append(elem('small','','Challenge link copied'))}
    record('share')
   }catch(e){if(e.name==='AbortError')return;const copy=elem('textarea');copy.value=url;copy.readOnly=true;where.append(copy);copy.select()}
 }
 function result(r,rr,o){
   const ok=rr.how==='done',root=page('pit',()=>hub(r.kind)),storyMode=r.kind==='story';
   top(root,r.title,()=>hub(r.kind));const box=elem('div','lg-cos'),gap=r.targetRun?Math.round((rr.time-r.targetRun.time)*100)/100:o.delta;
   box.append(elem('small','',route(r).toUpperCase()+'   /   '+(ok?(r.field?'P'+rr.place+' OF '+rr.field:'TIME TRIAL'):'DNF')),elem('h2','',!ok?'Try again':!o.pass?'So close':storyMode?'Chapter clear':r.targetRun?(gap<0?'You beat it':gap===0?'Dead heat':'Close the gap'):o.best?'New best':'Finish'));
   if(ok)box.append(elem('b','',clock(rr.time)+(gap!=null?'   /   '+(gap>0?'+':'')+gap.toFixed(2)+' s vs '+(r.targetRun?'target':'best'):'')+(o.prize?'     +'+o.prize+' CR':'')));
   box.append(elem('p','',!o.pass?'Goal  /  '+r.goal:storyMode?ch[r.i][8]:r.kind==='cup'?'You have '+a.months[r.month].points+' points. '+(a.months[r.month].stage===3?'Aurora is yours. Open Club pass to fit it.':'Complete the series to unlock Aurora.'):'Send your run to a friend. Your car setup is locked for a fair race.'));
   const row=elem('div','lg-buttons');
   if(o.pass&&storyMode)row.append(btn(r.i===7?'Choose the sign':'Next chapter',r.i===7?dedicate:()=>hub('story',r.i+1),'orange'));
   if(o.pass&&r.kind==='cup')row.append(btn(r.i===2?'Club pass':'Next round',r.i===2?cosmetics:()=>hub('cup'),'orange'));
   row.append(btn('Retry',()=>run(r),row.childElementCount?'':'orange'));
   if(ok){row.append(btn('Replay',()=>replay(r,rr,()=>result(r,rr,o))));if(r.kind==='week')row.append(btn('Share run',()=>share(r,rr,box)))}
   row.append(btn('Home',close));box.append(row);partner(box,r);root.append(box)
 }
 function replay(r,rr,returnTo,panel){
   if((rr.samples?.length||0)<4)return;
   const exit=()=>{close();if(typeof returnTo==='function')returnTo();else panel?.querySelector('button')?.focus()};
   const root=page('lg-movie',exit),g=Rush.gfx(),gl=Rush.glc();if(!g)return exit();
   const data=rr.samples;let t=Math.max(0,rr.time-14),last=performance.now(),raf,paused=false,cam=0;
   const controls=elem('div','lg-playback'),stamp=elem('b'),pause=btn('Pause',()=>{if(t>=rr.time)t=0;paused=!paused;pause.textContent=paused?'Play':'Pause'});
   controls.append(stamp,btn('Full run',()=>{t=0;paused=false;pause.textContent='Pause'}),btn('Camera',()=>{cam=(cam+1)%3}),pause,btn('Results',exit,'orange'));root.append(gl,controls);
   gl.hidden=false;g.route(r.route);g.weather(r.wx);g.reset();g.resize(dialog.clientWidth,dialog.clientHeight);
   function tick(now){
    const dt=Math.min(.1,(now-last)/1000);last=now;
    if(!paused&&!document.hidden)t=Math.min(rr.time,t+dt);
    const i=Math.min(data.length-4,Math.floor(t*8)*2),f=Math.min(1,Math.max(0,t*8-i/2));
    const s=data[i]+(data[i+2]-data[i])*f,x=data[i+1]+(data[i+3]-data[i+1])*f,v=(data[i+2]-data[i])*.8;
    const camera=cam===2?{pursuit:true}:cam===1?{cam:1}:{cam:0};
    g.frame({modelId:'gt',ugClass:'gt',body:'gt',pos:s*10,playerX:x/580,targetX:x/580,speed:v*100,time:t,paint:Fleet.models.gt.paint,...(r.kind==='story'?U.garageLook():r.kind?{rims:'stock'}:{}),...camera,yaw:Math.atan2((data[i+3]-data[i+1])*.08,Math.max(3,v)),lat:0,traffic:[],events:[],pickups:[],gates:[{s:r.D,label:'FINISH',color:'#ffffff'}],shake:0,nitro:0,inv:0},paused?0:dt);
    stamp.textContent='SOLO REPLAY   /   '+clock(t);
    if(t>=rr.time){paused=true;pause.textContent='Restart'}
    raf=requestAnimationFrame(tick)
   }
   clean=()=>{cancelAnimationFrame(raf);$('s-rush').insertBefore(gl,$('road').nextSibling);gl.hidden=true;g.reset()};
   raf=requestAnimationFrame(tick)
 }
 $('start-story').onclick=()=>hub('story');$('key-week').onclick=()=>hub('week');$('lg-cup').onclick=()=>hub('cup');
 function invite(){
  if(busy||!$('s-underground').classList.contains('active')||home.hidden)return;
  if(location.hash==='#weekly')return hub('week');
  if(location.hash==='#story')return hub('story');
  if(location.hash==='#cup')return hub('cup');
  if(location.hash.startsWith('#trial=')){guest=location.hash.slice(7);hub('week')}
 }
 if(weekly().targetRun)$('key-week').textContent='Beat Rishi';
 addEventListener('hashchange',invite);invite();
 return {opening,record,replay,hub}
})();
