/* Underground closed-course route profiles. Curvature is in radians per metre.
   The renderer uses these same profiles for the road, buildings and tunnel geometry. */
window.ATR_TRACKS={
  neon:{name:'Neon Mile',k:[.0034,.015,.0011,.0062],L:1,R:1,hf:1.35,tr:[.25,.22],lake:0,dome:0,over:0,street:1,tun:[0,0,0],signs:[['NEON MILE','CLOSED CIRCUIT'],['Market Street','CHICANE'],['Glass District','SHARP BEND'],['Metro Plaza','FINISH']]},
  docks:{name:'Harbour Docks',k:[.006,.022,.0026,.008],L:.82,R:.74,hf:.43,tr:[.08,.12],lake:1,dome:0,over:1,tun:[300,180,740],signs:[['Harbour Docks','WAREHOUSE'],['Cargo Road','TIGHT BEND'],['Pier 07','UNDERPASS'],['Port Gate','EXIT']]},
  ravine:{name:'Ravine Switchbacks',k:[.0088,.018,.0038,.0078],L:.08,R:.08,hf:.55,tr:[1,1],lake:0,dome:0,over:1,tun:[0,0,0],signs:[['Ravine Circuit','SWITCHBACKS'],['North Ridge','BRAKE'],['S-BEND','TIGHT'],['Valley Gate','EXIT']]},
  metro:{name:'Metro Underground',k:[.0067,.020,.0025,.009],L:1,R:.95,hf:1.3,tr:[.1,.1],lake:0,dome:0,over:1,tun:[105,325,520],signs:[['METRO','TUNNEL'],['LOWER LEVEL','CHICANE'],['STATION','RAMP'],['EXIT','CITY']]},
  glass:{name:'Glass District',k:[.0065,.016,.0035,.007],L:1,R:1,hf:1.6,tr:[.35,.3],lake:0,dome:0,over:0,street:1,tun:[240,140,800],signs:[['GLASS DISTRICT','RACE ROUTE'],['Civic Plaza','BEND'],['Arcade','COVERED'],['Skyline Ave','EXIT']]},
  foundry:{name:'Foundry Indoor Run',k:[.0078,.022,.003,.0105],L:.95,R:.95,hf:.22,tr:[.08,.08],lake:0,dome:0,over:1,tun:[80,310,480],signs:[['FOUNDRY','INDOOR SECTION'],['Warehouse 03','SLOW'],['Loading Bay','CHICANE'],['Factory Gate','EXIT']]},
  summit:{name:'North Ridge',k:[.0108,.022,.0038,.0085],L:.04,R:.04,hf:.7,tr:[1,1],lake:0,dome:0,over:1,tun:[260,165,710],signs:[['NORTH RIDGE','BRAKE'],['Rock Cut','TUNNEL'],['Crest','S BEND'],['Summit Gate','EXIT']]},
  express:{name:'Elevated Express',k:[.0038,.012,.0018,.005],L:1,R:.77,hf:1.45,tr:[.12,.08],lake:1,dome:1,over:1,tun:[0,0,0],signs:[['ELEVATED','HIGH SPEED'],['Skyline Junction','BEND'],['Harbour View','MERGE'],['East Gate','EXIT']]},
  labyrinth:{name:'Midnight Labyrinth',k:[.0118,.026,.0046,.011],L:1,R:1,hf:1.55,tr:[.22,.25],lake:0,dome:0,over:1,street:1,tun:[145,210,490],signs:[['LABYRINTH','HARD'],['Alley Circuit','HAIRPIN'],['UNDERGROUND','LIGHTS'],['Final Gate','EXIT']]},
  airport:{name:'Airport Industrial',k:[.0059,.015,.0027,.0072],L:.72,R:.68,hf:.4,tr:[.14,.14],lake:0,dome:0,over:1,tun:[220,230,880],signs:[['AIRFIELD','CLOSED COURSE'],['Hangar Road','S BEND'],['Service Tunnel','LIGHTS'],['Cargo Gate','EXIT']]}
};

