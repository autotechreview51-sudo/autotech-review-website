// AutoTech vehicle workshop. Coordinates in metres, ground Y=0, nose at -Z.
// length, width, height, wheelbase, tyre radius, cabin start / end,
// roof start / end as fractions of length, light signature, intake, wheel count, finish.
const Fleet=(()=>{
const builds=[
['gt','Copper GT','sport',4.396,2.02,1.334,2.47,.326,.301,.872,.426,.622,1,3,5,0xff7906],
['elite','Storm V8','sport',4.82,2.05,1.24,2.84,.36,.222,.875,.404,.592,5,5,7,0xb32631],
['street','Apex S6','sedan',4.73,1.94,1.39,2.86,.345,.255,.84,.43,.653,3,1,8,0x3478c2],
['rook','Northline R4','hatch',4.16,1.82,1.437,2.60,.329,.215,.964,.398,.814,4,2,6,0x178a8c],
['patrol-s','Interceptor','sedan',5.02,1.98,1.48,3.02,.365,.281,.832,.437,.655,1,0,5,0x203045],
['patrol-u','Pursuit Utility','suv',5.02,2,1.81,3.02,.397,.257,.965,.412,.853,2,2,6,0x203045]];
const catalog=[
[4.63,1.79,1.43,2.7,.318,.24,.82,.42,.644,0,3,7,0xadafb1],
[4.60,1.86,1.69,2.69,.36,.239,.961,.411,.81,3,2,5,0x697f83],
[4.26,1.79,1.30,2.58,.322,.31,.843,.495,.625,6,3,10,0xd33b25],
[5.42,1.98,1.86,3.35,.408,.238,.686,.365,.633,7,5,6,0xb1a081],
[5.18,2,1.76,3.06,.37,.192,.96,.371,.845,0,3,8,0x375576],
[4.67,1.80,1.41,2.736,.327,.224,.861,.428,.657,4,0,5,0x3376ad],
[4.7,1.866,1.686,2.71,.372,.225,.958,.416,.83,2,5,8,0x8e2424],
[4.97,1.86,1.445,2.83,.334,.25,.862,.446,.641,1,2,7,0x6b7588],
[5.08,1.99,1.8,2.89,.39,.244,.979,.4,.86,7,5,6,0x394e6b],
[4.72,1.83,1.414,2.72,.327,.238,.883,.431,.634,3,3,5,0x6ca9ce],
[4.64,1.87,1.662,2.755,.365,.23,.953,.405,.784,5,5,7,0x407678],
[4.64,1.89,1.605,3,.37,.18,.938,.392,.742,8,6,10,0x94a7ad],
[4.83,1.91,1.774,2.82,.386,.264,.99,.394,.908,8,0,8,0xa56135],
[5.01,1.98,1.77,2.90,.39,.26,.973,.40,.864,2,2,6,0x406361],
[4.70,1.89,1.55,2.9,.37,.19,.939,.406,.70,1,6,5,0xb92729],
[4.39,1.80,1.625,2.63,.349,.245,.97,.4,.821,7,0,5,0xe59022],
[5.16,2,1.77,3.09,.37,.205,.978,.357,.854,2,2,8,0x56758a],
[4.58,1.85,1.67,2.70,.362,.286,.945,.452,.791,6,5,10,0xb42539],
[3.92,1.74,1.234,2.31,.307,.365,.742,.514,.597,6,3,8,0xba2431],
[5.11,1.99,1.745,3.12,.389,.305,.966,.47,.798,0,5,7,0x822d23],
[4.65,1.84,1.69,2.707,.37,.225,.95,.398,.803,0,1,5,0xcc6838],
[4.38,1.845,1.315,2.55,.342,.343,.88,.511,.64,8,0,5,0xf2b819],
[4.37,1.80,1.63,2.655,.35,.222,.947,.414,.775,4,2,6,0x4570aa],
[5.88,2.04,1.934,3.69,.431,.222,.688,.34,.638,7,2,6,0x44628a],
[4.81,1.93,1.855,2.95,.41,.29,.979,.358,.923,6,0,6,0xe4a632],
[4.81,1.92,1.365,2.72,.352,.324,.872,.485,.63,5,5,5,0x34658f],
[5.07,1.854,1.746,3.076,.362,.222,.698,.365,.632,7,0,5,0x92a89d],
[5.89,2.07,1.931,3.74,.425,.227,.68,.345,.627,8,2,8,0xa73126],
[4.63,1.939,1.222,2.72,.349,.20,.852,.399,.562,3,3,5,0xe64a1d],
[4.65,1.90,1.665,2.73,.367,.242,.969,.399,.837,4,2,5,0x48869f],
[4.75,1.83,1.438,2.865,.332,.278,.82,.45,.662,0,2,5,0xb3bcc6],
[4.72,1.895,1.646,2.89,.37,.276,.949,.44,.798,3,2,7,0x415a73],
[4.82,1.96,1.973,2.89,.416,.31,.973,.371,.919,6,2,5,0x535b62],
[4.716,1.827,1.44,2.851,.335,.28,.821,.447,.65,4,4,10,0x3a63a5],
[4.94,2.006,1.756,2.975,.394,.285,.968,.433,.825,0,4,5,0x818891],
[4.797,1.914,1.406,2.857,.351,.284,.818,.446,.644,3,7,10,0x2f8369],
[4.68,1.894,1.654,2.82,.373,.262,.95,.428,.796,4,5,7,0x696b75],
[4.55,1.853,1.406,2.63,.335,.247,.816,.424,.643,5,5,5,0x97b725],
[4.99,1.964,1.395,2.90,.36,.217,.904,.406,.638,1,6,10,0x838d97]];
CARS.forEach((v,i)=>builds.push([v.id,v.make+' '+v.model,v.body==='coupe'?'sport':v.body,...catalog[i]]));
if(builds.some(row=>row.length!==16||row[14]>16))throw Error("Vehicle row incomplete");const models={};for(const [id,name,type,length,width,h,wb,R,a,b,c,d,led,grille,n,paint] of builds)
 models[id]={id,name,type,length,width,h,wb,R,a,b,c,d,led,grille,n,paint};
const base={gt:'gt',hatch:'rook',sedan:'street',suv:'fl-02',pickup:'fl-24',van:'fl-17',police:'patrol-s',taxi:'fl-01',truck:'fl-04'};
const resolve=v=>models[v.modelId]?v.modelId:models[v.ugClass]?v.ugClass:base[v.body]||'street';
const PI=Math.PI,{sin,cos,abs,sqrt,max,min,pow}=Math,cl=x=>max(0,min(1,x)),lerp=(a,b,u)=>a+(b-a)*u;
const palette={tint:0x253948,seat:0xa42c15,thread:0xe98432,trim:0x383b3e,piano:0x11141b,aluminum:0xbabdc4,wire:0x81858a,paint:0xe96618,black:0x10151e,carbon:0x262b33,glass:0x142330,gap:0x030507,rubber:0x1b1e23,steel:0x9dabb6,spoke:0xc1cbd7,gold:0xc79450,rotor:0x707683,caliper:0xe73417,lens:0x630313,red:0xff1235,white:0xe2f6ff,amber:0xff9622,blue:0x1473ff,ivory:0xe5edfb};
function build(id,rims='stock',wing=0,lod=0){
const m=models[id]||models.gt,{type,length,width,h,wb,R,a,b,c,d,led,grille}=m;
const L=length/2,W=width/2,sport=type==='sport',truck=type==='truck',tall=truck||type==='suv'||type==='van',hatch=type==='hatch',box=id==='fl-25'||id==='fl-33'||id==='fl-13',race=id==='elite'||id==='gt'||id==='street'||id==='fl-29'||id==='fl-36',police=id.startsWith('patrol'),electric=grille===6;
const belt=h*(sport?.648:tall?.627:.641),clear=truck||box?.257:tall?.213:sport?.115:.152,arch=R+(tall?.064:.036),xf=wb/2+(truck?.19:0),xr=wb/2-(truck?.19:0);
const groups={},anchors={},p0=[0,0,0],up=[0,1,0],back=[0,0,1],out=s=>[s,0,0],vec=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],unit=v=>{let n=1/(sqrt(dot(v,v))||1);return v.map(x=>x*n)};
let part='Body';
function sheet(mat,U,V,fn,dir){
 let k=part+'_'+mat,o=groups[k]??={mat,part,p:[],n:[],i:[]},base=o.p.length/3,N=U+1;
 for(let j=0;j<=V;j++)for(let i=0;i<=U;i++)o.p.push(...fn(i/U,j/V));
 function point(i,j){const k=3*(base+j*N+i);return [o.p[k],o.p[k+1],o.p[k+2]]}
 let flip=false;
 for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){
 const n=unit(cross(vec(point(min(U,i+1),j),point(max(0,i-1),j)),vec(point(i,min(V,j+1)),point(i,max(0,j-1)))));
 if(dot(n,n)<.1){
  let y=j===V?j-1:j+1;
  const alt=unit(cross(vec(point(min(U,i+1),y),point(max(0,i-1),y)),vec(point(i,min(V,j+1)),point(i,max(0,j-1)))));
  if(dot(alt,alt)>.1)n.splice(0,3,...alt);else n.splice(0,3,...unit(dir||up))
 }
 if(!i&&!j)flip=dir&&dot(n,dir)<0;
 o.n.push(...(flip?n.map(x=>-x):n));
 if(i<U&&j<V){const x=base+j*N+i;if(flip)o.i.push(x,x+N,x+1,x+1,x+N,x+N+1);else o.i.push(x,x+1,x+N,x+1,x+N+1,x+N)}
 }
}
function block(mat,x,y,z,w,H,l,rot=0){
const pt=(u,v,r)=>[x+w*u,y+H*v*cos(rot)-l*r*sin(rot),z+H*v*sin(rot)+l*r*cos(rot)];
for(let s of [-1,1]){
sheet(mat,1,1,(u,v)=>pt(s*.5,u-.5,v-.5),out(s));
sheet(mat,1,1,(u,v)=>pt(u-.5,s*.5,v-.5),[0,s,0]);
sheet(mat,1,1,(u,v)=>pt(u-.5,v-.5,s*.5),[0,0,s])}}
function tube(mat,from,to,r,rad=r,N=lod?7:14,cap=true){
 const axis=unit(vec(to,from)),B=unit(cross(axis,abs(axis[1])>.9?back:up)),A=cross(B,axis);
 const pos=(u,v,f=1)=>from.map((x,i)=>lerp(x,to[i],v)+lerp(r,rad,v)*f*(cos(2*PI*u)*A[i]+sin(2*PI*u)*B[i]));
 sheet(mat,N,1,pos,A);
 if(cap)for(const s of [0,1])sheet(mat,N,1,(u,v)=>pos(u,s,1-v),axis.map(x=>x*(2*s-1)))}
const Z=t=>(t-.5)*length, bell=x=>Math.exp(-x*x),dist=z=>min(abs(z+xf),abs(z-xr)),fl=z=>bell(dist(z)/(tall?.52:.47)),
 shoulder=z=>belt+.044*z/L+fl(z)*(sport?.078:.043)-(box?.015:sport?.134:.075)*pow(max(0,-z/L),5),
 span=z=>W*(.967+(sport?.048:.029)*fl(z)-(box?.029:.086)*pow(abs(z/L),8)),
 side=(s,z,y,off=0)=>{let t=cl((y-clear)/(shoulder(z)-clear));return [s*(span(z)-.056*pow(1-t,3)-.011*bell((t-.36)/.205)+.012*bell((t-.84)/.10)+off),y,z]},
 deck=(x,z)=>shoulder(z)-.043*pow(abs(x),6)+.027*(1-x*x)-.023*fl(z)*(1-x*x);
// Copper GT. Sections are in metres with the nose on negative Z.
if(id==='gt'){
 const tau=2*PI,lc=lod?16:40,sc=lod?10:22;
 const smooth=t=>cl(t)*cl(t)*(3-2*cl(t));
 function profile(keys){
  return z=>{let j=0;while(j<keys.length-2&&z>keys[j+1][0])j++;
   let [a,x]=keys[j],[b,y]=keys[j+1],[c,h]=keys[max(0,j-1)],[d,k]=keys[min(keys.length-1,j+2)],u=cl((z-a)/(b-a));
   return lerp(x,y,smooth(u))+u*(1-u)*(b-a)*((1-u)*(y-h)/(b-c)-u*(k-x)/(d-a))
  }
 }
 const radius=profile([[-L,.855],[-2,.936],[-1.65,.964],[-1.22,.97],[-.81,.922],[-.55,.874],[.16,.866],[.65,.935],[1.04,1.006],[1.43,1.01],[1.92,.985],[L,.91]]);
 const ridge=profile([[-L,.527],[-2.04,.616],[-1.92,.751],[-1.77,.801],[-1.29,.845],[-.82,.825],[-.56,.806],[.27,.801],[.86,.853],[1.33,.89],[1.82,.871],[L,.768]]);
 const height=profile([[-L,.508],[-2.04,.594],[-1.6,.696],[-.89,.793],[0,.805],[1.03,.852],[1.62,.882],[1.93,.864],[L,.809]]);
 const skirt=.112,lip=.351,base=.775;
 const contour=(z,y)=>radius(z)-.064*pow(cl((.42-y)/.31),2)-.012*bell((y-.419)/.148)+.006*bell((y-.59)/.057);
 const edge=(s,z,y,o=0)=>[s*(contour(z,y)+o),y,z];
 const join=z=>ridge(z)-.078;
 const deckP=(s,z,t,off=0)=>{
  let a=t*PI/2,x=sin(a)*contour(z,join(z)),r=sin(a),cap=height(z);
  let y=cap+(ridge(z)-cap)*smooth((r-.38)/.46)-.078*pow(r,8)+.047*cos(a)*pow(r,7);
  return [s*x,y+off,z]
 };
 function oval(mat,x,y,z,w,h,d){
   sheet(mat,lc,sc,(u,v)=>[x+w*cos(tau*u)*sin(PI*v),y+h*cos(PI*v),z+d*sin(tau*u)*sin(PI*v)],up)
 }
 for(const s of [-1,1]){
  // Rear quarters widen around the outer tyre, the centre waist stays narrow.
  for(const [a,b,arch] of [[-L,-xf-lip,0],[-xf-lip,-xf+lip,1],[-xf+lip,xr-lip,0],[xr-lip,xr+lip,1],[xr+lip,L,0]]){
   let z=u=>arch?(a+b)*.5-lip*cos(u*PI):lerp(a,b,u),low=u=>arch?R+lip*sin(PI*u):skirt;
   const count=arch?lc:max(8,Math.ceil((b-a)*sc));
   sheet('paint',count,sc,(u,v)=>edge(s,z(u),lerp(low(u),join(z(u)),v)),out(s));
   if(arch){
    sheet('gap',lc,1,(u,v)=>edge(s,z(u),low(u),-v*.31),[0,-1,0]);
    sheet('paint',lc,3,(u,v)=>edge(s,(a+b)/2-(lip+.026*v)*cos(PI*u),low(u)+.026*v*sin(PI*u),.014*(1-v)),out(s));
    for(let t of [a,b])sheet('gap',1,3,(u,v)=>edge(s,t,lerp(skirt,R,v),-.305*u),back);
   }
  }
  for(let [a,b,floor] of [[-L,-.874,0],[-.874,1.60,.57],[1.60,L,0]]){
    sheet('paint',Math.ceil((b-a)*sc*1.6),sc,(u,v)=>deckP(s,lerp(a,b,u),lerp(floor,1,v)),up)
  }
  for(let k of [0,1]){
   // Shut lines roll up and across the sill.
   sheet('gap',1,sc,(u,v)=>edge(s,(k?.398:-.693)+.005*u+(k?-.041:.058)*pow(1-v,5),lerp(.215,.725,v),.004),out(s))
  }
  sheet('gap',24,1,(u,v)=>edge(s,lerp(-.638,.36,u),.215+v*.006,.004),out(s));
  // Brake cooling outlet at trailing edge of forward arch
  for(let [mat,k] of [['black',.011],['gap',.015]])sheet(mat,5,9,(u,v)=>{
   const z=-.872+.069*u+.042*v+(mat==='gap'?.007:0);
   return edge(s,z,.264+.39*v,k)
  },out(s));
  sheet('black',28,4,(u,v)=>edge(s,lerp(-.88,.88,u),.113+.053*v,.041+.006*sin(PI*v)),out(s));
  sheet('carbon',28,3,(u,v)=>edge(s,lerp(-.88,.88,u),.162,.043-.058*v),up);
  for(const [mat,x0,x1,y0,y1,k] of [['paint',.455,.715,.268,.715,.012],['black',.488,.689,.287,.693,.019],['gap',.507,.67,.298,.679,.023]]){
   sheet(mat,8,10,(u,v)=>edge(s,lerp(x0,x1,u)+.053*(1-v)+.013*(u-.5)*sin(v*PI),lerp(y0,y1,v),k),out(s))
  }
  for(let j=0;j<6;j++)sheet('carbon',6,1,(u,v)=>edge(s,.534+.141*u-.006*j,.34+.053*j+.007*v,.028),out(s));
  oval('black',s*.891,.682,.236,.021,.023,.081);oval('paint',s*.902,.69,.24,.025,.019,.071);
  // Separate light pods, lenses and perimeter seals.
  const P=(a,r,z)=>[s*.702+cos(a)*r,.686+sin(a)*r*.922+z*.387,-2.026+sin(a)*r*.387-z*.922];
  sheet('paint',lc,14,(u,v)=>{
   let a=u*tau,pt=P(a,.149+.031*v,0),t=smooth(v);
   return [pt[0]+s*v*.024,lerp(pt[1],.677+.115*sin(a),t),pt[2]+v*.404]
  },[1,0,0]);
  for(const [mat,r0,r1,a,b] of [['paint',.155,.135,0,.019],['black',.136,.125,.019,.021],['steel',.125,.116,.021,.026],['white',.116,.095,.026,.030],['ivory',.095,.076,.03,.032],['white',.076,.001,.032,.045]]){
   sheet(mat,lc,3,(u,v)=>P(u*tau,lerp(r0,r1,v),lerp(a,b,v)),[0,.387,-.922])
  }
  // Frunk seams and a sculpted ridge alongside the low hood.
  sheet('gap',32,1,(u,v)=>deckP(s,lerp(-L,-.857,u),.343+.083*u+.004*v,.004),up);
  sheet('paint',26,5,(u,v)=>deckP(s,lerp(-2.05,-.874,u),.235+u*.086+.054*v,.002+.012*sin(u*PI)*sin(v*PI)),up);
  sheet('gap',12,2,(u,v)=>deckP(s,-.998-.044*v,.287*u,.004),up);
  // Mirror stalk and body-colour shell.
  tube('black',[s*.786,.791,-.567],[s*.932,.84,-.596],.034,.036);
  oval('paint',s*.951,.865,-.591,.106,.066,.098);
  oval('glass',s*.951,.864,-.523,.078,.047,.041)
 }
 // Rounded windscreen, crown and long swept backlight.
 const roofline=profile([[-.874,.793],[-.69,.932],[-.379,1.212],[-.255,1.289],[-.065,1.324],[.269,1.328],[.498,1.295],[.81,1.193],[1.264,.995],[1.60,.882]]);
 const rail=profile([[-.874,.795],[-.48,.728],[-.235,.673],[.232,.668],[.724,.703],[1.25,.757],[1.60,.766]]);
 const roofP=(x,z,e=0)=>[x*rail(z),roofline(z)-(.025+.033*bell(z/.68))*pow(abs(x),3)+e,z];
 const sideP=(s,z,v,e=0)=>{
  const a=deckP(s,z,Math.asin(min(.978,.797/contour(z,join(z))))*2/PI),b=roofP(s,z);
  return [lerp(a[0],b[0],v)+s*(.029*sin(v*PI)+e),lerp(a[1]-.008,b[1],v),z]
 };
 for(let [z0,z1,glass] of [[-.874,-.832,0],[-.832,-.31,1],[-.31,.535,0],[.535,1.53,1],[1.53,1.60,0]]){
  for(const [a,b] of glass?[[-1,-.919],[-.919,-.885],[-.885,.885],[.885,.919],[.919,1]]:[[-1,1]]){
   const mat=!glass||abs(a+b)>1.9?'paint':a+b===0?'tint':'black';
   sheet(mat,b-a>1?sc:3,sc,(u,v)=>roofP(lerp(a,b,u),lerp(z0,z1,v)),up)
  }
 }
 for(let z of [-.831,-.31,.536,1.523])sheet('black',22,1,(u,v)=>roofP(.92*(2*u-1),z+.021*v,.004),up);
 for(let s of [-1,1]){
  for(let [z0,z1,mat] of [[-.874,-.704,'paint'],[-.704,-.661,'black'],[-.661,.291,'tint'],[.291,.367,'black'],[.367,1.098,'tint'],[1.098,1.16,'black'],[1.16,1.60,'paint']]){
   const sp=(u,v,e=0)=>{
    let z=lerp(z0,z1,u),thick=.024+.014*bell((z-.76)/.59);
    const minV=min(.405,thick/max(.015,roofline(z)-.845)),top=1-min(.415,(thick+.012)/max(.015,roofline(z)-.845));
    return sideP(s,z,lerp(minV,top,v),e)
   };
   const n=max(3,Math.ceil((z1-z0)*sc*2));
   sheet(mat,n,sc,(u,v)=>sp(u,v),out(s));
   for(let j of [0,1]){
    sheet('paint',n,3,(u,v)=>sp(u,j).map((c,i)=>lerp(c,sideP(s,lerp(z0,z1,u),j)[i],v)),out(s));
    if(mat!=='paint')sheet('black',n,1,(u,v)=>sp(u,j?1-.03*v:.037*v,.006),out(s))
   }
  }
  for(const [a,b] of [[-.874,-.69],[1.29,1.60]])sheet('paint',sc,6,(u,v)=>{
    let z=lerp(a,b,u),p=sideP(s,z,v),q=deckP(s,z,.57);
    return [lerp(q[0],p[0],v),lerp(q[1],p[1],v)-.006,z]
  },out(s));
  for(let z of [-.874,1.60])sheet('paint',sc,4,(u,v)=>roofP(u*s,z).map((k,j)=>lerp(k,deckP(s,z,Math.asin(u*rail(z)/contour(z,join(z)))*2/PI)[j],v)),back)
 }
 // Wipers and hot-wire rear glass.
 if(!lod){
  for(let s of [-1,1])sheet('black',16,1,(u,v)=>roofP((.02+.727*u)*s,-.772+.057*u+.012*v,.008),up);
  for(let j=0;j<8;j++)sheet('trim',18,1,(u,v)=>roofP((2*u-1)*.875,.651+.104*j+.002*v,.003),up)
 }
 // Bumper skins. Both ends turn around the fenders after assembly.
 for(let s of [-1,1]){
  const front=s<0,dir=[0,0,s],z=s*L;
  const face=(x,y,k=0)=>[x*contour(z,y),y,z+s*((.046+.042*bell((y-.352)/.108))*(1-pow(abs(x),4))+k)];
  const trim=(mat,x0,x1,y0,y1,k,n=24)=>sheet(mat,n,3,(u,v)=>face(lerp(x0,x1,u),lerp(y0,y1,v),k),dir);
  sheet('paint',lc,sc,(u,v)=>face(2*u-1,lerp(skirt,join(z),v)),dir);
  sheet('paint',lc,9,(u,v)=>{
   let x=u*2-1,p=face(x,join(z)),q=deckP(Math.sign(x)||1,z,Math.asin(min(1,abs(x)))*2/PI);
   return p.map((k,i)=>lerp(k,q[i],v)+(i===2?s*.012*sin(v*PI):0))
  },dir);
  trim('carbon',-.992,.992,.084,.137,.026);
  trim('black',-.967,.967,.353,.412,.011);
  if(front){
   trim('gap',-.986,.986,.469,.482,.009);
   trim('black',-.885,.885,.144,.344,.012);
   for(let j=0;j<9;j++)trim('carbon',-.87,.87,.154+.019*j,.16+.019*j,.019);
   for(let x of [-.528,.528]){
    trim('paint',x-.087,x+.087,.15,.346,.032,6);
    trim('gap',x-.062,x+.062,.18,.333,.044,6);
    trim('amber',x*1.50-.109,x*1.50+.109,.37,.39,.024,6)
   }
   sheet('black',lc,2,(u,v)=>face(2*u-1,.099,.062-.096*v),up);
  }else{
   trim('carbon',-.996,.996,.095,.307,.012);
   trim('piano',-.995,.995,.493,.683,.019);
   trim('lens',-.976,.976,.509,.661,.025);
   trim('red',-.959,.959,.536,.635,.036);
   trim('red',-.948,.948,.644,.655,.034);
   for(let x of [-1,1]){
    for(let j=0;j<7;j++)trim('lens',x*(.631+j*.046),x*(.636+j*.046),.52,.649,.043,1);
    trim('black',x*.295,x*.847,.339,.429,.027);
    trim('ivory',x*.548,x*.631,.365,.396,.034,5);
    const p=face(x*.785,.193,.04);
    tube('trim',p,[p[0],p[1],p[2]+.052],.077,.073,20,false);
    tube('gap',[p[0],p[1],p[2]+.026],[p[0],p[1],p[2]+.055],.064,.064,20);
    sheet('lens',sc,3,(u,v)=>edge(x,L-.233*u,.503+.145*v,.012),out(x));
    sheet('red',sc,3,(u,v)=>edge(x,L-.218*u,.533+.099*v,.018),out(x));
    for(const [mat,a,b,k] of [['black',.507,.665,.021],['red',.536,.634,.038]]){
     sheet(mat,6,2,(u,v)=>{
      const y=lerp(a,b,v),A=face(.955*x,y,k),B=edge(x,L-.027,y,k*.49);
      return A.map((n,j)=>lerp(n,B[j],u)+(j===0?x*.009:0)*sin(PI*u))
     },[x,0,1])
    }
   }
   trim('gap',-.225,.225,.289,.461,.034);
   trim('trim',-.211,.211,.302,.448,.039);
   trim('black',-.203,.203,.311,.441,.046);
   ['010101111101101','111010010010010','110101110101101'].forEach((glyph,j)=>{
    for(let i=0;i<15;i++)if(glyph[i]==='1'){
     let x=(j-1)*.083+(i%3-1)*.021,y=.416-Math.floor(i/3)*.02;
     trim('ivory',x-.0106,x+.0106,y-.0101,y+.0101,.049,1)
    }
   });
   for(let i=-2;i<=2;i++)block('black',i*.192,.128,L-.006,.023,.108,.269,-.19)
  }
 }
 block('gap',0,.156,0,1.43,.117,4.36);
 // Two swept supports grow out of the raised engine lid.
 for(let j=0;j<7;j++)sheet('black',22,1,(u,v)=>deckP(Math.sign(u-.5),1.627+.044*j+.025*v,Math.asin(abs(2*u-1)*.56)*2/PI,.007),up);
 const foil=(z0,y0,w,l,h,angle)=>{
  sheet('paint',lc,12,(u,v)=>[(2*u-1)*w,y0+sin(tau*v)*h+angle*cos(tau*v)+.014*pow(2*u-1,4),z0+cos(tau*v)*l],[0,0,1]);
  for(let s of [-1,1])sheet('paint',12,1,(u,v)=>[s*w,y0+.014+v*(h*sin(tau*u)+angle*cos(tau*u)),z0+v*cos(tau*u)*l],out(s))
 };
 foil(2.003,.886,.925,.175,.039,.027);
 if(wing!==1){
   const high=wing===2?1.324:1.242;
   for(const s of [-1,1]){
    const rib=(u,v,k)=>[s*(.774+.114*v+.009*sin(PI*u)+k),lerp(.855,high+.016,v),1.741+.36*v+(.392-.089*v)*u+.034*sin(v*PI)-.045*sin(v*PI)];
    for(let i of [0,1]){
     sheet('paint',7,10,(u,v)=>rib(u,v,.052*i),out(s*(2*i-1)));
     sheet('paint',2,10,(u,v)=>rib(i,v,.052*u),[0,0,2*i-1]);
     sheet('paint',8,2,(u,v)=>rib(u,i,.052*v),[0,2*i-1,0])
    }
   }
   foil(2.266,high,.943,.158,.029,.014);
   if(wing===2)block('carbon',0,high+.026,2.411,1.89,.029,.033)
 }
 part='Cockpit';
for(const k of [-1,1])tube('seat',[k*.574,.64,.74],[-k*.584,1.139,.71],.027,.027);

block('black',0,.31,.27,1.61,.19,2.33);
block('black',0,.64,1.03,1.58,.526,.435);
block('gap',0,.787,1.24,1.49,.055,.792);
block('black',0,.61,-.645,1.59,.39,.412);
block('black',0,.81,-.63,1.62,.061,.352);
block('trim',0,.737,-.427,1.59,.023,.024);
block('piano',0,.707,-.403,.345,.178,.038,-.14);
block('glass',0,.709,-.38,.31,.143,.025,-.14);
block('black',0,.532,.041,.23,.31,.955);
tube('aluminum',[0,.67,-.147],[0,.754,-.107],.013);
tube('seat',[0,.73,-.116],[0,.78,-.096],.031,.031);
for(let s of [-1,1]){
 block('black',s*.783,.587,.156,.091,.398,1.68);
 block('trim',s*.764,.75,.10,.012,.036,.86);
 block('seat',s*.416,.491,.147,.506,.119,.497);
 block('seat',s*.416,.745,.395,.414,.595,.118,-.25);
 block('seat',s*.416,1.072,.477,.285,.173,.109,-.19);
 for(let r of [-1,1]){
  tube('seat',[s*.416+r*.215,.485,.288],[s*.416+r*.2,.95,.335],.084,.064);
  tube('thread',[s*.416+r*.158,.52,.193],[s*.416+r*.166,.949,.27],.004);
  tube('aluminum',[s*.416+r*.072,.951,.433],[s*.416+r*.072,1.045,.469],.009);
 }
 for(let j=0;j<6;j++)block('black',s*.416,.609+j*.053,.289+j*.013,.302,.005,.01,-.25);
}
block('piano',-.402,.831,-.491,.366,.101,.246);
tube('black',[-.405,.682,-.56],[-.405,.817,-.249],.035);
part='Steering';anchors.Steering=[-.405,.817,-.249];
const rim=(a,r,z=0)=>[-.405+cos(a)*r,.817+sin(a)*r,-.249+z-sin(a)*r*.245];
sheet('black',lod?20:52,lod?5:10,(u,v)=>rim(2*PI*u,.167+.017*cos(2*PI*v),.017*sin(2*PI*v)),[1,0,0]);
for(const a of [0,PI,PI*1.5])tube('trim',rim(a,0),rim(a,.164),.021,.012);
tube('black',rim(0,0,-.034),rim(0,0,.028),.071,.068);
tube('aluminum',rim(0,0,.028),rim(0,0,.03),.022);
part='Body';

 // End-cap curvature includes lights and bumper trim.
 for(const g of Object.values(groups))if(g.part==='Body'){
  for(let i=0;i<g.p.length;i+=3){
   const p=g.p,n=g.n,x=p[i],z=p[i+2],e=Math.sign(z),u=cl((abs(z)-1.692)/.51);
   if(p[i+1]>.914)continue;
   if(abs(z)>1.77&&p[i+1]<.283)p[i]*=1-.046*smooth((.283-p[i+1])/.208)*u;
   if(z>1.79&&p[i+1]>.59&&p[i+1]<.846)p[i+1]-=.044*pow(abs(x),4)*u*smooth((p[i+1]-.59)/.18);

   const depth=(z>0?.226:.224)*pow(abs(x),3.05),dz=1-depth*6*u*(1-u)/.51;
   p[i+2]-=e*depth*smooth(u);
   n[i]+=n[i+2]*e*3.05*depth*smooth(u)/(x||1)/dz;n[i+2]/=dz;
   const len=Math.hypot(n[i],n[i+1],n[i+2])||1;
   for(let j=i;j<i+3;j++)n[j]/=len
  }
 }
}else{
const N=lod?42:96;
for(const s of [-1,1]){
 // Light blades wrap onto the flanks.
 for(let e of [-1,1]){
 let cap=shoulder(e*L),end=(e<0?.33:.411)*(box?.44:1);
 for(let j=0;j<2;j++)sheet(j?(e<0?'white':'red'):(e<0?'black':'lens'),10,2,(u,v)=>{
   let z=e*(L-end*u),y=clear+(cap-clear)*(.724+.145*u)+(1-u)*(.063*v-.037)*(j?.29:1);
   return side(s,z,y,j?.013:.008)},out(s))}
 if(sport||race){
 let behind=id==='elite'||id==='fl-29',z=behind?xr-arch-.053:-xf+arch+.085;
 for(let j=0;j<4;j++)sheet(j?'carbon':'gap',5,5,(u,v)=>{
 let p=(j?(j*.239+.046*v):v),t=z+(behind?-1:1)*(.017+u*(behind?.24:.16)*(.9-.67*p)+.042*p);
 return side(s,t,clear+(behind?.071:.204)+(behind?.43:.21)*p,j?.018:.013)},out(s))}
 const sections=[[-L,-xf-arch],[-xf-arch,-xf+arch],[-xf+arch,xr-arch],[xr-arch,xr+arch],[xr+arch,L]];
 sections.forEach(([lo,hi],i)=>{
 const opening=i%2, curve=u=>opening?(lo+hi)/2-arch*cos(u*PI):lerp(lo,hi,u),low=u=>opening?R+arch*sin(u*PI):clear,steps=opening?(lod?12:28):max(5,Math.ceil((hi-lo)/length*N));
 sheet('paint',steps,lod?6:16,(u,v)=>{let z=curve(u);return side(s,z,lerp(low(u),shoulder(z)-.043,v))},out(s));
 if(opening){
 sheet('gap',steps,1,(u,v)=>side(s,curve(u),low(u),-.37*v),[0,-1,0]);
 sheet(truck||box?'carbon':'paint',steps,2,(u,v)=>side(s,(lo+hi)/2-(arch+v*.033)*cos(u*PI),low(u)+v*.033*sin(u*PI),.019*(1-v)),out(s));
 sheet('gap',steps,1,(u,v)=>side(s,curve(u),low(u),-.325+.325*v),[0,-1,0]);
 for(let z of [lo,hi])sheet('black',1,1,(u,v)=>side(s,z,lerp(clear,R,u),-.31*v),back);
 }});
 sheet('paint',N,lod?6:14,(u,v)=>{const z=Z(u),x=sin(v*PI/2);return [s*x*abs(side(s,z,shoulder(z)-.043)[0]),deck(x,z),z]},up);
 // sill extension, belt character line and shut lines
 const z1=-xf+arch+.02,z2=xr-arch-.02;
 block('black',s*(W-.05),clear+.01,(z1+z2)/2,.14,.069,z2-z1);
 block('carbon',s*(W+.019),clear+.022,(z1+z2)/2,.009,.014,z2-z1);
 const doors=sport?1:2,front=max(z1+.025,Z(a)+.055),rear=min(z2-.03,Z(truck?b-.02:hatch?.774:.738));
 for(let j=0;j<=doors;j++){
 const z=lerp(front,rear,j/doors);
 sheet('gap',1,lod?7:18,(u,v)=>{let t=z+(.5-u)*.007+.046*pow(1-v,4)*(j===0?1:-1);return side(s,t,lerp(clear+.078,shoulder(t)-.044,v),.004)},out(s));
 if(j)for(let h0 of [0,1])sheet(h0?'steel':'black',6,2,(u,v)=>{const t=z-.226+.162*u;return side(s,t,shoulder(t)-.147+(.036*v-.018)*(h0?.46:1),h0?.024:.017)},out(s))}
 if(!lod)sheet('gap',24,1,(u,v)=>side(s,lerp(front+.04,rear-.04,u),clear+.082+.008*v,.006),out(s));
 // Bonnet creases
 for(const edge of [0,1])sheet(edge?'paint':'gap',22,1,(u,v)=>{let z=lerp(-L+.035,Z(a)+.06,u),x=.58+.118*u+v*(edge?.039:.007)+edge*.019;return [s*x*abs(side(s,z,shoulder(z)-.043)[0]),deck(x,z)+.006+edge*.012*(1-v)*sin(PI*u),z]},up);
}
if(!tall&&!hatch&&!wing){
 const z=L-.043;
 sheet('paint',32,4,(u,v)=>{let x=2*u-1;return [x*W*.852,deck(x*.916,z)+.045*(1-x*x)+v*.017,z-.061+v*.126]},up);
}
block('gap',0,clear+.09,0,width*.68,.14,length-.23);
// Glasshouse panels slope independently of the fender profile.
const cap=h-.054,roofW=W*(box?.862:sport?.703:tall?.795:.737);
const roof=(x,z)=>cap+.054*(1-x*x)-.026*pow((z-Z((c+d)/2))/((d-c)*L),2);
sheet('paint',lod?10:22,10,(u,v)=>{let z=Z(lerp(c,d,v));return [(2*u-1)*roofW,roof(2*u-1,z),z]},up);
function canopy(s,u,v){
 let z=Z(lerp(lerp(a,b,u),lerp(c,d,u),v));
 return [s*(lerp(span(z)*.911,roofW,v)+.028*sin(v*PI)),lerp(deck(.91,Z(lerp(a,b,u)))-.011,cap-.026*pow(2*u-1,2),v)+.007*sin(v*PI),z]}
for(const s of [-1,1]){
 sheet('paint',28,10,(u,v)=>canopy(s,u,v),out(s));
 function windowP(u,v,delta=.009){let f=.038+.021*v+.016*pow(v,6),k=truck?.04:tall?.066:.074;
 let p=canopy(s,lerp(f,1-k-.032*v-.028*pow(v,4),u),lerp(.089+.034*u,.925,v));p[0]+=s*delta;return p}
 sheet('glass',24,9,windowP,out(s));
 if(!lod){
  // Reflector strip and rubber channels around the side glass.
  for(let edge of [0,1])sheet('black',1,10,(u,v)=>windowP(edge+(edge?-1:1)*u*.012,v,.017),out(s));
  sheet('steel',25,1,(u,v)=>windowP(u,.92+.008*v,.013),out(s));
  // Small etched quarter light vents on the sports coupe.
  if(sport)for(let j=0;j<3;j++)sheet('carbon',2,5,(u,v)=>windowP(.812+.048*j+.012*u+.034*v,.15+.32*v,.021),out(s));
 }
 for(let j of [0,1])sheet(j?'black':'steel',26,1,(u,v)=>windowP(u,abs(j-.022*v),.014),out(s));
 for(let j of sport?[.745]:tall&&!truck?[.437,.815]:[.483,.87])sheet('black',1,8,(u,v)=>windowP(j+(u-.5)*(sport?.028:.04)+.12*(j-.43)*v,.015+.985*v,.018),out(s));
 const z=Z(a)+.22,y=shoulder(z)+.073;
 tube('black',[s*(W-.132),y-.063,z],[s*(W+.076),y,z+.012],.035,.026);
 sheet('paint',lod?10:20,8,(u,v)=>[s*(W+.076+.119*cos(PI*v)),y+.068*sin(PI*v)*sin(u*PI*2),z+.109*sin(PI*v)*cos(u*PI*2)],out(s));
 block('glass',s*(W+.078),y,z+.084,.172,.077,.022);
 block('white',s*(W+.134),y-.018,z-.083,.09,.009,.014);
 if(tall&&!truck&&!box){block('carbon',s*roofW*.91,h-.016,Z((c+d)/2),.043,.049,(d-c)*length*.96)}
}
for(const s of [-1,1]){
 const z0=Z(s<0?a:b),z1=Z(s<0?c:d);
 const surf=(u,v,off=0)=>{let x=2*u-1,z=lerp(z0,z1,v)+s*.073*(1-x*x)*sin(PI*v);
 return [x*(lerp(span(z)*.911,roofW,v)+.028*sin(PI*v)),lerp(deck(x*.91,z0)-.011,roof(x,z1),v)+.007*sin(v*PI)+off,z+s*off]};
 sheet('paint',22,10,surf,[0,.5,s]);
 sheet('glass',22,10,(u,v)=>surf(.036+.928*u,.065+.87*v,.011),[0,.5,s]);
 if(!lod&&s<0){
  for(let j of [0,1]){
   const start=.085+j*.423;
   sheet('black',12,1,(u,v)=>surf(start+.385*u,.132+.057*u+.011*v,.021),[0,1,s]);
   sheet('carbon',4,1,(u,v)=>surf(start+.08+.15*u,.068+.098*u+.014*v,.022),[0,1,s])
  }
  sheet('black',4,3,(u,v)=>surf(.464+.072*u,.82+.115*v,.021),[0,1,s])
 }
 if(!lod&&s===1&&!truck)for(let j=1;j<9;j++)sheet('carbon',16,1,(u,v)=>surf(.055+.89*u,.061+.092*j+.004*v,.016),back);
 if(s===1)sheet('red',10,1,(u,v)=>surf(.382+.236*u,.891+v*.027,.016),back)
}
if(truck){
 let z=Z(b),q=(z+L)/2;
 block('black',0,belt+.058,q,width*.904,.062,L-z-.031);
 for(let j=-9;j<=9;j++)block('carbon',j*W*.09,belt+.093,q,.034,.017,L-z-.045);
 for(const s of [-1,1])block('paint',s*W*.903,belt+.097,q,W*.092,.17,L-z);
 block('paint',0,belt+.094,L-.069,width*.868,.18,.124)
}
if((tall||hatch)&&!truck&&!box){block('black',0,cap-.012,Z(d)+.071,roofW*2,.039,.212);block('paint',0,cap+.019,Z(d)+.058,roofW*2,.031,.207)}
// Front and rear fascias. Panels conform to the end cap.
for(const s of [-1,1]){
 const z=s*L,H=shoulder(z),D=H-clear;
 const panel=(x,y,k=0)=>{const Y=lerp(clear,deck(x,z),y);
 return [x*abs(side(1,z,Y)[0]),Y,z+s*((.033+.078*sin(PI*y)+.024*bell((y-.25)/.12))*(1-pow(abs(x),6)) +k)]};
 const dir=[0,0,s],patch=(mat,x0,x1,y0,y1,k,n=12)=>sheet(mat,n,3,(u,v)=>panel(lerp(x0,x1,u),lerp(y0,y1,v),k),dir);
 sheet('paint',24,16,(u,v)=>panel(2*u-1,v),dir);
 for(let y of [0,1])sheet(y?'paint':'carbon',32,1,(u,v)=>{let q=panel(2*u-1,y);q[2]=lerp(q[2],z-s*.009,v);return q},y?up:[0,-1,0]);
 patch('black',-.99,.99,0,.088,.012);
 patch('carbon',-.965,.965,.064,.085,.021);
 if(s>0){
 patch('black',-.924,.924,.075,.262,.012);
 for(let j=-3;j<=3;j++)block('carbon',j*.11,clear+.061,L+.016,.018,.145,.274,-.23);
 if([1,3,8,5].includes(led))patch('black',-.94,.94,.617,.897,.009);
 if(led===1||led===3)patch('red',-.88,.88,.774,.801,.016);
 if(!box){
 patch('black',-.222,.222,.317,.555,.011);
 patch('ivory',-.189,.189,.346,.523,.016);
 if(!lod){
  for(const sign of [-1,1]){
    patch('steel',sign*.164-.007,sign*.164+.007,.487,.502,.019,2);
    patch('white',sign*.139-.027,sign*.139+.027,.556,.568,.018,4)
  }
  patch('black',-.028,.028,.569,.60,.021,4);
  patch('glass',-.011,.011,.575,.596,.025,4);
  patch('carbon',-.181,.181,.349,.359,.021,6);
 }
 // ATR plate
 const glyphs=['010101111101101','111010010010010','110101110101101'];
 glyphs.forEach((g,j)=>{for(let i=0;i<15;i++)if(g[i]==='1'){let x=(j-1)*.083+(i%3-1)*.021,y=.491-Math.floor(i/3)*.025;patch('black',x-.0105,x+.0105,y-.0126,y+.0126,.021,1)}})
 }
 for(const r of [-1,1]){
 if(!electric&&!box)for(const i of race||sport?[-1,1]:[0]){
 const x=r*(W*.666+.069*i),y=clear+.119;
 tube('steel',[x,y,L-.04],[x,y,L+.153],.071,.067,22,false);
 tube('gap',[x,y,L+.134],[x,y,L+.155],.056,.055,20);
 tube('steel',[x,y,L+.144],[x,y,L+.151],.069,.069,20);
 }
 patch('red',r*.737,r*.884,.338,.367,.014,5);
 }
 if(box&&id!=='fl-13'){
 tube('rubber',[0,belt-.13,L+.066],[0,belt-.13,L+.344],R,R,48);
 tube('paint',[0,belt-.13,L+.34],[0,belt-.13,L+.37],R*.91,R*.88,48);
 tube('black',[0,belt-.13,L+.37],[0,belt-.13,L+.379],R*.42,R*.42,38)}
 }else{
 const shape=(u,v)=>{let x=2*u-1;let w=[.588,.515,.568,.72,.436,.554,.57,.388][grille];
 return [x*w*(grille===3?.7+.3*(1-v):grille===5?.8+.2*sin(PI*v):1),lerp(.16,electric?.397:grille===3?.573:.802,v)]};
 for(const [mat,off,k] of [['carbon',.01,1.06],['gap',.017,1]])sheet(mat,24,10,(u,v)=>{let[x,y]=shape(u,v);return panel(x*k,(y-.46)*k+.46,off)},dir);
 for(let i=1;i<(grille===4||grille===7?17:9);i++){
 let vert=grille===4||grille===7;
 sheet(i===5&&!vert&&grille===2?'steel':'carbon',18,1,(u,v)=>{let[x,y]=vert?shape((i+.21*v)/17,u):shape(u,(i+.22*v)/9);return panel(x,y,.022)},dir)}
 if(grille===4||grille===7)patch('paint',-.021,.021,.124,.863,.027);
 for(const r of [-1,1]){
 patch('black',r*.679,r*.906,.14,.467,.012,6);
 for(let j=0;j<3;j++)patch('carbon',r*.686,r*.897,.191+j*.087,.216+j*.087,.019,6);
 }
 }
 for(const r of [-1,1]){
 const glow=s<0?'white':'red',y=s>0?.766:.791;
 const beam=(mat,x1,x2,y1,y2,t,k=.032)=>sheet(mat,11,1,(u,v)=>panel(lerp(x1,x2,u)*r,lerp(y1,y2,u)+(v-.5)*t,k),dir);
 if(led===6){
 for(let j=0;j<(s>0&&sport?2:1);j++){
 let x=.766-j*.216,rad=sport?.096:.14;
 for(const [mat,ra,k] of [['black',rad*1.22,.013],[glow,rad,.025],['lens',rad*.68,.033],[glow,rad*.35,.038]])sheet(mat,26,1,(u,v)=>panel(r*(x+v*ra*cos(2*PI*u)),y+v*ra*W/D*.92*sin(2*PI*u),k),dir)}
 }else{
 const vert=led===2||led===7;
 beam(s<0?'black':'lens',vert?.716:.484,.964,y-.045,y+.006,vert?.301:.206,.014);
 if(vert){beam('black',.806,.945,.42,.42,.416,.015);beam(glow,.86,.893,.38,y,.034,.032);beam(glow,.83,.92,.339,.339,.043)}
 if(led===8||led===5){
 for(let j=0;j<3;j++){let x=.565+j*.126;
 if(led===5)beam(glow,x,x+.049,y-.096,y+.084,.084);
 else{beam(glow,x,x+.101,y+.057,y+.057,.061);beam(glow,x,x+.101,y-.045,y-.045,.061)}}
 }else{
 beam(glow,vert?.74:.509,.931,y+.011,y+.079,.035);
 if(led===4||led===0||led===3)beam(glow,.523,.617,y+.001,y-.088,.044);
 beam(glow,vert?.719:.617,.921,y-.086,y-.046,.028);
 if(!lod)for(let j=0;j<7;j++){let x=.642+j*.038;beam(s>0?'red':'steel',x,x+.015,y-.036+j*.008,y+.009+j*.008,.014)}
 }}
 }
 if(!box)for(const r of [-1,1])beamLogo(r);
 function beamLogo(r){sheet('steel',4,1,(u,v)=>panel(.047*u*r,.686-.072*u+.023*v,.045),dir)}
}
}
// Tyres, stepped alloy rim, ventilated rotor, hub and fixed caliper
for(const s of [-1,1])for(const z of [-xf,xr]){
 const x=s*(id==='gt'?(z<0?.834:.867):W-.105),q=id==='gt'?(z<0?.123:.139):tall?.132:sport||race?.143:.119,rr=R*(box||truck?.584:sport||race?.765:.704),N=lod?24:52,local=(u,r,e)=>[x+s*e,R+cos(u)*r,z+sin(u)*r];
 const axle=(mat,e,f,r,dr=r,cap=true)=>tube(mat,local(0,0,e),local(0,0,f),r,dr,N,cap);
 part='Body';tube('gap',[x-s*.31,R,z],[x-s*.28,R,z],arch,arch,lod?22:44);
 const index=(s===1?'R':'L')+(z<0?'F':'R');part='Wheel'+index;anchors[part]=[x,R,z];
 axle('rubber',-q*.82,q*.82,R,R,false);
 for(const i of [-1,1]){
 axle('rubber',i*q*.82,i*q,R,R*.937,false);
 axle('rubber',i*q,i*q*1.015,R*.937,rr,false);
 axle('black',i*q*.89,i*q*.93,rr,rr,true);
 }
 if(!lod){
 for(let j=-2;j<=2;j++)axle('gap',j*q*.29-.004,j*q*.29+.004,R+.001,R+.001,false);
 for(let j=0;j<48;j++)sheet('black',1,1,(u,v)=>local((j+u*.16+abs(v-.5)*.95)*PI/24,R+.0016,(v-.5)*q*1.6),up);
 axle('carbon',q*1.006,q*1.009,(rr+R)*.5,(rr+R)*.5-.005,false)
 }
 axle('steel',q*.87,q*1.039,rr,rr,false);
 axle('spoke',q*1.039,q*1.04,rr,rr-.016,false);
 axle('rotor',q*.9,q*.933,rr*.78);
 axle('carbon',q*.936,q*.944,rr*.432);
 if(!lod){
 for(const offset of [0,.1])for(let j=0;j<28;j++)sheet('gap',1,1,(u,v)=>local((j+u*.21+offset*4)*PI/14,rr*(.616+offset+.029*v),q*.95),out(s));
 for(const edge of [.472,.563,.749])axle('steel',q*.939,q*.94,rr*edge,rr*(edge+.007),false);
 for(let j=0;j<18;j++)for(let i=0;i<3;i++)sheet('carbon',1,1,(u,v)=>local((j+(u*.029+i*.051))*PI/9,lerp(rr+.018,R*.916,v),q*1.013),out(s))
}
 if(!lod){
  for(const n of [0,1])axle('steel',q*1.04,q*1.042,rr-.007*n,rr-.007*n-.002,false);
  // Cast valve stem and scalloped hub perimeter.
  tube('black',local(.32,rr-.022,q*1.015),local(.32,rr-.035,q*1.078),.0048,.0045,7);
  for(let j=0;j<10;j++)sheet('steel',2,1,(u,v)=>local((j+.42*u)*PI/5,rr*(.36+.012*v),q*.951),out(s))
 }
 const mesh=rims==='mesh',n=mesh?12:rims==='truck'?6:rims==='gt'?6:rims==='five'?5:m.n;
 if(id==='gt'&&(rims==='stock'||rims==='mesh')){
  // Paired, crossing wires with a stepped polished lip and bronze centre lock.
  const spokes=lod?18:24;
  for(let j=0;j<spokes;j++)for(let sign of [-1,1]){
   const A=j*2*PI/spokes,fn=(u,v)=>local(A+sign*Math.atan2(v*.152,.054+.126*v)+(.5-u)*.009/(.055+.184*v),Math.hypot(.054+.126*v,.152*v),q*(1.069-.065*v)+.002*sign);
   sheet(rims==='mesh'?'gold':'wire',1,lod?3:7,fn,out(s))
  }
  axle('gold',q*.98,q*1.086,.089,.061,true);
  axle('trim',q*1.087,q*1.12,.042);
  axle('gold',q*1.12,q*1.13,.03);
  if(!lod)for(let j=0;j<24;j++){
   const a=2*PI*j/24;tube('steel',local(a,rr-.009,q*1.032),local(a,rr-.009,q*1.057),.0038,.0038,5);
  }
 }else for(let j=0;j<n;j++)for(let split of (mesh||rims==="gt"||n===5&&!box?[-1,1]:[0])){
 const alpha=2*PI*j/n;
 let spoke=(u,v,k)=>local(alpha+.1*v+(u-.5)*(.37-.246*v+.08*pow(v,8))+split*(.009+.126*v),lerp(.044,rr-.008,v),q*(1+.096*v+.058*sin(PI*u)*sin(PI*v))+k);
 sheet(mesh?'gold':'spoke',lod?2:5,lod?4:9,(u,v)=>spoke(u,v,0),out(s));
 if(!lod)for(let e of [0,1])sheet('carbon',1,4,(u,v)=>spoke(e,v,-.024*u),out(s))}
 axle('steel',q*.93,q*1.02,.066);axle('black',q*1.02,q*1.044,.035);
 if(!lod)for(let r of [-1,1])sheet('steel',2,1,(u,v)=>[x+s*q*1.053,R+.016-u*.027,z+r*(u*.016+v*.005)],out(s));
 if(!lod)for(let i=0;i<5;i++)tube('carbon',local(i*PI*.4,.047,q*1.02),local(i*PI*.4,.047,q*1.06),.008,.008,8);
 part='Brake'+index;anchors[part]=[x,R,z];sheet('caliper',9,6,(u,v)=>local(PI*.5+(u-.5)*1.19,rr*(.556+.272*v+.039*sin(PI*u)),q*.955+.004*sin(PI*v)*sin(PI*u)),out(s));
 if(!lod){
 for(let j=0;j<3;j++)block('ivory',x+s*(q*.955+.005),R+.021*(j-1),z+rr*.706,.0018,.011,.032,.29);
 for(let r of [-1,1])tube('steel',[x+s*q*.951,R+r*rr*.254,z+rr*.642],[x+s*(q*.955+.005),R+r*rr*.254,z+rr*.642],.008,.008,8)
 }
}
part='Body';
if(wing&&id!=='gt'){
 const pos=Z(tall||hatch?d:.934),top=tall||hatch?h:belt+.059,Y=top+(wing===2?.24:.117);
 for(let s of [-1,1]){
 block('carbon',s*W*.515,(Y+top)/2-.04,pos,.034,Y-top+.119,.086,.23);
 if(wing===2)block('black',s*W*.985,Y+.004,pos,.026,.115,.278,-.09)}
 block('carbon',0,Y,pos,width*(wing===2?.995:.827),.038,wing===2?.226:.167,-.106)
}
if(police){
 block('black',0,h+.036,0,1.35,.078,.298);
 for(const s of [-1,1]){
 block(s>0?'blue':'red',s*.326,h+.113,0,.629,.085,.271);
 sheet('ivory',25,8,(u,v)=>{let z=lerp(-xf+arch,xr-arch,u);return side(s,z,lerp(clear+.20,shoulder(z)-.16,v),.012)},out(s))}}
// Sweep bumper corners rearwards and soften the crown of the roof.
if(id!=='gt')for(const g of Object.values(groups))if(g.part==='Body'){
 for(let j=0;j<g.p.length;j+=3){
 const p=g.p,x=p[j],y=p[j+1],z=p[j+2],l=cl((abs(z)-L+.485)/.485);
 const w=(box?.073:tall?.126:.217)*pow(abs(x/W),3.8);
 const k=l*l*(3-2*l);
 const dz=1-w*6*l*(1-l)/.485;
 const slope=3.8*w*k*Math.sign(z)/(x||1);
 p[j+2]-=Math.sign(z)*w*k;
 let n=g.n;n[j]+=n[j+2]*slope/dz;n[j+2]/=dz;
 let mag=Math.hypot(n[j],n[j+1],n[j+2])||1;for(let q=j;q<j+3;q++)n[q]/=mag;
 }
}
return {m,anchors,groups:Object.values(groups).sort((a,b)=>(a.mat==="tint")-(b.mat==="tint")).map(g=>({...g,p:new Float32Array(g.p),n:new Float32Array(g.n),i:new Uint16Array(g.i)}))}}
const cache=new Map();
function get(id,rims,wing,lod){let k=[id,rims||'stock',wing||0,lod||0].join('|');if(!cache.has(k)){if(cache.size>=9)cache.delete(cache.keys().next().value);cache.set(k,build(id,rims,wing,lod))}return cache.get(k)}
return {models,resolve,palette,get,build};
})();
