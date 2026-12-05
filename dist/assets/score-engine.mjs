// Shared by the static builder, browser and tests. No inferred or carried-over scores.
export function researchScore(profile, asOf=new Date().toISOString().slice(0,10)) {
 const seen=new Set(),valid=[];const now=Date.parse(asOf+'T00:00:00Z');
 if(!Number.isFinite(now))return null;
 for(const source of profile.sources||[]){
  const checked=Date.parse(source.checked+'T00:00:00Z');
  if(source.type!=='editorial'||source.year!==profile.year||source.profileId!==profile.id||source.market!==profile.market||!source.publisher||!/^https:\/\//.test(source.url)||typeof source.score!=='number'||!Number.isFinite(source.score)||typeof source.outOf!=='number'||source.outOf<=0||source.score<0||source.score>source.outOf||!Number.isFinite(checked)||checked>now||now-checked>180*86400000)continue;
  const publisher=source.publisher.trim().toLowerCase();if(seen.has(publisher))continue;
  seen.add(publisher);valid.push({...source,normalized:source.score/source.outOf*10});
 }
 if(valid.length<2)return null;
 const mean=valid.reduce((sum,s)=>sum+s.normalized,0)/valid.length;
 return {value:Math.round((mean+1e-9)*10)/10,sources:valid,spread:Math.max(...valid.map(s=>s.normalized))-Math.min(...valid.map(s=>s.normalized))};
}
// These are references to broader U.S. model-review profiles, never exact-trim ratings.
export function profileForRecord(row,profiles){
 const [market,year,make,model,,powertrain]=row;
 const text=(model+' '+powertrain).toLowerCase();
 const rules={
  Honda:{name:'CR-V',test:/^cr-v\s+(awd|fwd)/i,exclude:/hybrid|hev|fcev|trailsport/i},
  Toyota:{name:'Camry',test:/^camry\b/i},
  BMW:{name:'X3',test:/^x3\b/i,exclude:/plug|phev/i},
  Hyundai:{name:'Tucson',test:/^tucson\b/i,exclude:/hybrid|phev|plug/i},
  Kia:{name:'Telluride',test:/^telluride\b/i,exclude:/hybrid|hev/i},
  Mazda:{name:'CX-50',test:/^cx-50\b/i,exclude:/hybrid|hev/i},
  Tesla:{name:'Model Y',test:/^model y\b/i},
  Ford:{name:'Maverick',test:/^maverick\b/i,exclude:/lobo/i},
  Volkswagen:{name:'Tiguan',test:/^tiguan\b/i},
  Nissan:{name:'Rogue',test:/^rogue\b/i,exclude:/hybrid|plug|phev/i},
  Subaru:{name:'Forester',test:/^forester\b/i,exclude:/hybrid|hev/i},
  'Mercedes-Benz':{name:'GLC 300',test:/^glc\s?300\b/i,exclude:/coupe|amg|phev|plug/i},
  Audi:{name:'Q5',test:/^q5\b/i,exclude:/sportback|phev|plug|tfsi e/i}
 };
 const rule=rules[make];if(!rule||!rule.test.test(model)||rule.exclude?.test(text))return null;
 // Canada identity is useful to search, but U.S. reviews must not be labelled a Canadian rating.
 return profiles.find(p=>p.year===year&&p.make===make&&p.model===rule.name&&p.market==='US')||null;
}
