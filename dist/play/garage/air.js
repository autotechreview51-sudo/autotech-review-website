// Air support is a moving, banked aircraft in the pursuit view. The pool of
// light follows the same transverse scan that the detection check uses.
window.AirUnit=(()=>{
 const cv=document.getElementById('air-unit'),c=cv.getContext('2d');
 function glow(x,y,w,h,col){
  c.save();c.translate(x,y);c.scale(w,h);const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 function draw(q,p,t,game){
  if(!q.wide){cv.hidden=true;return}
  cv.hidden=false;
  const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
  const scale=Math.min(1.5,window.devicePixelRatio||1,1700/w);
  if(cv.width!==Math.round(w*scale)||cv.height!==Math.round(h*scale)){cv.width=Math.round(w*scale);cv.height=Math.round(h*scale)}
  c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,w,h);
  const x=w*(.33+.076*Math.sin(t*.52)),y=h*(.228+.018*Math.sin(t*1.6)),size=Math.min(w*.00091,h*.00164)*(q.seen?1:.8);
  const tx=w*.5+h*(q.scan-.72*p.x)*.060,ty=h*(game.lite?.601:.587);
  const ellipse=(x,y,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()};
  const path=(col,d)=>{c.fillStyle=col;c.fill(new Path2D(d))};
  const line=(col,n,...a)=>{c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.strokeStyle=col;c.lineWidth=n;c.stroke()};
  const ax=x+32*size,ay=y+13*size;
  if(q.beam){
   c.save();c.globalCompositeOperation='screen';const g=c.createLinearGradient(ax,ay,tx,ty);
   g.addColorStop(0,'#d4f2ffb3');g.addColorStop(.24,'#d2edff40');g.addColorStop(1,'#afdcff15');
   c.fillStyle=g;c.beginPath();c.moveTo(ax-2,ay);c.lineTo(ax+2,ay);c.lineTo(tx+h*.115,ty);c.lineTo(tx-h*.115,ty);c.fill();
   glow(tx,ty,h*.144,h*.046,q.lit?'#ffe899ce':'#d1ecff85');glow(ax,ay,size*21,size*13,'#dbf6fff0');c.restore();
  }
  c.save();c.translate(x,y);c.scale(size,size);c.rotate(-.05+.086*Math.sin(t*1.41));
  c.lineJoin='round';c.lineCap='round';
  const hull=c.createLinearGradient(0,-17,0,19);['#dce5f3','#617996','#14263b','#09121f','#050c16'].forEach((v,i)=>hull.addColorStop(i/4,v));
  for(let d of [-1,1]){let u=d*6;line('#090e19',2.4,-15+u,9,-20+u,21,24+u,21,29+u,18);line('#98abc2',.65,-20+u,20,24+u,20);line('#131926',2.4,16+u,10,18+u,21)}
  path(hull,'M-17 -6 L-78 -12 L-87 -25 L-91 -24 L-87 2 L-80 0 L-78 -6 L-22 4Z');
  line('#a0b1ca',.9,-78,-12,-17,-6);line('#e0bb63',1,-78,-9,-22,-3);
  path(hull,'M-32 -2 Q-30 -13 -14 -14 L12 -14 Q28 -14 39 1 C48 11 32 16 21 16 L-3 16 Q-27 14 -32 -2');
  path('#f0f1ee','M-31 -5 L18 0 L39 7 Q34 12 20 12 L-6 10 L-22 6Z');
  path('#142936','M13 -12 Q26 -14 38 2 L22 2Z');path('#457a9a','M15 -12 L24 -9 L35 0 L24 -2Z');
  path('#0f1a26','M-19 -11 L9 -12 L18 1 L-19 -2Z');
  for(let i=0;i<3;i++)path('#57829f','M'+(-17+i*10)+' -10 l8 0 2 5 -10 1Z');
  path(hull,'M-21 -12 Q-21 -21 -1 -20 L14 -15 L11 -12Z');
  ellipse(-19,-16,5,3,'#080f16');line('#0c1924',3,1,-18,1,-27);
  c.font='900 6.5px sans-serif';c.fillStyle='#0e223b';c.fillText('POLICE',-12,7);
  ellipse(32,13,5,4,'#18202b');ellipse(32,14,3,2,q.beam?'#fff':'#8da4b3');
  ellipse(0,-26,76,4.3,'#9db3cd34');ellipse(-85,-10,12,12,'#a3b3c222');
  for(let i=0;i<4;i++){
    let a=t*32+i*1.5708;line('#162333e0',1.9,1,-26,Math.cos(a)*76,-26+Math.sin(a)*4);
    a=t*49+i*1.5708;line('#13202d',1.4,-85,-10,-85+Math.cos(a)*11,-10+Math.sin(a)*11)
  }
  for(let a of [[-88,-24,'#ff3737'],[13,14,'#47aaff']]){ellipse(a[0],a[1],1.6,1.5,a[2]);if(t%1<.28)glow(a[0],a[1],10,8,a[2]+'ff')}
  c.restore()
 }
 return {draw,hide(){cv.hidden=true}}
})();
