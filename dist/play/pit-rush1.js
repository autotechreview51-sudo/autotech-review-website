const game=document.querySelector('#game')
const names=['Guess the Car','Dream Garage','Beat the Dealer']
let sound=false,audio,resultText='',seed=0,daily=false
const day=Math.floor(Date.now()/86400000)
const date=new Date(day*86400000).toISOString().slice(0,10)
const read=()=>{try{return JSON.parse(localStorage.getItem('atr-podium'))||{}}catch{return {}}}
let stats=read()
function art(i){return `<span class="art car-${i}" aria-hidden="true"></span>`}
function awards(){
 return ['Apex purple','Alpine ice','Sunset gold'].map((name,i)=>button((stats[i]?'✓ ':'🔒 ')+name,'theme'+i,stats.theme===i?'active':'')).join('')
}
function theme(){document.body.style.setProperty('--accent',['#deb6ff','#78ecff','#ffd476'][stats.theme]||'#d4fa52')}
function save(){try{localStorage.setItem('atr-podium',JSON.stringify(stats))}catch{}}
function recordRun(i,s){
 if(s>=[80,75,90][i])stats[i]=true
 if(daily&&stats.day!==day){
 stats.streak=stats.day===day-1?stats.streak+1:1;stats.day=day;stats.score=s
 }
 save()
}
const money=n=>'$'+Math.round(n).toLocaleString('en-US')
const button=(label,action,cls='')=>`<button class="${cls}" data-action="${action}">${label}</button>`
const fact=(a,b)=>`<div class="facts"><span>${a}</span><b>${b}</b></div>`
const progress=(n,total)=>'<div class="bar">'+ '<b></b>'.repeat(n)+'<i></i>'.repeat(total-n)+'</div>'
function draw(html){
  game.innerHTML=html
  game.focus({preventScroll:true})
  window.scrollTo(0,0)
}
function beep(hz=460){
  if(!sound)return
  try{
    audio ||= new AudioContext()
    const tone=audio.createOscillator(), volume=audio.createGain()
    tone.frequency.value=hz
    volume.gain.setValueAtTime(.06,audio.currentTime)
    volume.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.15)
    tone.connect(volume).connect(audio.destination)
    tone.start();tone.stop(audio.currentTime+.16)
  }catch{sound=false}
}
function best(i,score=0){
  try{
    const key='atr-arcade-v1-'+i
    const high=Math.max(score,Number(localStorage.getItem(key))||0)
    if(score)localStorage.setItem(key,high)
    return high
  }catch{return score}
}
function lobby(){
  const descriptions=['Read the clues. Name five cars.','Pick three rides for a Canadian road trip. Stay on budget.','Negotiate a price, catch extras and choose a loan.']
  draw(`<div class="tag">AutoTech Review &nbsp; / &nbsp; Driver games</div><h1>AutoTech <em>Arcade</em></h1><p></p><a class="rush rush-3d" href="/play/garage/"><strong>TORONTO RUSH 3D</strong><span>Free 3D racing · Police chases · Career mode<br>Race your friends’ ghosts on weekly routes.</span><b>Play 3D now →</b></a><a class="rush" href="/play/rush/"><strong>TORONTO RUSH CLASSIC</strong><span>35 seconds. A new track every day.<br>Send a friend your score to beat.</span><b>Race now →</b></a><section class="daily"><div class="tag">Daily grid · ${date} UTC · ${stats.day>=day-1?stats.streak:0} day streak</div><h3>${stats.day===day?'First run · '+stats.score+'/100':'Five cars. One shot at today’s score.'}</h3>${button(stats.day===day?'Replay daily quiz':'Start daily quiz →','daily','primary')}</section><div class="grid">${names.map((name,i)=>button(art([7,3,5][i])+'<div><div class="tag">Personal best · '+best(i)+'/100</div><h3>'+name+'</h3><p>'+descriptions[i]+'</p></div><strong>Play now ↗</strong>','start'+i,'tile')).join('')}</div><section class="box rewards"><h3>Unlock your colours</h3><small>Score 80 in Guess the Car, 75 in Dream Garage or 90 in Beat the Dealer to unlock each theme in order shown.</small><div class="row">${awards()}${button('Original','reset')}</div></section>`)
}
function finish(i,score,description,content){
  const unlocked=!stats[i];recordRun(i,score);const record=best(i,score)
  resultText=(daily?date+' UTC · Daily challenge · ':'')+'I scored '+score+'/100 in '+names[i]+' at AutoTech Arcade. '+description+' Can you beat me?'+(location.hostname==='www.autotechreview.ca'?' https://www.autotechreview.ca/play/#'+(daily?'daily':['guess','garage','dealer'][i]):'')
  draw(`<div class="tag">${names[i]} · Best ${record}/100</div><h1>${score}<em>/100</em></h1><p>${description}</p>${unlocked&&stats[i]?'<p class="note">New colour unlocked! Choose it at Arcade home.</p>':''}${daily?'<p>Daily first score '+stats.score+'/100 · '+stats.streak+' day streak</p>':''}${content}<div class="row">${button('Play again','start'+i,'primary')}${button('Share challenge','share')}${button('More games','home')}</div><p role="status" id="copy"></p>`)
}
async function share(){
  const msg=document.querySelector('#copy')
  try{
    if(navigator.share)await navigator.share({text:resultText})
    else{await navigator.clipboard.writeText(resultText);msg.textContent='Challenge copied.'}
  }catch(e){if(e.name!=='AbortError')msg.textContent=resultText}
}
const quiz=[
 [1,'Mercedes-Benz GLE','Which SUV is in our road photo?','My predecessor was called the M-Class.'],
 [0,'Ford Mustang','A pony appears on my grille.','My GT version has a 5.0-litre V8.'],
 [0,'Chevrolet Corvette','My eighth generation moved the engine behind the seats.','Crossed flags are my badge.'],
 [0,'Porsche 911','My engine sits behind the rear axle.','Carrera and Targa are in my family.'],
 [1,'Toyota RAV4','My name starts with an abbreviation for Recreational Active Vehicle.','My smaller sibling is the Corolla Cross.'],
 [1,'Honda CR-V','I share my brand with the Pilot.','I sit above the HR-V.'],
 [1,'Mazda CX-5','My brand calls its design language Kodo.','My name ends in a single digit between 4 and 6.'],
 [2,'Jeep Wrangler','My doors and roof can come off.','Look for a seven-slot grille and Rubicon trim.'],
 [2,'Ford Bronco','I returned for 2021 after a long break.','My off-road package is called Sasquatch.'],
 [2,'Mercedes-Benz G-Class','My exposed hinges are part of my signature.','My performance version wears the AMG G 63 badge.'],
 [3,'Ford F-150','My electric variant is named after a storm phenomenon.','I belong to the F-Series.'],
 [3,'Toyota Tacoma','My off-road lineup includes Trailhunter.','My larger pickup sibling is the Tundra.'],
 [3,'Chevrolet Silverado','I share my platform with the GMC Sierra.','My grille can wear a bowtie.'],
 [4,'Volkswagen Golf','My hot hatch version has a famous tartan interior.','My performance badges include GTI and R.'],
 [4,'Honda Civic Type R','I wear a red H badge.','My name starts with a five-letter palindrome.'],
 [4,'Toyota GR Corolla','My turbocharged engine has three cylinders.','Gazoo Racing modified a best-selling compact for this model.'],
 [5,'Mazda MX-5','I debuted at the 1989 Chicago auto show.','You might know me as the Miata.'],
 [5,'Porsche Boxster','My engine sits between the seats and the rear axle.','My coupe sibling is the Cayman.'],
 [5,'BMW Z4','My latest generation shares engineering with the GR Supra.','My badge combines the last letter of the alphabet and a number.']
]
function shuffle(a){
  const b=a.slice()
  for(let i=b.length-1;i>0;i--){
    const j=Math.floor((daily?(seed=seed*16807%2147483647)/2147483647:Math.random())*(i+1))
    ;[b[i],b[j]]=[b[j],b[i]]
  }
  return b
}
let rounds,round,points,hint,choices,answered
function nextQuiz(){
  const car=rounds[round]
  hint=false;answered=false
  choices=shuffle([...quiz.filter(q=>q[0]===car[0]),...(car[0]===1?[]:[shuffle(quiz.filter(q=>q[0]!==car[0]))[0]])])
  showQuiz()
}
function showQuiz(answer){
  const [type,name,clue,extra]=rounds[round]
  const value=hint?10:20
  const right=answered && choices[answer][1]===name
  if(right)points+=value
  draw(`<div class="tag">Guess the Car · Round ${round+1}/5 · ${points} points</div>${progress(round+Number(answered),5)}
  <div class="two"><div class="scene">${name===quiz[0][1]?'<img class="road" src="/assets/road/gle-1645.webp" alt="Mystery SUV from the front"><small>Photo by AutoTech Review':art([7,4,3,5,8,6][type])+'<small>Fictional example • identify by clues'} · ${['sports coupe','crossover','off-roader','pickup','hatchback','roadster'][type]}</small></div>
  <div class="box"><h2>${answered?(right?'Correct!':'It’s '+name):'Name this car'}</h2><p>${clue}</p>
  ${hint||answered?'<p class="note">'+extra+'</p>':''}
  ${answered?'<p>'+name+' · +'+(right?value:0)+' points</p>'+button(round===4?'See score':'Next car →','next','primary'):
  '<small>Worth '+value+' points</small><div class="choices">'+choices.map((q,j)=>button(q[1],'answer'+j)).join('')+(!hint?button('Another clue · value drops to 10','hint'):'')+'</div>'}</div></div>`)
}
const fleet=[
 ['City hatch',4,1,24,5,7,9],['Touring sedan',0,2,38,7,8,8],['Electric GT',0,4,55,9,7,10],
 ['Trail AWD',2,3,46,6,9,5],['Family hybrid',1,4,43,5,10,9],['Crew pickup',3,1,56,8,10,4],
 ['Open roadster',5,0,36,9,3,8],['Track coupe',0,5,58,10,5,6],['Rally hatch',4,3,47,9,7,7]
]
const trips=[['Weekend escape',120,[3,3,4]],['Mountain tour',140,[5,4,1]],['Cross-country',150,[2,4,4]]]
let trip,garage,slot
function garageCost(picks){return picks.reduce((n,i)=>n+(fleet[i]?.[3]||0),0)}
function showGarage(){
  const [title,budget,weights]=trips[trip]
  const left=budget-garageCost(garage)
  const roles=['Daily driver','Hauler','Fun car']
  draw(`<div class="tag">Dream Garage · fictional CAD prices</div><h2>${title}</h2>
  <div class="row">${trips.map(([t,b],i)=>button(t+' · $'+b+'k','trip'+i,i===trip?'active':'')).join('')}</div>
  <div class="box"><b class="big ${left<0?'alert':'lime'}">${money(Math.abs(left)*1000)} ${left<0?'over budget':'left'}</b>
  <p>Pick one car per role. Score = fleet averages weighted by fun ${weights[0]*10}%, space ${weights[1]*10}% and efficiency ${weights[2]*10}%. Each rating is out of 10.</p>
  <div class="row">${roles.map((r,i)=>button(r+'<small>'+(fleet[garage[i]]?.[0]||'Choose')+'</small>','slot'+i,i===slot?'active':'')).join('')}</div></div>
  <h3 class="row">Choose your ${roles[slot].toLowerCase()}</h3><div class="grid">${fleet.slice(3*slot,3*slot+3).map(([name,t,c,cost,f,s,e],j)=>button(art(slot*3+j)+'<span>'+name+' · $'+cost+'k<small>Fun '+f+' · Space '+s+' · Efficiency '+e+'</small></span>','pick'+(slot*3+j),'option '+(garage[slot]===slot*3+j?'active':''))).join('')}</div>
  <div class="row">${garage.includes(-1)?'<p>Fill all three spots to score your garage.</p>':left<0?'<p class="alert">Swap a car to get back within budget.</p>':button('Score my garage →','score','primary')}</div>`)
}
function scoreGarage(){
  const cars=garage.map(i=>fleet[i])
  const scores=trips[trip][2].map((w,i)=>cars.reduce((sum,c)=>sum+c[i+4],0)*w/3)
  finish(1,Math.round(scores.reduce((a,b)=>a+b)),trips[trip][0]+' · '+cars.map(c=>c[0]).join(' + ')+' for C'+money(garageCost(garage)*1000)+'.',
  '<div class="grid">'+cars.map(c=>'<div class="box">'+art(fleet.indexOf(c))+'<b>'+c[0]+'</b><small>C'+money(c[3]*1000)+'</small></div>').join('')+'</div><p class="note">Weighted points · '+scores.map((s,i)=>['Fun','Space','Efficiency'][i]+' '+s.toFixed(1)).join(' · ')+'</p>')
}
const deals=[
 ['City hatch',4,24000,22800,650,500,400],
 ['Family crossover',1,38000,36300,950,1200,680],
 ['Weekend pickup',3,49000,47200,1500,1800,930]
]
let deal,stage,paid,log,offers
function loan(amount,apr,months){
  const r=apr/1200
  const monthly=amount*r/(1-(1+r)**-months)
  return {monthly,total:monthly*months,months,apr}
}
function showDealer(){
  const [name,type,sticker,rival,extras,trade,limit]=deal
  const loans=[loan(paid,5.9,60),loan(paid,7.9,84),loan(paid,4.9,48)]
  const prompts=[
    ['“What payment do you want?”','A competing dealer quoted C'+money(rival)+' for the same vehicle. Your goal is the lowest total within your monthly limit.',
    [['Accept sticker price',0],['Ask for $500 off',-500],['Show the competing quote',rival-sticker]]],
    ['“We’ve installed the protection kit.”','The optional kit costs '+money(extras)+'. Your goal is to keep the total down.',
    [['Keep the full package',extras],['Request half price',extras/2],['Ask for a revised quote without the kit',0]]],
    ['“We can increase your trade offer.”','You already have a $4,000 trade offer. Check what happens to the selling price, too.',
    [['Take $4,000 for your trade',-4000],['Take '+money(4000+trade)+' with a '+money(trade+400)+' price increase',-3600],['Keep the price and match a $4,300 trade quote',-4300]]],
    ['“How about a longer term?”','Choose the lowest total that fits your C'+money(limit)+' monthly limit. Equal payments, fixed APR and no extra fees.',
    loans.map(l=>[l.months+' months · '+l.apr+'% · '+money(l.monthly)+'/mo',l.total])]
  ]
  const [title,body,list]=prompts[stage]
  offers=shuffle(list)
  draw(`<div class="tag">Beat the Dealer · Decision ${stage+1}/4 · CAD</div>${progress(stage,4)}<div class="two">
  <div class="scene">${art(({4:0,1:4,3:5})[type])}<div class="box"><b>${name} · ${money(sticker)} sticker</b>${log.map(([k,v])=>fact(k,money(v))).join('')}${fact('Current balance',money(paid))}<small>Simulated deal before taxes and fees. No cash down.</small></div></div>
  <div class="box"><h3>${title}</h3><p>${body}</p><div class="choices">${offers.map(([l],i)=>button(l,'offer'+i)).join('')}</div></div></div>`)
}
function decide(i){
  const [label,delta]=offers[i]
  if(stage<3){
    log.push([['Price change','Extras','Net trade credit'][stage],delta])
    paid+=delta;stage++;showDealer();return
  }
  const term=parseInt(label)
  const optimal=loan(deal[3]-4300,5.9,60).total
  const over=delta/term>deal[6]
  const loss=over?30:0
  const score=Math.max(0,100-loss-Math.round(Math.max(0,delta-optimal)/100))
  finish(2,score,'My '+deal[0]+' deal came to C'+money(delta)+' over '+term+' months.',
  '<div class="box">'+log.map(([k,v])=>fact(k,money(v))).join('')+fact('Amount financed',money(paid))+fact('Interest',money(delta-paid))+fact('Monthly payment',money(delta/term))+fact('Lowest qualifying total',money(optimal))+
  '<p class="note">'+(over?'You exceeded the monthly limit. ':'You stayed within the monthly limit. ')+'The best fit was the rival price, no kit, $4,300 trade and 60 months at 5.9%. Lose one point per $100 above that total, rounded, and 30 for going over budget.</p><a href="https://www.autotechreview.ca/guides/compare-car-quotes/">Check your own quote →</a></div>')
}
function start(i,d=false){daily=d;seed=day+137;
  if(i===0){
    round=0;points=0
    rounds=shuffle([0,1,2,3,4,5]).slice(0,5).map(t=>shuffle(quiz.filter(c=>c[0]===t))[0])
    nextQuiz()
  }else if(i===1){
    trip=0;garage=[-1,-1,-1];slot=0;showGarage()
  }else{
    deal=shuffle(deals)[0];stage=0;paid=deal[2];log=[];showDealer()
  }
}
function act(action){
  const n=Number(action.slice(-1))
  if(action==='daily')start(0,true)
  else if(action==='reset'||action.startsWith('theme')){if(action==='reset'||stats[n]){stats.theme=action==='reset'?null:n;theme();save();lobby()}else document.querySelector('.rewards small').textContent=['Reach 80 in Guess the Car','Reach 75 in Dream Garage','Reach 90 in Beat the Dealer'][n]}
  else if(action.startsWith('start'))start(n)
  else if(action==='hint'){hint=true;showQuiz()}
  else if(action.startsWith('answer')&&!answered){answered=true;showQuiz(n)}
  else if(action==='next'){
    if(++round<5)nextQuiz()
    else finish(0,points,'Five mystery cars, one round.','<div class="box">'+rounds.map((c,i)=>fact('Round '+(i+1),c[1])).join('')+'</div>')
  }else if(action.startsWith('slot')){slot=n;showGarage()}
  else if(action.startsWith('trip')){trip=n;showGarage()}
  else if(action.startsWith('pick')){
    garage[slot]=n
    if(garage.includes(-1))slot=garage.indexOf(-1)
    showGarage()
  }else if(action==='score')scoreGarage()
  else if(action.startsWith('offer'))decide(n)
  else if(action==='share')share()
  else if(action==='home')lobby()
}
game.addEventListener('click',event=>{
  const target=event.target.closest('button[data-action]')
  if(target){beep();act(target.dataset.action)}
})
document.querySelector('#lobby').onclick=lobby
document.querySelector('#audio').onclick=event=>{
  sound=!sound
  event.currentTarget.textContent=sound?'Sound on':'Sound off'
  event.currentTarget.setAttribute('aria-pressed',String(sound))
  beep(720)
}
function openGame(){
  const index=['#guess','#garage','#dealer'].indexOf(location.hash)
  if(location.hash==='#daily')start(0,true)
  else if(index<0)lobby()
  else start(index)
}
theme();window.addEventListener('hashchange',openGame)
openGame()
