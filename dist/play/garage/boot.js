/* ================================================================= BOOT */
{ const c = Challenge.parse(location.search); if(c){ Rush.challenge(c); try{ history.replaceState(null,'',location.pathname); }catch(e){} } }
Missions.fill();
$('go-career').onclick=()=>show('s-career');
/* downtown police chase: one button, its own result card */
const startChase=()=>{ $('chase-over').hidden=true; Drive.start({ kind:'police', title:'Police chase · Downtown', route:'downtown', wx:'night', D:0, gap:80, seed:(Math.random()*1e9)|0, rivals:[], car:CARS.find(c=>c.id==='toyota-gr86')||CARS[0], cond:{eng:1,brk:1,sus:1,tir:1,bod:1}, tune:{eng:1,tir:1}, paint:0xc4651c, tip:'TURN BELOW 90 KM/H  •  F / G OR TAP' },r=>{ navStack=['s-home']; show('s-home',false); refreshHome(); const o=$('chase-over'); $('chase-title').textContent=r.how==='done'?'You lost them':r.how==='busted'?'Busted':r.how==='quit'?'Chase ended':'Wrecked'; $('chase-rows').textContent=`Wanted ${'★'.repeat(r.stars)} · ${Math.floor(r.time/60)}:${String(Math.floor(r.time%60)).padStart(2,'0')} · damage ${Math.round(r.dmg)}% · side streets ${r.turns}`; o.hidden=false; }); };
$('go-chase').onclick=startChase; $('chase-again').onclick=startChase; $('chase-home').onclick=()=>{ $('chase-over').hidden=true; };
refreshHome();
window.ATG = { get S(){ return S; }, Crews, Daily, Rush, Garage, Showroom, Boards, Board, Missions, Challenge, SaveCode, refreshHome, levelOf, perkOf, CARS, save, torontoDate, hash32, mulberry32, daysBetween, ACHIEVEMENTS, Drive, Career };
