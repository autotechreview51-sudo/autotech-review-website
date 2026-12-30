/* ================================================================= BOOT */
{ const c = Challenge.parse(location.search); if(c){ Rush.challenge(c); try{ history.replaceState(null,'',location.pathname); }catch(e){} } }
Missions.fill();
$('go-career').onclick=()=>show('s-career');
$('go-chase').onclick=()=>Harbour.open(true);
refreshHome();
window.ATG = { get S(){ return S; }, Crews, Daily, Rush, Garage, Showroom, Boards, Board, Missions, Challenge, SaveCode, refreshHome, levelOf, perkOf, CARS, save, torontoDate, hash32, mulberry32, daysBetween, ACHIEVEMENTS, Drive, Career };