// Use 40 m section boundaries so portals, shadows, wet-road reflections,
// echoes and the actual roof all start and end at the same place.
for(const [id,tun,hall,accent] of [
  ['foundry',[80,320,480],'IRONWORKS',0xff631e],
  ['airport',[200,240,880],'HANGAR 09',0x54bcff],
  ['glass',[240,160,800],'GALLERIA',0x37eed6],
  ['docks',[280,200,760],'PIER 07',0xffb13f],
  ['metro',[120,320,520],null,0x48bdff],
  ['summit',[240,160,720],null,0xe93b28],
  ['labyrinth',[160,200,480],'PARKING P3',0xc074ff]
]){
  Object.assign(ATR_TRACKS[id],{tun,hall,accent});
}
// A bend is defined by its entry, length and total change of bearing in
// degrees. A short easing zone at each end leaves a constant-radius apex.
(()=>{
  const T=ATR_TRACKS;
  function variant(id,src,name,accent,tun,hall,override={}){
    T[id]={...T[src],name,accent,tun,hall,...override,signs:[[name.toUpperCase(),'RUSH'],['SECTOR 02','BRAKING ZONE'],[name,'SECTOR 03'],['FINISH','STRAIGHT']]};
  }
  variant('h401','express','Highway 401',0x3faeff,[0,0,0],null,{street:0,lake:0,hf:.52});
  variant('lakeshore','docks','Lake Shore',0x83cfff,[0,0,0],null,{lake:2,R:0,tr:[.5,.3],over:0});
  variant('downtown','neon','Financial District',0xe64e55,[0,0,0],null,{hf:1.72});
  variant('gardiner','express','Gardiner',0xff984f,[0,0,0],null,{dome:1,lake:1});
  variant('slip','metro','Subway Depot',0x6be4aa,[200,240,600],'DEPOT 6');
  variant('cliff','summit','Cliff Road',0xff7138,[360,160,1040],null);
  variant('ship','foundry','Container Terminal',0xffb021,[80,320,560],'FREIGHT 21',{lake:1});
  variant('black','labyrinth','Blackout Mile',0xff4165,[240,240,680],'ZONE 8');
  variant('harbourGT','neon','After Rain',0xff813b,[480,160,960],'PIER 12',{lake:1,hf:1.15,street:1,dome:1});
  const runs={
    harbourGT:[[143,185,49],[55,148,-43],[33,103,-34],[59,148,72],[101,194,-88],[60,143,45],[45,130,51],[73,179,-84],[32,113,33]],
    // Distance before entry / distance in bend / signed deflection
    neon:[[76,137,25],[44,185,-52],[68,128,38],[39,86,-16]],
    docks:[[81,147,-45],[32,128,54],[52,150,47],[35,112,-40],[77,142,-49],[59,95,34]],
    ravine:[[69,126,58],[39,190,-110],[62,141,80],[39,132,-65],[46,210,104],[75,195,-95],[41,100,36]],
    metro:[[102,154,-49],[101,225,82],[66,130,-61],[60,119,38],[135,185,-63],[68,125,46]],
    express:[[127,289,49],[112,249,-44],[212,190,-47],[94,201,55],[145,185,-32]],
    summit:[[81,133,-67],[45,212,128],[26,171,-93],[59,135,65],[78,198,-108],[60,209,123],[84,109,-48],[31,143,-60],[89,109,52]],
    h401:[[180,276,-33],[112,186,37],[65,210,-29],[240,243,50],[173,320,-60],[179,167,32]],
    glass:[[97,173,64],[64,143,-58],[51,166,-76],[82,213,109],[37,94,-34],[38,152,57],[79,188,-92],[116,123,41]],
    foundry:[[68,140,53],[30,150,-71],[58,127,58],[68,167,-82],[59,131,60],[34,80,-28],[102,161,54],[53,187,-88],[86,146,57]],
    lakeshore:[[109,195,45],[146,260,-75],[62,185,32],[122,172,43],[215,254,-89],[107,195,61]],
    slip:[[65,105,56],[27,169,-94],[52,159,87],[34,129,-67],[113,163,71],[65,206,-109],[39,103,49],[108,114,-58],[36,183,106]],
    airport:[[155,166,-60],[29,153,61],[255,240,72],[56,228,-108],[171,162,65],[30,133,-42],[196,139,48],[97,232,-90],[106,156,62]],
    downtown:[[95,175,-83],[103,169,82],[130,193,88],[46,175,-84],[91,121,-49],[20,114,46],[71,170,-82],[79,204,92]],
    cliff:[[74,130,65],[44,190,-123],[50,184,128],[39,162,-105],[44,115,60],[58,139,-82],[58,224,130],[44,194,-126],[97,190,108],[82,128,-64]],
    gardiner:[[169,193,-55],[98,249,83],[44,147,-59],[92,105,42],[155,218,56],[93,233,-86],[167,201,-36],[78,271,85],[96,170,-71]],
    ship:[[64,140,-67],[55,181,110],[45,98,-45],[78,150,65],[63,184,-125],[58,150,76],[44,138,-56],[37,158,98],[96,153,-81],[86,109,50]],
    labyrinth:[[62,122,65],[35,186,-126],[48,143,82],[34,115,-55],[38,161,116],[42,183,-131],[97,115,67],[65,172,-93],[68,200,125],[44,142,-86],[94,123,58]],
    black:[[85,120,-65],[25,119,62],[23,112,-64],[94,209,135],[49,155,-89],[60,137,77],[41,186,-126],[45,94,42],[29,130,70],[39,189,-132],[88,193,131],[96,153,-77],[95,132,67],[44,187,-122]]
  };
  for(const [id,plan] of Object.entries(runs)){
    const t=T[id],table=new Float32Array(4402);t.bends=[];
    let s=0,head=0;
    for(let rep=0;s<4000;rep++){
      for(const [gap,length,degrees] of plan){
        s+=gap+(rep>0?17:0);if(s>4060)break;
        const deg=Math.abs(head+degrees)>90?-degrees:degrees;
        const fade=Math.round(length*.18),k=deg*Math.PI/180/(length-fade);
        t.bends.push({s,length,k,deg});head+=deg;
        for(let i=0;i<length;i++){
          const f=Math.min(1,i/fade,(length-i)/fade);
          table[s+i]=k*f*f*(3-2*f);
        }
        s+=length;
      }
    }
    t.curve=d=>{if(d<0||d>4400)return 0;const n=d|0;return table[n]+(table[n+1]-table[n])*(d-n);};
    t.inside=d=>t.tun[2]&&d>=t.tun[0]&&(d-t.tun[0])%t.tun[2]<t.tun[1];
    const line=[{s:0,x:0,z:0,h:0}];
    let x=0,z=0,h=0;
    for(let i=0;i<4000;i+=2){
      const delta=2*t.curve(i+1);
      x+=Math.sin(h+delta/2)*2;z-=Math.cos(h+delta/2)*2;h+=delta;
      line.push({s:i+2,x,z,h});
    }
    t.points=line;
  }
})();

