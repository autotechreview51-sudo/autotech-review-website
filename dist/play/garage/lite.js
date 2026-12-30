// Perspective renderer for browsers with no WebGL2. Uses R3D's actual track
// transform and the ordinary race simulation, including all opponents.
function makeLite(canvas){
  const c=canvas.getContext('2d',{alpha:false});
  if(!c)return null;
  let W=0,H=0,route,weather,flash=0;
  const gradient=(y,end,...colors)=>{
    const g=c.createLinearGradient(0,y,0,end);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  };
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}
  function poly(col,...p){
    c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
    c.closePath();c.fillStyle=col;c.fill();
  }
  const hex=n=>'#'+(n>>>0).toString(16).padStart(6,'0');
  // Seven original views rendered from the same meshes as the WebGL cars.
  const sheets={},swatches=new Map();
  for(const [k,url] of Object.entries({gt:'assets/gt.webp',sedan:'assets/sedan.webp',hatch:'assets/hatch.webp'})){
    const a=new Image();a.src=url;sheets[k]=a;
  }
  // Strip projection keeps the same camera, corner radii and car positions in Canvas mode.
  function frontage(a,b,d,near,far,offset,height,index,alt,horizon){
    const x=a.x+d*offset*a.k, x1=b.x+d*offset*b.k;
    if(Math.min(x,x1)>W+8||Math.max(x,x1)<-8)return;
    const img=art.tower,dx=x1-x;
    if(!img.naturalWidth||Math.abs(dx)<.1)return;
    const pieces=Math.min(52,Math.max(1,Math.ceil(Math.abs(dx)/6)));
    const sw=512/pieces;
    for(let j=0;j<pieces;j++){
      const u=(j+.5)/pieces,k=a.k+(b.k-a.k)*u;
      let origin=Math.min(x+dx*j/pieces,x+dx*(j+1)/pieces),w=Math.abs(dx/pieces)+.86;
      const bottom=horizon+alt*k;
      if(w<1||origin>W||origin+w<0)continue;
      const from=dx>0?j:pieces-1-j;
      const rows=Math.min(1536,Math.round(height*32));
      const shear=(b.k-a.k)*(alt-5.7)/dx;
      c.save();c.transform(1,shear,0,1,origin,bottom-shear*w*.5);
      c.drawImage(img,index*512+sw*from,1536-rows,sw,rows,0,-k*height,w,height*k+1);
      c.restore();
    }
  }
  const sheen=document.createElement('canvas');sheen.width=480;sheen.height=136;
  const mirror=sheen.getContext('2d');
  function reflection(horizon,amount,progress,cam){
    const top=Math.round(horizon+H*.036),hh=H-top;
    mirror.drawImage(canvas,0,0,canvas.width,canvas.height*(top/H),0,0,480,136);
    c.save();
    c.globalCompositeOperation='screen';
    let row=0;
    while(row<hh){
      const u=row/hh,line=1.3+u*2.5;
      const w=W*(1.025+u*.018),n=Math.sin(row*73+Math.floor(progress*5))*.5+.5;
      const y=Math.max(0,130-u*105-(n-.5)*(8+u*14));
      c.globalAlpha=amount*(.3+n*.7)*(1.2-u*.6);
      c.drawImage(sheen,0,y,480,4+u*2,(W-w)/2+(n-.5)*u*12,row+top,w,line+.7);row+=line;
    }
    c.restore();
  }
  function spill(x,y,k,strength){
    c.save();c.globalCompositeOperation='screen';c.globalAlpha=strength;
    for(const dir of [-1,1]){
      const X=x+k*.66*dir;
      halo(X,y+.4*k,.34*k,1.47*k,'#ff230a82');
      halo(X,y+.4*k,.13*k,.9*k,'#ff260d91');
    }
    c.restore()
  }

  const art=window.UG_ART;
  function sprite(body,paint){
    const src=sheets[body]||sheets.sedan;
    if(!src.naturalWidth)return null;
    const key=body+paint;
    if(swatches.has(key))return swatches.get(key);
    const cv=document.createElement('canvas');cv.width=464;cv.height=1904;
    const g=cv.getContext('2d',{willReadFrequently:true});
    g.drawImage(src,0,0);const pixels=g.getImageData(0,0,464,1904),a=pixels.data;
    const rr=(paint>>16)&255,gg=(paint>>8)&255,bb=paint&255;
    for(let i=0;i<a.length;i+=4){
      if(!a[i+3]||a[i+2]<a[i+1]+22)continue;
      const br=(a[i+2]-a[i+1])/195;
      const k=a[i+1]-14*br;
      a[i]+=br*(rr-14);a[i+1]=k+gg*br;a[i+2]=k+bb*br;
    }
    g.putImageData(pixels,0,0);if(swatches.size>=12)swatches.delete(swatches.keys().next().value);
    swatches.set(key,cv);return cv;
  }
  function halo(x,y,w,h,col){
    c.save();c.translate(x,y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');rect(-1,-1,2,2,g);c.restore();
  }
  function car(x,y,size,body,paint,yaw=0,brake,wing,boost,glow,elite=false,rims='stock',roll=0){
    const high=body==='gt'&&paint===0xc4651c&&art.copper.naturalWidth>0;
    const src=high?art.copper:sprite(body,paint);
    if(!src)return;
    c.save();c.translate(x,y);c.scale((yaw<0?-1:1)*size/200,size/200);
    const angles=high?[0,.048,.097,.15,.22,.3,.4,.51,.65,.81,.98]:[0,.105,.21,.33,.48,.66,.88];
    let i=0;while(i<angles.length-1&&Math.abs(yaw)>(angles[i]+angles[i+1])*.5)i++;
    const angle=angles[i],l=Math.cos(angle),r=Math.sin(angle),cx=-207*r;
    const gt=body==='gt',hatch=body==='hatch',y0=gt?-48:hatch?-78:-69;
    halo(0,-9,156+140*r,31,glow?hex(glow):'#02050dee');
    halo(0,-13,130+146*r,21,'#02050dfc');
    if(brake||weather==='storm')halo(cx,9,110*l,brake?38:17,brake?'#ff331470':'#ea250f37');
    c.scale(elite?1.04:1,elite?.947:1);
    if(high){
      const h=src.height/11;
      c.drawImage(src,0,i*h,src.width,h,-232,-229,464,272);
    }else c.drawImage(src,0,i*272,464,272,-232,-239,464,272);
    if(!i&&!gt){
      const yTop=hatch?-143:-139,base=hatch?-95:-88;
      poly(gradient(yTop,base,'#1c2e43cf','#52637870','#0a111eaa'),-57,yTop,57,yTop,69,base,-69,base);
      poly('#cce0f226',-57,yTop,-17,yTop,21,base,-38,base);
      rect(-25,yTop+.5,50,2,brake?'#ff4233':'#46171c');
      for(let j=base-7;j>yTop+5;j-=6)rect(-59,j,118,.55,'#151c266e');
    }
    // Project details from local car coordinates using the atlas camera.
    const pin=(x,y,z)=>{
      const depth=x*r+z*l,d=979/(11-depth*.97014-(y-.72)*.24256);
      return [(x*l-z*r)*d,-110.07-((y-.72)*.97014-depth*.24256)*d,d];
    };
    if(i>1&&rims!=='stock'){
      for(const z of gt?[-1.29,1.34]:hatch?[-1.3,1.32]:[-1.45,1.45]){
        const [wx,wy,d]=pin(gt?1.013:.942,gt?.32:.354,z);
        const radius=d*(gt?.23:.263);
        c.save();c.translate(wx,wy);c.transform(Math.max(.14,r-wx/979),-.239*l,0,1,0,0);
        c.rotate(roll);c.strokeStyle=rims==='mesh'?'#eda74e':'#8b9db4';c.lineWidth=radius*.09;
        c.beginPath();c.arc(0,0,radius,0,7);c.fillStyle='#111821';c.fill();c.stroke();
        const count=rims==='mesh'?13:rims==='truck'?6:5;
        for(let n=0;n<count;n++){
          c.rotate(Math.PI*2/count);c.beginPath();c.moveTo(0,0);c.lineTo(radius*.94,radius*.12);c.stroke();
          if(rims!=='truck'){c.beginPath();c.moveTo(rims==='five'?radius*.5:0,0);c.lineTo(radius*.94,-radius*.13);c.stroke();}
        }
        c.restore();
      }
    }
    c.translate(cx,0);
    const lamp=gt?67:72;
    for(const d of [-1,1]){
      if(angle>.43&&d<0)continue;
      const [px,py]=pin(d*(gt?.63:.65),gt?.81:hatch?.94:.86,gt?2.1:hatch?1.98:2.22);
      c.save();c.translate(px-cx,py);
      c.rotate(.25*r);
      halo(0,0,brake?52:29,brake?23:9,brake?'#ff2315da':'#f51a19b8');
      if(i<3&&brake)rect(-18*l,-1.8,36*l,2.6,'#ffebce');
      if(boost){const off=gt?0:hatch?-d*55:-d*6;halo(off,43,21,41,'#30eaffcc');poly('#b1ffff',off-6,40,off+6,40,off,69+Math.random()*21);}
      c.restore();
    }
    c.rotate(.25*r);c.scale(l,1);
    if(high&&yaw<0&&angle<.65){
      const [px,py]=pin(0,.575,2.21);
      c.save();c.translate(px-cx,py);c.scale(-1,1);
      rect(-19,-8.8,38,17.6,'#080b13');c.font='bold 8px sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText('R U S H',0,2,30);c.restore();
    }
    if(i<2&&!high){
      const p=gt?-37:hatch?-58:-49;
      rect(-16,p,32,12,'#d5e1e9');c.fillStyle='#121926';c.font='900 8px sans-serif';c.textAlign='center';c.fillText(elite?'V8 R':'RUSH',0,p+9);
    }
    if((wing||elite)&&angle<.58){
      const y1=hatch?-159:gt?-84:-104,extent=wing===2||elite?107:91;
      for(const d of [-1,1]){
        rect(d*56-3,y1,6,hatch?12:29,'#121922');
        rect(d*extent-3,y1-5,7,15,'#080e1c');
      }
      rect(-extent,y1,extent*2,6,'#080d17');rect(-extent,y1,extent*2,1.3,'#98aebe');
    }
    c.restore();
  }
  const roadGrain=document.createElement('canvas');roadGrain.width=256;roadGrain.height=256;
  const grain=roadGrain.getContext('2d');
  for(let i=0;i<26000;i++){
    grain.fillStyle=i%2?'#07142932':'#bcd4ec20';grain.fillRect(Math.random()*256,Math.random()*256,Math.random()*2,1);
  }
  const grit=c.createPattern(roadGrain,'repeat');
  function frame(v){
    if(v.orbit!=null){
      const y=H*.72,span=Math.min(H*.76,W*.40);
      rect(0,0,W,H,gradient(0,H,'#060915','#24354b','#101a29','#070912'));
      halo(W*.48,H*.38,W*.69,H*.41,'#bac7d258');
      for(let j=0;j<10;j++){
        rect(W*j/9,0,2,H*.55,'#080b122d');
        poly('#829ec018',W*j/5-W*.5,H,W*(.26+j*.052),H*.55,W*(.26+j*.052)+1,H*.55,W*j/5-W*.5+2,H);
      }
      rect(0,H*.534,W,3,'#141c25');rect(0,H*.54,W,2,'#a9d6ff');
      for(const d of [-1,1]){
        const x=W*(.5+d*.4);halo(x,H*.34,W*.22,H*.42,d<0?'#fc70388c':'#36bff774');
        rect(x,H*.14,4,H*.38,d<0?'#ffb47a':'#98ecff');
      }
      rect(0,H*.56,W,H*.44,grit);
      if(!v.inspectionDetail){
      const id=Fleet.resolve(v),m=Fleet.models[id],a=v.orbit,sz=Math.min(185,H*.58/m.h,W*(v.preview?.52:.87)/(m.length+.52))*(v.or===undefined?1:Math.min(2,5.65/v.or)),x=W*(v.preview?.707:.5),base=H*.557;
      const k=Math.min(1,570/W),ww=Math.ceil(W*k),hh=Math.ceil(H*k);
      const frame=Studio.picture(Fleet.get(id,v.rims,v.wing,1),ww,hh,a,.166,k*sz,v.paint,false);
      halo(x,base+sz*m.h*.47,sz*(1.75+Math.abs(Math.sin(a))*.84),sz*.43,v.glow?hex(v.glow):'#010509ff');
      c.save();c.translate(x,base+m.h*sz*.94);c.scale(1,-1);c.globalAlpha=.12;c.drawImage(frame,-W*.5,-H*.5,W,H);c.restore();
      c.drawImage(frame,x-W*.5,base-H*.5,W,H);return;
      }
      const angle=Math.sin(v.orbit)*.88;
      c.save();c.translate(0,y*1.72);c.scale(1,-.72);c.globalAlpha=.095;
      car(W*(v.preview?.707:.5),y,span,v.body,v.paint,angle,false,v.wing,0,v.glow,v.ugClass==='elite',v.rims);c.restore();
      car(W*(v.preview?.707:.5),y,span,v.body,v.paint,angle,false,v.wing,0,v.glow,v.ugClass==='elite',v.rims);
      return;
    }
    const light=['sunrise','day','snow','fog'].includes(weather);
    const S=v.pos/100,X=v.playerX*5.8,cam=v.cam|0;
    const wide=v.pursuit,dl=wide?16.8+Math.min(2,v.speed*.0004):[7.95,6.25,1.4,.6][cam],alt=wide?5.25:[2.42,1.96,1.48,1.27][cam];
    const yaw=v.yaw||0,heading=v.travel??yaw;
    const eye=R3D.point(S-dl,wide?X*.72:X-Math.sin(heading)*dl*.38),head=R3D.point(S).h+(wide?heading*.10:cam<2?heading*.35:yaw*.93);
    const cs=Math.cos(head),sn=Math.sin(head),horizon=H*(wide?.286:cam>1?.47:H<560?(cam===1?.332:.376):cam===1?.375:.421)+H*(v.pitch||0);
    const f=Math.min(H*(wide?1.02:1.15),W*.62)*(1-Math.min(.11,v.speed/51000)-(v.nitro?.055:0));
    const project=(s,x=0)=>{
      const q=R3D.point(s,x),a=q.x-eye.x,b=q.z-eye.z,d=a*sn-b*cs;
      const k=f/Math.max(.15,d);return {x:W/2+(a*cs+b*sn)*k,y:horizon+alt*k,k,d};
    };
    const [entry,len,period]=route.tun;
    const indoor=s=>period&&s>=entry&&(s-entry)%period<len;
    const tint=hex(route.accent||0x61ddea);
    rect(0,0,W,H,light?gradient(0,horizon,'#34547c','#f0b180','#fff3dc'):gradient(0,horizon,'#081028','#393657','#e98964'));
    rect(0,horizon,W,H,'#192130');
    const shift=(head*240)%41;
    const wet=weather==='storm'?.44:weather==='dusk'?.36:weather==='night'?.235:.086;
    const urban=route.tr[0]!==1;
    if(art.horizon.naturalWidth&&urban){
      const width=horizon*4.8,m=(width*.52+head*f)%width;
      c.globalAlpha=light?.64:1;
      for(let left=-m-width;left<W;left+=width)c.drawImage(art.horizon,left,0,width+1,horizon+1);
      c.globalAlpha=1;
      if(weather!=='dusk')rect(0,0,W,horizon,light?'#bedbff2e':'#07152f67');
    }else
    if(route.tr[0]===1){
      for(let j=0;j<3;j++)for(let i=-3;i<W/100+3;i++){
        const x=i*100-(head*100%100),h=H*(.26+Math.cos(i*2.51+j)*.15-j*.045);
        poly(['#64627a','#414c64','#263c50'][j],x-190,horizon,x,horizon-h,x+170,horizon);
      }
    }else
    for(let i=-2;i<W/41+2;i++){
      const height=H*(.075+.18*Math.abs(Math.cos(i*2.41)));
      const x=i*41-shift;
      rect(x,horizon-height,39,height+2,light?'#858294':'#39364e');
      for(let j=4;j<height;j+=7)rect(x+3,horizon-j,29,1.75,j%3?'#c9836652':'#fcca9885');
      if(i%4===1){rect(x+20,horizon-height-18,1,19,'#8889a1');rect(x+19,horizon-height-19,3,2,'#ff5327');}
    }
    if(route.lake)rect(0,horizon,W,H*.26,gradient(horizon,horizon+H*.26,'#6c7289','#1a3546','#122435'));
    const vehicles=[],time=v.time||performance.now()/1000;
    const palette=[0x7798b3,0xa6abaf,0x773836,0xb39360,0x304359,0xd1d6e4,0x49a39c,0x8c6b84];
    const others=v.traffic.map(o=>({...o,s:o.z/100})).filter(o=>o.s>S-(wide?dl-4.3:2.4)).sort((a,b)=>a.s-b.s);
    if(v.ghost&&v.ghost.d>S-1&&v.ghost.d<S+145)others.push({s:v.ghost.d,x:v.ghost.x,body:v.body,col:0x46fedc,ghost:true});
    let far=210;
    for(let i=6;i<210;i+=2)if(project(S+i).d<6||Math.abs(R3D.point(S+i).h-head)>1.4){far=i;break;}
    const strip=(a,b,x1,x2,col)=>poly(col,a.x+a.k*x1,a.y+.7,a.x+a.k*x2,a.y+.7,b.x+b.k*x2,b.y,b.x+b.k*x1,b.y);
    const zmin=Math.floor((S-dl)/2)*2;
    for(let z=zmin+far;z>=zmin;z-=2){
      const a=project(z),b=project(z+2);
      if(b.d<=.2)continue;
      const inside=indoor(z);
      if(inside){
        const ht=route.hall?7.5:5.65;
        const ceiling=a.y-a.k*ht,edge=b.y-b.k*ht;
        poly('#18202d',a.x-9*a.k,ceiling,a.x+9*a.k,ceiling,b.x+9*b.k,edge+1,b.x-9*b.k,edge+1);
        if(z%10===0){
          rect(a.x-5*a.k,ceiling,10*a.k,.11*a.k,'#ffedce');
          halo(a.x,ceiling,7*a.k,.63*a.k,'#c6faff4c');
          for(const d of [-1,1])rect(a.x+d*5.7*a.k,ceiling,.45*a.k,.76*a.k,'#0d1b28');
        }
        for(const dir of [-1,1]){
          const l=a.x+dir*8*a.k,r=b.x+dir*8*b.k;
          poly(z%10?'#303949':'#475668',l,ceiling,r,edge,r,b.y,l,a.y);
          if(route.hall){
            const airport=route.hall==='GALLERIA'||route.hall==='HANGAR 09';
            const wall=airport?'#4c718d':Math.floor(z/10)%2?'#603625':'#253956';
            poly(wall,l,a.y-1*a.k,r,b.y-b.k,r,b.y-4.4*b.k,l,a.y-4.4*a.k);
            for(let j=0;j<4;j++){
              const x=l+(r-l)*j/4,k=a.k+(b.k-a.k)*j/4;
              rect(x,horizon+(alt-4.4)*k,.067*k,3.43*k,'#192331a0');
            }
            for(const th of [1.2,4.3,5.4,5.69,6.5])poly('#101921b7',l,a.y-th*a.k,r,b.y-th*b.k,r,b.y-(th+.11)*b.k,l,a.y-(th+.11)*a.k);
            if(z%30===0){
              const mid=a.x+dir*6.85*a.k;
              rect(mid-.64*a.k,a.y-4.3*a.k,1.28*a.k,1.18*a.k,'#111a24');c.fillStyle='#fdf5db';c.font='bold '+.62*a.k+'px sans-serif';c.textAlign='center';c.fillText(String(Math.abs(z/30)%100).padStart(2,'0'),mid,a.y-3.5*a.k);
            }
            if(z%10===0){rect(l-.34*a.k,ceiling,.68*a.k,ht*a.k,'#202736');rect(l-.34*a.k,a.y-1.8*a.k,.68*a.k,1.8*a.k,tint);}
          }
          for(const y of [1.5,4.8])poly(tint,l,a.y-y*a.k,r,b.y-y*b.k,r,b.y-(y+.1)*b.k,l,a.y-(y+.1)*a.k);
        }
        if(z===entry||((z-entry)%period===0&&z>entry)){
          rect(a.x-18*a.k,ceiling-12*a.k,36*a.k,13*a.k,'#313745');rect(a.x-9*a.k,ceiling+a.k,18*a.k,.16*a.k,tint);
          c.fillStyle='#ffffff';c.textAlign='center';c.font='bold '+Math.max(1,1.3*a.k)+'px sans-serif';c.fillText(route.hall||'METRO',a.x,ceiling,13*a.k);
        }
      }else if(z%10===0&&a.d>1){
        for(const dir of [-1,1]){
          const seed=Math.abs(Math.sin(z*1.7183+dir*2.193));
          const setback=seed<.25?22:seed<.56?14.3:9.55;
          const px=a.x+dir*a.k*setback;
          const high=(7+seed*seed*33)*route.hf+3;
          if(a.k>1)strip(a,project(z+10),dir*6.7,dir*27,'#353848');
          if(route.tr[0]===1&&!route.street){
            for(let j=0;j<3;j++){
              const x=px+dir*a.k*j*4,h=a.k*(5+4*seed+j);
              rect(x-.24*a.k,a.y-h*.41,.49*a.k,h*.41,'#162533');
              for(let u=0;u<4;u++)poly(u%2?'#1a3740':'#102a35',x-h*(.31-.05*u),a.y-h*(u*.18+.14),x,a.y-h*(.64+u*.17),x+h*(.31-.05*u),a.y-h*(u*.18+.14));
            }
          }else if(!(route.lake&&dir===1&&!route.street)){
            const q=project(z+10);
            const ix=Math.abs(Math.round(z/10)+(dir>0?2:0))%4;
            const wallH=Math.max(7,Math.min(48,Math.round(high/3)*3));
            const w=14*a.k,x=px-(dir<0?w:0);
            if(art.tower.naturalWidth&&px>-w&&px<W+w){
              c.drawImage(art.tower,ix*512,1536-32*wallH,512,32*wallH,x,a.y-wallH*a.k,w,wallH*a.k+1);
              rect(x,a.y-wallH*a.k,w,wallH*a.k,'#090e1b39');
              rect(x,a.y-wallH*a.k,w,.046*a.k,ix%2?'#fd935f':'#62e4f8');
              if(wallH>=18){
                rect(x+w*.14,a.y-(wallH+1.2)*a.k,w*.62,a.k*1.2,'#112132');
                rect(x+w*.27,a.y-(wallH+3.25)*a.k,.08*a.k,a.k*2.1,'#222536');
                halo(x+w*.27,a.y-(wallH+3.25)*a.k,.36*a.k,.36*a.k,'#ff3624df');
              }
            }
            frontage(a,q,dir,z,z+10,setback,wallH,ix,alt,horizon);
            if((z+dir*10)%40===0){
              const dx=px-dir*1.02*a.k,y=a.y-6.85*a.k;
              rect(dx-.94*a.k,y-2.12*a.k,1.88*a.k,4.61*a.k,'#111926');
              const co=['#dbf5ff','#ff9757','#ffcc7f','#ff5652'][ix];
              rect(dx-.86*a.k,y-2.03*a.k,.05*a.k,4.42*a.k,co);
              c.save();c.translate(dx,y);c.rotate(-1.571);c.textAlign='center';c.fillStyle=co;c.font='italic 900 '+(.79*a.k)+'px sans-serif';c.fillText(['RUSH','W E S T','P I E R','APEX'][ix],0,.33*a.k,3.68*a.k);c.restore();
              halo(dx,y,a.k*2,3.3*a.k,co+'30');
            }
          }
          if(z%20===0){
            const x=a.x+dir*7.2*a.k,l=x-dir*2.2*a.k;
            rect(x,a.y-7*a.k,.13*a.k,7*a.k,'#101620');
            rect(x+.05*a.k,a.y-7*a.k,.036*a.k,7*a.k,'#738095');
            rect(Math.min(x,l),a.y-7*a.k,2.3*a.k,.13*a.k,'#101d30');
            rect(l-a.k*.4,a.y-7*a.k,.8*a.k,.12*a.k,'#fff5ce');halo(l,a.y-7*a.k,2*a.k,1.4*a.k,'#ffb05799');halo(l,a.y-7*a.k,1.6*a.k,.123*a.k,'#fff8dddb');
            halo(l,a.y-7*a.k,.5*a.k,.38*a.k,'#fff3daee');
          }
        }
      }
      if(!inside&&z>0&&(z-160)%320===0&&route.street){
        rect(a.x-13*a.k,a.y-9*a.k,26*a.k,3.05*a.k,'#1a2335');
        rect(a.x-13*a.k,a.y-6.19*a.k,26*a.k,.13*a.k,tint);
        for(let j=-10;j<10;j++){
          rect(a.x+j*a.k,a.y-8.6*a.k,.88*a.k,1.94*a.k,'#57748c');
          rect(a.x+j*a.k,a.y-8.4*a.k,.88*a.k,.18*a.k,'#ffeac7');
        }
        rect(a.x-5*a.k,a.y-8.7*a.k,10*a.k,2.17*a.k,'#101827');
        c.fillStyle='#fff';c.textAlign='center';c.font='italic 900 '+a.k+'px sans-serif';c.fillText((route.name||'TORONTO').toUpperCase(),a.x,a.y-7.24*a.k,8.7*a.k);
      }
      const lighting=.5+.5*Math.cos(z*.21);
      strip(a,b,-7,7,inside?'#0d121c':light?'#343844':'#121a25');
      strip(a,b,-7,7,'rgba(146,168,198,'+(.035+.085*lighting)+')');
      if(art.tar.naturalWidth&&a.d>1.45&&a.y>horizon+14&&a.y<H*1.6){
        const m=art.tar.naturalWidth,bh=a.y-b.y;
        c.save();c.globalAlpha=.19;
        const count=Math.min(16,Math.ceil(bh/6));
        for(let j=0;j<count;j++){
          const u=j/count,ds=2*u,pos=((z+ds)%10+10)%10;
          const w=(a.k+u*(b.k-a.k))*14;
          c.drawImage(art.tar,0,(1-pos/10-.2/count)*m,m,.2*m/count,a.x+(b.x-a.x)*u-w*.5,a.y-bh*(u+1/count),w,bh/count+.55);
        }
        c.restore();
      }
      for(const dir of [-1,1]){
        for(const x of [.85,2.72,4.52])strip(a,b,dir*(x-.22),dir*(x+.22),'#0d142421');
        strip(a,b,dir*5.3,dir*5.62,'#0a0b1130');
        if(inside||wet>.1){
          c.globalAlpha=(weather==='storm'?.105:.056)*lighting;
          strip(a,b,dir*4.13,dir*(4.52+lighting),inside?tint:'#ffcb96');c.globalAlpha=1;
        }
        if(Math.abs(route.curve?.(z)||0)>.0045&&dir*route.curve(z)<0&&z%10===0){
          const cx=a.x+dir*6.75*a.k,cy=a.y-1.68*a.k;
          c.save();c.translate(cx,cy);c.scale(-a.k*dir,a.k);rect(-.6,-.6,1.2,1.2,'#0a1020');
          poly('#ffb93c',-.42,-.5,.04,-.5,.5,0,.04,.5,-.42,.5,.05,0);c.restore();
        }
        if(z%8===0)strip(a,b,dir*1.74,dir*1.86,'#d3d8df');
        strip(a,b,dir*5.7,dir*5.83,'#eef3f4');
        strip(a,b,dir*5.9,dir*6.6,Math.abs(route.curve(z))>.006?(z%4?'#b7bfc3':'#98291f'):'#282c31');
        if(z%20===0)strip(a,b,dir*5.93,dir*6.18,'#080b10');
        const l=a.x+dir*a.k*6.65,r=b.x+dir*b.k*6.65;
        poly(z%10?'#283140':'#222937',l,a.y,r,b.y,r,b.y-b.k,l,a.y-a.k);
        poly('#1e2735',l,a.y,r,b.y,r,b.y-b.k*.24,l,a.y-a.k*.24);
        if(z%6===0)rect(l-.055*a.k,a.y-.78*a.k,.11*a.k,.22*a.k,'#ffba55');
        poly(z%10?'#7b8290':'#eea963',l,a.y-a.k,r,b.y-b.k,r,b.y-b.k*.96,l,a.y-a.k*.96);
      }
      for(const o of others)if(o.s>=z&&o.s<z+2){
        vehicles.push(o);
      }
      if(v.events)for(const e of v.events){
        const start=e.z/100;
        if(e.hit||z+2<start||z>start+e.len/100)continue;
        if(e.type==='ramp'){
          const r=project(start,e.x*5.8),t=project(start+e.len/100,e.x*5.8);
          if(start>=z&&start<z+2&&r.d>.2){
            poly('#283844',r.x-1.5*r.k,r.y,r.x+1.5*r.k,r.y,t.x+1.5*t.k,t.y-t.k,t.x-1.5*t.k,t.y-t.k);
            for(let j=0;j<3;j++){let q=project(start+1+j*1.3,e.x*5.8),y=q.y-.25*j*q.k;
            for(let d of [-1,1])poly('#7cfff6',q.x,y-q.k*.29,q.x+1.45*d*q.k,y,q.x+1.45*d*q.k,y+q.k*.12,q.x,y-q.k*.17)}
          }
        }else if(a.d>1&&z%4===0){
          const q=project(z,e.x*5.8);rect(q.x-1.43*q.k,q.y-.65*q.k,2.86*q.k,.65*q.k,'#df7633');
          for(let j=-1;j<2;j++)rect(q.x+(j-.22)*q.k,q.y-.62*q.k,.44*q.k,.42*q.k,'#edead8');
          halo(q.x,q.y-.8*q.k,q.k*.6,q.k*.45,'#ffb24adf')
        }
      }
      const finish=v.gates?.[0]?.s;
      if(z<=finish&&finish<z+2){
        rect(a.x-7*a.k,a.y-6*a.k,14*a.k,1.5*a.k,'#151820');
        c.fillStyle='#fff';c.textAlign='center';c.font='bold '+a.k+'px sans-serif';c.fillText(v.gates[0].label||'FINISH',a.x,a.y-5*a.k);
      }
    }
    reflection(horizon,indoor(S)?wet*.66:wet*.85,S,cam);
    halo(W*.5,horizon+H*.12,W*.28,H*.116,'#e9e4cc1e');
    halo(W*.5,horizon,W*.55,H*.13,weather==='dusk'?'#ffb68745':'#87acd427');
    if(v.pickups)for(const p of v.pickups){
      const b=p.z/100-S;if(b<0||b>115||p.got)continue;
      const q=project(p.z/100,p.x*5.8),k=q.k,y=q.y-k*(.88+Math.sin(time*3+p.z)*.09),coin=p.type==='coin',col=coin?'#ffba36':p.type==='kit'?'#6fff9b':'#42ddff';
      halo(q.x,y,k*.82,k*.9,col+'8c');c.lineWidth=.044*k;c.strokeStyle=col;c.fillStyle='#162033';
      c.beginPath();c.arc(q.x,y,.32*k,0,7);c.fill();c.stroke();c.fillStyle=col;c.font='bold '+.37*k+'px sans-serif';c.textAlign='center';c.fillText(coin?'¢':p.type==='kit'?'+':'N',q.x,y+.125*k);
    }
    function drawVehicle(o){
      const q=project(o.s,o.x*5.8); if(q.d<2||q.d>190)return;
      const k=q.k,patrol=o.patrol||o.body==='police'||o.cop;
      const theta=(o.yaw||0)+R3D.point(o.s).h-head-Math.atan2(q.x-W/2,f);
      const body=sheets[o.body]?o.body:o.body==='suv'||o.body==='van'?'hatch':'sedan';
      const scale=o.body==='suv'?1.15:['bus','semi','truck','van'].includes(o.body)?1.26:1;
      const col=patrol?0x23354a:o.body==='taxi'?0xffba20:o.col<8?palette[o.col]:o.col;
      halo(q.x,q.y,k*1.65,k*.21,'#03050bf9');if(!o.ghost)spill(q.x,q.y,k,o.brake>.25?.91:wet);
      if(o.ghost)c.globalAlpha=.36;
      if(o.modelId&&Fleet.models[o.modelId]&&q.d<44)Studio.race(c,q.x,q.y,k,o.modelId,col,theta,o.brake>.2,0,'stock',false,0,wide);
      else car(q.x,q.y,k*2.32*scale,body,col,theta,o.brake>.2,0);c.globalAlpha=1;
      if(patrol){
        const led=q.x-Math.sin(theta)*k*.35,top=q.y-1.53*k*scale,back=q.x-Math.sin(theta)*k*2.05;
        rect(led-.68*k,top-.17*k,k*1.36,.18*k,'#0c1926');
        if(Math.abs(theta)<.58){
          c.save();c.translate(q.x-Math.sin(theta)*k*(o.modelId==='patrol-u'?2.45:1.41),q.y-k*(o.modelId==='patrol-u'?.84:.712));
          c.transform(Math.cos(theta),.28*Math.sin(theta),0,.88,0,0);c.font='900 '+k*.202+'px sans-serif';c.textAlign='center';c.fillStyle='#eef6ff';c.fillText('POLICE',0,0,1.04*k);c.restore()
        }
        for(const d of [-1,1]){
          const live=(Math.floor(time*5+o.x)%2===0)===(d===1),tone=d===1?'#308aff':'#ff253b',x=led+d*k*.36;
          rect(x-.28*k,top-.13*k,.56*k,.125*k,tone);
          if(live){halo(x,top,k*1.25,k*.62,tone+'ee');halo(x,top,k*1.9,k*.08,tone+'b0');rect(x-.16*k,top-.12*k,.32*k,.058*k,'#fff');halo(x,q.y+k*.22,k*.79,k*.52,tone+'ad')}
        }
      }
    }
    vehicles.sort((a,b)=>b.s-a.s);
    for(const o of vehicles)if(!wide||o.s>=S)drawVehicle(o);
    c.save();c.beginPath();c.moveTo(0,horizon+H*.07);c.lineTo(W,horizon+H*.07);c.lineTo(W,H);c.lineTo(0,H);c.clip();c.translate(0,(S*13)%256);c.globalAlpha=.43;rect(0,0-256,W,H+256,grit);c.restore();
    if(weather==='fog'||weather==='snow')rect(0,0,W,H,gradient(0,H,'#c1d8ef4d','#ddebfa41','#ffffff00'));
    if(cam<2){
      const q=project(S,X);if(v.air>0)q.y-=v.air*q.k*.72;
      if(v.slide>.48&&v.speed>1000)for(const d of [-1,1]){
        for(let i=0;i<5;i++){
          const u=(S*.13+i/5)%1;
          halo(q.x+d*q.k*(.85+u*.75),q.y-q.k*.2+q.k*u*.85,q.k*(.27+u*.48),q.k*(.14+u*.55),'#bfd5e535');
        }
      }
      halo(q.x,q.y-.13*q.k,q.k*1.9,q.k*.33,'#010207fe');
      spill(q.x,q.y,q.k*1.18,v.braking?.94:wet*.94);
      c.save();c.translate(q.x,q.y);c.rotate((v.lat||0)*.0025);c.translate(-q.x,-q.y);
      Studio.race(c,q.x,q.y,q.k,Fleet.resolve(v),v.paint,yaw-heading*.35,v.braking,v.wing,v.rims,v.nitro,v.glow,wide);c.restore();
    }else{
      poly(gradient(H*.85,H,'#bccdda',hex(v.paint),'#171c26'),0,H,W*.18,H*.86,W*.82,H*.86,W,H);
      for(const dir of [-1,1])poly('#ffffff42',W*(.5+dir*.33),H*.865,W*(.5+dir*.33),H*.88,W*(.5+dir*.48),H);
      if(cam===3){rect(0,H*.90,W,H*.1,'#121721');rect(0,0,W,H*.06,'#121721');
        for(const dir of [-1,1])poly('#101723',W*(.5+dir*.42),0,W*(.5+dir*.375),0,W*(.5+dir*.5),H*.91,W*(.5+dir*.5),H*.38);
        c.save();c.translate(W*.5,H*1.14);c.rotate(v.steer*3);
        c.lineWidth=H*.065;c.strokeStyle='#15171c';c.beginPath();c.arc(0,0,H*.33,0,7);c.stroke();
        rect(-H*.014,-H*.36,H*.028,H*.059,'#fb973b');c.restore();}
    }
    if(wide)for(const o of vehicles)if(o.s<S)drawVehicle(o);
    if(weather==='storm'||weather==='snow'){
      const now=performance.now()/1000,snow=weather==='snow';
      if(!indoor(S))for(let i=0;i<135;i++){
        const px=(i*4303.13+W*3+Math.sin(i)*now*6)%W,py=(i*718.3+now*(snow?75:620))%H;
        if(snow)rect(px,py,2,2,'#ffffffba');else poly('#bed5ef5a',px,py,px+1,py,px+2+(px-W/2)*.01,py+13);
      }
    }
    const falloff=c.createRadialGradient(W/2,H*.49,H*.16,W/2,H*.49,Math.max(W*.68,H*.71));
    falloff.addColorStop(0,'#00041000');falloff.addColorStop(1,'#03070f85');rect(0,0,W,H,falloff);
    if(flash>0){rect(0,0,W,H,'#ff33262d');flash--;}
  }
  return {lite:true,land(){},draft(){},info(){return {fps:0,tier:"City"}},frame,route:id=>{route=R3D.select(id);},weather:id=>{weather=id;},measure(){},reset(){flash=0;},quality(){},hit(){flash=3;},
    resize(w,h){const scale=Math.min(1.5,devicePixelRatio||1,1600/w);W=w;H=h;canvas.width=w*scale;canvas.height=h*scale;c.setTransform(scale,0,0,scale,0,0);}};
}
