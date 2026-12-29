/* AutoTech Garage — the streets: rival crews, turf, car theft, repo chases and getaways.
   Every crew, person and business here is invented. Names and numbers you may want to change are at the top. */
'use strict';
const Crews = (() => {
  const OPEN_DAY=3, SECURITY=[['Better locks',900],['Cameras',2500],['Night guard',5000]], TURF_PAY=140;
  const CREW={ night:{ name:'Night Shift', boss:'Rook', hex:0x23143f, car:'nissan-z' }, harbour:{ name:'Harbour Kings', boss:'Sol', hex:0x0c3b3a, car:'ford-mustang' }, redline:{ name:'Redline 905', boss:'Vee', hex:0x8c1218, car:'bmw-m3' } };
  const IDS=Object.keys(CREW), RANKS=[[0,'Nobody'],[3,'Known'],[8,'Respected'],[16,'Feared'],[30,'Runs the city'],[60,'Legend']];
  const routes=()=>Object.keys(ROUTE_LIST), title=r=>ROUTE_LIST[r].name.toLowerCase().replace(/(^|\s)\w/g,q=>q.toUpperCase());
  const fast=()=>CARS.filter(c=>c.body!=='van'&&['40to55','55to75','75to100'].includes(c.price));
  function state(C){ if(!C.streets){ const turf={}; routes().forEach((r,i)=>turf[r]=IDS[i%IDS.length]); C.streets={ turf, sec:0, pts:0, level:0, stolen:null, war:null, repo:null, tail:null, lastTheft:0, intro:0 }; } return C.streets; }
  const held=S_=>routes().filter(r=>S_.turf[r]==='you');
  const rankOf=n=>RANKS.filter(q=>n>=q[0]).pop()[1];

  /* one new day */
  function day(k){ const C=k.C, S_=state(C); if(C.day<OPEN_DAY) return;
    if(!S_.intro){ S_.intro=1; k.tell('Nadia','Three crews split this city between them, and they have noticed the lot has lights again. Open the Streets tab. Lock things.'); }
    const pay=held(S_).length*(TURF_PAY+S_.level*40); if(pay){ C.cash+=pay; k.note(`Turf paid ${k.money(pay)}.`); }
    if(S_.stolen&&C.day>S_.stolen.until){ const c=S_.stolen.car, ins=k.r50(k.value(c)*.4); C.cash+=ins; k.tell('Nadia',`The ${k.name(c)} is gone for good. Insurance paid ${k.money(ins)}.`); S_.stolen=null; }
    if(S_.war&&C.day>S_.war.until){ S_.turf[S_.war.route]=S_.war.crew; k.tell(CREW[S_.war.crew].boss,`${title(S_.war.route)} is ours again. You did not show.`); S_.war=null; }
    /* theft: never the car that would leave a broke player with nothing */
    const can=C.cars.filter(c=>!c.shop); if(!S_.stolen&&can.length&&!(C.cars.length<2&&C.cash<3000)&&C.day-S_.lastTheft>4&&k.R()<.30*(1-.28*S_.sec)){ const c=k.pick(can), id=k.pick(IDS); C.cars=C.cars.filter(q=>q!==c); C.offers=C.offers.filter(o=>o.uid!==c.uid); c.ask=0; S_.stolen={ car:c, crew:id, until:C.day+2 }; S_.lastTheft=C.day; k.tell('Nadia',`The ${k.name(c)} is not on the lot. Camera across the road shows ${CREW[id].name}. We have three days, today included, before it is in a shipping container.`); }
    const h_=held(S_); if(!S_.war&&h_.length&&k.R()<.34){ const route=k.pick(h_), crew=k.pick(IDS); S_.war={ route, crew, until:C.day+2 }; k.tell(CREW[crew].boss,`We want ${title(route)} back. Two days.`); }
    S_.repo={ who:k.pick(['D. Marsh','A contractor','A man named Lyle','A former dentist','Someone who stopped answering']), id:k.pick(CARS.filter(c=>c.body!=='van')).id, route:k.pick(routes()), pay:k.r50(700+S_.level*200+k.R()*600), seed:Math.floor(k.R()*1e9) };
    S_.tail={ crew:k.pick(IDS), route:k.pick(routes()), pay:k.r50(500+S_.level*150+k.R()*500), seed:Math.floor(k.R()*1e9) }; }

  const loaner=()=>({ car:CARS.find(c=>c.body==='hatch')||CARS[0], cond:{}, tune:{ eng:1, tir:1 }, paint:0xd9dbda, n2o:0, loan:true });
  const who=(k,m,f)=>k.sheet(i=>{ i.appendChild(k.h('Which car?')); const ok=k.C.cars.filter(c=>!c.shop); for(const c of ok) i.appendChild(k.row(c,c.n2o?'Nitrous fitted':'Ready',[['Go','']],()=>{ k.close(); f(k.evCar(c),c); })); i.appendChild(k.btn('Borrow Nadia\'s hatchback','ghost',()=>{ k.close(); f(loaner(),null); })); i.appendChild(k.btn('Back','ghost',k.close)); });
  const done=(k,S_,c,r)=>{ if(c) k.wear(c,r); k.spend(); };
  const rival=(name,carId,hex,skill,level)=>({ name, car:carById(carId)||fast()[0], hex, skill, bold:.88, tune:{ eng:Math.min(3,level), tir:Math.min(3,level) } });

  function recover(k){ const S_=state(k.C), s=S_.stolen, cr=CREW[s.crew]; who(k,'',(mine,c)=>{ Drive.start({ kind:'chase', title:`Get the ${car_(k,s.car)} back`, route:k.pick(routes()), wx:k.pick(['night','night','dusk','storm']), D:4200, gap:95, seed:Math.floor(k.R()*1e9), rivals:[rival(cr.boss,s.car.id,cr.hex,.86+S_.level*.015,S_.level)], tip:'CLOSE IN AND STAY THERE', ...mine },r=>{ done(k,S_,c,r);
      if(r.how==='caught'){ const q=s.car; if(q.cond) q.cond.bod=clamp(q.cond.bod-.08,.08,1); k.C.cars.push(q); S_.stolen=null; S_.pts+=2; k.C.rep=Math.min(100,k.C.rep+4); k.save(); k.result('Got it back',[['Car',k.name(q)],['Street points','+2']],`"Keep it. It pulls left anyway." ${cr.boss}`); }
      else { k.save(); k.result('They slipped you',[['Days left',String(Math.max(0,s.until-k.C.day+1))]],'Fit nitrous or tune something, then go again.'); } }); }); }
  const car_=(k,c)=>k.car(c).model;

  function repo(k){ const S_=state(k.C), j=S_.repo; who(k,'',(mine,c)=>{ Drive.start({ kind:'chase', title:`Repo for Northline`, route:j.route, wx:k.pick(['day','dusk','night','sunrise','fog']), D:4000, gap:100, seed:j.seed, rivals:[rival(j.who,j.id,0x5b5f66,.83+S_.level*.015,0)], tip:'STAY CLOSE UNTIL THEY GIVE UP', ...mine },r=>{ done(k,S_,c,r); S_.repo=null;
      if(r.how==='caught'){ k.C.cash+=j.pay; S_.pts+=1; k.save(); k.result('Repossessed',[['Northline pays',k.money(j.pay)],['Street points','+1']],'"Paperwork is in order. Drive safe." Grant'); } else { k.save(); k.result('No collection',[['Pay',k.money(0)]],'"They will surface again." Grant'); } }); }); }

  function getaway(k){ const S_=state(k.C), j=S_.tail, cr=CREW[j.crew]; who(k,'',(mine,c)=>{ Drive.start({ kind:'escape', title:'Parts run', route:j.route, wx:k.pick(['night','night','dusk','storm','snow']), D:3200+S_.level*300, gap:95, seed:j.seed, rivals:[rival(cr.boss,cr.car,cr.hex,.90+S_.level*.015,S_.level)], tip:'THEY WANT THE PARTS. LOSE THEM', ...mine },r=>{ done(k,S_,c,r); S_.tail=null;
      if(r.how==='done'){ k.C.cash+=j.pay; S_.pts+=1; k.save(); k.result('Delivered',[['Paid',k.money(j.pay)],['Street points','+1']],`"Lucky." ${cr.boss}`); } else { k.save(); k.result('Cleaned out',[['Paid',k.money(0)]],`"Thanks for the parts." ${cr.boss}`); } }); }); }

  function turf(k,route){ const S_=state(k.C), war=S_.war&&S_.war.route===route, id=war?S_.war.crew:S_.turf[route], cr=CREW[id], lv=S_.level, fee=war?0:k.r50(300+lv*200);
    if(k.C.cash<fee) return k.sheet(i=>{ i.appendChild(k.p(`Buy-in is ${k.money(fee)}. You are short.`)); i.appendChild(k.btn('Back','ghost',k.close)); });
    who(k,'',(mine,c)=>{ k.C.cash-=fee; const field=[rival(cr.boss,cr.car,cr.hex,.91+lv*.018,lv+1),rival('Ray',k.pick(fast()).id,cr.hex,.87+lv*.018,lv),rival('Tess',k.pick(fast()).id,cr.hex,.85+lv*.018,lv)];
      Drive.start({ kind:'race', title:`${cr.name} · ${title(route)}`, route, wx:k.pick(['night','night','dusk','storm']), D:3000+lv*300, gap:110, seed:Math.floor(k.R()*1e9), rivals:field, ...mine },r=>{ done(k,S_,c,r); const won=r.how==='done'&&r.place===1;
        if(won){ const purse=k.r50(900+lv*500); k.C.cash+=purse; S_.turf[route]='you'; if(war) S_.war=null; S_.pts+=3; k.C.rep=Math.min(100,k.C.rep+3); let line=`"Enjoy it while it lasts." ${cr.boss}`;
          if(held(S_).length===routes().length){ S_.level++; k.C.cash+=10000; line=`The whole city is yours. $10,000 bonus. The crews are regrouping, faster.`; routes().forEach((q,i)=>S_.turf[q]=IDS[(i+S_.level)%IDS.length]); } k.save(); k.result(war?'Turf held':'Turf taken',[['Purse',k.money(purse)],['Daily income',k.money(TURF_PAY+S_.level*40)],['Street points','+3']],line); }
        else { if(war){ S_.turf[route]=id; S_.war=null; } k.save(); k.result(war?'Turf lost':'Not tonight',[['Finished',r.how==='done'?`${r.place} of ${r.field}`:'Did not finish']],`"Come back with a real car." ${cr.boss}`); } }); }); }

  const alerts=C=>{ const S_=C.streets; return S_?(S_.stolen?1:0)+(S_.war?1:0):0; };
  function view(b,k){ const C=k.C, S_=state(C);
    if(C.day<OPEN_DAY){ b.appendChild(k.p(`Nobody on the street knows you yet. Come back on day ${OPEN_DAY}.`)); return; }
    if(!S_.repo&&!S_.tail&&!S_.opened){ S_.opened=1; const keep=S_.lastTheft; S_.lastTheft=1e9; day(k); S_.lastTheft=keep; k.save(); }
    const card=(tag,t,sub,rows,label,f,hot,dis)=>{ const d=el('div','evt'+(hot?' hot':'')); d.appendChild(el('small',null,tag)); d.appendChild(el('b',null,t)); d.appendChild(el('span',null,sub)); rows.forEach(r=>d.appendChild(k.kv(...r))); d.appendChild(k.btn(label,hot?'primary':'ghost',f,dis)); b.appendChild(d); };
    b.appendChild(k.p(`Street rank: ${rankOf(S_.pts)} · ${S_.pts} points · ${held(S_).length} of ${routes().length} routes yours`));
    if(S_.stolen){ const s=S_.stolen; card('STOLEN',k.name(s.car),`${CREW[s.crew].name} have it`,[['Days left',String(Math.max(0,s.until-C.day+1))]],'Chase it down',()=>recover(k),true); }
    if(S_.repo) card('REPO JOB',`${S_.repo.who} stopped paying`,`${carById(S_.repo.id).make} ${carById(S_.repo.id).model} · ${title(S_.repo.route)}`,[['Pays',k.money(S_.repo.pay)]],'Go collect it',()=>repo(k));
    if(S_.tail) card('GETAWAY','Parts run',`${CREW[S_.tail.crew].name} are waiting · ${title(S_.tail.route)}`,[['Pays',k.money(S_.tail.pay)]],'Make the run',()=>getaway(k));
    b.appendChild(k.h('Turf'));
    for(const r of routes()){ const mine=S_.turf[r]==='you', war=S_.war&&S_.war.route===r, id=war?S_.war.crew:S_.turf[r];
      card(war?'UNDER ATTACK':mine?'YOURS':CREW[id].name.toUpperCase(),title(r),war?`${CREW[id].name} want it back`:mine?`Pays ${k.money(TURF_PAY+S_.level*40)} a day`:`Run by ${CREW[id].boss}`,[],war?'Defend it':mine?'Held':C.slot<2?'Races start in the evening':`Race for it · ${k.money(300+S_.level*200)}`,()=>turf(k,r),war,(mine&&!war)||C.slot<2); }
    b.appendChild(k.h('Lot security'));
    SECURITY.forEach(([n,cost],i)=>{ if(i<S_.sec) b.appendChild(k.kv(n,'Installed')); else if(i===S_.sec) b.appendChild(k.btn(`${n}  ${k.money(cost)}`,'ghost l',()=>{ C.cash-=cost; S_.sec++; k.save(); k.render(); },C.cash<cost)); else b.appendChild(k.kv(n,'Later')); }); }

  return { day, view, alerts, state, CREW };
})();
