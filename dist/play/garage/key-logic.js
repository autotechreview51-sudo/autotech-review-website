// Event ledger. Prior runs are compared only on identical layouts and conditions.
const KeyRun=(()=>{
 const schedule=[0,1,3,8,12,5,11,15,7,2,9,17,6,16,4,13,10,14];
 const dayIndex=(iso,offset=0)=>schedule[((daysBetween('2026-01-01',iso)+offset)%schedule.length+schedule.length)%schedule.length];
 const create=()=>({route:{},flags:[false,false,false],daily:{},reward:false,starts:0,finishes:0,dates:[]});
 const seg=a=>a.map((v,i)=>v-(a[i-1]||0));
 function score(log,race,result){
  const code=race.id,old=log.route[code],pb=old?.time,stamp=race.date;
  const prior=log.flags.slice(),time=Math.round(result.time*100)/100,delta=pb==null?null:Math.round(100*(time-pb))/100;
  let prize=0,unlocked=false;
  const splits=[...result.splits.map(x=>Math.round(x*100)/100),time];
  const comparison=old?seg(splits).map((t,i)=>Math.round((t-seg(old.splits)[i])*100)/100):[];
  const fresh=delta===null||delta<0;
  if(fresh)log.route[code]={time,splits,samples:result.samples?.slice(0,4800)};
  log.finishes++;
  if(!race.daily){
   if(!log.flags[0]){prize+=1500;log.flags[0]=true}
   else if(!log.flags[1]&&((delta!==null&&delta<0)||result.passes>=2)){log.flags[1]=true;prize+=1000}
  }else{
   log.flags[2]=true;
   const claimed=log.daily[stamp]||0;
   const level=result.dmg<20?2:1;
   prize+=Math.max(0,level-claimed)*500;
   log.daily[stamp]=Math.max(claimed,level)
  }
  if(!log.reward&&log.flags.every(Boolean)){log.reward=unlocked=true}
  return {time,splits,comparison,delta,fresh,prize,unlocked,prior,pb}
 }
 return {score,create,dayIndex}
})();

