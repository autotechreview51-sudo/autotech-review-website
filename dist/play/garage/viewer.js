(()=>{
const box=document.createElement('dialog');box.id='workshop';
box.innerHTML='<canvas aria-label="Three-dimensional car preview. Drag to rotate or scroll to zoom." tabindex="0"></canvas><header><button id="ws-close" aria-label="Close showroom">←</button><div><small id="ws-seq"></small><select aria-label="View model" id="ws-list"></select></div><button id="ws-drive">Test drive &nbsp; ↗</button></header><button id="ws-prev" aria-label="Previous car">‹</button><button id="ws-next" aria-label="Next car">›</button><div id="ws-zoom"><button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button></div><div id="ws-tray"><div id="ws-colors"></div><div id="ws-pose"></div><button id="ws-lights" aria-pressed="false">Brake lights</button></div><small id="ws-tip">DRAG TO ROTATE &nbsp; / &nbsp; SCROLL TO ZOOM</small>';
document.body.appendChild(box);
const cv=box.querySelector('canvas'),ctx=cv.getContext('2d'),list=$('ws-list'),cars=Object.values(Fleet.models),q=Math.PI;
let angle=.77,pitch=.182,zoom=1,paint=0,brake=false,m,pan=0,rise=0,active=null,pending=0,timer,options={},startId;
const poses=[['Front',q,.128,1],['Side',q/2,.092,1],['Rear',0,.147,1],['Wheel',q/2,.044,2.86],['Reset',.77,.182,1]];
const grad=(n,...colors)=>{let g=ctx.createLinearGradient(0,0,0,n);colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g};
function glow(x,y,w,h,color){
 ctx.save();ctx.translate(x,y);ctx.scale(w,h);let g=ctx.createRadialGradient(0,0,.03,0,0,1);g.addColorStop(0,color);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
}
function draw(full){
 if(!box.open)return;
 const W=box.clientWidth,H=box.clientHeight,dpr=full?Math.min(1.75,1800/W,Math.max(1,devicePixelRatio)):Math.min(1,680/W);
 cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
 ctx.scale(dpr,dpr);ctx.imageSmoothingQuality='high';
 const tilt=Math.sin(pitch),w=Math.abs(Math.cos(angle)),l=Math.abs(Math.sin(angle));
 const span=m.width*w+m.length*l,deep=m.length*w+m.width*l;
 let scale=Math.min((W*.773)/(span+.57),H*.513/(m.h+.22+tilt*deep*.85))*zoom;
 const x=W/2,y=H*.509,foot=y+scale*(m.h*.46+rise)*Math.cos(pitch);
 ctx.fillStyle=grad(H,'#050912','#16222e','#566479','#1e2937','#080f19');ctx.fillRect(0,0,W,H);
 glow(x,H*.47,W*.73,H*.46,'#becdd7ae');
 const bottom=H*.585;
 ctx.fillStyle='#07111b';ctx.fillRect(0,bottom,W,3);
 ctx.fillStyle=grad(H,'#070a10','#505964','#354352','#090f18');ctx.fillRect(0,bottom+2,W,H);
 ctx.lineWidth=1;ctx.strokeStyle='#09122455';
 for(let i=-8;i<=8;i++){
 ctx.beginPath();ctx.moveTo(x+i*W*.113,bottom+1);ctx.lineTo(x+i*W*.356,H);ctx.stroke();
 ctx.fillStyle='#050b151f';ctx.fillRect(x+i*W*.198,0,1,bottom)}
 for(let i=0;i<5;i++)ctx.fillRect(0,bottom+H*.013*i*i,W,1);
 for(const d of [-1,1]){
 glow(W*(.5+d*.43),H*.42,W*.22,H*.37,d<0?'#ea945354':'#8ccfff77');
 ctx.fillStyle=d<0?'#ffca98':'#c8edff';ctx.fillRect(W*(.5+d*.426),H*.247,2,H*.315);
 ctx.fillStyle='#d5eaffb3';ctx.fillRect(W*(d<0?0:.923),bottom-1,W*.077,2)}
 const own=m.id===startId,model=Fleet.get(m.id,own?options.rims:'stock',own?options.wing:0,full?0:1);
 const k=full?Math.min(1.65,2080/W):Math.min(.77,604/W);
 const img=Studio.picture(model,Math.round(W*k),Math.round(H*k),angle,pitch,scale*k,paint,brake,pan,rise);
 ctx.save();ctx.translate(0,foot*1.83);ctx.scale(1,-.83);ctx.globalAlpha=.13;ctx.filter='blur(3px)';ctx.drawImage(img,0,y-H/2,W,H);ctx.restore();
 glow(x,foot,scale*span*.7,scale*(.22+tilt*deep*.93),'#010306f0');
 for(const side of [-1,1])for(const axle of [-1,1]){
 const z=m.wb*axle/2-(m.type==='truck'?.19:0),a=side*(m.width/2-.11);
 const t=a*Math.sin(angle)+z*Math.cos(angle),r=scale/(1-t/13);
 glow(x+(a*Math.cos(angle)-z*Math.sin(angle)-pan)*r,y+r*(tilt*t+(m.h*.46+rise)*Math.cos(pitch)),r*.57,r*.101,'#010103ef')}
 if(brake&&Math.cos(angle)>.2)glow(x-scale*m.length*.5*Math.sin(angle),foot+scale*tilt*deep*.42,scale*1.25,scale*.21,'#fe163343');
 ctx.drawImage(img,0,y-H/2,W,H);
}
function update(){
 if(!box.open)return;
 if(!pending)pending=requestAnimationFrame(()=>{pending=0;draw(false)});
 clearTimeout(timer);timer=setTimeout(()=>draw(true),165)
}
function pose(i){
 [,angle,pitch,zoom]=poses[i];pan=i===3?m.wb*.5+(m.type==='truck'?.19:0):0;rise=i===3?m.R-m.h*.46:0;update()
}
poses.forEach(([name],i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>pose(i);$('ws-pose').append(b)});
function select(id){
 m=Fleet.models[id]||cars[0];list.value=m.id;
 const index=cars.indexOf(m),patrol=m.id.startsWith('patrol');
 $('ws-seq').textContent='MODEL   '+String(index+1).padStart(2,'0')+'  /  '+cars.length+'     •     '+(patrol?'PATROL':index<4?'UNDERGROUND':m.type.toUpperCase());
 $('ws-drive').hidden=patrol;
 paint=(m.id===startId?options.paint:null)??m.paint;
 const colors=$('ws-colors');colors.replaceChildren();
 const chips=[[paint,'Original'],[0xe2e6ed,'Pearl'],[0x262933,'Graphite'],[0xb71828,'Crimson'],[0x2361bf,'Blue'],[0xe9a329,'Gold']];
 for(const [col,label] of chips){const b=document.createElement('button');b.title=label;b.setAttribute('aria-label',label+' preview');b.style.background='#'+col.toString(16).padStart(6,'0');b.setAttribute('aria-pressed',String(col===paint));b.onclick=()=>{paint=col;for(const a of colors.children)a.setAttribute('aria-pressed',String(a===b));update()};colors.append(b)}
 if(m.id==='gt'){angle=2.32;pitch=.147;zoom=1;pan=rise=0;update()}else pose(4)
}
for(const item of cars){let o=document.createElement('option');o.textContent=item.name;o.value=item.id;list.append(o)}
list.onchange=()=>select(list.value);
function next(i){select(cars[(cars.indexOf(m)+i+cars.length)%cars.length].id)}
$('ws-prev').onclick=()=>next(-1);$('ws-next').onclick=()=>next(1);
$('ws-lights').onclick=e=>{brake=!brake;e.currentTarget.setAttribute('aria-pressed',String(brake));update()};
$('ws-close').onclick=()=>box.close();
$('ws-drive').onclick=()=>{box.close();window.testModel(m.id,paint)};
box.onclose=()=>{if(location.hash==='#copper-gt')history.replaceState(null,'',location.pathname+location.search);cancelAnimationFrame(pending);pending=0;clearTimeout(timer);active=null};
box.onkeydown=e=>{if(e.target===list)return;if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();angle+=e.key==='ArrowLeft'?-.23:.23;update()}};
function mag(d){zoom=Math.min(3.8,Math.max(.71,zoom*d));update()}
$('ws-zoom').firstChild.onclick=()=>mag(1.22);$('ws-zoom').lastChild.onclick=()=>mag(1/1.22);
cv.onwheel=e=>{e.preventDefault();mag(e.deltaY<0?1.11:1/1.11)};
cv.onpointerdown=e=>{active=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!active)return;angle+=(active[0]-e.clientX)*.009;pitch=Math.max(.02,Math.min(.74,pitch+(e.clientY-active[1])*.004));pan=rise=0;active=[e.clientX,e.clientY];update()};
cv.onpointerup=cv.onlostpointercapture=cv.onpointercancel=()=>active=null;
window.addEventListener('resize',update);
window.viewModel=(id,opts={})=>{startId=id;options=opts;box.showModal();select(id);cv.focus()};
$('open-models').onclick=()=>window.viewModel('gt');
if(location.hash==='#copper-gt')requestAnimationFrame(()=>window.viewModel('gt'));
})();
