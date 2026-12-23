(() => {
 'use strict';
 const finder=document.querySelector('[data-car-finder]');
 if(finder){
  const form=finder.querySelector('form'),cards=[...finder.querySelectorAll('[data-car]')],count=finder.querySelector('[data-car-count]'),empty=finder.querySelector('[data-car-empty]');
  const params=new URLSearchParams(location.search);
  for(const key of ['q','make','type','year']){const field=form.elements.namedItem(key);const value=params.get(key)||'';if(field.tagName!=='SELECT'||[...field.options].some(o=>o.value===value))field.value=value;}
  const filter=()=>{let n=0;const values=Object.fromEntries(new FormData(form));cards.forEach(c=>{const match=['make','type','year'].every(k=>!values[k]||c.dataset[k]===values[k])&&c.dataset.search.toLowerCase().includes(values.q.trim().toLowerCase());c.hidden=!match;if(match)n++;});count.textContent=`${n} ${n===1?'car':'cars'} found.`;empty.hidden=n>0;const url=new URL(location.href);for(const [k,v]of Object.entries(values)){if(v)url.searchParams.set(k,v);else url.searchParams.delete(k);}history.replaceState(null,'',url);};
  form.hidden=false;form.addEventListener('submit',e=>e.preventDefault());form.addEventListener('input',filter);form.addEventListener('change',filter);form.addEventListener('reset',()=>setTimeout(filter,0));filter();
 }
 const comparison=document.querySelector('[data-car-comparison]');
 if(comparison){
  const form=comparison.querySelector('form'),first=form.elements.namedItem('first'),second=form.elements.namedItem('second'),cards=[...comparison.querySelectorAll('[data-comparison-car]')],status=comparison.querySelector('[data-comparison-status]');
  const valid=v=>cards.some(c=>c.dataset.comparisonCar===v),params=new URLSearchParams(location.search);
  first.value=valid(params.get('car'))?params.get('car'):'2026-toyota-rav4';second.value=valid(params.get('with'))?params.get('with'):'2027-honda-cr-v';
  const third=form.elements.namedItem('third');
  third.value=valid(params.get('third'))?params.get('third'):'';
  function update(){
    if(first.value===second.value) second.value=cards.find(c=>c.dataset.comparisonCar!==first.value).dataset.comparisonCar;
    if([first.value,second.value].includes(third.value))third.value='';
    const fields=[first,second,third];
    for(const field of fields)for(const option of field.options)option.disabled=!!option.value&&fields.some(f=>f!==field&&f.value===option.value);
    const selection=fields.filter(f=>f.value);
    const grid=comparison.querySelector('.comparison-grid');
    grid.dataset.count=selection.length;
    cards.forEach(c=>c.hidden=true);
    for(const f of selection){
      const card=cards.find(c=>c.dataset.comparisonCar===f.value);
      card.hidden=false;grid.append(card);
    }
    const url=new URL(location.href);
    for(const [i,k] of ['car','with','third'].entries()){
      if(fields[i].value)url.searchParams.set(k,fields[i].value);
      else url.searchParams.delete(k);
    }
    history.replaceState(null,'',url);
    status.textContent='Comparing '+selection.map(f=>f.selectedOptions[0].textContent).join(' · ');
  }
  form.hidden=false;form.addEventListener('submit',e=>e.preventDefault());form.addEventListener('change',update);update();
  form.querySelector('[data-copy-comparison]').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.href);status.textContent='Comparison link copied.';}catch{status.textContent='Copy the address from your browser to share this comparison.';}});
 }
 const quiz=document.querySelector('#match');
 if(quiz)quiz.addEventListener('submit',e=>{
   e.preventDefault();
   const {need,charge,road}=Object.fromEntries(new FormData(quiz));
   const city=road==='city',plug=charge==='yes';
   const rav='2026-toyota-rav4',crv='2027-honda-cr-v',cross='2026-toyota-corolla-cross-hybrid',camry='2026-toyota-camry-xse-awd',prius='2027-toyota-prius-plug-in';
   const [a,b,why]={
    family:[crv,city?cross:rav,city?'Bring the stroller. Check whether a smaller crossover fits your family and your parking spot.':'Compare rear-seat comfort and cargo space with the front seats set for a long drive.'],
    compact:[plug?prius:cross,city?(plug?cross:camry):camry,plug?'Compare a plug-in routine with a hybrid that needs no cord.':'Try parking both cars and check visibility over your shoulder.'],
    premium:['2027-mercedes-benz-glc-300',city?'2026-bmw-x3':'2027-mercedes-benz-gle-450','Compare the cabin controls on your usual route and price the equipment you actually want.'],
    electric:plug?['2027-audi-q6-e-tron','2027-bmw-ix3','Map a winter trip and check charging stops before picking an electric SUV.']:[cross,rav,'You selected electric but have no dependable charger. These are hybrid alternatives. Compare public charging costs before deciding.']
   }[need];
   const out=document.querySelector('#picks'),link=document.createElement('a');
   const label=s=>s.replaceAll('-',' ').toUpperCase();
   link.href='/compare/?car='+a+'&with='+b;link.textContent='Compare '+label(a)+' and '+label(b)+' ↗';
   out.replaceChildren(why,link);
 });
 const own=document.querySelector('#ownership');
 if(own){
  const pay=document.querySelector('#payback');
  function calculate(form){
   const output=document.querySelector(form===own?'#total':'#savings');
   if(!form.checkValidity()){output.textContent='Complete the highlighted inputs.';return;}
   const v=Object.fromEntries([...new FormData(form)].map(([key,n])=>[key,Number(n)]));
   const cash=n=>new Intl.NumberFormat('en-CA',{style:'currency',currency:own.elements.market.value,currencyDisplay:'code',maximumFractionDigits:0}).format(n);
   if(form===own){
    const energy=v.distance*(v.fuel*v.gas+v.power*v.rate)/100;
    const total=v.price-v.resale+v.interest+5*(energy+v.insurance+v.service);
    output.textContent=cash(total)+' over five years · '+cash(total/60)+' per month on average · '+cash(energy)+' annual energy cost';
   }else{
    const annual=(v.regular-v.hybrid)*v.distance*v.gas/100;
    output.textContent=annual<=0?'No annual fuel savings at these inputs.':cash(annual)+' saved per year · '+(v.premium===0?'No premium to recover':(v.premium/annual).toFixed(1)+' years to break even');
   }
  }
  for(const f of [own,pay]){
   f.addEventListener('submit',e=>{e.preventDefault();calculate(f);});
   f.addEventListener('input',()=>{calculate(f);if(f===own)calculate(pay);});
   calculate(f);
  }
 }
})();
