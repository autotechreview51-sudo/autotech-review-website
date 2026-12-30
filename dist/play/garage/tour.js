(()=>{
 const home=()=>{navStack=['s-home'];Underground.spotlight()};
 const arcade=$('go-rush').onclick;
 $('start-home').onclick=()=>{navStack=['s-home'];show('s-home',false);refreshHome()};
 $('start-story').onclick=()=>$('go-career').click();
 $('start-chase').onclick=()=>$('go-chase').click();
 $('tour-back').onclick=home;
 $('tour-arcade').onclick=()=>{release();arcade()};
 const road=$('tour-road'),vehicle=$('tour-car'),wx=$('tour-wx'),density=$('tour-density'),view=$('tour-view'),best=$('tour-best'),start=$('tour-start');
 const tracks=Object.keys(ATR_TRACKS).filter(id=>ATR_TRACKS[id].points&&ATR_TRACKS[id].bends.length);
 const cars={gt:['Copper GT','coupe','v6','75to100',Fleet.models.gt.paint],v8:['Storm V8','coupe','v8','over100',0x911a22],hatch:['Northline','hatch','i4','under30',0x188ffe]};
 cars.street=['Apex S6','sedan','i6','40to55',0x3478c2];
 for(const [id,label] of [['street','Apex S6 · I6'],...CARS.map(c=>[c.id,c.make+' '+c.model])]){
 const opt=document.createElement('option');opt.value=id;opt.textContent=label;vehicle.appendChild(opt)}
 let swatch=null;window.testModel=(id,color)=>{swatch=color;vehicle.value=({elite:'v8',rook:'hatch'})[id]||id;open()};
 const lengths=Object.fromEntries(Array.from({length:18},(_,i)=>{const r=Underground.getRace(i);return [r.route,r.D]}));
 lengths.harbourGT=1860;
 const distance=()=>lengths[road.value];
 const ident=()=>[road.value,vehicle.value==='garage'?equippedCar().id:vehicle.value,wx.value,density.value].join('-');
 for(const key of tracks){const o=document.createElement('option');o.value=key;o.textContent=ATR_TRACKS[key].name;road.append(o)}
 road.value='harbourGT';
 let token=0,raf=0,g=null,choice,timer=0;
 function release(){token++;cancelAnimationFrame(raf);g=null;const gl=Rush.glc();if(gl.parentElement===view){$('s-rush').insertBefore(gl,$('road').nextSibling);gl.hidden=true}}
 function config(){
  const own=vehicle.value==='garage',a=cars[vehicle.value];
  const entry=carById(vehicle.value);const car=own?equippedCar():entry||{id:({v8:'elite',hatch:'rook',gt:'gt',street:'street'})[vehicle.value],name:a[0],body:a[1],engine:a[2],price:a[3]};
  const u=S.up;
  choice={kind:'race',tour:true,underground:true,closed:density.value==='clear',gap:density.value==='rush'?38:78,solo:false,ugClass:vehicle.value==='v8'?'elite':'tour',title:ATR_TRACKS[road.value].name,wx:wx.value,route:road.value,D:distance(),car,seed:2877,rivals:[],paint:swatch??(own?parseInt(paintNow().hex.slice(1),16):entry?Fleet.models[entry.id].paint:a[4]),rims:own?S.rims:'stock',wing:own?S.wing:vehicle.value==='v8'?2:0,tune:own?{eng:u.engine,brk:u.brakes,tir:u.tires,nitro:u.nitro}:{eng:1,brk:1,tir:2},n2o:2};
  $('tour-title').textContent=choice.title+'   /   '+(choice.D/1000).toFixed(2)+' km';
  const pb=S.tourTimes?.[ident()];best.textContent=pb?'Best time   '+pb.toFixed(2)+' s':'Set your first time';
  const cv=$('tour-map'),c=cv.getContext('2d');c.clearRect(0,0,260,80);plotCourse(c,choice.route,choice.D,260,80);
  if(g){g.route(choice.route);g.weather(choice.wx);g.reset();timer=0}
 }
 function tick(n){
  if(!$('s-tour').classList.contains('active')||!g)return;
  raf=requestAnimationFrame(tick);if(n-timer<(g.lite?60:30))return;
  const dt=Math.min(.1,(n-timer)*.001);timer=n;
  const gl=Rush.glc(),w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;
  if(gl.dataset.tw!==w+'x'+h){gl.dataset.tw=w+'x'+h;g.resize(w,h)}
  g.frame({modelId:choice.car.id,body:BODY3D[choice.car.body]||'sedan',ugClass:choice.ugClass,paint:choice.paint,rims:choice.rims,wing:choice.wing,pos:800+((n*.77)%35000),speed:840,playerX:0,targetX:0,yaw:0,cam:0,inv:0,nitro:0,shake:0,traffic:[],gates:[],events:[],pickups:[]},dt)
 }
 async function open(){
  release();show('s-tour');const t=++token;
  vehicle.options[1].textContent=equippedCar().make+' '+equippedCar().model+' · Garage';
  if(matchMedia('(pointer:coarse)').matches)$('tour-tip').textContent='Steer on the left. Gas and brake on the right. Tap the map to zoom.';
  start.disabled=true;config();await Rush.load3D();if(t!==token||!$('s-tour').classList.contains('active'))return;
  const gl=Rush.glc();view.append(gl);gl.hidden=false;gl.dataset.tw='';g=Rush.gfx();config();start.disabled=false;raf=requestAnimationFrame(tick)
 }
 function drive(){
  if(start.disabled)return;
  $('tour-result').hidden=true;release();const key=ident();
  Drive.start({...choice,tune:{...choice.tune}},r=>{
   navStack=['s-home'];if(r.how==='done'){S.tourTimes??={};S.tourTimes[key]=Math.min(r.time,S.tourTimes[key]||Infinity);save()}
   open();if(r.how==='quit')return;
   $('tour-outcome').textContent=r.how==='done'?(r.time===S.tourTimes[key]?'Personal best':'Finish'):'Run ended';
   $('tour-score').textContent=r.time.toFixed(2)+' s   ·   '+r.top+' km/h   ·   '+r.passes+' clean passes';
   $('tour-result').hidden=false
  })
 }
 for(const input of [road,vehicle,wx,density])input.onchange=config;
 vehicle.onchange=()=>{swatch=null;config()};start.onclick=drive;$('tour-again').onclick=drive;$('tour-ok').onclick=()=>$('tour-result').hidden=true;
 $('start-tour').onclick=open;$('go-rush').onclick=open;
})();
