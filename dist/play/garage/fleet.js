// AutoTech vehicle workshop. Coordinates in metres, ground Y=0, nose at -Z.
// length, width, height, wheelbase, tyre radius, cabin start / end,
// roof start / end as fractions of length, light signature, intake, wheel count, finish.
const Fleet=(()=>{
const builds=[
['gt','Copper GT','sport',4.53,2.01,1.30,2.73,.349,.292,.852,.498,.641,1,3,5,0xe5661d],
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
const base={gt:'gt',hatch:'rook',sedan:'street',suv:'toyota-rav4',pickup:'ford-f150',van:'kia-carnival',police:'patrol-s',taxi:'toyota-corolla',truck:'toyota-tacoma'};
const resolve=v=>models[v.modelId]?v.modelId:models[v.ugClass]?v.ugClass:base[v.body]||'street';
const PI=Math.PI,{sin,cos,abs,sqrt,max,min,pow}=Math,cl=x=>max(0,min(1,x)),lerp=(a,b,u)=>a+(b-a)*u;
const palette={paint:0xe96618,black:0x10151e,carbon:0x262b33,glass:0x142330,gap:0x030507,rubber:0x1b1e23,steel:0x9dabb6,spoke:0xc1cbd7,gold:0xc79450,rotor:0x707683,caliper:0xe73417,lens:0x630313,red:0xff1235,white:0xe2f6ff,amber:0xff9622,blue:0x1473ff,ivory:0xe5edfb};
function build(id,rims='stock',wing=0,lod=0){
const m=models[id]||models.gt,{type,length,width,h,wb,R,a,b,c,d,led,grille}=m;
const L=length/2,W=width/2,sport=type==='sport',truck=type==='truck',tall=truck||type==='suv'||type==='van',hatch=type==='hatch',box=id==='ford-bronco'||id==='mercedes-g-wagen'||id==='hyundai-santa-fe',race=id==='elite'||id==='gt'||id==='street'||id==='chevrolet-corvette'||id==='bmw-m3',police=id.startsWith('patrol'),electric=grille===6;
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
const N=lod?42:96;
for(const s of [-1,1]){
 // Light blades wrap onto the flanks.
 for(let e of [-1,1]){
 let cap=shoulder(e*L),end=(e<0?.33:.411)*(box?.44:1);
 for(let j=0;j<2;j++)sheet(j?(e<0?'white':'red'):(e<0?'black':'lens'),10,2,(u,v)=>{
   let z=e*(L-end*u),y=clear+(cap-clear)*(.724+.145*u)+(1-u)*(.063*v-.037)*(j?.29:1);
   return side(s,z,y,j?.013:.008)},out(s))}
 if(sport||race){
 let behind=id==='elite'||id==='chevrolet-corvette',z=behind?xr-arch-.053:-xf+arch+.085;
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
 if(box&&id!=='hyundai-santa-fe'){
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
// Tyres, stepped alloy rim, ventilated rotor, hub and fixed caliper
for(const s of [-1,1])for(const z of [-xf,xr]){
 const x=s*(W-.105),q=tall?.132:sport||race?.143:.119,rr=R*(box||truck?.584:sport||race?.765:.704),N=lod?24:52,local=(u,r,e)=>[x+s*e,R+cos(u)*r,z+sin(u)*r];
 const axle=(mat,e,f,r,dr=r,cap=true)=>tube(mat,local(0,0,e),local(0,0,f),r,dr,N,cap);
 tube('gap',[x-s*.31,R,z],[x-s*.28,R,z],arch,arch,lod?22:44);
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
 for(let j=0;j<n;j++)for(let split of (mesh||rims==="gt"||n===5&&!box?[-1,1]:[0])){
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
if(wing){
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
for(const g of Object.values(groups))if(g.part==='Body'){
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
return {m,anchors,groups:Object.values(groups).map(g=>({...g,p:new Float32Array(g.p),n:new Float32Array(g.n),i:new Uint16Array(g.i)}))}}
const cache=new Map();
function get(id,rims,wing,lod){let k=[id,rims||'stock',wing||0,lod||0].join('|');if(!cache.has(k)){if(cache.size>=9)cache.delete(cache.keys().next().value);cache.set(k,build(id,rims,wing,lod))}return cache.get(k)}
return {models,resolve,palette,get,build};
})();
