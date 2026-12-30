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
  const w={p,t:0,road,chase,seen:chase,heat:chase?1:0,search:0,pin:0,damage:0,units:[],cars:[],trip:0,town,visited:new Set([town.name]),goal:null,last:{x:p.x,z:p.z},escape:0,nav:[],timer:0,camera:0,random:seed,stuck:0};
  if(chase){w.units=[unit({x:p.x-6,z:p.z-4.6},0),unit({x:p.x-8,z:p.z+4.5},0)];w.lastRoad=road}
  return w
 }
 function rng(w){return ((w.random=Math.imul(1664525,w.random)+1013904223>>>0)>>>0)/4294967296}
 function addPatrol(w){
  const {p}=w;let opts=nodes.filter(n=>dist(n,p)>100&&dist(n,p)<240&&!visible(n,p));
  if(!opts.length)opts=nodes.filter(n=>dist(n,p)>160&&dist(n,p)<370);
  if(opts.length){const pos=opts[Math.floor(rng(w)*opts.length)];w.units.push(unit({x:pos.x,z:pos.z},atan2(p.z-pos.z,p.x-pos.x)))}
 }
 function contain(car,w){
   const q=snap(car);
   if(q.d>.01){
     let nx=(car.x-q.x)/(q.d+q.r.width),nz=(car.z-q.z)/(q.d+q.r.width);
     car.x-=nx*(q.d+.02);car.z-=nz*(q.d+.02);
     const normal=nx*cos(car.h)+nz*sin(car.h),hit=normal*car.v;
     if(hit>0){
      if(w&&hit>3&&w.t>=(w.bump||0)){w.damage+=max(1,hit*.58);w.bump=w.t+.65}
      car.v*=1-abs(normal)*.84;
      if(hit>6&&abs(normal)>.89)car.v=-Math.sign(car.v)*2
     }
   }
   return q
 }
 function follow(w,u,dt){
  const p=w.p,d=dist(p,u),direct=w.seen&&d<70&&visible(u,p),goal=w.last;
  if(!u.path||w.t>u.reroute){
   u.path=route(snap(u),w.lastRoad);u.reroute=w.t+.46;
  }
  while(u.path.length&&dist(u.path[0],u)<8)u.path.shift();
  const aim=direct?p:u.path[0]||goal;
  let diff=angle(atan2(aim.z-u.z,aim.x-u.x)-u.h);
  const limit=abs(diff)>1.18?6:abs(diff)>.53?13:min(27+3*w.heat+(d>85?6:0),max(9,dist(aim,u)*.72+7));
  u.v=clamp(u.v+clamp(limit-u.v,-16*dt,7.8*dt),0,49);
  u.h+=clamp(diff,-dt*2.75,dt*2.75);
  u.x+=cos(u.h)*u.v*dt;u.z+=sin(u.h)*u.v*dt;contain(u);
  if(d<4.3&&abs(cos(p.h)*(u.z-p.z)-sin(p.h)*(u.x-p.x))<2.08){
    if(w.t>(u.nextHit||0)){
      w.damage+=min(12,abs(p.v-u.v)*.24+1);u.nextHit=w.t+1.55;w.bump=w.t+.35;p.v*=.87
    }
    u.v*=.4;u.x+=(u.x-p.x)/max(.1,d)*.46;u.z+=(u.z-p.z)/max(.1,d)*.46;contain(u)
  }
 }
 // Through traffic follows linked streets. Only populate roads ahead of view.
 function traffic(w,dt){
  const p=w.p;
  if(!w.flow||w.t>=w.flow){
   w.flow=w.t+.95;w.cars=w.cars.filter(u=>dist(p,u)<325);
   const possible=roads.filter(r=>r.len>=70&&dist(at(r,r.len/2),p)<240+r.len/2);
   for(let i=0;i<36&&w.cars.length<9;i++){
    const r=possible[Math.floor(rng(w)*possible.length)];if(!r)break;
    const t=rng(w)*r.len,sign=rng(w)<.5?1:-1,q=at(r,t,sign*4.8),d=dist(p,q);
    if(d<(w.t<.04?57:150)||d>265||w.cars.some(u=>dist(u,q)<29))continue;
    w.cars.push({...q,r,t,sign,v:r.wide?24:10+rng(w)*4,h:r.h+(sign<0?PI:0),model:'street',paint:w.cars.length%2?0x7895ac:0xb6b8b5})
   }
  }
  for(const u of w.cars){
   const d=dist(p,u);
   if(d<4&&abs(cos(u.h)*(p.z-u.z)-sin(u.h)*(p.x-u.x))<2.1){
    if((w.bump||0)<w.t){w.bump=w.t+.85;w.damage+=min(9,abs(p.v-u.v)*.2+1);p.v*=.52}
    if((p.z-u.z)*sin(u.h)+(p.x-u.x)*cos(u.h)>0)continue
   }
   u.t+=u.sign*u.v*dt;
   if(u.t<0||u.t>u.r.len){
    const end=u.sign>0?u.r.b:u.r.a;
    let opts=end.links.filter(l=>l.r!==u.r);
    let a=opts.sort((a,b)=>dist(u,b.to)-dist(u,a.to))[0]||end.links[0];
    const straight=opts.find(l=>abs(angle(atan2(l.to.z-end.z,l.to.x-end.x)-u.h))<.38);
    if(straight&&rng(w)<.85)a=straight;
    u.r=a.r;u.sign=end===u.r.a?1:-1;u.t=u.sign===1?0:u.r.len
   }
   const q=at(u.r,u.t,u.sign*4.8),k=1-Math.exp(-dt*13);
   u.x+=(q.x-u.x)*k;u.z+=(q.z-u.z)*k;
   u.h+=angle(u.r.h+(u.sign<0?PI:0)-u.h)*k
  }
 }
 function step(w,dt,input){
  if(w.end)return;
  w.t+=dt;const p=w.p,old=w.road;
  const brake=input.brake||0,gas=input.gas||0,slide=input.drift&&abs(p.v)>7;
  const accel=gas?(p.v<0?12:8.8):brake?(p.v>0?-15:-5.3):0;
  const drag=.46+.016*abs(p.v)+.00255*p.v*p.v+(slide?6:0);
  p.v=clamp(p.v+dt*(accel-Math.sign(p.v)*drag),-10,55);
  if(!gas&&!brake&&abs(p.v)<.06)p.v=0;
  p.steer+=((input.turn||0)-p.steer)*(1-Math.exp(-dt*(input.turn?9:19)));
  const yaw=p.steer*min(abs(p.v)*.182,slide?2.17:1.58,(slide?29:19)/max(1,abs(p.v)))*Math.sign(p.v);
  p.h=angle(p.h+yaw*dt);p.slip=((p.slip||0)-(slide?p.steer*.48:yaw*.065))*Math.exp(-dt*6)+(slide?p.steer*.48:yaw*.065);
  p.x+=cos(p.h-p.slip)*p.v*dt;p.z+=sin(p.h-p.slip)*p.v*dt;w.trip+=abs(p.v)*dt;
  w.road=contain(p,w);
  if(w.road.r!==old.r||w.t>=w.timer){
   w.town=nearest(p);w.timer=w.t+.25;
   if(dist(p,w.town)<65)w.visited.add(w.town.name);
   if(w.goal){
    w.nav=route(w.road,snap(w.goal.hub));
    if(dist(p,w.goal)<28){w.arrived=w.goal.name;w.arrival=w.t;w.goal=null;w.nav=[]}
   }
  }
  traffic(w,dt);
  if(!w.chase){w.damage=0;return}
  w.heat=min(5,1+Math.floor((w.t-w.search)/22));
  if(w.units.length<min(5,1+w.heat)&&w.t>(w.reinforce||0)&&w.seen){addPatrol(w);w.reinforce=w.t+6}
  const heli=w.heat>=2||w.t>=8;
  const dx=clamp((w.last.x-p.x)*.12,-12,12),dz=clamp((w.last.z-p.z)*.12,-12,12);
  w.air=heli&&!w.road.under&&dist(w.last,p)<95;
  w.scan=sin(w.t*1.13)*10+dz*cos(p.h)-dx*sin(p.h);
  w.lit=w.air&&abs(w.scan)<3.4&&dist(w.last,p)<55&&abs(p.v)<32;
  let close=Infinity,inSight=false;
  for(const u of w.units){
   follow(w,u,dt);const d=dist(p,u);close=min(close,d);
   if(d<12||d<min(120,76+8*w.heat)&&visible(p,u))inSight=true
  }
  w.closest=close;w.seen=inSight||w.lit;
  if(w.seen){
    w.last={x:p.x,z:p.z};w.lastRoad=w.road;w.search=0;
  }else w.search+=dt;
  w.pin=clamp(w.pin+dt*(close<5.8&&abs(p.v)<2.1?1:-1.65),0,3);
  if(w.pin>=3)w.end='Busted';
  else if(w.damage>=100)w.end='Wrecked';
  else if(w.search>=8)w.end='Escaped';
 }
 return {scale,city,places,roads,nodes,covers,blocks,coast,route,begin,step,at,snap,dist,angle,clamp,visible,nearest}
})();