// Course overview and race selector share the sampled road centreline.
function plotCourse(c,route,D,w,h,driver=null,field=[]){
 const t=ATR_TRACKS[route],points=t.points.slice(0,1+Math.round(D/2));
 const end=points.at(-1),theta=driver?0:Math.atan2(end.z,end.x)+.21;
 const cs=Math.cos(theta),sn=Math.sin(theta);
 const path=points.map(p=>[p.x*cs+p.z*sn,p.z*cs-p.x*sn]);
 let x=Infinity,y=Infinity,u=-Infinity,v=-Infinity;
 for(const [a,b] of path){x=Math.min(x,a);y=Math.min(y,b);u=Math.max(u,a);v=Math.max(v,b);}
 const scale=Math.min((w-20)/(u-x),(h-18)/(v-y));
 const at=i=>{const [a,b]=path[Math.max(0,Math.min(path.length-1,i))];return [w*.5+(a-(u+x)*.5)*scale,h*.5+(b-(v+y)*.5)*scale];};
 c.save();c.lineCap=c.lineJoin='round';
 const line=(color,thick,include)=>{
  c.strokeStyle=color;c.lineWidth=thick;c.beginPath();
  for(let i=0;i<path.length;i+=2){if(!i||!include(i*2))c.moveTo(...at(i));else c.lineTo(...at(i));}c.stroke();
 };
 line('#223449',driver?8:6,()=>true);line('#deebff',driver?4:2.3,()=>true);
 line('#ff943a',driver?4:2.4,i=>t.inside(i));
 if(driver)line('#50edd5',3,i=>i<=driver.s);
 function pin(d,col,r){
   c.beginPath();c.arc(...at(Math.round(d/2)),r,0,Math.PI*2);c.fillStyle=col;c.strokeStyle='#0b111d';c.lineWidth=1.5;c.fill();c.stroke();
 }
 pin(0,'#50edd5',4);pin(D,'#fff',4);
 for(const o of field)pin(o.s,'#ff5166',3.4);
 if(driver)pin(driver.s,'#51fff2',5.8);
 c.restore();
}
