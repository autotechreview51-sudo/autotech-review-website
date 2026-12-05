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
  const update=changed=>{if(first.value===second.value){const field=changed===second?first:second;field.value=[...field.options].find(o=>o.value!==(field===first?second:first).value).value;}cards.forEach(c=>{c.hidden=![first.value,second.value].includes(c.dataset.comparisonCar);});const grid=comparison.querySelector('.comparison-grid');for(const slug of [first.value,second.value])grid.append(cards.find(c=>c.dataset.comparisonCar===slug));const url=new URL(location.href);url.searchParams.set('car',first.value);url.searchParams.set('with',second.value);history.replaceState(null,'',url);status.textContent=`Comparing ${first.selectedOptions[0].textContent} with ${second.selectedOptions[0].textContent}.`;};
  form.hidden=false;form.addEventListener('submit',e=>e.preventDefault());form.addEventListener('change',e=>update(e.target));update();
  form.querySelector('[data-copy-comparison]').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(location.href);status.textContent='Comparison link copied.';}catch{status.textContent='Copy the address from your browser to share this comparison.';}});
 }
})();
