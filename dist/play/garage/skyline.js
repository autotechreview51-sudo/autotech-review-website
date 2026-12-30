// Shared scene for the 3D and low-power renderers. All meshes use road coordinates.
const Skyline=(()=>{
 const G=Golden,{min,max,abs,hypot,sin,cos,atan2,PI}=Math;
 const art=new Image();art.src='assets/windows.webp';
 const tint=n=>'#'+n.toString(16).padStart(6,'0');
 function canvas(w,h,draw){const e=document.createElement('canvas');e.width=w;e.height=h;draw(e.getContext('2d'),w,h);return e}
 const shopNames=['FIVE LUG   /   MOTORS','NORTH PIER','WEST END • COFFEE','SIGNAL   24'];
 const hues=[0xff8243,0x57daca,0xffcd8d,0x9abbff];
 function textures(){
  const out={};let seed=1431;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)>>>0)/4294967296;
  for(let i=0;i<4;i++){
   out['wall'+i]=canvas(512,512,c=>{
     c.fillStyle='#1b293b';c.fillRect(0,0,512,512);
     if(art.naturalWidth)c.drawImage(art,art.width*(i%2)*.5+3,art.height*(i>>1)*.5+3,art.width/2-6,art.height/2-6,0,0,512,512);
     else for(let x=0;x<512;x+=44)for(let y=0;y<512;y+=42){c.fillStyle=rnd()<.3?'#ffc68e':'#263e58';c.fillRect(x,y,37,30)}
     const grad=c.createLinearGradient(0,0,0,512);grad.addColorStop(0,'#34496d21');grad.addColorStop(1,'#0a101950');c.fillStyle=grad;c.fillRect(0,0,512,512)
   });
   out['shop'+i]=canvas(1024,256,c=>{
    c.fillStyle='#0b111e';c.fillRect(0,0,1024,256);c.fillStyle=tint(hues[i]);c.fillRect(14,60,996,3);
    c.shadowColor=tint(hues[i]);c.shadowBlur=10;c.textAlign='center';c.font='900 38px sans-serif';c.fillText(shopNames[i],512,46);c.shadowBlur=0;
    for(let j=0;j<12;j++){
     const x=12+j*84;c.drawImage(out['wall3']||out['wall0'],128+j%3*86,102,85,151,x,69,77,181);
     c.fillStyle='#ffd194';c.fillRect(x,71,77,5);c.fillStyle='#1c2030';c.fillRect(x,104,77,6);
     c.fillStyle='#aadeff29';c.fillRect(x+7,80,16,161);
     c.fillStyle='#99a1ab';c.fillRect(x,228,78,3)
    }
   })
  }
  out.asphalt=canvas(512,512,c=>{
    c.fillStyle='#263044';c.fillRect(0,0,512,512);
    if(window.UG_ART?.tar?.naturalWidth){c.globalAlpha=.33;c.drawImage(UG_ART.tar,0,0,512,512);c.globalAlpha=1}
    for(let i=0;i<26000;i++){c.fillStyle=i%2?'#c2e2ff17':'#00000033';c.fillRect(rnd()*512,rnd()*512,1+rnd()*3,1)}
    for(let i=0;i<50;i++){c.fillStyle='#0b132514';c.fillRect(0,rnd()*512,512,1+rnd()*6)}
    for(const side of [0,512]){
      const g=c.createRadialGradient(265,side,2,265,side,190);g.addColorStop(0,'#f7bd8461');g.addColorStop(1,'#f9cd8200');c.fillStyle=g;c.fillRect(0,0,512,512)
    }
  });
  out.canopy=canvas(256,256,c=>{
   // Layers of foliage, darker in the lower branches.
   for(let j=0;j<155;j++){
    let a=rnd()*PI*2,r=Math.sqrt(rnd()),x=128+90*r*cos(a),y=138+91*r*sin(a)-12;
    let tone=Math.floor(30+(230-y)*.125+rnd()*16);
    for(let k=0;k<78;k++){
     c.fillStyle='rgb('+Math.floor(tone*.49)+','+tone+','+Math.floor(tone*.85)+')';
     let b=rnd()*PI*2,m=rnd()*29;c.beginPath();c.arc(x+m*cos(b),y+m*sin(b),2+rnd()*4,0,PI*2);c.fill()
    }
   }
  });
  out.pool=canvas(128,128,c=>{
    let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#ffffffdf');g.addColorStop(.33,'#ffffff65');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)
  });
  return out
 }
 // The lake follows the same coastline in both renderers.
 function land(x,z){
   let inside=false;
   for(let i=0,j=G.coast.length-1;i<G.coast.length;j=i++){
    const [a,b]=G.coast[i],[c,d]=G.coast[j];
    if((b>z/4)!==(d>z/4)&&x/4<a+(c-a)*(z/4-b)/(d-b))inside=!inside
   }
   return inside
 }
 const marks=[['Toronto',-46,46,141],['Mississauga',-46,-46,93],['Niagara Falls',46,-46,85],['Hamilton',46,46,68]];
 function scene(p){
  let out=[],mid=G.snap(p),city=G.nearest(p);
  function box(x,z,y,a,b,h,col,rot=0,tex='plain'){
    out.push({x,z,y,a,b,h,col,rot,tex})
  }
  const pavement=0x596270;
  for(const r of G.roads){
   const u=G.clamp((p.x-r.a.x)*r.dx+(p.z-r.a.z)*r.dz,0,r.len);
   if(G.dist(p,G.at(r,u))>340)continue;
   const w=r.width,near=G.dist(p,G.at(r,u))<180;
   function part(t,off,y,l,b,h,col,tex){
    const q=G.at(r,t,off);box(q.x,q.z,y,l,b,h,col,-r.h,tex)
   }
   const n=Math.ceil(r.len/32),size=r.len/n;
   for(let i=0;i<n;i++){
    const t=size*(i+.5);if(abs(t-u)>375)continue;
    part(t,0,-.09,size+.04,w*2+2,.18,0xffffff,'asphalt');
    if(!near||abs(t-u)>195)continue;
    if(t>14&&r.len-t>14){
     for(let j of [-1,1]){
      const side=j*(w-.07),v=G.at(r,t,side+j*3);
      if(G.snap(v).d>1){
        part(t,side,.085,size-2,.34,.17,pavement);
        part(t,side-j*.67,.02,size-1,.125,.018,0xb1c6cf)
      }
      if(t<21||r.len-t<21||G.snap(v).d<.5)continue;
      if(!r.a.city||!r.b.city){
       const tree=G.at(r,t,side+j*(10+6*cos(t)));
       if(G.snap(tree).d>5&&land(tree.x,tree.z)){
        const h=5+2*sin(t);
        box(tree.x,tree.z,1.8,.53,.53,3.6,0x352b31);
        for(const rot of [t,t+PI/2])box(tree.x,tree.z,h*.84,h*.92,.05,h*.96,0xffffff,rot,'canopy')
       }
      }
      if(r.roof&&abs(t-r.len/2)<r.roof/2)continue;
      part(t,side+j*.5,3.42,.22,.22,6.85,0x495974);
      part(t,side+j*.5,.5,.44,.44,1,0x344256);
      part(t,side+j*.5,4.91,.53,.53,.29,0xffa66e);
      part(t,side-j*.6,6.8,.16,2.4,.16,0x344056);
      part(t,side-j*1.67,6.69,.4,1,.09,0xffdfae);
      part(t,side-j*1.84,.038,9,3.8,.012,0xf0a16b,'pool');
      if(!r.a.city&&!r.b.city){
        part(t,side+j*1.2,.56,size,.22,.35,0x929ca3);
        part(t+5,side+j*1.3,.44,.22,.2,.88,0x273853)
      }
     }
    }
   }
   if(near){
    for(let t=15;t<r.len-14;t+=9){
     if(abs(t-u)>202)continue;
     for(const j of [-1,1]){
      part(t,j*.145,.026,9,.098,.014,0xe8ad4b);
      part(t,j*w*.48,.018,3.6,.14,.012,0xc2ced6)
     }
    }
    if(!r.wide)for(const t of [13,r.len-13])for(let x=-8;x<=8;x+=1.4)part(t,x,.032,2.3,.58,.015,0x9eadba)
   }
   if(r.roof){
    const t=r.len/2;
    part(t,0,9.75,r.roof,w*2+3,1.1,0x343b4a);
    for(const j of [-1,1])for(let k=-r.roof/2+1;k<=r.roof/2;k+=12){
      part(t+k,j*(w+1),4.7,1.4,1.3,9.4,0x424759);
      part(t+k,j*(w+1),1.66,1.48,1.38,.36,0xeea045);
      part(t+k,j*5.4,9.04,6,.28,.16,0xc1ecff)
    }
   }
  }
  for(const v of G.nodes)if(G.dist(v,p)<340)box(v.x,v.z,-.092,22,22,.18,0xffffff,0,'asphalt');
  // Set buildings back from any diagonal highway cutting through a city block.
  let i=0;
  for(const b of G.blocks){
   i++;if(G.dist(b,p)>365)continue;
   const metropolis=['Toronto','Mississauga','Vaughan'].includes(b.c.name);
   const density=b.c.name==='Toronto'?4:metropolis?3:1;
   for(let j=0;j<4;j++){
    const x=b.x+(j%2?1:-1)*b.r*.49,z=b.z+(j>1?1:-1)*b.r*.49,
     r=min(b.r*.455,(G.snap({x,z}).d-1)*.79);
    if(r<5)continue;
    const id=i*83+j*71,style=(metropolis?[0,2,1,0]:[1,2,3,1])[id%4],h=density*(8+id%17)+4,store=(i+j)%4;
    box(x,z,.12,2*r+1.3,2*r+1.3,.24,pavement);
    box(x,z,2.84,2*r,2*r,5.32,0xffffff,0,'shop'+store);
    box(x,z,5.58,2*r+.32,2*r+.32,.23,hues[store]);
    let floors=Math.ceil(h/26);
    for(let k=0;k<floors;k++)box(x,z,5.7+(k+.5)*h/floors,2*r-.44,2*r-.44,h/floors,0xffffff,0,'wall'+style);
    box(x,z,5.8+h,2*r,2*r,.3,0x354559);
    box(x,z,7+h,r,.8*r,2.4,0x283546);
    if(id%3===1)box(x,z,8.35+h,.16,.16,5.5,0x8c92a0)
   }
  }
  for(const [name,dx,dz,h] of marks){
    const c=G.places[name],x=c.x+dx,z=c.z+dz;
    if(G.dist(p,{x,z})>820)continue;
    if(name==='Toronto'||name==='Niagara Falls'){
      for(let j=0;j<8;j++)box(x,z,h*(j+.5)/8,8-j*.79,8-j*.79,h/8,0x99a5b5);
      for(const [y,s,k,color] of [[.7,20,5,0x29394c],[.725,21,1,0xff426f],[.755,16,5,0x92cbe9],[.78,13,1,0xff8560],[1,1,.7,0xff502d]])box(x,z,h*y,s,s,k,color);
    }else for(let j=0;j<16;j++)box(x,z,h*(j+.5)/16,18+6*cos(j*.4),17,h/16,0xffffff,j*.1,'wall2')
  }
  return out
 }
 const actors=w=>[w.p,...w.units,...w.cars].filter(q=>G.dist(w.p,q)<180);
 const cam=(w,view)=>{
   const h=w.camera+(w.look?PI:0),back=w.look?9:view?8.5:w.chase?21:11.9,height=view?3.5:w.chase?7.5:5.2;
   let d=back;
   while(d>4&&G.snap({x:w.p.x-cos(h)*d,z:w.p.z-sin(h)*d}).d>1)d-=1;
   return {x:w.p.x-cos(h)*d,z:w.p.z-sin(h)*d,y:height*d/back,h,tilt:w.chase&&!view?.277:.246}
 };
 function web(cv,tx){
  const T=window.Port3D,renderer=new T.Renderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});
  renderer.outputColorSpace=T.sRGB;
  const world=new T.Scene(),camera=new T.Camera(57,1,.2,1150);world.fog=new T.Fog(new T.Color(0x7c8499),.0042);
  const map=T.texture(2048,1536,c=>{
   c.fillStyle='#2f6b81';c.fillRect(0,0,2048,1536);
   c.fillStyle='#ffdbab23';for(let i=0;i<24000;i++)c.fillRect((i*107.27)%2048,(i*37.59)%1536,10+6*sin(i),.62);
   c.beginPath();for(const [x,z] of G.coast)c.lineTo(x,z);
   c.fillStyle='#213740';c.fill();c.lineWidth=3;c.strokeStyle='#7c9c9d';c.stroke()
  });
  const ground=new T.Mesh(new T.Plane(8192,6144),new T.Material({map}));ground.rotation.x=-PI/2;ground.position.set(4096,-.35,3072);world.add(ground);
  const outer=new T.Mesh(new T.Plane(14000,12000),new T.Material({color:0x213740}));outer.rotation.x=-PI/2;outer.position.set(4096,-.45,3072);world.add(outer);
  for(const [x,y,z,col,power] of [[8,12,-6,0xffe5be,3],[-5,6,4,0xa7cfff,2.3],[0,1,12,0xff8245,1.4]]){
   const light=new T.Light(col,power);light.position.set(x,y,z);world.add(light,light.target)
  }
  const shadowMap=T.texture(128,128,c=>c.drawImage(tx.pool,0,0)),shadowMat=new T.Material({color:0x000310,transparent:true,map:shadowMap,depthWrite:false});
  const dummy=new T.Group,groups={},geo=new T.Box(1,1,1),white=new T.Color;
  for(const k of ['plain',...Object.keys(tx)]){
   const map=tx[k]?T.texture(tx[k].width,tx[k].height,c=>c.drawImage(tx[k],0,0)):null;
   const mat=new T.Material({map,alphaTest:k==='canopy'?.45:0,transparent:k==='pool',opacity:k==='pool'?.35:1,depthWrite:k!=='pool'});
   const m=new T.Instances(geo,mat,k==='plain'?5200:k==='asphalt'?1250:850);
   m.count=0;m.frustumCulled=false;groups[k]=m;world.add(m)
  }
  const pool=[];let last;
  function render(w,c,width,height,list){
   if(last!==list){
    last=list;for(const m of Object.values(groups))m.count=0;
    for(const b of list){
     const m=groups[b.tex];if(m.count>=m.instanceMatrix.count)continue;
     dummy.position.set(b.x,b.y,b.z);dummy.rotation.y=b.rot;dummy.scale.set(b.a,b.h,b.b);dummy.updateMatrix();
     m.setMatrixAt(m.count,dummy.matrix);m.setColorAt(m.count++,white.setHex(b.col))
    }
    for(const m of Object.values(groups)){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
   }
   if(cv.width!==width||cv.height!==height)renderer.setSize(width,height,false);
   camera.aspect=width/height;camera.fov=55+min(9,abs(w.p.v)*.18);camera.updateProjectionMatrix();
   camera.position.set(c.x,c.y,c.z);camera.lookAt(c.x+cos(c.h)*30,c.y-Math.tan(c.tilt)*30,c.z+sin(c.h)*30);
   pool.forEach(m=>m.root.visible=m.shadow.visible=false);
   actors(w).forEach((u,i)=>{
    const id=u===w.p?w.car||'gt':u.model||'patrol-s';
    let m=pool[i];
    if(!m||m.m.id!==id){
     if(m){m.dispose();world.remove(m.shadow);m.shadow.geometry.dispose()}
     m=pool[i]=T.models.make(id,id==='gt'?'stock':'gt',id==='gt'?0:u===w.p?1:0,i?1:0);
     m.shadow=new T.Mesh(new T.Plane(4.6,7),shadowMat);m.shadow.rotation.x=-PI/2;world.add(m.root,m.shadow)
    }
    m.root.visible=m.shadow.visible=true;m.shadow.position.set(u.x,.059,u.z);m.shadow.rotation.z=PI*.5-u.h;
    m.root.position.set(u.x,.06,u.z);m.root.rotation.y=-PI/2-u.h;
    m.parts.Body.rotation.z=(u.steer||0)*min(.052,abs(u.v)*.003);
    T.models.apply(m,i?u.paint||0x132137:w.paint,w.trip,(u.steer||0)*.29,u===w.p&&w.brake,w.t+i*.047)
   });
   renderer.render(world,camera)
  }
  return render
 }
 function soft(cv,tx){
  const c=cv.getContext('2d');
  function poly(pts,col){
   c.fillStyle=col;c.beginPath();for(const p of pts)c.lineTo(p.x,p.y);c.closePath();c.fill()
  }
  // Project a facade in narrow strips for perspective-correct depth at street corners.
  function facade(a,b,top,base,img){
   const count=min(32,Math.ceil(abs(b.x-a.x)/22)+1);
   for(let j=0;j<count;j++){
    const t=j/count,v=(j+1)/count,x=a.x+(b.x-a.x)*t,width=(b.x-a.x)/count;
    if(x+width<0||x>cv.width)continue;
    const k=a.k+(b.k-a.k)*t,l=a.k+(b.k-a.k)*v;
    const u=t*b.k/k,r=v*b.k/l,y=a.y+(b.y-a.y)*t-top*k,bot=a.y+(b.y-a.y)*t-base*k;
    if(y>cv.height||bot<0)continue;
    c.save();c.translate(x,y);c.transform(1,((b.y-a.y)-top*(b.k-a.k))/(b.x-a.x),0,1,0,0);
    c.drawImage(img,img.width*u,0,max(.2,img.width*(r-u)),img.height,0,0,width+.7,bot-y+.7);c.restore()
   }
  }
  return function render(w,cam,W,H,list){
   if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
   c.clearRect(0,0,W,H);
   const co=cos(cam.h),si=sin(cam.h),f=H*(.97-min(.13,abs(w.p.v)*.0027)),hz=H*(.5-Math.tan(cam.tilt)),bottom=H+4;
   function rel(x,z){return {d:(x-cam.x)*co+(z-cam.z)*si,l:-(x-cam.x)*si+(z-cam.z)*co}}
   function proj(v,y=0){let k=f/v.d;return {x:W*.5+v.l*k,y:hz+(cam.y-y)*k,k}}
   function clip(a,b,d=1){
    let t=(d-a.d)/(b.d-a.d);return{l:a.l+t*(b.l-a.l),d}
   }
   function flat(points,y,col){
    let a=points.at(-1),p=[];
    for(let b of points){
     if((a.d<1)!==(b.d<1))p.push(proj(clip(a,b),y));if(b.d>=1)p.push(proj(b,y));a=b
    }
    if(p.length)poly(p,col)
   }
   let air=c.createLinearGradient(0,hz,0,H);air.addColorStop(0,'#fbc392');air.addColorStop(.05,'#548697');air.addColorStop(1,'#102d43');c.fillStyle=air;c.fillRect(0,hz,W,H);
   c.fillStyle='#ffc89454';for(let i=0;i<120;i++)c.fillRect((W*.7+W*.18*sin(236*i)+i*12)%W,hz+H*.4*(i/120)**2,4+i*.32,.85);
   flat(G.coast.map(([x,z])=>rel(x*4,z*4)),-.35,'#243846');
   const faces=[],ground=[],others=[];
   for(const b of list){
    const pos=rel(b.x,b.z),radius=.72*(b.a+b.b);
    if(pos.d+radius<1||pos.d-radius>265||abs(pos.l)>max(0,pos.d+radius)*W*.56/f+radius)continue;
    let cs=cos(b.rot),sn=sin(b.rot),x=b.a*.5,z=b.b*.5;
    const corners=[[-x,-z],[x,-z],[x,z],[-x,z]].map(([a,k])=>rel(b.x+a*cs+k*sn,b.z-a*sn+k*cs));
    if(b.tex==='canopy'&&pos.d>1){if(!faces.at(-1)?.tree||faces.at(-1).d!==pos.d)faces.push({d:pos.d,tree:b,q:proj(pos,b.y)});continue}
    if(b.y<.17){
     ground.push({b,pos,corners});continue
    }
    if(pos.d>115&&b.h<.5&&max(x,z)<3)continue;
    const low=b.y-b.h/2,high=b.y+b.h/2;
    for(let j=0;j<4;j++){
     let a=corners[j],u=corners[(j+1)%4];if(max(a.d,u.d)<1)continue;
     if(a.d<1)a=clip(a,u);if(u.d<1)u=clip(u,a);
     const v=proj(a),t=proj(u);if(v.x>=t.x||t.x<0||v.x>W)continue;
     faces.push({d:(a.d+u.d)/2,v,t,low,high,b,j})
    }
    if(low>cam.y)faces.push({d:pos.d,roof:corners,low});
   }
   ground.sort((a,b)=>a.b.y-b.b.y);
   for(const {b,corners,pos} of ground){
    if(b.tex==='pool'&&pos.d>1){
     let q=proj(pos);c.globalAlpha=.18;c.drawImage(tx.pool,q.x-q.k*2,q.y-q.k,4*q.k,2*q.k);c.globalAlpha=1
    }else flat(corners,b.y+b.h*.5,b.tex==='asphalt'?(b.y<-.09?'#30394b':'#313b4e'):tint(b.col))
   }
   let wet=c.createLinearGradient(0,hz,0,H);wet.addColorStop(0,'#8493ab99');wet.addColorStop(.29,'#12203613');wet.addColorStop(1,'#050b1a91');c.fillStyle=wet;c.fillRect(0,hz,W,H);
   if(window.UG_ART?.tar?.naturalWidth){c.globalAlpha=.11;c.drawImage(UG_ART.tar,0,hz,W,H-hz);c.globalAlpha=1}
   for(const u of actors(w)){
    const p=rel(u.x,u.z);if(p.d>2.7&&abs(p.l)<W*.6*p.d/f+3)faces.push({d:p.d,car:u,q:proj(p)})
   }
   faces.sort((a,b)=>b.d-a.d);
   for(const item of faces){
    if(item.tree){
     const {tree,q}=item;c.drawImage(tx.canopy,q.x-q.k*tree.a/2,q.y-q.k*tree.h/2,q.k*tree.a,q.k*tree.h);continue
    }
    if(item.car){
     const u=item.car,q=item.q,isMe=u===w.p,police=!u.model&&!isMe,angle=G.angle(u.h-cam.h);
     const id=isMe?w.car||'gt':u.model||'patrol-s';
     // Reserve full mesh baking for nearby vehicles on software-only devices.
     if(!isMe&&item.d>36){
      const a=abs(sin(angle)),l=q.k*(1.08+a*1.16),h=q.k*1.48;
      c.fillStyle='#0b1019';c.fillRect(q.x-l,q.y-h*.23,l*2,h*.25);
      c.fillStyle=tint(u.paint||0x162540);c.fillRect(q.x-l,q.y-h*.65,l*2,h*.56);
      c.fillStyle='#182130';c.fillRect(q.x-l*.73,q.y-h,l*1.46,h*.42);
      c.fillStyle=cos(angle)<0?'#fff1ca':'#f22d46';
      for(const j of [-1,1])c.fillRect(q.x+j*l*.73-.18*q.k,q.y-h*.58,.4*q.k,.19*q.k);
      if(police){c.fillStyle=sin(w.t*22)>0?'#fe3355':'#339dff';c.fillRect(q.x-.55*q.k,q.y-h*1.1,1.1*q.k,.2*q.k)}
      continue
     }
     c.fillStyle="#030917ac";c.beginPath();c.ellipse(q.x,q.y-q.k*.08,q.k*1.42,q.k*.61,0,0,2*PI);c.fill();
     Studio.race(c,q.x,q.y,q.k,id,isMe?w.paint:u.paint||0x152237,isMe?Math.round(angle*10)/10:Math.round(angle*3)/3,isMe&&w.brake,id==='gt'?0:isMe?1:0,id==='gt'?'stock':'gt',false,0,true);
     if(police){
      const red=sin(w.t*22)>0;
      for(const n of [-1,1]){
       c.fillStyle=n>0===red?'#ff133e':'#439fff';c.shadowColor=c.fillStyle;c.shadowBlur=q.k*.59;
       c.fillRect(q.x+q.k*(.36*n-.28),q.y-q.k*1.61,q.k*.56,q.k*.16);c.shadowBlur=0
      }
     }
     continue
    }
    if(item.roof){flat(item.roof,item.low,'#242f44');continue}
    const {v,t,high,low,b,j,d}=item,points=[{x:v.x,y:v.y-high*v.k},{x:t.x,y:t.y-high*t.k},{x:t.x,y:t.y-low*t.k},{x:v.x,y:v.y-low*v.k}];
    if(tx[b.tex]){facade(v,t,high,low,tx[b.tex]);if(j%2)poly(points,'#07132650')}
    else poly(points,tint(b.col));
    if(d>50){c.globalAlpha=min(.87,(d-50)*.004);poly(points,'#6e829b');c.globalAlpha=1}
   }
  }
 }
 function make(cv,force=false){
   let draw,lite=false,tx=textures(),list=[],last={x:-1e5,z:0};
   if(!force&&window.Port3D)try{if(cv.getContext('webgl2',{alpha:true,antialias:true}))draw=web(cv,tx)}catch{}
   if(!draw){if(!cv.getContext('2d'))throw Error('No renderer');lite=true;draw=soft(cv,tx)}
   return {lite,render(w,mode){
     const c=cam(w,mode),factor=min(window.devicePixelRatio||1,(lite?1120:1920)/innerWidth,1.6);
     if(G.dist(w.p,last)>32||!list.length){list=scene(w.p);last={...w.p}}
     draw(w,c,Math.round(innerWidth*factor),Math.round(innerHeight*factor),list)
   }}
 }
 return {make,scene,textures,ready:art.decode?.().catch(()=>{})}
})();
