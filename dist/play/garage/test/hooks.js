/* AutoTech Garage — reasons to play again: one-tap start, daily gift, reward box, next car. All free, nothing is for sale. */
'use strict';
(()=>{
  const GIFTS=[200,300,400,500,700,900,1500], BOX_M=3000;
  const home=$('s-home'), at=$('go-career');
  const add=(tag,cls,html)=>{ const e=el(tag,cls); if(html) e.innerHTML=html; home.insertBefore(e,at); return e; };
  const play=add('button','playnow','<b>PLAY NOW</b><span></span>');
  const gift=add('button','hookcard','<b></b><span></span><i class="dots"></i>');
  const box=add('button','hookcard','<b></b><span></span><i class="meter"><u></u></i>');
  const next=add('button','hookcard','<b></b><span></span><i class="meter"><u></u></i>');
  const nextCar=()=>CARS.filter(c=>!S.owned.includes(c.id)).sort((a,b)=>(COST[a.price]||1000)-(COST[b.price]||1000))[0];
  const ready=()=>Math.max(0,Math.floor(S.totalDistance/BOX_M)-(S.boxOpened||0));
  function paint(){
    if(S.boxOpened==null){ S.boxOpened=Math.floor(S.totalDistance/BOX_M); save(); } /* boxes are earned from now on */
    play.querySelector('span').textContent=S.rushBest?`Beat your best: ${num(S.rushBest)} m`:'One tap and you are driving';
    const today=torontoDate(), got=S.giftDay===today, n=S.giftN||0, k=(got?n-1:n)%7;
    gift.querySelector('b').textContent=got?'Gift collected':`Daily gift: ${num(GIFTS[k])} credits`;
    gift.querySelector('span').textContent=got?`Tomorrow: ${num(GIFTS[n%7])} credits`:'Tap to collect. Missing a day costs you nothing.';
    gift.querySelector('.dots').textContent=GIFTS.map((_,i)=>i<k||(got&&i===k)?'●':'○').join(' ');
    gift.disabled=got; gift.classList.toggle('lit',!got);
    const r=ready(), into=S.totalDistance%BOX_M;
    box.querySelector('b').textContent=r?`Reward box ready${r>1?` (${r})`:''}`:'Next reward box';
    box.querySelector('span').textContent=r?'Tap to open it':`${num(BOX_M-into)} m of driving to go`;
    box.querySelector('u').style.width=(r?100:into/BOX_M*100)+'%'; box.classList.toggle('lit',!!r);
    const c=nextCar(); next.hidden=!c; if(c){ const cost=COST[c.price]||1000, ok=S.credits>=cost;
      next.querySelector('b').textContent=ok?`You can buy the ${c.make} ${c.model}`:`Next car: ${c.make} ${c.model}`;
      next.querySelector('span').textContent=ok?'Tap to go to your collection':`${num(cost-S.credits)} credits to go`;
      next.querySelector('u').style.width=Math.min(100,S.credits/cost*100)+'%'; next.classList.toggle('lit',ok); }
  }
  play.onclick=()=>{ $('go-rush').click(); const go=$('rush-go'), t0=Date.now(); (function wait(){ if(!$('s-rush').classList.contains('active')||$('rush-start').hidden) return; if(!go.disabled) go.click(); else if(Date.now()-t0<60000) setTimeout(wait,120); })();
Sprint.bind();

/* Offline + "Add to Home Screen". Skipped on file:// where it cannot register. */
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(()=>{}));
}
 };
  gift.onclick=()=>{ const today=torontoDate(); if(S.giftDay===today) return; const v=GIFTS[(S.giftN||0)%7]; S.giftDay=today; S.giftN=(S.giftN||0)+1; addCredits(v); save(); refreshHome(); };
  box.onclick=()=>{ if(!ready()){ $('go-rush').click(); return; } S.boxOpened=(S.boxOpened||0)+1; const roll=Math.random(); let text;
    if(roll<.12&&S.freezes<3){ S.freezes++; text='a streak saver'; } else { const v=roll<.7?400:roll<.93?800:2000; addCredits(v); text=`${num(v)} credits`; }
    save(); refreshHome(); box.querySelector('b').textContent=`You got ${text}`; box.classList.add('pop'); setTimeout(()=>{ box.classList.remove('pop'); paint(); },1800); };
  next.onclick=()=>$('go-garage').click();
  /* after a run, show how close the next car and box are */
  const end=$('rush-end'), line=el('p','nextline'); $('e-total').after(line);
  new MutationObserver(()=>{ if(end.hidden) return; const c=nextCar(), r=ready(), left=c?(COST[c.price]||1000)-S.credits:0;
    line.textContent=[c?(left>0?`${num(left)} credits to the ${c.make} ${c.model}`:`You can now buy the ${c.make} ${c.model}`):'',r?'A reward box is waiting on the home screen':`${num(BOX_M-S.totalDistance%BOX_M)} m to your next reward box`].filter(Boolean).join(' · '); }).observe(end,{attributes:true,attributeFilter:['hidden']});
  const base=refreshHome; refreshHome=function(){ base.apply(this,arguments); paint(); };
  paint();
})();
Sprint.bind();

/* Offline + "Add to Home Screen". Skipped on file:// where it cannot register. */
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(()=>{}));
}

