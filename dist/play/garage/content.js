// Original fictional lineup for Five Lug Motors.
const CARS=[
 {
  "id": "fl-01",
  "make": "Fenwick",
  "model": "Lark",
  "body": "sedan",
  "price": "under30",
  "clues": [
   "Look for a SEDAN in the garage.",
   "The build sheet comes from Port Works.",
   "Its fictional manufacturer starts with F.",
   "Garage valuation • Under $30,000.",
   "The model name has 4 letters and starts with L.",
   "Fenwick  /  La__"
  ]
 },
 {
  "id": "fl-02",
  "make": "Fenwick",
  "model": "Tern",
  "body": "suv",
  "price": "30to40",
  "clues": [
   "Look for a SUV in the garage.",
   "The build sheet comes from Port Works.",
   "Its fictional manufacturer starts with F.",
   "Garage valuation • $30,000 – $40,000.",
   "The model name has 4 letters and starts with T.",
   "Fenwick  /  Te__"
  ]
 },
 {
  "id": "fl-03",
  "make": "Fenwick",
  "model": "Kestrel",
  "body": "coupe",
  "price": "30to40",
  "clues": [
   "Look for a COUPE in the garage.",
   "The build sheet comes from Port Works.",
   "Its fictional manufacturer starts with F.",
   "Garage valuation • $30,000 – $40,000.",
   "The model name has 7 letters and starts with K.",
   "Fenwick  /  Kestr__"
  ]
 },
 {
  "id": "fl-04",
  "make": "Fenwick",
  "model": "Flint",
  "body": "truck",
  "price": "40to55",
  "clues": [
   "Look for a TRUCK in the garage.",
   "The build sheet comes from Port Works.",
   "Its fictional manufacturer starts with F.",
   "Garage valuation • $40,000 – $55,000.",
   "The model name has 5 letters and starts with F.",
   "Fenwick  /  Fli__"
  ]
 },
 {
  "id": "fl-05",
  "make": "Fenwick",
  "model": "Quay",
  "body": "van",
  "price": "55to75",
  "clues": [
   "Look for a VAN in the garage.",
   "The build sheet comes from King Street.",
   "Its fictional manufacturer starts with F.",
   "Garage valuation • $55,000 – $75,000.",
   "The model name has 4 letters and starts with Q.",
   "Fenwick  /  Qu__"
  ]
 },
 {
  "id": "fl-06",
  "make": "Ormont",
  "model": "Clove",
  "body": "sedan",
  "price": "under30",
  "clues": [
   "Look for a SEDAN in the garage.",
   "The build sheet comes from King Street.",
   "Its fictional manufacturer starts with O.",
   "Garage valuation • Under $30,000.",
   "The model name has 5 letters and starts with C.",
   "Ormont  /  Clo__"
  ]
 },
 {
  "id": "fl-07",
  "make": "Ormont",
  "model": "Skye",
  "body": "suv",
  "price": "30to40",
  "clues": [
   "Look for a SUV in the garage.",
   "The build sheet comes from King Street.",
   "Its fictional manufacturer starts with O.",
   "Garage valuation • $30,000 – $40,000.",
   "The model name has 4 letters and starts with S.",
   "Ormont  /  Sk__"
  ]
 },
 {
  "id": "fl-08",
  "make": "Ormont",
  "model": "Reed",
  "body": "sedan",
  "price": "40to55",
  "clues": [
   "Look for a SEDAN in the garage.",
   "The build sheet comes from King Street.",
   "Its fictional manufacturer starts with O.",
   "Garage valuation • $40,000 – $55,000.",
   "The model name has 4 letters and starts with R.",
   "Ormont  /  Re__"
  ]
 },
 {
  "id": "fl-09",
  "make": "Ormont",
  "model": "Truss",
  "body": "suv",
  "price": "55to75",
  "clues": [
   "Look for a SUV in the garage.",
   "The build sheet comes from North Bay.",
   "Its fictional manufacturer starts with O.",
   "Garage valuation • $55,000 – $75,000.",
   "The model name has 5 letters and starts with T.",
   "Ormont  /  Tru__"
  ]
 },
 {
  "id": "fl-10",
  "make": "Lunara",
  "model": "Tide",
  "body": "sedan",
  "price": "under30",
  "clues": [
   "Look for a SEDAN in the garage.",
   "The build sheet comes from North Bay.",
   "Its fictional manufacturer starts with L.",
   "Garage valuation • Under $30,000.",
   "The model name has 4 letters and starts with T.",
   "Lunara  /  Ti__"
  ]
 },
 {
  "id": "fl-11",
  "make": "Lunara",
  "model": "Vale",
  "body": "suv",
  "price": "30to40",
  "clues": [
   "Look for a SUV in the garage.",
   "The build sheet comes from North Bay.",
   "Its fictional manufacturer starts with L.",
   "Garage valuation • $30,000 – $40,000.",
   "The model name has 4 letters and starts with V.",
   "Lunara  /  Va__"
  ]
 },
 {
  "id": "fl-12",
  "make": "Lunara",
  "model": "Flux",
  "body": "hatch",
  "price": "55to75",
  "clues": [
   "Look for a HATCH in the garage.",
   "The build sheet comes from Hamilton Steel.",
   "Its fictional manufacturer starts with L.",
   "Garage valuation • $55,000 – $75,000.",
   "The model name has 4 letters and starts with F.",
   "Lunara  /  Fl__"
  ]
 },
 {
  "id": "fl-13",
  "make": "Lunara",
  "model": "Fjord",
  "body": "suv",
  "price": "40to55",
  "clues": [
   "Look for a SUV in the garage.",
   "The build sheet comes from Hamilton Steel.",
   "Its fictional manufacturer starts with L.",
   "Garage valuation • $40,000 – $55,000.",
   "The model name has 5 letters and starts with F.",
   "Lunara  /  Fjo__"
  ]
 },
 {
  "id": "fl-14",
  "make": "Virell",
  "model": "Cairn",
  "body": "suv",
  "price": "55to75",
  "clues": [
   "Look for a SUV in the garage.",
   "The build sheet comes from Hamilton Steel.",
   "Its fictional manufacturer starts with V.",
   "Garage valuation • $55,000 – $75,000.",
   "The model name has 5 letters and starts with C.",
   "Virell  /  Cai__"
  ]
 },
 {
  "id": "fl-15",
  "make": "Virell",
  "model": "Phase",
  "body": "hatch",
  "price": "55to75",
  "clues": [
   "Look for a HATCH in the garage.",
   "The build sheet comes from Hamilton Steel.",
   "Its fictional manufacturer starts with V.",
   "Garage valuation • $55,000 – $75,000.",
   "The model name has 5 letters and starts with P.",
   "Virell  /  Pha__"
  ]
 },
 {
  "id": "fl-16",
  "make": "Virell",
  "model": "Kite",
  "body": "suv",
  "price": "under30",
  "clues": [
   "Look for a SUV in the garage.",
   "The build sheet comes from West Pier.",
   "Its fictional manufacturer starts with V.",
   "Garage valuation • Under $30,000.",
   "The model name has 4 letters and starts with K.",
   "Virell  /  Ki__"
  ]
 },
 {
  "id": "fl-17",
  "make": "Virell",
  "model": "Bay",
  "body": "van",
  "price": "40to55",
  "clues": [
   "Look for a VAN in the garage.",
   "The build sheet comes from West Pier.",
   "Its fictional manufacturer starts with V.",
   "Garage valuation • $40,000 – $55,000.",
   "The model name has 3 letters and starts with B.",
   "Virell  /  B__"
  ]
 },
 {
  "id": "fl-18",
  "make": "Kairoth",
  "model": "Fern",
  "body": "suv",
  "price": "30to40",
  "clues": [
   "Look for a SUV in the garage.",
   "The build sheet comes from West Pier.",
   "Its fictional manufacturer starts with K.",
   "Garage valuation • $30,000 – $40,000.",
   "The model name has 4 letters and starts with F.",
   "Kairoth  /  Fe__"
  ]
 },
 {
  "id": "fl-19",
  "make": "Kairoth",
  "model": "Wisp",
  "body": "coupe",
  "price": "30to40",
  "clues": [
   "Look for a COUPE in the garage.",
   "The build sheet comes from Dover Hill.",
   "Its fictional manufacturer starts with K.",
   "Garage valuation • $30,000 – $40,000.",
   "The model name has 4 letters and starts with W.",
   "Kairoth  /  Wi__"
  ]
 },
 {
  "id": "fl-20",
  "make": "Kairoth",
  "model": "Crest",
  "body": "suv",
  "price": "55to75",
  "clues": [
   "Look for a SUV in the garage.",
   "The build sheet comes from Dover Hill.",
   "Its fictional manufacturer starts with K.",
   "Garage valuation • $55,000 – $75,000.",
   "The model name has 5 letters and starts with C.",
   "Kairoth  /  Cre__"
  ]
 },
 {
  "id": "fl-21",
  "make": "Tavren",
  "model": "Grove",
  "body": "suv",
  "price": "30to40",
  "clues": [
   "Look for a SUV in the garage.",
   "The build sheet comes from Dover Hill.",
   "Its fictional manufacturer starts with T.",
   "Garage valuation • $30,000 – $40,000.",
   "The model name has 5 letters and starts with G.",
   "Tavren  /  Gro__"
  ]
 },
 {
  "id": "fl-22",
  "make": "Tavren",
  "model": "Ember",
  "body": "coupe",
  "price": "55to75",
  "clues": [
   "Look for a COUPE in the garage.",
   "The build sheet comes from Dover Hill.",
   "Its fictional manufacturer starts with T.",
   "Garage valuation • $55,000 – $75,000.",
   "The model name has 5 letters and starts with E.",
   "Tavren  /  Emb__"
  ]
 },
 {
  "id": "fl-23",
  "make": "Tavren",
  "model": "Peak",
  "body": "suv",
  "price": "under30",
  "clues": [
   "Look for a SUV in the garage.",
   "The build sheet comes from Ironbridge.",
   "Its fictional manufacturer starts with T.",
   "Garage valuation • Under $30,000.",
   "The model name has 4 letters and starts with P.",
   "Tavren  /  Pe__"
  ]
 },
 {
  "id": "fl-24",
  "make": "Ridgefall",
  "model": "Forge",
  "body": "truck",
  "price": "55to75",
  "clues": [
   "Look for a TRUCK in the garage.",
   "The build sheet comes from Ironbridge.",
   "Its fictional manufacturer starts with R.",
   "Garage valuation • $55,000 – $75,000.",
   "The model name has 5 letters and starts with F.",
   "Ridgefall  /  For__"
  ]
 },
 {
  "id": "fl-25",
  "make": "Ridgefall",
  "model": "Rock",
  "body": "suv",
  "price": "55to75",
  "clues": [
   "Look for a SUV in the garage.",
   "The build sheet comes from Ironbridge.",
   "Its fictional manufacturer starts with R.",
   "Garage valuation • $55,000 – $75,000.",
   "The model name has 4 letters and starts with R.",
   "Ridgefall  /  Ro__"
  ]
 },
 {
  "id": "fl-26",
  "make": "Ridgefall",
  "model": "Riptide",
  "body": "coupe",
  "price": "40to55",
  "clues": [
   "Look for a COUPE in the garage.",
   "The build sheet comes from Rail Yard.",
   "Its fictional manufacturer starts with R.",
   "Garage valuation • $40,000 – $55,000.",
   "The model name has 7 letters and starts with R.",
   "Ridgefall  /  Ripti__"
  ]
 },
 {
  "id": "fl-27",
  "make": "Ridgefall",
  "model": "Scoutlet",
  "body": "truck",
  "price": "30to40",
  "clues": [
   "Look for a TRUCK in the garage.",
   "The build sheet comes from Rail Yard.",
   "Its fictional manufacturer starts with R.",
   "Garage valuation • $30,000 – $40,000.",
   "The model name has 8 letters and starts with S.",
   "Ridgefall  /  Scoutl__"
  ]
 },
 {
  "id": "fl-28",
  "make": "Wexford",
  "model": "Iron",
  "body": "truck",
  "price": "55to75",
  "clues": [
   "Look for a TRUCK in the garage.",
   "The build sheet comes from Rail Yard.",
   "Its fictional manufacturer starts with W.",
   "Garage valuation • $55,000 – $75,000.",
   "The model name has 4 letters and starts with I.",
   "Wexford  /  Ir__"
  ]
 },
 {
  "id": "fl-29",
  "make": "Wexford",
  "model": "Flare",
  "body": "coupe",
  "price": "over100",
  "clues": [
   "Look for a COUPE in the garage.",
   "The build sheet comes from Rail Yard.",
   "Its fictional manufacturer starts with W.",
   "Garage valuation • Over $100,000.",
   "The model name has 5 letters and starts with F.",
   "Wexford  /  Fla__"
  ]
 },
 {
  "id": "fl-30",
  "make": "Wexford",
  "model": "Mesa",
  "body": "suv",
  "price": "30to40",
  "clues": [
   "Look for a SUV in the garage.",
   "The build sheet comes from Glass House.",
   "Its fictional manufacturer starts with W.",
   "Garage valuation • $30,000 – $40,000.",
   "The model name has 4 letters and starts with M.",
   "Wexford  /  Me__"
  ]
 },
 {
  "id": "fl-31",
  "make": "Elvarin",
  "model": "Noir",
  "body": "sedan",
  "price": "55to75",
  "clues": [
   "Look for a SEDAN in the garage.",
   "The build sheet comes from Glass House.",
   "Its fictional manufacturer starts with E.",
   "Garage valuation • $55,000 – $75,000.",
   "The model name has 4 letters and starts with N.",
   "Elvarin  /  No__"
  ]
 },
 {
  "id": "fl-32",
  "make": "Elvarin",
  "model": "Vane",
  "body": "suv",
  "price": "55to75",
  "clues": [
   "Look for a SUV in the garage.",
   "The build sheet comes from Glass House.",
   "Its fictional manufacturer starts with E.",
   "Garage valuation • $55,000 – $75,000.",
   "The model name has 4 letters and starts with V.",
   "Elvarin  /  Va__"
  ]
 },
 {
  "id": "fl-33",
  "make": "Elvarin",
  "model": "Bastion",
  "body": "suv",
  "price": "over100",
  "clues": [
   "Look for a SUV in the garage.",
   "The build sheet comes from Canal Works.",
   "Its fictional manufacturer starts with E.",
   "Garage valuation • Over $100,000.",
   "The model name has 7 letters and starts with B.",
   "Elvarin  /  Basti__"
  ]
 },
 {
  "id": "fl-34",
  "make": "Auren",
  "model": "Slate",
  "body": "sedan",
  "price": "55to75",
  "clues": [
   "Look for a SEDAN in the garage.",
   "The build sheet comes from Canal Works.",
   "Its fictional manufacturer starts with A.",
   "Garage valuation • $55,000 – $75,000.",
   "The model name has 5 letters and starts with S.",
   "Auren  /  Sla__"
  ]
 },
 {
  "id": "fl-35",
  "make": "Auren",
  "model": "Strata",
  "body": "suv",
  "price": "75to100",
  "clues": [
   "Look for a SUV in the garage.",
   "The build sheet comes from Canal Works.",
   "Its fictional manufacturer starts with A.",
   "Garage valuation • $75,000 – $100,000.",
   "The model name has 6 letters and starts with S.",
   "Auren  /  Stra__"
  ]
 },
 {
  "id": "fl-36",
  "make": "Auren",
  "model": "Sable",
  "body": "sedan",
  "price": "100to150",
  "clues": [
   "Look for a SEDAN in the garage.",
   "The build sheet comes from Canal Works.",
   "Its fictional manufacturer starts with A.",
   "Garage valuation • $100,000 – $150,000.",
   "The model name has 5 letters and starts with S.",
   "Auren  /  Sab__"
  ]
 },
 {
  "id": "fl-37",
  "make": "Nivora",
  "model": "Summit",
  "body": "suv",
  "price": "55to75",
  "clues": [
   "Look for a SUV in the garage.",
   "The build sheet comes from Lake House.",
   "Its fictional manufacturer starts with N.",
   "Garage valuation • $55,000 – $75,000.",
   "The model name has 6 letters and starts with S.",
   "Nivora  /  Summ__"
  ]
 },
 {
  "id": "fl-38",
  "make": "Nivora",
  "model": "Pulse",
  "body": "sedan",
  "price": "75to100",
  "clues": [
   "Look for a SEDAN in the garage.",
   "The build sheet comes from Lake House.",
   "Its fictional manufacturer starts with N.",
   "Garage valuation • $75,000 – $100,000.",
   "The model name has 5 letters and starts with P.",
   "Nivora  /  Pul__"
  ]
 },
 {
  "id": "fl-39",
  "make": "Nivora",
  "model": "Arc",
  "body": "sedan",
  "price": "over100",
  "clues": [
   "Look for a SEDAN in the garage.",
   "The build sheet comes from Lake House.",
   "Its fictional manufacturer starts with N.",
   "Garage valuation • Over $100,000.",
   "The model name has 3 letters and starts with A.",
   "Nivora  /  A__"
  ]
 }
];
const PRICE_BANDS={"under30":"Under $30,000","30to40":"$30,000 – $40,000","40to55":"$40,000 – $55,000","55to75":"$55,000 – $75,000","75to100":"$75,000 – $100,000","100to150":"$100,000 – $150,000","over100":"Over $100,000"};
const CLUE_LABELS=['BODY','WORKSHOP','BUILDER','VALUE','NAME','FINAL CLUE'];
// Migrate the exact prior vehicle keys and display names in saves and imports.
const previousCars={"195665725":"fl-16","243972028":"fl-36","253226874":"fl-09","254522059":"Kairoth Wisp","314840058":"fl-22","328872632":"fl-31","345928262":"Fenwick Tern","408349719":"fl-35","478152360":"Auren Strata","544707885":"fl-13","557418131":"Fenwick Lark","571803539":"Ormont Clove","617946974":"Nivora Pulse","666301195":"Tavren Ember","756526235":"fl-30","776720418":"fl-33","783900657":"Elvarin Vane","835945769":"fl-34","861382814":"fl-26","888600604":"fl-32","1151958826":"Wexford Mesa","1243742135":"Ormont Truss","1260076862":"Virell Kite","1304960125":"Ridgefall Forge","1366829462":"Tavren Peak","1423292322":"Virell Bay","1443808388":"fl-05","1482082397":"Ormont Skye","1674578280":"Nivora Arc","1700733326":"fl-21","1798201978":"Fenwick Flint","1893750663":"Lunara Vale","1900807176":"Ridgefall Scoutlet","1920695583":"fl-12","2020531368":"Virell Cairn","2029270177":"Elvarin Noir","2134379421":"Wexford Flare","2185691279":"Virell Phase","2241736686":"Nivora Summit","2342302133":"fl-03","2369792438":"fl-29","2415353573":"fl-02","2450748998":"Fenwick Kestrel","2516106434":"fl-07","2538559053":"fl-04","2588057341":"fl-17","2658515443":"Ridgefall Rock","2722851639":"Auren Sable","2852471016":"fl-25","2888119832":"fl-08","3020466990":"fl-01","3048034334":"Wexford Iron","3105900499":"fl-23","3151175843":"Fenwick Quay","3159723737":"fl-19","3182298669":"Elvarin Bastion","3238950825":"fl-38","3286926618":"fl-15","3395439504":"fl-11","3515049887":"fl-10","3523318098":"fl-06","3526880509":"Lunara Fjord","3554649671":"fl-18","3614383199":"Kairoth Crest","3694301703":"fl-24","3756498015":"Ormont Reed","3789410499":"fl-28","3840046481":"Auren Slate","3918136361":"fl-37","3969778945":"fl-14","3971182593":"Kairoth Fern","3989200402":"Lunara Flux","4017253771":"Ridgefall Riptide","4065320835":"Tavren Grove","4131087859":"fl-27","4160023465":"fl-20","4173168783":"fl-39","4213159262":"Lunara Tide"};
function updateCarSave(k,v){
 if(typeof v!=='string'||v.length>60||k==='alias'||k==='pid')return v;
 return previousCars[hash32(v)]||v
}
if(typeof module!=='undefined')module.exports={CARS,PRICE_BANDS,CLUE_LABELS};