// A club replay is a driving line, never proof of a win or a source of credits.
const League=(()=>{
 const chapters=[
 ['The Spare Key',-1,0,'Nadia','Your uncle taped a key under the lift. It fits the copper coupe.','Bring it home past the waterfront. I want to hear that V6 again.','Finish After Rain',r=>true,'He kept a second key for you.'],
 ['Rebuilding the Garage',0,1,'Nadia','The buyer wants the lot by Friday. We owe the bank $42,000.','Finish the night run and I can turn the lights back on.','Finish the night run',r=>true,'Lights on. Both lifts work. Now we need a driver.'],
 ['The First Rival',1,2,'Mina','I learned this road in his passenger seat. He used to lift before the cranes.','Follow me through the harbour. Bring it back in the top four.','Top four',r=>r.place<=4,'You found the line. Here’s your uncle’s entry slip. Look at the date.'],
 ['Betrayal',8,3,'Nadia','That slip says he withdrew. His signature is wrong.','Cole sold our entry to Hale. Get through the factory without wrecking the evidence.','Finish under 50% damage',r=>r.dmg<50,'The marshal checked the carbon copy. Cole signed for both drivers.'],
 ['The Lost Championship',3,4,'Mina','The judges have reopened the final. Hale hired three drivers to keep us out.','There’s one qualifying place left. Be in the first three through the tunnel.','Podium finish',r=>r.place<=3,'They’ve put Five Lug back on the board. We’re racing downtown.'],
 ['Taking Back the City',12,2,'Cole','I took his money. I needed it. Your uncle knew, and he kept my name out of it.','Hale brakes early in the financial district. I’ll let you decide what to do with that.','Finish first or second',r=>r.place<=2,'Hale has one car left. It’s his own.'],
 ['Your Uncle’s Final Race',9,4,'Nadia','This was the route he never got to finish. His notes end at the last left.','He wrote one word there. Patience. Let Hale run wide, then take the line.','Beat the field',r=>r.place===1,'The championship cheque is enough to clear the loan. There’s one blank line on the trophy.'],
 ['Building Your Legacy',14,5,'Mina','The bank sent the deed. The shop is yours. Who gets the other key?','Take one last drive in the rain. Then choose whose name goes above the door.','Finish the victory run',r=>true,'Both lifts are running. Somebody just pulled in for their first lesson.']
 ];
 const week=iso=>Math.floor(daysBetween('2026-01-05',iso)/7);
 const course=w=>[0,1,8,3,2,9,12,15][w%8];
 const cup=m=>{let i=Number(m.slice(0,4))*12+Number(m.slice(5,7));return [0,1,2].map(j=>(i*5+j*7)%18)};
 const time=t=>Math.round(t*100)/100;
 const fits=(s,r)=>r.how==='done'&&s[7](r);
 function settle(a,event,r){
  if(r.how!=='done')return {prize:0,pass:false};
  const key=event.id,prior=a.pbs[key],t=time(r.time),best=!prior||t<prior.time;
  if(best)a.pbs[key]={time:t,samples:r.samples.slice(0,4800),splits:r.splits.map(time)};
  // Drop past event ghosts while keeping their records.
  if(event.kind==='cup'||event.kind==='week'){
    for(const id of Object.keys(a.pbs))if((event.kind==='cup'&&id[0]==='c'&&!id.startsWith('c'+event.month))||(event.kind==='week'&&id[0]==='w'&&id!==event.id))delete a.pbs[id].samples;
  }
  const delta=prior?time(t-prior.time):null;
  let pass=true,prize=0;
  if(event.kind==='story'){
    const i=event.i;pass=fits(chapters[i],r);
    if(pass&&i===a.chapter){a.chapter++;prize=i===0?0:750+i*250}
  }else if(event.kind==='cup'){
    const month=a.months[event.month]??={stage:0,points:0};
    if(event.i===month.stage){month.stage++;month.points+=[10,8,6,5,4,3,2,1][r.place-1]||1;prize=500;
      if(month.stage===3){prize+=1500;a.unlockedCup=true}}
  }else if(!prior)prize=600;
  return {prize,pass,delta,best}
 }
 // Two samples per second. Rebuild the 8 Hz playback stream for Drive.
 function pack(w,r){
  const t=Math.round(r.time*100);
  if(!r.samples?.length||t>24000||t<1000)return '';
  let data=[t>>8,t&255];
  for(let k=0;k<r.samples.length;k+=8){
    let d=r.samples[k];data.push(d>>8,d&255,Math.max(0,Math.min(254,127+Math.round(r.samples[k+1]/5))))
  }
  return w.toString(36)+'.'+btoa(String.fromCharCode(...data)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
 }
 function unpack(str,now,D){
  if(!str||str.length>1950||!/^\w{1,4}\.[a-zA-Z0-9_-]+$/.test(str))return;
  try{
   const w=parseInt(str.split('.')[0],36);if(w!==now)return;
   const b=Uint8Array.from(atob(str.split('.')[1].replaceAll('-','+').replaceAll('_','/')),v=>v.charCodeAt(0));
   let t=(b[0]*256+b[1])/100,x=0,d=0,samples=[];
   if(t<10||t>240||b.length%3!==2||Math.abs((b.length-2)/3-t*2)>1.1)return;
   for(let i=2;i<b.length;i+=3){
    let z=b[i]*256+b[i+1],l=(b[i+2]-127)*5;
    if(z<d||z-d>530||z>D*10+10||i===2&&z>20)return;
    if(i>2)for(let j=1;j<4;j++)samples.push(d+(z-d)*j/4,x+(l-x)*j/4);
    samples.push(z,l);d=z;x=l
   }
   if(Math.abs(d-D*10)>530)return;
   const left=Math.max(1,Math.round(t*8)+1-samples.length/2);
   for(let j=1;j<=left;j++)samples.push(d+(D*10-d)*j/left,x);
   return {time:t,samples}
  }catch{}
 }
 return {chapters,week,course,cup,settle,pack,unpack}
})();
