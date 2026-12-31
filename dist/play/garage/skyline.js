// Shared scene for the 3D and low-power renderers. All meshes use road coordinates.
const Skyline=(()=>{
 const G=Golden,{min,max,abs,hypot,sin,cos,atan2,PI}=Math;
 const art=new Image();art.src='assets/windows.webp';
 const trafficSheet=new Image();trafficSheet.src='assets/traffic.webp';
 const trafficModels=['street','rook','fl-02','fl-04','fl-01','fl-05','fl-08','fl-09','patrol-s','patrol-u'];
 const shops=new Image(),leaves=new Image();shops.src='assets/shops.webp';leaves.src='assets/maples.webp';
 const streetNames=['Front St','King St','Lake St','Bayview','Market St','Park Rd','Union Ave','Main St','York Rd','East Ave'];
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
  if(shops.naturalWidth)for(let i=0;i<4;i++){
   const h=shops.height/4;
   out['shop'+i]=canvas(1024,256,c=>c.drawImage(shops,2,i*h+3,shops.width-4,h-6,0,0,1024,256))
  }
  out.slabs=canvas(1024,128,c=>{
   c.fillStyle='#d6d8e0';c.fillRect(0,0,1024,128);
   for(let j=0;j<32;j++){c.fillStyle='#92959a';c.fillRect(j*32,0,1,128)}
   for(let j=0;j<4;j++)c.fillRect(0,j*32,1024,1);
   for(let i=0;i<8000;i++){c.fillStyle=i%2?'#f9f7fa29':'#17162214';c.fillRect(rnd()*1024,rnd()*128,2,1)}
  });
  out.transit=canvas(512,256,c=>{
   c.fillStyle='#172a42';c.fillRect(0,0,512,256);c.fillStyle='#f59b53';c.font='italic 900 38px Arial';c.fillText('L A K E L I N E',27,65);
   c.font='bold 21px Arial';c.fillStyle='#fff';c.fillText('01     TORONTO      /      HAMILTON',27,119);c.fillRect(31,174,446,4);
   for(let x=32;x<485;x+=49){c.beginPath();c.arc(x,176,7,0,PI*2);c.fill()}
  });
  streetNames.forEach((name,i)=>out['sign'+i]=canvas(384,64,c=>{
   c.fillStyle='#104b72';c.fillRect(0,0,384,64);c.strokeStyle='#aecde0';c.lineWidth=2;c.strokeRect(3,3,378,58);
   c.fillStyle='#f1f5ff';c.textAlign='center';c.font='bold 42px Arial';c.fillText(name.toUpperCase(),192,47,350)
  }));
  out.bulb=canvas(64,64,c=>{c.fillStyle='#161b26';c.fillRect(0,0,64,64);c.fillStyle='white';c.beginPath();c.arc(32,32,31,0,PI*2);c.fill()});
  out.asphalt=canvas(512,512,c=>{
    c.fillStyle='#263044';c.fillRect(0,0,512,512);
    if(window.UG_ART?.tar?.naturalWidth){c.globalAlpha=.33;c.drawImage(UG_ART.tar,0,0,512,512);c.globalAlpha=1}
    for(let i=0;i<26000;i++){c.fillStyle=i%2?'#c2e2ff17':'#00000033';c.fillRect(rnd()*512,rnd()*512,1+rnd()*3,1)}
    for(let i=0;i<50;i++){c.fillStyle='#0b132514';c.fillRect(0,rnd()*512,512,1+rnd()*6)}
    for(const row of [51,95,142,191,321,370,417,461]){
     const band=c.createLinearGradient(0,row-10,0,row+10);
     band.addColorStop(0,'#080d1900');band.addColorStop(.5,'#04091061');band.addColorStop(1,'#080d1900');
     c.fillStyle=band;c.fillRect(0,row-10,512,20)
    }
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
  for(let i=0;i<2;i++){
   const a=i?.535:0,b=i?1:.535;
   out['canopy'+i]=leaves.naturalWidth?canvas(512,672,c=>c.drawImage(leaves,a*leaves.width,0,(b-a)*leaves.width,leaves.height,0,0,512,672)):out.canopy
  }
  delete out.canopy;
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
  // Sidewalk bays follow the curb. Leave street crossings and underpasses unobstructed.
  function tree(q,h,seed,urban){
   if(G.snap(q).d<.6||!land(q.x,q.z))return;
   const style=seed%4===0?'canopy1':'canopy0',wide=h*(style==='canopy1'?.68:.8);
   for(const rot of [seed,seed+PI/2])box(q.x,q.z,h*.5+(urban?.04:-.54),wide,.012,h,0xdfdfea,rot,style);
   if(!urban)box(q.x,q.z,-.027,6,6,.04,0x060d13,seed,"pool");
   if(urban){
    box(q.x,q.z,.29,1.68,1.68,.36,0x485567);
    box(q.x,q.z,.49,1.44,1.44,.05,0x263434)
   }
  }
  for(const r of G.roads){
   const s=G.clamp((p.x-r.a.x)*r.dx+(p.z-r.a.z)*r.dz,0,r.len);
   if(G.dist(p,G.at(r,s))>212)continue;
   const urban=r.a.city&&r.a.city===r.b.city;
   for(const sign of [-1,1]){
    const at=(t,d)=>G.at(r,t,sign*(r.width+d));
    function prop(t,d,y,l,b,h,col,tex){
     const q=at(t,d);box(q.x,q.z,y,l,b,h,col,-r.h,tex)
    }
    if(urban&&r.len>=50){
     prop(r.len/2,2.65,.061,r.len-20,5.35,.19,0x696c76,'slabs');
     prop(r.len/2,.06,.103,r.len-20,.26,.21,0xb3aba1);
     prop(r.len/2,-.69,.024,r.len-28,.126,.014,0xdfd9cb);
     if(!r.roof)for(let t=20,j=0;t<r.len-14;t+=17,j++){
      if(G.snap(at(t,1.53)).d<1)continue;
      tree(at(t,1.53),6.6+1.7*cos(r.id+t),r.id+j+(sign>0?1:0),true);
      if(G.dist(p,at(t,0))>105)continue;
      if(j===0){
       prop(t+4,1,.63,.42,.42,.98,0xaf311c);
       prop(t+4,1,1.13,.48,.48,.09,0xffb64b);
       prop(t+4,1,.82,.7,.21,.23,0xf04b21)
      }else if(j===1){
       prop(t+5,2.48,.64,2.6,.57,.14,0xaa7756);
       prop(t+5,2.79,.96,2.6,.12,.45,0x86553c);
       for(const d of [-1,1])prop(t+5+d,2.5,.41,.11,.5,.52,0x232b3c);
       prop(t+7.5,2.32,.62,.66,.64,1,0x243945);
       prop(t+7.5,2.32,1.1,.72,.7,.09,0x97b2bc)
      }
     }
     if(!r.roof&&r.id%4===1&&sign===1){
      const a=r.len/2;
      prop(a,2.2,3.15,6.3,2.76,.22,0x243245);
      prop(a,1,3.04,6.36,.13,.13,0xffcd82);
      for(const d of [-2.9,2.9])for(const k of [1.2,3.2])prop(a+d,k,1.59,.098,.1,2.98,0x4d5a6a);
      prop(a,3.2,1.67,5.77,.12,2.6,0xffffff,'transit')
     }
    }else if(!urban){
     for(let t=20;t<r.len-15;t+=12)if(abs(t-s)<219){
      const seed=r.id*11+t*3+sign;
      tree(at(t,6+4*(1+sin(seed))),6.2+4.7*abs(cos(seed)),seed,false);
      if(t%24===20)tree(at(t+5,21+9*cos(t)),12+4*cos(seed*8),seed+21,false)
     }
    }
    const v=sign>0?r.b:r.a;
    if(!G.crossing(v)||r.len<42||G.dist(v,p)>153)continue;
    const t=sign>0?r.len-11:11;
    if(G.snap(at(t,1.05)).d<.4)continue;
    const start=out.length;
    prop(t,1.05,3,.17,.17,6,0x566377);
    prop(t,1.05,.6,.37,.37,1.2,0x28354b);
    prop(t,-2.5,5.95,.12,7.18,.13,0x67717e);
    prop(t,-5.8,5.26,.46,.71,1.57,0xe59a3a);
    prop(t-sign*.245,-5.8,5.26,.04,.63,1.47,0x171928);
    for(let k=0;k<3;k++){
     prop(t-sign*.291,-5.8,4.79+k*.47,.08,.354,.35,0x212732,'bulb');
     out.at(-1).light={v,h:r.h,k}
    }
    prop(t-sign*4.64,-5.28,.023,.31,8,.018,0xe6e1d7);
    const side=v.links.find(l=>abs(l.r.dx*r.dx+l.r.dz*r.dz)<.18);
    if(side&&streetNames.includes(side.r.name))prop(t,-2.17,5.48,.106,4.48,.78,0xffffff,'sign'+streetNames.indexOf(side.r.name));
    for(let i=start;i<out.length;i++)if(out[i].y>4)out[i].overhead=true
   }
  }
  for(const v of G.nodes){
   if(!v.city||G.dist(v,p)>152)continue;
   for(const a of [0,PI*.5,PI,PI*1.5]){
    const pos=(d,l)=>({x:v.x+d*cos(a)-l*sin(a),z:v.z+d*sin(a)+l*cos(a)});
    if(G.snap(pos(15,0)).d<3.4||G.snap(pos(13,5)).d<1||G.snap(pos(13,-5)).d<1)continue;
    const q=pos(10.53,0);
    box(q.x,q.z,.38,.58,17,.82,0x697685,-a);
    for(let l=-8;l<=8;l+=2){
     const k=pos(10.19,l);
     box(k.x,k.z,.62,.14,1.43,.21,l%4===0?0xffbe68:0xe5e5da,-a)
    }
   }
  }
  // Set buildings back from any diagonal highway cutting through a city block.
  for(const building of G.buildings){
    const {b,x,z,r,id,store}=building;
    if(G.dist(p,b)>365)continue;
    const metropolis=['Toronto','Mississauga','Vaughan'].includes(b.c.name);
    const density=b.c.name==='Toronto'?4:metropolis?3:1;
    const style=(metropolis?[0,2,1,0]:[1,2,3,1])[id%4],h=density*(8+id%17)+4;
    box(x,z,.12,2*r+1.3,2*r+1.3,.24,pavement);
    box(x,z,2.84,2*r,2*r,5.32,store===2?[0xddd5cf,0xb3c9e1,0xcfc5ac,0x98b4c3][id%4]:0xffffff,0,'shop'+store);
    box(x,z,5.58,2*r+.32,2*r+.32,.23,store===2?0x415464:hues[store]);
    let floors=Math.ceil(h/26);
    for(let k=0;k<floors;k++)box(x,z,5.7+(k+.5)*h/floors,2*r-.44,2*r-.44,h/floors,0xffffff,0,'wall'+style);
    if(G.dist(p,{x,z})<145){
     for(const j of [-1,1]){
      for(const end of [-1,1])box(x+j*(r-.22),z+end*(r-.22),5.6+h/2,.48,.48,h,0x4d5d6e);
      for(const m of [-1,1])box(x+j*(r-.25),z+m*(r-.25),2.84,.51,.51,5.55,0x263348);
      if(id%3===0)for(let y=9;y<h+4;y+=4.4){
       box(x,z+j*(r-.24),y,r*1.55,1.44,.22,0x89909e);
       box(x,z+j*(r+.43),y+.5,r*1.55,.06,.8,0x30455a)
      }
     }
     if(store===1||store===3)box(x,z,4.22,2*r+2.18,2*r+2.18,.21,store===1?0x225748:0x222f46)
    }
    box(x,z,5.8+h,2*r,2*r,.3,0x354559);
    box(x,z,7+h,r,.8*r,2.4,0x283546);
    if(id%3===1)box(x,z,8.35+h,.16,.16,5.5,0x8c92a0)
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
 // Fold the impacted panel inward. Start from pristine vertices on each update.
 // Never mutate the shared Fleet buffers used by the showroom or another car.
 function fold(base,m,panels){
   if(!panels)return base;
   const p=base.slice();
   for(let i=0;i<p.length;i+=3){
    let x=p[i],y=p[i+1],z=p[i+2],nz=z*2/m.length,nx=x*2/m.width;
    const end=(z<0?panels.front:panels.rear),side=x<0?panels.left:panels.right;
    const a=G.clamp((abs(nz)-.55)*2.25,0,1)*Math.sqrt(end/100);
    const b=G.clamp((abs(nx)-.5)*2,0,1)*max(0,1-abs(nz)*1.05)*Math.sqrt(side/100);
    const dent=sin(13*x+4*y)*cos(9*z-6*y);
    p[i]=x-Math.sign(x)*b*(.39+dent*.095)+a*.044*dent;
    p[i+1]=max(.055,y+a*(.122+dent*.103)+b*.078*dent);
    p[i+2]=z-Math.sign(z)*a*(.66+.123*dent)
   }
   return p
 }
 function battered(model,panels){
  if(!panels)return model;
  return {...model,groups:model.groups.map(g=>g.part!=='Body'?g:{...g,p:fold(g.p,model.m,panels)})}
 }
 function dent(m,u){
  if(m.damage===(u.damage||0))return;
  m.damage=u.damage||0;
  m.parts.Body.traverse(n=>{
   if(!n.geometry)return;
   const geo=n.geometry,attr=geo.attributes.position;
   if(!n.clean)n.clean=attr.array;
   const copy=attr.clone();copy.array.set(fold(n.clean,m.m,u.panels));geo.setAttribute('position',copy);
   if(!n.normals)n.normals=geo.attributes.normal;
   if(u.panels){geo.setAttribute('normal',n.normals.clone());geo.computeVertexNormals()}
   else geo.setAttribute('normal',n.normals)
  })
 }
 const actors=w=>[w.p,...w.units,...w.cars].filter(q=>G.dist(w.p,q)<(q.parked?94:165));
 const cam=(w,view)=>{
   const h=w.camera+(w.look?PI:0),back=w.look?9:view?7.7:w.chase?18:9.6,height=view?2.9:w.chase?6.3:3.98;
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
   const mat=new T.Material({map,alphaTest:k.startsWith('canopy')?.37:0,transparent:k==='pool',opacity:k==='pool'?.35:1,depthWrite:k!=='pool'});
   const m=new T.Instances(geo,mat,k==='plain'?15500:k==='asphalt'?1250:k.startsWith('sign')?80:960);
   m.count=0;m.frustumCulled=false;groups[k]=m;world.add(m)
  }
  const pool=new Map(),far=new T.Instances(geo,new T.Material(),1100);far.frustumCulled=false;world.add(far);let last;
  function render(w,c,width,height,list){
   if(last!==list){
    last=list;for(const m of Object.values(groups))m.count=0;
    for(const b of list){
     const m=groups[b.tex];if(m.count>=m.instanceMatrix.count)continue;
     dummy.position.set(b.x,b.y,b.z);dummy.rotation.y=b.rot;dummy.scale.set(b.a,b.h,b.b);dummy.updateMatrix();
     if(b.light)b.index=m.count;
     m.setMatrixAt(m.count,dummy.matrix);m.setColorAt(m.count++,white.setHex(b.col))
    }
    for(const m of Object.values(groups)){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
   }
   for(const b of list.bulbs)if(b.index!=null)groups.bulb.setColorAt(b.index,white.setHex(b.col));
   if(groups.bulb.instanceColor)groups.bulb.instanceColor.needsUpdate=true;
   if(cv.width!==width||cv.height!==height)renderer.setSize(width,height,false);
   camera.aspect=width/height;camera.fov=55+min(9,abs(w.p.v)*.18);camera.updateProjectionMatrix();
   camera.position.set(c.x,c.y,c.z);camera.lookAt(c.x+cos(c.h)*30,c.y-Math.tan(c.tilt)*30,c.z+sin(c.h)*30);
   // Keep nearby bodies stable as traffic streams in and out. Batch distant silhouettes.
   const active=new Set();far.count=0;
   actors(w).forEach((u,i)=>{
    const x=u.x-c.x,z=u.z-c.z,d=x*cos(c.h)+z*sin(c.h),side=z*cos(c.h)-x*sin(c.h);
    if(i&&(d<-3||abs(side)>max(0,d)*width/height*.72+4))return;
    const id=u===w.p?w.car||'gt':u.model||'patrol-s';
    if(i&&d>(u.patrol?72:40)){
     const model=Fleet.models[id],a=model.length,b=model.width,h=model.h;
     function block(dx,dz,y,l,k,ht,col){
      dummy.position.set(u.x+dx*cos(u.h)-dz*sin(u.h),y,u.z+dx*sin(u.h)+dz*cos(u.h));
      dummy.rotation.y=-u.h;dummy.scale.set(l,ht,k);dummy.updateMatrix();
      far.setMatrixAt(far.count,dummy.matrix);far.setColorAt(far.count++,white.setHex(col))
     }
     block(0,0,.24,a*.91,b*.98,.19,0x101523);
     for(const j of [-1,1]){
      block(j*model.wb*.5,0,model.R,model.R*1.78,b+.06,model.R*1.9,0x111622);
      block(j*a*.37,0,h*.56,a*.21,b*.92,h*.14,u.paint||0x172338)
     }
     block(0,0,h*.37,a,b,h*.43,u.paint||0x172338);
     block(-.18,0,h*.73,a*.57,b*.89,h*.35,0x162237);
     block(-.22,0,h*.93,a*.47,b*.81,.09,u.paint||0x172338);
     for(const j of [-1,1]){
      block(-a*.5,j*b*.34,h*.46,.11,.46,u.brake?.28:.18,u.brake?0xff382b:0xcb1c31);
      block(a*.5,j*b*.34,h*.46,.11,.49,.19,0xffedc8);
      if(u.patrol)block(0,j*.33,h+.09,.32,.65,.19,sin(w.t*24)*j>0?0xff2155:0x338aff)
     }
     return
    }
    active.add(u);
    let m=pool.get(u);
    if(!m){
     m=T.models.make(id,id==='gt'?'stock':'gt',id==='gt'?0:u===w.p?1:0,i?1:0);
     m.damage=0;pool.set(u,m);
     m.shadow=new T.Mesh(new T.Plane(4.6,7),shadowMat);m.shadow.rotation.x=-PI/2;world.add(m.root,m.shadow)
    }
    m.last=w.t;m.root.visible=m.shadow.visible=true;m.shadow.position.set(u.x,.059,u.z);m.shadow.rotation.z=PI*.5-u.h;
    m.root.position.set(u.x,.06,u.z);m.root.rotation.y=-PI/2-u.h;
    m.parts.Body.rotation.z=(u.steer||0)*min(.052,abs(u.v)*.003);
    m.parts.Body.rotation.x=u===w.p&&w.brake&&u.v>2?-.022:0;
    dent(m,u);
    T.models.apply(m,i?u.paint||0x132137:w.paint,u.mileage||0,(u.steer||0)*.29,u===w.p?w.brake:u.brake&&!u.parked,w.t+i*.047)
   });
   for(const [u,m] of pool)if(!active.has(u)){
    m.root.visible=m.shadow.visible=false;
    if(!w.vehicles.includes(u)||abs(w.t-m.last)>2){m.dispose();world.remove(m.shadow);m.shadow.geometry.dispose();pool.delete(u)}
   }
   far.instanceMatrix.needsUpdate=true;if(far.instanceColor)far.instanceColor.needsUpdate=true;
   renderer.render(world,camera)
  }
  return render
 }
 function soft(cv,tx){
  const c=cv.getContext('2d'),shade=canvas(128,128,g=>{g.drawImage(tx.pool,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#07140e';g.fillRect(0,0,128,128)});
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
    if(b.overhead&&pos.d<7.2&&cam.y>5.4)continue;
    if(pos.d+radius<1||pos.d-radius>265||abs(pos.l)>max(0,pos.d+radius)*W*.56/f+radius)continue;
    let cs=cos(b.rot),sn=sin(b.rot),x=b.a*.5,z=b.b*.5;
    const corners=[[-x,-z],[x,-z],[x,z],[-x,z]].map(([a,k])=>rel(b.x+a*cs+k*sn,b.z-a*sn+k*cs));
    if(b.tex.startsWith('canopy')&&pos.d>1){if(!faces.at(-1)?.tree||faces.at(-1).d!==pos.d)faces.push({d:pos.d,tree:b,q:proj(pos,b.y)});continue}
    if(b.tex.startsWith("canopy"))continue;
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
    if(b.tex==='pool'&&pos.d<=1)continue;
    if(b.tex==='pool'&&pos.d>1){
     let q=proj(pos);c.globalAlpha=b.y<0?.38:.16;c.drawImage(b.y<0?shade:tx.pool,q.x-q.k*2,q.y-q.k,4*q.k,2*q.k);c.globalAlpha=1
    }else flat(corners,b.y+b.h*.5,b.tex==='asphalt'?(b.y<-.09?'#30394b':'#313b4e'):tint(b.col))
   }
   let wet=c.createLinearGradient(0,hz,0,H);wet.addColorStop(0,'#8493ab99');wet.addColorStop(.29,'#12203613');wet.addColorStop(1,'#050b1a91');c.fillStyle=wet;c.fillRect(0,hz,W,H);
   if(window.UG_ART?.tar?.naturalWidth){c.globalAlpha=.11;c.drawImage(UG_ART.tar,0,hz,W,H-hz);c.globalAlpha=1}
   // Contact shadows tie the foliage and street fixtures to their planting beds.
   for(const tree of list.trees){
    const v=rel(tree.x,tree.z);
    if(v.d<2.5||v.d>70||abs(v.l)>v.d*W*.6/f+4)continue;
    const q=proj(v,.13);c.globalAlpha=.68;
    c.drawImage(shade,q.x-3*q.k,q.y-.76*q.k,q.k*5.5,q.k*1.52);c.globalAlpha=1
   }
   for(const u of actors(w)){
    const p=rel(u.x,u.z);if(p.d>2.7&&abs(p.l)<W*.6*p.d/f+3)faces.push({d:p.d,car:u,q:proj(p)})
   }
   faces.sort((a,b)=>b.d-a.d);
   for(const item of faces){
    if(item.tree){
     const {tree,q}=item;c.drawImage(tx[tree.tex],q.x-q.k*tree.a/2,q.y-q.k*tree.h/2,q.k*tree.a,q.k*tree.h);continue
    }
    if(item.car){
     const u=item.car,q=item.q,isMe=u===w.p,police=u.patrol&&!isMe,angle=G.angle(u.h-cam.h-atan2(q.x-W*.5,f));
     const id=isMe?w.car||'gt':u.model||'patrol-s';
     // Reserve full mesh baking for nearby vehicles on software-only devices.
     // Thirteen pre-rendered headings for each actual fleet body, reflected for left turns.
     const row=trafficModels.indexOf(id),lod=police?23:u.damage?21:15;
     if(!isMe&&item.d>lod&&row>=0&&trafficSheet.naturalWidth){
      const model=Fleet.models[id],col=Math.round(abs(angle)*12/PI);
      c.save();c.translate(q.x,q.y);c.scale(angle<0?-q.k:q.k,q.k);
      const half=1.28+abs(sin(angle))*1.35;
      c.fillStyle='#050a14a0';c.beginPath();c.ellipse(0,0,half,.31,0,0,PI*2);c.fill();
      c.drawImage(trafficSheet,col*160,row*76,160,76,-80/23,-38/23-model.h*.46,160/23,76/23);
      if(police)for(const side of [-1,1]){
       c.fillStyle=side*sin(w.t*30)>0?'#50aaff':'#ff3752';
       c.fillRect(side*.29-.3,-model.h-.12,.6,.16)
      }
      c.restore();continue
     }
     c.fillStyle="#030917ac";c.beginPath();c.ellipse(q.x,q.y-q.k*.08,q.k*(1.3+abs(sin(angle))*1.32),q.k*.55,0,0,2*PI);c.fill();
     Studio.race(c,q.x,q.y,q.k,id,isMe?w.paint:u.paint||0x152237,isMe?Math.round(angle*10)/10:Math.round(angle*3)/3,isMe?w.brake:u.brake,id==='gt'?0:isMe?1:0,id==='gt'?'stock':'gt',false,0,true,u.panels?model=>battered(model,u.panels):null,u.panels?Object.values(u.panels).map(Math.round).join(','):'');
     if(police&&abs(angle)<.23){
      const red=sin(w.t*22)>0;
      for(const n of [-1,1]){
       c.fillStyle=n>0===red?'#ff133e':'#439fff';c.shadowColor=c.fillStyle;c.shadowBlur=q.k*.59;
       c.fillRect(q.x+q.k*(.36*n-.28),q.y-q.k*(id==='patrol-u'?1.88:1.61),q.k*.56,q.k*.16);c.shadowBlur=0
      }
     }
     continue
    }
    if(item.roof){flat(item.roof,item.low,'#242f44');continue}
    const {v,t,high,low,b,j,d}=item,points=[{x:v.x,y:v.y-high*v.k},{x:t.x,y:t.y-high*t.k},{x:t.x,y:t.y-low*t.k},{x:v.x,y:v.y-low*v.k}];
    if(b.light)poly(points,tint(b.col));else if(tx[b.tex]){facade(v,t,high,low,tx[b.tex]);if(j%2)poly(points,'#07132650')}
    else poly(points,tint(b.col));
    if(d>50){c.globalAlpha=min(.87,(d-50)*.004);poly(points,'#6e829b');c.globalAlpha=1}
   }
  }
 }
 // Project transient lights and impact particles using the same camera as the road.
 function effects(layer,w,c,W,H,lite,list){
  if(!layer)return;
  if(layer.width!==W||layer.height!==H){layer.width=W;layer.height=H}
  const g=layer.getContext('2d');g.clearRect(0,0,W,H);
  const a=cos(c.h),b=sin(c.h),st=sin(c.tilt),ct=cos(c.tilt),t=w.t;
  const f=lite?H*(.97-min(.13,abs(w.p.v)*.0027)):H*.5/Math.tan((55+min(9,abs(w.p.v)*.18))*PI/360);
  function point(x,z,y){
    const dx=x-c.x,dz=z-c.z,depth=dx*a+dz*b,l=dz*a-dx*b;
    if(depth<1.4||abs(l)>W*.57*depth/f+2)return;
    const k=f/(lite?depth:depth*ct+(c.y-y)*st);
    return {x:W*.5+l*k,y:H*.5+(lite?(c.y-y)*k-H*Math.tan(c.tilt):((c.y-y)*ct-depth*st)*k),k}
  }
  function glow(p,r,h,col,alpha){
    if(!p||p.y< -50||p.y>H+60)return;
    g.save();g.translate(p.x,p.y);g.scale(max(.4,r*p.k),max(.4,h*p.k));g.globalAlpha=alpha;
    let grad=g.createRadialGradient(0,0,0,0,0,1);grad.addColorStop(0,col);grad.addColorStop(1,col+'00');g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore()
  }
  g.globalCompositeOperation='lighter';
  for(const lamp of list.lamps){
   if(abs(lamp.x-w.p.x)+abs(lamp.z-w.p.z)>61)continue;
   const p=point(lamp.x,lamp.z,lamp.y);
   if(!p)continue;
   if(lamp.light){
    if(c.y>5.4&&(lamp.x-c.x)*a+(lamp.z-c.z)*b<7.2)continue;
    if(lamp.col===0x2d3339)continue;
    glow(p,.55,.55,tint(lamp.col),.65);
    glow(point(lamp.x,lamp.z,.08),.36,1.23,tint(lamp.col),.12)
   }else if(lamp.tex==='pool')glow(p,2.05,.99,'#ff9147',.18);
   else glow(p,1.27,1.27,'#ffd595',.42)
  }
  for(const u of actors(w)){
   if(G.dist(u,w.p)>45)continue;
   let co=cos(u.h),si=sin(u.h);
   const on=(l,s,y)=>point(u.x+co*l-si*s,u.z+si*l+co*s,y);
   if(!u.parked&&!u.wreck){
    const tail=cos(c.h-u.h)>0,brake=u===w.p?w.brake:u.brake;
    for(const side of [-1,1]){
     const off=side*.72,paint=tail?'#ff2033':'#fff4d5';
     glow(on((tail?-1:1)*(u.L||2.17),off,.68),brake&&tail?.51:.29,.24,paint,tail&&!brake?.31:.65);
     glow(on(tail?-2.6:3.35,off,.035),tail?.47:1,tail?.4:.49,paint,tail&&brake?.44:.13);
     if(u.patrol){
      const col=sin(t*30)*side>0?'#ff153e':'#287eff';
      glow(on(0,side*.46,u.model==='patrol-u'?1.92:1.58),1.26,.76,col,.73);
      glow(on(-1.1,side*1.25,.08),1.57,.89,col,.34)
     }
    }
   }
   if(u.damage>36){
    g.globalCompositeOperation='source-over';
    const dir=u.panels.rear>u.panels.front?-1:1;
    for(let i=0;i<13;i++){
     const life=(t*.73+i/13)%1;
     glow(on(dir*1.5-life*(u.v*.09+1),.36*sin(4*life+i*41),.85+life*2.47),.22+life*.84,.26+life*.91,u.damage>68?'#25292e':'#cdd1d1',.31*(1-life))
    }
    g.globalCompositeOperation='lighter'
   }
  }
  for(const e of w.events){
   const life=t-e.t;
   if(life<.14)glow(point(e.x,e.z,.58),1.5,1.15,'#ffad5d',.58*(1-life/.14));
   for(let i=0;i<min(34,e.hit+9);i++){
    const dir=i*7.31+e.t*55,s=1+i%6,dx=cos(dir)*s,dz=sin(dir)*s,dy=1+i%5;
    const at=q=>point(e.x+q*dx,e.z+q*dz,.55+q*(dy-8*q)),a=at(life),b=at(life-.034);
    if(!a||!b||.55+life*(dy-8*life)<0)continue;
    g.strokeStyle=i%3?'#ffa238':'#fff3bd';g.lineWidth=max(1,a.k*.026);g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke()
   }
  }
  g.globalCompositeOperation='source-over';
  if(w.hit&&t-w.hit.t<.34){
   const v=g.createRadialGradient(W/2,H/2,H*.23,W/2,H/2,W*.55);
   v.addColorStop(0,'#ff480000');v.addColorStop(1,'#ff4925');g.globalAlpha=(1-(t-w.hit.t)/.34)*min(.55,w.hit.hit/52);g.fillStyle=v;g.fillRect(0,0,W,H);g.globalAlpha=1
  }
 }
 function make(cv,force=false,layer){
   let draw,lite=false,tx=textures(),list=[],last={x:-1e5,z:0};
   if(!force&&window.Port3D)try{if(cv.getContext('webgl2',{alpha:true,antialias:true}))draw=web(cv,tx)}catch{}
   if(!draw){if(!cv.getContext('2d'))throw Error('No renderer');lite=true;draw=soft(cv,tx)}
   return {lite,render(w,mode){
     const c=cam(w,mode),factor=min(window.devicePixelRatio||1,(lite?1120:1920)/innerWidth,1.6);
     if(G.dist(w.p,last)>24||!list.length){list=scene(w.p);list.trees=list.filter(b=>b.tex.startsWith("canopy")).filter((b,i)=>i%2===0);list.bulbs=list.filter(b=>b.light);list.lamps=list.filter(b=>b.light||b.col===0xffdfae||b.col===0xf0a16b);last={...w.p}}
     for(const b of list.bulbs){
      const {v,h,k}=b.light;
      b.col=G.signal(v,h,w.t)===k?[0x38ffb0,0xffc42d,0xff3026][k]:0x2d3339
     }
     if(w.hit&&w.t-w.hit.t<.29){
       const shake=(1-(w.t-w.hit.t)/.29)*min(1,w.hit.hit/24);
       c.y+=sin(w.t*77)*.095*shake;c.h+=cos(w.t*97)*.009*shake
     }
     draw(w,c,Math.round(innerWidth*factor),Math.round(innerHeight*factor),list);
     effects(layer,w,c,cv.width,cv.height,lite,list)
   }}
 }
 return {make,scene,textures,battered,ready:Promise.all([art,leaves,shops,trafficSheet].map(i=>i.decode?.().catch(()=>{})))}
})();
