window.Film=(()=>{
 const episodes=[
 ['The keys','Nadia|Your uncle used to take this road home after the last customer left.','Nadia|He left you the keys to Five Lug Motors. Two spaces. Both empty.','Grant|There’s $42,000 owing on the lot. Your first payment is due in seven days.'],
 ['On the books','Mina|Theo said the new owner can drive. Let’s see it on the parkway.','Nadia|I kept the first receipt. One day we’ll frame the last one.','Mina|Meet me before sunrise. I’ll be in the blue coupe.'],
 ['Word gets around','Nadia|Everyone knows the sign now. Someone else has been watching, too.','Hale|I’ll clear your debt and give you ten thousand for the lot.','Nadia|Your uncle turned him down every spring. Now he’s sending Cole.'],
 ['The offer','Elise|Hale sent me to race you in the tunnel. He also sent a letter.','Nadia|Twenty-five grand. Funny how much he wants this corner.','Grant|He’s trying to buy your loan. Pay it off and he loses his leverage.'],
 ['Paid in full','Hale|You beat my drivers. Now I want the wheel.','Nadia|I’m putting that last statement in a frame the second we clear the debt.','Hale|Beat me downtown and I’ll leave Five Lug alone.'],
 ['Still open','Nadia|I watched him turn off at the last light. He didn’t look back.','Grant|Your balance is zero. The corner is yours.','Nadia|The painter asked what to put under your uncle’s name. I told him yours.']
 ];
 const local={
 fr:[
  ['Les clés','Ton oncle rentrait par ici après le départ du dernier client.','Il te laisse les clés de Five Lug Motors. Deux places, toutes les deux vides.','Il reste 42 000 $ à payer. Le premier versement est dans sept jours.'],
  ['Les comptes','Selon Theo, tu sais conduire. On va voir ça sur la voie rapide.','J’ai gardé le premier reçu. Un jour, on encadrera le dernier.','Retrouve-moi avant le lever du soleil. Je serai dans le coupé bleu.'],
  ['Le bruit court','Tout le monde connaît notre enseigne. Quelqu’un nous surveille.','Je rembourse ton prêt et je te donne dix mille dollars pour le garage.','Ton oncle refusait chaque printemps. Maintenant, il envoie Cole.'],
  ['La proposition','Hale veut que je te défie dans le tunnel. Il a aussi envoyé une lettre.','Vingt-cinq mille. Il y tient vraiment, à ce coin de rue.','Il veut racheter ton prêt. Si tu rembourses tout, il perd son avantage.'],
  ['Solde de tout compte','Tu as battu mes pilotes. À moi de prendre le volant.','Dès qu’on aura fini de payer, j’encadrerai le dernier relevé.','Bats-moi au centre-ville et je laisserai Five Lug tranquille.'],
  ['Toujours ouvert','Il a tourné au dernier feu. Il ne s’est pas retourné.','Le solde est à zéro. Le garage est à toi.','Le peintre a demandé quoi mettre sous le nom de ton oncle. J’ai dit le tien.']
 ],
 es:[
  ['Las llaves','Tu tío volvía por aquí cuando se iba el último cliente.','Te dejó las llaves de Five Lug Motors. Dos plazas, las dos vacías.','Quedan 42.000 dólares de deuda. El primer pago vence en siete días.'],
  ['Las cuentas','Theo dice que sabes conducir. Vamos a comprobarlo en la autopista.','Guardé el primer recibo. Algún día enmarcaremos el último.','Nos vemos antes del amanecer. Voy en el cupé azul.'],
  ['Corre la voz','Todos conocen el letrero. Alguien más nos ha estado vigilando.','Cancelo tu deuda y te doy diez mil dólares por el negocio.','Tu tío lo rechazaba cada primavera. Ahora manda a Cole.'],
  ['La oferta','Hale me envió a correr contra ti en el túnel. También mandó una carta.','Veinticinco mil. Cuánto le interesa esta esquina.','Quiere comprar tu deuda. Si la pagas, pierde su ventaja.'],
  ['Deuda saldada','Venciste a mis pilotos. Ahora me toca a mí.','Enmarcaré el último recibo en cuanto saldemos la deuda.','Gáname en el centro y dejaré en paz a Five Lug.'],
  ['Seguimos abiertos','Lo vi girar en el último semáforo. Ni siquiera miró atrás.','El saldo es cero. La esquina es tuya.','El pintor preguntó qué poner debajo del nombre de tu tío. Le dije que pusiera el tuyo.']
 ]};
 const language=$('subtitle-language');
 const preferred=S.storyLanguage||navigator.language?.slice(0,2);
 language.value=local[preferred]?preferred:'en';
 language.onchange=()=>{S.storyLanguage=language.value;save();last=-1};
 const urls=['story0.mp4','story1.mp4','story2.mp4','story3.mp4','story4.mp4','story5.mp4'];
 const f=$('film'),v=$('film-video');let current,owner,last=-1,frame=0,paused=false;
 function stop(seen=true){
  if(f.hidden)return;
  cancelAnimationFrame(frame);f.hidden=true;v.pause();v.removeAttribute('src');v.load();
  for(const child of $('s-career').children)child.inert=false;
  if(seen&&owner===S.career){owner.reel=Math.max(current,owner.reel??-1);save()}
 }
 function sync(){
  if(f.hidden)return;
  if(!$('s-career').classList.contains('active'))return stop(false);
  const n=Math.min(2,Math.floor(v.currentTime/4));
  if(n!==last){const [who,line]=episodes[current][n+1].split('|');const lang=language.value,translation=local[lang]?.[current];
   $('film-no').textContent=(current===5?{fr:'ÉPILOGUE',en:'EPILOGUE',es:'EPÍLOGO'}[lang]:{fr:'CHAPITRE',en:'CHAPTER',es:'CAPÍTULO'}[lang]+' 0'+(current+1));
   $('film-name').textContent=translation?.[0]||episodes[current][0];$('speaker').textContent=who;
   $('line').lang=lang;$('line').textContent=translation?.[n+1]||line;last=n}
  $('film-time').style.transform='scaleX('+Math.min(1,v.currentTime/12)+')';
  frame=requestAnimationFrame(sync)
 }
 function sound(on){v.muted=!on;$('film-sound').textContent=on?'Mute':'Sound on'}
 function resume(){
  const src=v.src;paused=false;$('film-pause').textContent='Pause';
  v.play().catch(()=>{if(f.hidden||src!==v.src||paused)return;sound(false);v.play().catch(()=>{if(!f.hidden)$('film-pause').textContent='Play'})})
 }
 function play(data,force=false){
  const i=data.over?5:Math.min(4,data.ch);
  if(!f.hidden||!force&&(data.reel??-1)>=i)return;
  current=i;owner=data;last=-1;
  for(const child of $('s-career').children)child.inert=child!==f;
  $('film-no').textContent=i===5?'EPILOGUE':'CHAPTER 0'+(i+1);$('film-name').textContent=episodes[i][0];
  v.src=urls[i];f.hidden=false;sound(Sound.on);v.volume=.65;v.currentTime=0;resume();sync();
 }
 v.onerror=()=>{if(!f.hidden&&v.getAttribute('src'))stop(false)};v.onended=()=>stop();$('film-skip').onclick=()=>stop();
 $('film-sound').onclick=()=>sound(v.muted);
 $('film-pause').onclick=()=>{if(v.paused)resume();else{v.pause();paused=true;$('film-pause').textContent='Play'}};
 $('cinema').onclick=()=>play(S.career,true);
 document.addEventListener('keydown',e=>{if(f.hidden||e.target.tagName==='SELECT'||e.target.tagName==='BUTTON')return;if(e.key==='Escape'||e.key===' '){e.preventDefault();e.stopImmediatePropagation();if(e.key==='Escape')stop();else if(!e.repeat)$('film-pause').click()}},true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!f.hidden&&!v.paused)$('film-pause').click()});
 return {play};
})();
