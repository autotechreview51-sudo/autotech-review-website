/* A time trial is a shared seed plus a compact driving line. No account or network writes. */
const Sprint=(()=>{
 const DAYS=7, routes=['gardiner','downtown','lakeshore','h401','tunnel','dvp'], skies=['dusk','night','sunrise','storm','day'];
 const week=()=>Math.floor(daysBetween('2026-01-05',torontoDate())/DAYS);
 function course(w=week()){return {mode:'sprint',week:w,seed:hash32('atr-60-v2-'+w),route:routes[w%routes.length],wx:skies[Math.floor(w/2)%skies.length],std:true}}
 const code=(w,points)=>w.toString(36)+'-'+btoa(String.fromCharCode(...points)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
 function read(s){
   if(!s||s.length>680||!/^[0-9a-z]{1,4}-[\w-]+$/.test(s))return null;
   try{
    const w=parseInt(s.split('-')[0],36), raw=atob(s.slice(s.indexOf('-')+1).replaceAll('-','+').replaceAll('_','/'));
    if(!Number.isInteger(w)||w<0||w>week()+1||raw.length<4||raw.length>482||raw.length%2||raw.charCodeAt(0)!==0)return null;
    let d=0;const line=[];
    for(let i=0;i<raw.length;i+=2){
      let v=raw.charCodeAt(i);if(v>215)return null;d+=v;
      line.push([d/10,(raw.charCodeAt(i+1)-127)/128]);
    }
    return d>0?{w,line,d:Math.round(d/10),code:s}:null;
   }catch{return null}
 }
 const fromHash=()=>read(location.hash.startsWith('#ghost=')?location.hash.slice(7):'');
 let guest=fromHash(),record=null,opponent=null,last=null;
 function local(w){try{return read(localStorage.getItem('atr.preview.ghost.'+w))}catch{return null}}
 function home(){
    let r=guest||local(week()),w=r?r.w:week(),c=course(w);
    document.querySelector('.playnow span').textContent=guest?'Race this ghost':'60-second sprint';
    $('stage-title').textContent=guest?'Ghost challenge':'Toronto Rush';
    $('stage-where').textContent=ROUTE_LIST[c.route].name+'   /   60 SEC';
    $('stage-detail').textContent=guest?'Race a friend · '+num(r.d)+' m':r?'Your ghost · '+num(r.d)+' m':'Beat the pace car · 2,100 m';
    $('leave-race').hidden=!guest;
    $('share-note').textContent='';
    $('ghost-copy').hidden=!!guest||!local(week());
    $('stage-sub').textContent=guest?'SHARED RUN':'WEEKLY SPRINT';
 }
 function reset(){guest=null;try{history.replaceState(null,'',location.pathname+location.search)}catch{} home()}
 function start(r){
   opponent=guest||local(r.week);
   record={w:r.week,points:[0,127],last:0};last=null;
   return opponent?.d||2100;
 }
 function sample(t,d,x){
   if(!record||record.points.length>=482||t+1e-6<record.points.length/8)return;
   const at=Math.round(d*10);record.points.push(clamp(at-record.last,0,215),clamp(127+Math.round(x*128),0,255));record.last=at;
 }
 function rival(t){
   if(!opponent)return {d:Math.max(0,35*t-5*Math.sin(t*Math.PI/6)),x:Math.round(Math.sin(t*.56))*.62};
   let i=t*4,k=Math.floor(i),l=opponent.line;
   if(k>=l.length-1)return {d:opponent.d,x:l.at(-1)[1],done:true};
   let a=l[k],b=l[k+1];return {d:a[0]+(i-k)*(b[0]-a[0]),x:a[1]+(i-k)*(b[1]-a[1])};
 }
 function finish(m,x){
   // Append the fractional last sample on a crash. Snap to the displayed metre.
   const a=record.points;
   if(a.length<482 && record.last<m*10){
     a.push(m*10-record.last,clamp(127+Math.round(x*128),0,255));
   }else{
     let delta=m*10-record.last;
     for(let i=a.length-2;i>0&&delta;i-=2){let next=clamp(a[i]+delta,0,215);delta-=next-a[i];a[i]=next}
   }
   last=read(code(record.w,record.points));record=null;
   if(last&&last.d>(local(last.w)?.d||0)){
     try{localStorage.setItem('atr.preview.ghost.'+last.w,last.code);
     for(const key of Object.keys(localStorage))if(key.startsWith('atr.preview.ghost.')&&Number(key.split('.').pop())<week()-12)localStorage.removeItem(key)}catch{}
   }
   return last;
 }
 async function share(ghost,feedback){
   if(!ghost)return;
   const url=SITE+'#ghost='+ghost.code;
   const text='Beat my '+num(ghost.d)+' m sprint in AutoTech Garage. Same GT, same course, 60 seconds.';
   try{if(navigator.share){await navigator.share({title:'Toronto Rush',text,url});return}}catch(e){if(e.name==='AbortError')return}
   try{await navigator.clipboard.writeText(url);feedback.textContent='Ghost link copied'}catch{
     const input=el('input');input.readOnly=true;input.value=url;feedback.textContent='Copy this link';feedback.append(input);input.select()
   }
 }
 function open(){Rush.challenge(null);Rush.pick('sprint');show('s-rush');Rush.prime()}
 function bind(){
   const main=document.querySelector('.playnow');
   main.innerHTML='<b>PLAY NOW</b><span>60-second sprint</span><i aria-hidden="true">❯❯</i>';
   main.onclick=()=>{if(Rush.pending()){ $('chal').click(); }else open();
     let t=performance.now();function wait(){if(!$('s-rush').classList.contains('active')||$('rush-start').hidden)return;
     if(!$('rush-go').disabled)$('rush-go').click();else if(performance.now()-t<90000)setTimeout(wait,100)}wait()};
   $('go-rush').onclick=()=>{Rush.challenge(null);Rush.pick('endless','downtown');show('s-rush');Rush.prime()};
   $('ghost-copy').onclick=()=>share(local(week()),$('share-note'));
   $('leave-race').onclick=reset;
   addEventListener('hashchange',()=>{guest=fromHash();home()});
   $('s-home').insertBefore($('sprint-cover'),main);
   let pool=$('extras');document.querySelectorAll('.hookcard').forEach(x=>pool.append(x));
   $('s-home').insertBefore($('race-actions'),$('go-career'));
   $('s-home').insertBefore(document.querySelector('.modes'),$('go-career'));
   $('s-home').insertBefore($('go-chase'),$('go-career'));
   $('s-home').insertBefore($('how-rush'),document.querySelector('.sitefoot'));
   $('s-home').insertBefore(pool,document.querySelector('.sitefoot'));
   const original=refreshHome;refreshHome=()=>{original();home()};
   refreshHome();
 }
 return {course:()=>course(guest?.w??week()),home,bind,start,sample,rival,finish,shareLast:()=>share(last,$('e-msg')),get rivalName(){return guest?'FRIEND':opponent?'BEST':'PACE'},get hasLast(){return !!last}};
})();
