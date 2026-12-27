'use strict';
const $=id=>document.getElementById(id),cv=document.querySelector('canvas'),c=cv.getContext('2d'),art=new Image(),q=new URL(location).searchParams;
art.src='/play/cars.webp';
const today=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Toronto'}),date=/^20\d\d-\d\d-\d\d$/.test(q.get('day'))?q.get('day'):today,target=Math.max(0,Math.min(30000,parseInt(q.get('beat'))||0)),key='rush1'+date;
let seed=Number(date.replaceAll('-','')),rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const waves=Array.from({length:32},(_,i)=>{let gate=Math.floor(rand()*3)-1;return {at:2+i*1.35-.0095*i*i,gate,car:(gate+2+(rand()<.5?1:0))%3-1}});
const city=Array.from({length:48},(_,i)=>[i*10,40+rand()*100,12+rand()*18]);
let best=0,t=0,lane=0,x=0,mode='idle',score=0,chain=0,hits=0,gates=0,n=0,last=0,flash='',until=0,url='',png;
try{best=Number(localStorage.getItem(key))||0}catch{}
$('day').textContent='DAILY SPRINT  /  '+date;
$('info').textContent=(target?'Beat '+target+' pts! ':'')+'Tap left or right, or use arrow keys.\nChain mint arrows. Dodge traffic.\n35 seconds • Best '+best;
function rect(a,b,w,h,f){c.fillStyle=f;c.fillRect(a,b,w,h)}
function poly(f,...p){c.fillStyle=f;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()}
function grad(a,b,...s){let g=c.createLinearGradient(0,a,0,b);s.forEach((v,i)=>g.addColorStop(i/(s.length-1),v));return g}
function label(s,a,b,z,f='white'){c.fillStyle=f;c.textAlign='center';c.font='italic 900 '+z+'px Arial';c.fillText(s,a,b)}
function coupe(a,b,k,player){
 c.save();c.translate(a,b);c.scale(k,k);
 c.fillStyle='#050419ba';c.beginPath();c.ellipse(0,0,75,10,0,0,7);c.fill();
 for(let d of [-1,1])rect(d*51-10,-32,20,33,'#090915');
 let paint=grad(-78,-5,'#ffffff',player?'#a583ff':'#f94','#321542',player?'#904af3':'#bf3225','#100e24');
 poly(paint,-64,-38,-58,-49,-45,-54,-32,-75,-23,-78,25,-78,34,-75,46,-54,59,-49,64,-37,60,-10,45,-4,-45,-4,-60,-10);
 poly(grad(-75,-51,'#c595cb','#2e2554','#090e24'),-39,-53,-30,-73,30,-73,39,-53);
 poly('#130f28',-61,-42,61,-42,54,-25,31,-23,-31,-23,-54,-25);
 rect(-57,-38,114,2,'#ff1850');
 for(let d of [-1,1]){c.save();c.scale(d,1);rect(45,-56,15,5,'#251638');c.shadowBlur=10;c.shadowColor='red';poly('#ff2047',17,-37,59,-40,55,-31,27,-32);rect(29,-37,25,2,'#fff1d4');c.restore();rect(43*d-7,-15,14,6,'#9894ad');rect(43*d-6,-14,12,4,'black')}
 rect(-12,-28,24,10,'white');label(player?'ATR':'ON',0,-20,8,'black');
 if(player){rect(-47,-50,4,8,'#111');rect(43,-50,4,8,'#111');rect(-65,-53,130,5,'#0a0a19');rect(-65,-54,130,1,'#efccff')}
 c.restore()
}
function draw(){
 c.setTransform(2,0,0,2,0,0);
 rect(0,0,450,320,grad(0,300,'#100e33','#6e44ad','#fc7391','#ffcb76'));
 c.fillStyle='#ffe6ad';c.beginPath();c.arc(290,220,59,0,7);c.fill();
 for(let [a,h,w] of city){rect(a,316-h,w,h,'#292148');for(let j=0;j<h-10;j+=9)rect(a+3,322-h+j,w*.4,2,j%4?'#564774':'#f69987')}
 poly('#1c1537',115,316,125,105,136,316);rect(123,77,3,63,'#23153a');rect(110,143,30,9,'#19132f');rect(109,145,32,2,'#ff5b78');
 rect(0,305,450,495,'#151126');
 const mid=z=>225+Math.sin(t*.75+z*2)*66*(1-z),Y=z=>305+350*z;
 for(let i=119;i>=0;i--){
 let z=i/80,a=mid(z),b=mid(z+.0125),w=242*z+7,v=w+3,y=Y(z),r=Y(z+.0125)+1;
 poly('#33304a',a-w,y,a+w,y,b+v,r,b-v,r);
 for(let d of [-1,1]){
 rect(a+d*w-7*z,y,14*z+1,6,(Math.floor(16*z-t*9)&1)?'#ff527a':'#efe7ff');
 if(Math.floor(z*8-t*5)%2===0)rect(a+d*w/3-2*z,y,4*z,6,'#fff5dc')
 }}
 for(let i=0;i<9;i++){let z=((i+t*3)%9/9)**2;for(let d of [-1,1]){let a=mid(z)+d*(275*z+14);rect(a,Y(z)-180*z,4*z,180*z,'#0b0a21');rect(a-(d>0?33*z:0),Y(z)-180*z,36*z,5*z,'#9cffff')}}
 for(let i=n+2;i>=n;i--){let o=waves[i];if(!o)continue;let u=1-(o.at-t)/2;if(u<0)continue;let z=u*u,a=mid(z)+o.gate*z*162,b=Y(z);
 c.save();c.translate(a,b);c.scale(z,z);for(let j of [-30,-8])poly('#56ffce',-50,j,0,j-19,50,j,50,j+11,0,j-8,-50,j+11);c.restore();
 coupe(mid(z)+o.car*z*162,b,z*.92,false)}
 coupe(225+x*162,655,1,true);
 if(mode==='race'){rect(16,66,418,60,'#090819ca');label(score+' PTS',90,102,21);label('×'+Math.min(chain+1,5),225,102,24,'#6affcd');label((35-t).toFixed(1)+' s',364,102,21);rect(16,122,418*t/35,4,'#c5ff42');if(t<until)label(flash,225,173,24,flash.startsWith('+')?'#affff3':'#fff')}
}
function finish(){
 mode='end';let record=score>best;best=Math.max(score,best);try{localStorage.setItem(key,best)}catch{}
 url=location.origin+location.pathname+'?day='+date+'&beat='+score;
 $('title').textContent=score+' PTS';$('info').textContent=(target?(score>target?'Challenge won!':'Target '+target):record?'New personal best!':'Best '+best)+'\n'+gates+'/32 boosts • '+hits+' collisions';
 $('go').textContent='Race again ↻';$('msg').textContent='Share the card and add your challenge link as a Story sticker.';
 $('share').hidden=$('panel').hidden=false;
 let a=document.createElement('canvas');a.width=1080;a.height=1920;let p=a.getContext('2d');p.fillStyle='#100e25';p.fillRect(0,0,1080,1920);
 if(art.naturalWidth)p.drawImage(art,418,836,418,418,0,430,1080,1080);else p.drawImage(cv,0,500,900,900,0,430,1080,1080);
 p.textAlign='center';function line(s,y,size,f='white'){p.fillStyle=f;p.font='italic 900 '+size+'px Arial';p.fillText(s,540,y,1000)}
 line('AUTOTECH REVIEW   /   '+date,204,44,'#62ffdc');line('TORONTO RUSH',370,121);p.fillStyle='#100e25';p.fillRect(70,1320,940,200);line(score+' PTS',1475,150,'#c5ff42');line('Can you beat me in 35 seconds?',1615,58);line('autotechreview.ca/play/rush/',1710,43,'#62ffdc');
 png=null;a.toBlob(b=>{png=b})
}
function loop(now){
 if(mode!=='race')return;
 let dt=Math.min(.08,(now-last)/1000);last=now;t=Math.min(35,t+dt);x+=Math.sign(lane-x)*Math.min(Math.abs(lane-x),dt*6);
 if(n<waves.length&&t>=waves[n].at){let o=waves[n++];until=t+.62;
 if(Math.abs(x-o.car)<.7){hits++;chain=0;score=Math.max(0,score-200);flash='CONTACT'}
 else if(Math.abs(x-o.gate)<.48){let pts=100*Math.min(++chain,5);score+=pts;gates++;flash='+'+pts}
 else{chain=0;flash='MISSED'}}
 draw();if(t>=35)finish();else requestAnimationFrame(loop)
}
$('go').onclick=()=>{if(mode!=='paused'){score=t=n=x=lane=chain=gates=hits=until=0}
 $('panel').hidden=true;mode='race';last=performance.now();requestAnimationFrame(loop)};
$('pause').onclick=()=>{if(mode!=='race')return;mode='paused';$('title').textContent='PAUSED';$('info').textContent=score+' points';$('go').textContent='Resume';$('share').hidden=true;$('panel').hidden=false};
document.onvisibilitychange=()=>{if(document.hidden)$('pause').click()};
function steer(d){if(mode==='race')lane=Math.min(1,Math.max(-1,lane+d))}
$('left').onclick=()=>steer(-1);$('right').onclick=()=>steer(1);cv.onpointerdown=e=>steer(e.offsetX<cv.clientWidth/2?-1:1);
document.onkeydown=e=>{if(!e.repeat&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();steer(e.key==='ArrowLeft'?-1:1)}};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(url);$('msg').textContent='Challenge link copied!'}catch{prompt('Copy your challenge link',url)}};
$('card').onclick=async()=>{if(!png)return;let file=new File([png],'Toronto-Rush.png',{type:'image/png'});
 try{if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file]});return}}catch(e){if(e.name==='AbortError')return}
 let a=document.createElement('a');a.download=file.name;a.href=URL.createObjectURL(png);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)};
draw();