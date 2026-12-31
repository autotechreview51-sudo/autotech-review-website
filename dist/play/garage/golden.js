// Western Lake Ontario. Hand-placed control points on a compressed game map.
// x runs east, z runs south. All distances in the simulation are in metres.
const Golden=(()=>{
 const {abs,min,max,hypot,cos,sin,atan2,PI}=Math,clamp=(n,a,b)=>min(b,max(a,n)),angle=x=>atan2(sin(x),cos(x));
 const scale=4,places={},nodes=[],roads=[],city=[],covers=[],blocks=[],cells=new Map();
 const coast=[[-3000,4500],[-3000,-3000],[4600,-3000],[4600,-420],[2026,9],[1645,100],[1510,139],[1430,148],[1320,186],[1240,207],[1180,258],[1070,369],[1000,430],[932,448],[877,444],[796,509],[696,675],[597,825],[546,866],[490,887],[483,917],[578,929],[740,983],[965,1018],[1092,1006],[1250,933],[1270,1280],[1500,1500],[3000,2000],[3000,4500]];
 function node(x,z){let v={x:x*scale,z:z*scale,id:nodes.length,links:[]};nodes.push(v);return v}
 const dist=(p,q)=>hypot(p.x-q.x,p.z-q.z);
 function link(a,b,name,wide=false){
  if(a===b||a.links.some(l=>l.to===b))return;
  const len=dist(a,b),h=atan2(b.z-a.z,b.x-a.x),r={a,b,h,len,dx:cos(h),dz:sin(h),name,width:wide?13:10,wide,id:roads.length};
  a.links.push({to:b,r});b.links.push({to:a,r});roads.push(r);return r
 }
 function town(name,x,z,n=1,size=24){
   const map={},c={name,x:x*scale,z:z*scale,n,map,size};places[name]=c;city.push(c);
   for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){
     const p=map[[i,j]]=node(x+i*size,z+j*size);p.city=c;
     if(i>-n)link(map[[i-1,j]],p,['Front St','King St','Lake St','Bayview','Market St'][j+2]);
     if(j>-n)link(map[[i,j-1]],p,['Park Rd','Union Ave','Main St','York Rd','East Ave'][i+2]);
   }
   c.hub=map['0,0'];c.N=map[[0,-n]];c.E=map[[n,0]];c.W=map[[-n,0]];c.S=map[[0,n]];
   for(let j=-n;j<n;j++)for(let i=-n;i<n;i++){
    const v=map[[i,j]];blocks.push({x:v.x+size*2,z:v.z+size*2,r:size*2-12,c,i,j})
   }
   return c
 }
 const T=town('Toronto',941,382,2,23),M=town('Mississauga',701,491,2,23),B=town('Brampton',590,357,1,30),V=town('Vaughan',790,188,1,27),
 P=town('Pickering',1223,155,1,23),O=town('Oshawa',1440,88),Y=town('Bowmanville',1580,62,1,20),
 K=town('Oakville',623,659),U=town('Burlington',551,804,1,21),H=town('Hamilton',452,932,1,26),G=town('Grimsby',775,1030,1,20),
 S=town('St. Catharines',1050,1054,1,26),F=town('Niagara Falls',1214,1144,1,24),N=town('Niagara-on-the-Lake',1223,980,1,22),
 L=town('Guelph',145,548),C=town('Cambridge',74,732),D=town('Brantford',141,1064),A=town('Orangeville',265,74),
 R=town('Halton Hills',477,407),I=town('Milton',503,549),Q=town('King City',818,60,1,20);
 const west=node(758,365),north=node(996,265),east=node(1140,221),port=node(800,463),valley=node(1000,189),hub=node(643,401),junction=node(566,487);
 function path(name,...points){
  const list=points.map(p=>Array.isArray(p)?node(...p):p);
  for(let i=1;i<list.length;i++)link(list[i-1],list[i],name,/^[0-9]|QEW|Gardiner|Parkway/.test(name));
 }
 path('Gardiner',T.W,[855,418],port,M.E);
 path('Lakeshore',T.S,[875,431],port,[775,497],M.map['2,1']);
 path('401',C.E,[271,639],[386,623],I.W);path('401',I.E,junction,M.W);
 path('401',M.N,west,[820,326],T.map['-2,-2']);path('401',T.N,north,east,P.W);
 path('401',P.E,[1305,1367/10],O.W);path('401',O.E,Y.W);
 path('Don Valley Parkway',T.E,[1005,336],north,valley);
 path('404',valley,[967,63],Q.E);
 path('407',junction,hub,[689,305],V.S);
 path('407',V.E,[893,168],valley,[1087,146],P.N);
 path('407',I.S,[542,645],U.N);
 path('410',B.S,hub,M.map['-1,-2']);path('427',V.map['-1,1'],west,port);
 path('Queen St',B.E,west);path('Airport Rd',B.N,[661,267],V.W);
 path('7',V.map['1,1'],north);path('400',V.N,Q.S);
 path('King Rd',Q.W,[571,116],A.E);path('10',A.S,[408,185],B.W);
 path('124',A.W,[302,237],L.N);path('7',L.E,[334,432],R.W);path('Trafalgar',R.E,B.map['-1,1']);
 path('25',R.S,I.N);path('6',L.S,[269,736],H.N);path('Regional Rd',C.N,L.W);
 path('24',C.S,[96,905],D.N);path('403',D.E,[277,1003],H.W);
 path('403',M.S,[646,602],K.N);path('403',K.S,[592,739],U.E);
 path('Lakeshore',M.map['1,2'],[704,600],K.E);path('Dundas',K.W,[542,708],U.W);
 path('403',U.W,[476,865],H.map['1,-1']);path('QEW',U.S,[594,941],[650,967],G.W);
 path('Beach Blvd',H.E,[551,952],G.map['-1,1']);
 path('QEW',G.E,[929,1036],S.W);path('King St',G.S,[920,1085],S.S);
 path('QEW',S.E,[1170,1070],F.N);path('406',S.S,[1089,1159],F.W);
 path('Lakeshore',S.N,N.W);path('Niagara Pkwy',N.S,[1243,1061],F.E);
 // Intersecting surface routes share a node so units can change roads at the crossing.
 const cuts=roads.map(r=>[{t:0,p:r.a},{t:r.len,p:r.b}]);
 for(let i=0;i<roads.length;i++)for(let j=0;j<i;j++){
  const a=roads[i],b=roads[j],v=a.dx*b.dz-a.dz*b.dx;
  if(abs(v)<.001||[a.a,a.b].some(n=>n===b.a||n===b.b))continue;
  let x=b.a.x-a.a.x,z=b.a.z-a.a.z,t=(x*b.dz-z*b.dx)/v,u=(x*a.dz-z*a.dx)/v;
  if(t<-.001||t>a.len+.001||u<-.001||u>b.len+.001)continue;
  const p=t<2?a.a:a.len-t<2?a.b:u<2?b.a:b.len-u<2?b.b:node((a.a.x+a.dx*t)/scale,(a.a.z+a.dz*t)/scale);
  cuts[i].push({t,p});cuts[j].push({t:u,p})
 }
 const old=roads.splice(0);nodes.forEach(n=>n.links=[]);
 cuts.forEach((arr,k)=>{arr.sort((a,b)=>a.t-b.t);for(let i=1;i<arr.length;i++)link(arr[i-1].p,arr[i].p,old[k].name,old[k].wide)});
 function at(r,t,x=0){return {x:r.a.x+t*r.dx-x*r.dz,z:r.a.z+t*r.dz+x*r.dx}}
 for(const r of roads){
  for(let j=0;j<=Math.ceil(r.len/40);j++){
   const v=at(r,min(j*40,r.len)),X=Math.floor(v.x/96),Z=Math.floor(v.z/96);
   for(let i=X-1;i<=X+1;i++)for(let k=Z-1;k<=Z+1;k++){
    const key=i+k*128;if(!cells.has(key))cells.set(key,[]);const l=cells.get(key);if(l.at(-1)!==r)l.push(r)
   }
  }
  if(r.len>=82&&(r.a.city&&r.a.city===r.b.city&&r.a===r.a.city.W&&abs(r.dx)>.9||r.wide&&r.len>360&&r.id%3===0)){
   r.roof=min(130,r.len*.58);covers.push(r)
  }
 }
 function snap(p){
  const list=cells.get(Math.floor(p.x/96)+Math.floor(p.z/96)*128)||roads;
  let best=Infinity,R,t,x,z;
  for(const r of list){
   const a=p.x-r.a.x,b=p.z-r.a.z,u=clamp(r.dx*a+r.dz*b,0,r.len),dx=a-r.dx*u,dz=b-r.dz*u;
   const d=hypot(dx,dz)-r.width;
   if(d<best){best=d;R=r;t=u;x=p.x-dx;z=p.z-dz}
  }
  const near=t<R.len*.5?R.a:R.b;
  return {r:R,t,d:best,x,z,near,under:!!R.roof&&abs(t-R.len*.5)<R.roof*.5}
 }
 // Shortest road route between positions, including partial end segments.
 function route(s,e){
  if(s.r===e.r)return [];
  let cost=new Float64Array(nodes.length).fill(Infinity),prev=[],open=[s.r.a,s.r.b];
  cost[s.r.a.id]=s.t;cost[s.r.b.id]=s.r.len-s.t;
  let end=null,total=Infinity;
  while(open.length){
   let i=0;for(let j=1;j<open.length;j++)if(cost[open[j].id]<cost[open[i].id])i=j;
   const p=open.splice(i,1)[0],c=cost[p.id];if(c>=total)break;
   if(p===e.r.a||p===e.r.b){let f=c+(p===e.r.a?e.t:e.r.len-e.t);if(f<total){total=f;end=p}}
   for(const {to,r} of p.links)if(c+r.len<cost[to.id]){
    if(cost[to.id]===Infinity)open.push(to);cost[to.id]=c+r.len;prev[to.id]=p
   }
  }
  const path=[];while(end){path.push(end);end=prev[end.id]}return path.reverse()
 }
 function visible(a,b){
  const steps=Math.ceil(dist(a,b)/6);
  for(let i=1;i<steps;i++)if(snap({x:a.x+(b.x-a.x)*i/steps,z:a.z+(b.z-a.z)*i/steps}).d>3.2)return false;
  return true
 }
 const nearest=p=>city.reduce((a,c)=>dist(p,c)<dist(p,a)?c:a);
 const unit=(v,h)=>({...v,h,v:0,steer:0});
 function begin(chase=false,town=T,seed=1){
  // Start heading east through a full intersection with multiple exits.
  let p=unit({x:town.x-28,z:town.z+2},0),road=snap(p);
  const w={p,t:0,road,chase,seen:chase,heat:chase?1:0,search:0,pin:0,damage:0,units:[],cars:[],trip:0,town,visited:new Set([town.name]),goal:null,last:{x:p.x,z:p.z},escape:0,nav:[],timer:0,camera:0,random:seed,stuck:0,events:[],crashes:0,startHeat:0,park:new Set()};
  if(chase){w.units=[unit({x:p.x-6,z:p.z-4.6},0),unit({x:p.x-8,z:p.z+4.5},0)];w.lastRoad=road}
  w.units.forEach((u,i)=>{u.patrol=true;u.model=i?'patrol-u':'patrol-s'});
  populate(w);w.vehicles=[w.p,...w.units,...w.cars];
  return w
 }
 function rng(w){return ((w.random=Math.imul(1664525,w.random)+1013904223>>>0)>>>0)/4294967296}
 function addPatrol(w){
  const {p}=w;let opts=nodes.filter(n=>dist(n,p)>100&&dist(n,p)<240&&!visible(n,p));
  if(!opts.length)opts=nodes.filter(n=>dist(n,p)>160&&dist(n,p)<370);
  if(opts.length){const pos=opts[Math.floor(rng(w)*opts.length)];w.units.push({...unit({x:pos.x,z:pos.z},atan2(p.z-pos.z,p.x-pos.x)),patrol:true,model:w.units.length%2?'patrol-u':'patrol-s'})}
 }
 // Building records also drive the local street directory.
 const buildings=[];
 blocks.forEach((b,i)=>{
   for(let j=0;j<4;j++){
    const x=b.x+(j%2?1:-1)*b.r*.49,z=b.z+(j>1?1:-1)*b.r*.49,r=min(b.r*.455,(snap({x,z}).d-1)*.79);
    if(r>=5)buildings.push({x,z,r,b,id:(i+1)*83+j*71,store:j===(i*7+(i>>2))%4?(i%3===0?0:i%3===1?1:3):2})
   }
 });
 // Common traffic clock. Each approach has a protected yellow and an all-red interval.
 const crossing=n=>n.city&&n.links.length>=3;
 function signal(n,h,t){
  if(!crossing(n))return 0;
  const phase=(t+n.id%3*.74+(abs(sin(h))>.71?8:0))%16;
  return phase<5.8?0:phase<7.3?1:2
 }
 const colours=[0x97aabd,0x164976,0xb23427,0xe6e0ce,0x426868,0xad8050,0x454755,0x657187];
 const models=['street','rook','fl-02','fl-04','fl-01','fl-05','fl-08','fl-09'];
 function motor(r,t,sign,kind,idx){
   const parked=kind==='parked',patrol=kind==='patrol',lane=parked?r.width-1.74:r.wide?5.5:4.65;
   const cruise=parked?0:r.wide?23+idx%5:10+idx%4;
   return {...at(r,t,sign*lane),r,t,sign,lane,parked,patrol,cruise,v:cruise,h:r.h+(sign<0?PI:0),
     model:patrol?'patrol-s':models[idx%models.length],paint:patrol?0x162540:colours[(idx*3+(idx>>3))%8]}
 }
 function populate(w){
  const {p}=w;
  w.flow=w.t+.82;
  w.cars=w.cars.filter(u=>dist(p,u)<302);
  const possible=roads.filter(r=>r.len>=65&&dist(at(r,clamp((p.x-r.a.x)*r.dx+(p.z-r.a.z)*r.dz,0,r.len)),p)<244);
  const fresh=w.t===0,clear=(q,d)=>dist(p,q)>d&&!w.cars.some(u=>dist(u,q)<(u.parked?6:13))&&!w.units.some(u=>dist(u,q)<8);
  if(fresh){
   const r=w.town.hub.links.find(l=>l.to===w.town.map['1,0']).r;
   w.cars.push(motor(r,20,1,'flow',2),motor(r,r.len-25,-1,w.chase?'flow':'patrol',4));
   const cross=w.town.hub.links.find(l=>l.to===w.town.map['0,-1']).r;
   w.cars.push(motor(cross,cross.len-30,1,'flow',0))
  }
  let count=w.cars.filter(u=>!u.parked).length,police=w.cars.some(u=>u.patrol);
  for(let i=0;i<65&&count<(dist(w.town,p)<226?19:10)&&possible.length;i++){
   const r=possible[Math.floor(rng(w)*possible.length)],t=clamp((p.x-r.a.x)*r.dx+(p.z-r.a.z)*r.dz+400*rng(w)-200,17,r.len-17);
   const q=motor(r,t,rng(w)<.5?1:-1,!police&&!w.chase?'patrol':'flow',Math.floor(rng(w)*256));
   if(dist(q,p)>240||!clear(q,fresh?58:146))continue;
   if(q.patrol)police=true;
   w.cars.push(q);count++
  }
  for(const r of possible){
   if(r.wide||r.roof||!r.a.city||r.a.city!==r.b.city||r.id%3===0&&r.id!==18)continue;
   const sign=r.id===18?1:r.id%2?1:-1;
   for(let k=0;k<2;k++){
    const key=r.id*2+k;
    if(w.park.has(key))continue;
    const q=motor(r,r.len*.5+(k?7:-5),sign,'parked',key+3);
    if(dist(q,p)>134||!clear(q,10)||snap(q).r!==r)continue;
    q.slot=key;w.cars.push(q);w.park.add(key)
   }
  }
  w.park=new Set(w.cars.filter(u=>u.parked).map(u=>u.slot))
 }
 function roll(u,dt){
   u.x+=((u.kx||0)+cos(u.h)*u.v)*dt;u.z+=((u.kz||0)+sin(u.h)*u.v)*dt;
   u.h=angle(u.h+(u.spin||0)*dt)
 }
 function damp(u,dt){
   const drag=Math.exp(-dt*4);
   u.kx=(u.kx||0)*drag;u.kz=(u.kz||0)*drag;u.spin=(u.spin||0)*drag;
   u.mileage=(u.mileage||0)+u.v*dt
 }
 function traffic(w,dt){
  if(w.t>=w.flow)populate(w);
  for(const u of w.cars){
   if(u.parked||u.stun>w.t||u.wreck){
    roll(u,dt);u.v*=Math.exp(-dt*3);u.brake=true;contain(u,w);continue
   }
   if(u.stun){
    u.t=clamp((u.x-u.r.a.x)*u.r.dx+(u.z-u.r.a.z)*u.r.dz,0,u.r.len);
    u.stun=0
   }
   const end=u.sign>0?u.r.b:u.r.a,left=u.sign>0?u.r.len-u.t:u.t;
   const state=signal(end,u.h,w.t);
   let limit=left<32&&end.links.length>=3?min(12,u.cruise):u.cruise;
   if(state&&left>13.5&&left<48&&(state===2||left-16>u.v*.67))limit=min(limit,Math.sqrt(max(0,(left-16)*9)));
   for(const a of w.vehicles){
    if(a===u||abs(u.x-a.x)>32||abs(u.z-a.z)>32)continue;
    const gap=(a.x-u.x)*cos(u.h)+(a.z-u.z)*sin(u.h);
    if(gap>0&&abs((a.z-u.z)*cos(u.h)-(a.x-u.x)*sin(u.h))<2.12){
     limit=min(limit,max(0,(gap-6.5)*.87+max(0,a.v*cos(a.h-u.h))*.58))
    }
   }
   u.brake=limit+1<u.v||u.v<.5;
   u.v+=clamp(limit-u.v,-dt*9,dt*3.7);
   u.t+=u.sign*u.v*dt;
   if(u.t<0||u.t>u.r.len){
    const opts=end.links.filter(l=>l.r!==u.r),straight=opts.find(l=>abs(angle(atan2(l.to.z-end.z,l.to.x-end.x)-u.h))<.38);
    const a=straight&&rng(w)<.84?straight:opts[Math.floor(rng(w)*opts.length)]||end.links[0];
    u.r=a.r;u.sign=end===u.r.a?1:-1;u.t=u.sign===1?0:u.r.len;u.cruise=u.r.wide?24:12;u.lane=u.r.wide?5.5:4.65
   }
   const target=u.r.h+(u.sign<0?PI:0);
   u.h=angle(u.h+clamp(angle(target-u.h),-2.1*dt,2.1*dt));
   const q=at(u.r,u.t,u.sign*u.lane),k=1-Math.exp(-dt*4);
   u.x+=cos(u.h)*u.v*dt+clamp((q.x-u.x)*k,-5*dt,5*dt);
   u.z+=sin(u.h)*u.v*dt+clamp((q.z-u.z)*k,-5*dt,5*dt)
  }
 }
 // Damage is stored in car space. The renderer can discard a mesh and recover its dents.
 function damage(w,u,nx,nz,hit){
  if(hit<2.8||w.t<(u.nextHit||0))return;
  const fore=nx*cos(u.h)+nz*sin(u.h),right=nz*cos(u.h)-nx*sin(u.h);
  const zone=abs(fore)>.675?fore>0?'front':'rear':right>0?'right':'left';
  const panels=u.panels||(u.panels={front:0,rear:0,right:0,left:0});
  const cost=clamp((hit-2)*.65+hit*hit*.007,1,49);
  u.nextHit=w.t+.42;u.damage=min(100,(u.damage||0)+cost);panels[zone]=min(100,panels[zone]+cost);
  if(u===w.p){
   w.damage=u.damage;w.hit={t:w.t,zone,hit};w.crashes++;
   w.sound=w.t
  }else{
   u.stun=w.t+min(2.3,.16+hit*.048);
   if(u.damage>=76)u.wreck=w.t+6
  }
  if(dist(u,w.p)<64){
   const q={t:w.t,x:u.x+nx*(abs(fore)>.675?1.99:1),z:u.z+nz*(abs(fore)>.675?1.99:1),hit};
   w.events.push(q);if(w.events.length>24)w.events.shift()
  }
 }
 function contain(u,w){
   let q=snap(u);
   const a=cos(u.h),b=sin(u.h);
   // Front and rear tyre centres account for overhang when driving into a wall.
   for(const f of [1.18,-1.18]){
    const x=u.x+a*f,z=u.z+b*f,k=snap({x,z});
    if(k.d<=-.92)continue;
    const nx=(x-k.x)/(k.d+k.r.width),nz=(z-k.z)/(k.d+k.r.width);
    u.x-=nx*(k.d+.93);u.z-=nz*(k.d+.93);
    const dot=nx*a+nz*b,hit=dot*u.v+nx*(u.kx||0)+nz*(u.kz||0);
    if(hit>0){
     damage(w,u,nx,nz,hit);
     u.v*=1-abs(dot)*.87;
     if(hit>6&&abs(dot)>.89)u.v=-Math.sign(u.v)*min(4,hit*.12);
     u.kx=-nx*min(hit*.18,3);u.kz=-nz*min(hit*.18,3)
    }
    q=snap(u)
   }
   return q
 }
 // Oriented rectangles, minimum translation axis and closing velocity. Separate at rest
 // without charging damage twice. Parked vehicles can be knocked out of their bays.
 function impact(w,a,b){
  const dx=b.x-a.x,dz=b.z-a.z;
  if(abs(dx)>6.4||abs(dz)>6.4)return;
  const ax=cos(a.h),az=sin(a.h),bx=cos(b.h),bz=sin(b.h);
  let depth=Infinity,nx,nz;
  for(const [x,z] of [[ax,az],[-az,ax],[bx,bz],[-bz,bx]]){
   const d=dx*x+dz*z;
   const pen=a.L*abs(ax*x+az*z)+a.B*abs(ax*z-az*x)+b.L*abs(bx*x+bz*z)+b.B*abs(bx*z-bz*x)-abs(d);
   if(pen<=0)return;
   if(pen<depth){depth=pen;nx=d<0?-x:x;nz=d<0?-z:z}
  }
  const A=a.parked?.21:1,B=b.parked?.21:1,sa=A/(A+B),sb=1-sa;
  const vx=ax*a.v+a.kx-bx*b.v-b.kx,vz=az*a.v+a.kz-bz*b.v-b.kz;
  const speed=vx*nx+vz*nz,initiator=a.v*(ax*nx+az*nz);
  function push(u,x,z,s){
   u.x-=nx*s*(depth+.005);u.z-=nz*s*(depth+.005);
   if(speed<=0)return;
   const j=s*speed*1.19,along=nx*x+nz*z;
   u.v-=j*along;u.kx-=j*(nx-x*along);u.kz-=j*(nz-z*along);
   u.spin=clamp(u.spin+(x*nz-z*nx)*s*speed*.09,-1.6,1.6)
  }
  push(a,ax,az,sa);push(b,bx,bz,-sb);
  if(speed>2.8){
   damage(w,a,nx,nz,speed);damage(w,b,-nx,-nz,speed);
   if(a===w.p&&b.patrol&&!w.chase&&initiator>2.8)w.alarm=b
  }
  if(a===w.p||!a.r||a.parked)contain(a,w);
  if(!b.r||b.parked)contain(b,w)
 }
 function contacts(w,dt){
  w.vehicles=[w.p,...w.units,...w.cars];
  for(const u of w.vehicles){
   if(!u.L){
    const id=u===w.p?w.car:u.model;
    const m=typeof Fleet==='undefined'?null:Fleet.models[id||'gt'];
    u.L=(m?.length||4.6)*.487;u.B=(m?.width||1.94)*.485
   }
   damp(u,dt)
  }
  for(let i=0;i<w.vehicles.length;i++)for(let j=i+1;j<w.vehicles.length;j++)impact(w,w.vehicles[i],w.vehicles[j]);
  w.road=snap(w.p);
  if(w.alarm){
   let u=w.alarm;w.alarm=null;w.cars=w.cars.filter(a=>a!==u);
   u.r=null;w.units.push(u);w.chase=true;w.startHeat=w.t;w.seen=true;w.last={x:w.p.x,z:w.p.z};w.lastRoad=w.road;w.heat=1;w.reinforce=w.t+2
  }
  w.units=w.units.filter(u=>!u.wreck||w.t<u.wreck);
  if(w.damage>=100)w.end='Wrecked'
 }
 function repair(w){
   const p=w.p,r=w.road;
   Object.assign(p,{x:r.x,z:r.z,h:angle(r.r.h+(cos(p.h-r.r.h)<0?PI:0)),v:0,spin:0,kx:0,kz:0,steer:0,slip:0,damage:0,panels:null});
   w.cars=w.cars.filter(a=>dist(a,p)>7);w.vehicles=[p,...w.cars];p.nextHit=0;w.camera=p.h;w.damage=0;w.end=null;w.hit=null;w.road=snap(p);w.events=[]
 }
 function follow(w,u,dt){
  if(u.wreck||u.stun>w.t){roll(u,dt);u.v*=Math.exp(-dt*3);contain(u,w);return}
  const p=w.p,d=dist(p,u),direct=w.seen&&d<70&&visible(u,p),goal=w.last;
  if(!u.path||w.t>u.reroute){
   u.path=route(snap(u),w.lastRoad);u.reroute=w.t+.46;
  }
  while(u.path.length&&dist(u.path[0],u)<8)u.path.shift();
  const aim=direct?p:u.path[0]||goal;
  let diff=angle(atan2(aim.z-u.z,aim.x-u.x)-u.h);
  const limit=direct&&d<10&&abs(p.v)<3?max(0,(d-4.86)*1.4):abs(diff)>1.18?6:abs(diff)>.53?13:min(27+3*w.heat+(d>85?6:0),max(9,dist(aim,u)*.72+7));
  u.v=clamp(u.v+clamp(limit-u.v,-16*dt,7.8*dt),0,49);
  u.h+=clamp(diff,-dt*2.75,dt*2.75);
  roll(u,dt);contain(u,w)
 }
 function step(w,dt,input){
  if(w.end)return;
  w.t+=dt;const p=w.p,old=w.road;
  const brake=input.brake||0,gas=input.gas||0,slide=input.drift&&abs(p.v)>7;
  const accel=gas?(p.v<0?12:8.8):brake?(p.v>0?-15:-5.3):0;
  const drag=.46+.016*abs(p.v)+.00255*p.v*p.v+(slide?6:0);
  p.v=clamp(p.v+dt*(accel*(accel>0?1-w.damage*.0036:1)-Math.sign(p.v)*drag),-10,55);
  if(!gas&&!brake&&abs(p.v)<.06)p.v=0;
  p.steer+=((input.turn||0)-p.steer)*(1-Math.exp(-dt*(input.turn?9:19)));
  const yaw=p.steer*min(abs(p.v)*.182,slide?2.17:1.58,(slide?29:19)/max(1,abs(p.v)))*Math.sign(p.v);
  p.h=angle(p.h+yaw*dt);p.slip=((p.slip||0)-(slide?p.steer*.48:yaw*.065))*Math.exp(-dt*6)+(slide?p.steer*.48:yaw*.065);
  p.x+=(cos(p.h-p.slip)*p.v+(p.kx||0))*dt;p.z+=(sin(p.h-p.slip)*p.v+(p.kz||0))*dt;p.h=angle(p.h+(p.spin||0)*dt);w.trip+=abs(p.v)*dt;
  w.road=contain(p,w);
  if(w.road.r!==old.r||w.t>=w.timer){
   w.town=nearest(p);w.timer=w.t+.25;
   if(dist(p,w.town)<65)w.visited.add(w.town.name);
   if(w.goal){
    w.nav=route(w.road,snap(w.goal.hub||w.goal));
    if(dist(p,w.goal)<(w.goal.custom?11:28)){w.arrived=w.goal.name;w.arrival=w.t;w.goal=null;w.nav=[]}
   }
  }
  traffic(w,dt);
  while(w.events[0]&&w.events[0].t<w.t-1.35)w.events.shift();
  if(!w.chase){contacts(w,dt);return}
  const duration=w.t-w.startHeat;
  w.heat=min(5,1+Math.floor((duration-w.search)/22));
  if(w.units.length<min(5,1+w.heat)&&w.t>(w.reinforce||0)&&w.seen){addPatrol(w);w.reinforce=w.t+6}
  const heli=w.heat>=2||duration>=8;
  const dx=clamp((w.last.x-p.x)*.12,-12,12),dz=clamp((w.last.z-p.z)*.12,-12,12);
  w.air=heli&&!w.road.under&&dist(w.last,p)<95;
  w.scan=sin(w.t*1.13)*10+dz*cos(p.h)-dx*sin(p.h);
  w.lit=w.air&&abs(w.scan)<3.4&&dist(w.last,p)<55&&abs(p.v)<32;
  let close=Infinity,inSight=false;
  for(const u of w.units){
   follow(w,u,dt);if(u.wreck)continue;const d=dist(p,u);close=min(close,d);
   if(d<12||d<min(120,76+8*w.heat)&&visible(p,u))inSight=true
  }
  contacts(w,dt);w.closest=close;w.seen=inSight||w.lit;
  if(w.seen){
    w.last={x:p.x,z:p.z};w.lastRoad=w.road;w.search=0;
  }else w.search+=dt;
  w.pin=clamp(w.pin+dt*(close<5.8&&abs(p.v)<2.1?1:-1.65),0,3);
  if(w.end)return;
  if(w.pin>=3)w.end='Busted';
  else if(w.damage>=100)w.end='Wrecked';
  else if(w.search>=8)w.end='Escaped';
 }
 return {buildings,signal,crossing,repair,scale,city,places,roads,nodes,covers,blocks,coast,route,begin,step,at,snap,dist,angle,clamp,visible,nearest}
})();
