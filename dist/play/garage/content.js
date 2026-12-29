/* ===========================================================================
   AutoTech Garage — CAR DATABASE
   ---------------------------------------------------------------------------
   THIS IS THE FILE YOU EDIT. You never need to touch game.js.

   To add a car, copy any block below and change the values.
   Clues are revealed TOP TO BOTTOM, so order them vague -> obvious.
   Six clues per car works best. Five or seven is fine too.

   price band options: "under30" "30to40" "40to55" "55to75" "75to100" "over100"
   body options:       "sedan" "hatch" "coupe" "suv" "truck" "van" "wagon"

   Prices are approximate 2026 Canadian MSRP bands before freight, HST and
   dealer fees. VERIFY THESE AGAINST CURRENT WINDOW STICKERS BEFORE YOU
   PUBLISH — they move every model year and you are the one with the data.
   =========================================================================== */

const CARS = [

/* ---------- TOYOTA ---------- */
{ id:"toyota-corolla", make:"Toyota", model:"Corolla", body:"sedan", price:"under30",
  clues:[
    "A compact sedan that has been on sale somewhere in the world since 1966.",
    "Japanese badge, though the ones sold here are largely built in North America.",
    "Front-wheel drive, four-cylinder, with a hybrid offered across most of the range.",
    "Starts in the mid-twenties in Canada — one of the cheapest new cars you can still buy.",
    "Nobody buys it to be thrilled. They buy it because it will start in February.",
    "It is the best-selling nameplate in automotive history."
  ]},

{ id:"toyota-rav4", make:"Toyota", model:"RAV4", body:"suv", price:"30to40",
  clues:[
    "A compact crossover and, by volume, the default family vehicle in this country.",
    "Japanese badge, assembled in Ontario and Kentucky among other places.",
    "Four-cylinder, available all-wheel drive, with hybrid and plug-in hybrid versions.",
    "Lands in the mid-thirties to mid-forties depending on trim.",
    "The plug-in version is quicker to 100 km/h than several sports cars from the 1990s.",
    "It outsells every passenger car in Canada and has done for years."
  ]},

{ id:"toyota-gr86", make:"Toyota", model:"GR86", body:"coupe", price:"30to40",
  clues:[
    "A small two-door coupe with 2+2 seating and a very low driving position.",
    "A Japanese co-development — two badges, one car, built in the same plant.",
    "Naturally aspirated flat-four, front engine, rear-wheel drive, manual available.",
    "Mid-thirties — about the cheapest rear-drive manual coupe on the market.",
    "Roughly 230 horsepower. The point was never the number.",
    "Its twin wears a Subaru badge and is called the BRZ."
  ]},

{ id:"toyota-tacoma", make:"Toyota", model:"Tacoma", body:"truck", price:"40to55",
  clues:[
    "A mid-size pickup with a near-religious following and brutal resale value.",
    "Japanese badge, built in Mexico, sold almost entirely in North America.",
    "Turbo four-cylinder now, with a hybrid option, body-on-frame, four-wheel drive.",
    "Forties into the sixties once you start climbing the off-road trims.",
    "Owners keep them for fifteen years and still get real money back.",
    "Its off-road trims are called TRD Pro and Trailhunter."
  ]},

{ id:"toyota-sienna", make:"Toyota", model:"Sienna", body:"van", price:"55to75",
  clues:[
    "A three-row people mover with sliding doors and no non-hybrid option at all.",
    "Japanese badge, built in Indiana.",
    "Hybrid-only four-cylinder, with available all-wheel drive.",
    "Mid-fifties and up — vans are not cheap any more.",
    "It returns fuel economy a compact sedan would have been proud of ten years ago.",
    "Toyota's minivan, and the only hybrid-only one in its class."
  ]},

/* ---------- HONDA ---------- */
{ id:"honda-civic", make:"Honda", model:"Civic", body:"sedan", price:"under30",
  clues:[
    "A compact that has been the best-selling car in Canada more years than not.",
    "Japanese badge with deep Ontario roots.",
    "Front-wheel drive four-cylinder, hybrid across much of the range, manual in the hot ones.",
    "High twenties to start, well past forty for the quickest version.",
    "Generations of Canadian teenagers learned to drive in one.",
    "Its hottest version wears a Type R badge and front-drive lap records."
  ]},

{ id:"honda-cr-v", make:"Honda", model:"CR-V", body:"suv", price:"30to40",
  clues:[
    "A compact crossover that spends its life trading the sales crown with one Toyota rival.",
    "Japanese badge, built in Ontario among other plants.",
    "Four-cylinder, available all-wheel drive, hybrid on the upper trims.",
    "Mid-thirties to high forties.",
    "Famous for a cavernous rear seat and a cargo floor you can actually use.",
    "Honda's compact SUV — the RAV4's oldest enemy."
  ]},

{ id:"honda-accord", make:"Honda", model:"Accord", body:"sedan", price:"40to55",
  clues:[
    "A mid-size sedan in a segment that has mostly been abandoned by everyone else.",
    "Japanese badge, built in Ohio.",
    "Front-wheel drive, with the volume trims running a two-motor hybrid system.",
    "Low forties.",
    "Road testers keep handing it awards while buyers keep buying crossovers instead.",
    "Honda's mid-size sedan, sold alongside the Civic for nearly fifty years."
  ]},

{ id:"honda-pilot", make:"Honda", model:"Pilot", body:"suv", price:"55to75",
  clues:[
    "A three-row SUV squarely aimed at families who refuse to drive a van.",
    "Japanese badge, built in Alabama.",
    "V6, available all-wheel drive, eight seats in some configurations.",
    "Mid-fifties to seventies.",
    "There is a genuinely capable off-road trim that most buyers will never use.",
    "Honda's largest SUV — the off-road version is called TrailSport."
  ]},

/* ---------- HYUNDAI ---------- */
{ id:"hyundai-elantra", make:"Hyundai", model:"Elantra", body:"sedan", price:"under30",
  clues:[
    "A compact sedan with sharply creased sheet metal that divides opinion.",
    "Korean badge, built in Alabama and Korea.",
    "Front-wheel drive four-cylinder, hybrid available, and a genuinely hot N version.",
    "Low twenties to start; the N version is a different conversation.",
    "The warranty is one of the main reasons people cross-shop it.",
    "Hyundai's compact sedan, the Civic and Corolla's direct rival."
  ]},

{ id:"hyundai-tucson", make:"Hyundai", model:"Tucson", body:"suv", price:"30to40",
  clues:[
    "A compact crossover with daytime running lights hidden in the grille.",
    "Korean badge, with North American assembly.",
    "Four-cylinder, available all-wheel drive, hybrid and plug-in hybrid offered.",
    "Low thirties to high forties.",
    "Interior space embarrasses several vehicles a size class above it.",
    "Hyundai's compact SUV — the one with the disappearing grille lights."
  ]},

{ id:"hyundai-ioniq5", make:"Hyundai", model:"IONIQ 5", body:"hatch", price:"55to75",
  clues:[
    "A battery-electric crossover styled like an eighties hatchback scaled up.",
    "Korean badge, now also assembled in Georgia.",
    "Electric only, rear or all-wheel drive, on an 800-volt architecture.",
    "Mid-fifties to seventies before any rebate.",
    "That 800-volt system means genuinely fast DC charging when you find a good charger.",
    "Hyundai's retro-futurist EV with the pixel lights — the N version is a monster."
  ]},

{ id:"hyundai-santa-fe", make:"Hyundai", model:"Santa Fe", body:"suv", price:"40to55",
  clues:[
    "A mid-size three-row SUV that recently went full boxy Land-Rover-adjacent.",
    "Korean badge.",
    "Four-cylinder turbo or hybrid, available all-wheel drive, six or seven seats.",
    "Low forties to high fifties.",
    "The H-shaped lights front and rear are the giveaway.",
    "Hyundai's three-row SUV — the one that reinvented itself as a box."
  ]},

/* ---------- KIA ---------- */
{ id:"kia-telluride", make:"Kia", model:"Telluride", body:"suv", price:"55to75",
  clues:[
    "A big three-row SUV that sold out for years on reputation alone.",
    "Korean badge, built in Georgia.",
    "V6, available all-wheel drive, eight seats.",
    "Mid-fifties into the seventies.",
    "It won North American Utility of the Year and dealers added markups for years after.",
    "Kia's full-size SUV — the boxy one named after a Colorado town."
  ]},

{ id:"kia-ev6", make:"Kia", model:"EV6", body:"hatch", price:"55to75",
  clues:[
    "A low, wide electric crossover with a sharply tapered roof.",
    "Korean badge, sharing its bones with a Hyundai sibling.",
    "Electric, rear or all-wheel drive, 800-volt architecture.",
    "Mid-fifties to eighties depending on how far up you go.",
    "The hottest version will out-accelerate most supercars from a decade ago.",
    "Kia's electric crossover — the GT version makes well over 500 horsepower."
  ]},

{ id:"kia-seltos", make:"Kia", model:"Seltos", body:"suv", price:"under30",
  clues:[
    "A subcompact crossover that punches above its footprint on interior room.",
    "Korean badge.",
    "Four-cylinder, available all-wheel drive on most trims.",
    "High twenties to high thirties.",
    "A popular first new vehicle for buyers who want AWD without a big payment.",
    "Kia's small SUV, slotted below the Sportage."
  ]},

{ id:"kia-carnival", make:"Kia", model:"Carnival", body:"van", price:"40to55",
  clues:[
    "A three-row box with sliding doors that its maker insists on calling an MPV.",
    "Korean badge.",
    "V6 or hybrid, front-wheel drive, seven or eight seats.",
    "Mid-forties to high sixties.",
    "The upper trims have reclining second-row thrones with leg rests.",
    "Kia's minivan — the one styled hard enough that buyers pretend it is an SUV."
  ]},

/* ---------- MAZDA ---------- */
{ id:"mazda-cx5", make:"Mazda", model:"CX-5", body:"suv", price:"30to40",
  clues:[
    "A compact crossover that has outlived three product cycles on looks and steering feel.",
    "Japanese badge, built in Japan.",
    "Four-cylinder, turbo optional, standard all-wheel drive in this market.",
    "Low thirties to high forties.",
    "It drives like something that costs considerably more than it does.",
    "Mazda's compact SUV — AWD standard on every Canadian trim."
  ]},

{ id:"mazda-mx5", make:"Mazda", model:"MX-5", body:"coupe", price:"30to40",
  clues:[
    "A two-seat convertible that weighs about as much as a loaded compact sedan.",
    "Japanese badge, built in Hiroshima.",
    "Front-engine, rear-wheel drive, four-cylinder, six-speed manual the obvious choice.",
    "Mid-thirties to mid-forties.",
    "Around 180 horsepower, under 1,100 kg, and that is the entire point.",
    "The best-selling two-seat roadster ever made — also known as the Miata."
  ]},

{ id:"mazda-cx90", make:"Mazda", model:"CX-90", body:"suv", price:"55to75",
  clues:[
    "A three-row SUV built on a rear-biased platform while its rivals went front-drive.",
    "Japanese badge.",
    "Inline-six with a mild hybrid, or a plug-in four, standard all-wheel drive.",
    "Mid-fifties into the seventies.",
    "An inline-six, longitudinally mounted — the layout is a BMW move, not a Mazda one.",
    "Mazda's largest SUV and its push into near-luxury."
  ]},

/* ---------- NISSAN ---------- */
{ id:"nissan-rogue", make:"Nissan", model:"Rogue", body:"suv", price:"30to40",
  clues:[
    "A compact crossover and comfortably its maker's volume vehicle in Canada.",
    "Japanese badge, built in Tennessee.",
    "Three-cylinder variable-compression turbo, available all-wheel drive.",
    "Low thirties to high forties.",
    "The engine can physically change its own compression ratio on the fly.",
    "Nissan's compact SUV — the RAV4 and CR-V's third rival."
  ]},

{ id:"nissan-z", make:"Nissan", model:"Z", body:"coupe", price:"55to75",
  clues:[
    "A two-door sports coupe whose styling deliberately quotes its own ancestors.",
    "Japanese badge.",
    "Twin-turbo V6, rear-wheel drive, six-speed manual available.",
    "Mid-fifties to seventies.",
    "Roughly 400 horsepower, and the rear lights are a direct nod to the 300ZX.",
    "Nissan's sports car — the nameplate that started with the 240Z in 1969."
  ]},

{ id:"nissan-kicks", make:"Nissan", model:"Kicks", body:"suv", price:"under30",
  clues:[
    "A subcompact crossover aimed squarely at the cheapest end of the new market.",
    "Japanese badge, built in Mexico.",
    "Four-cylinder, with all-wheel drive now available.",
    "Low to high twenties.",
    "For a long time it was front-drive only, which hurt it badly in this market.",
    "Nissan's smallest crossover, below the Rogue."
  ]},

/* ---------- FORD ---------- */
{ id:"ford-f150", make:"Ford", model:"F-150", body:"truck", price:"55to75",
  clues:[
    "A full-size pickup, and the best-selling vehicle in Canada for decades running.",
    "American badge, built in Michigan and Missouri.",
    "V6, V8, hybrid or fully electric depending on which one you order.",
    "Forties to well past a hundred thousand once you reach the halo trims.",
    "The body is aluminum, which was a genuine scandal when they switched.",
    "Ford's full-size truck — the Raptor and Lightning are both members of the family."
  ]},

{ id:"ford-bronco", make:"Ford", model:"Bronco", body:"suv", price:"55to75",
  clues:[
    "A body-on-frame SUV with removable doors and roof panels.",
    "American badge, built in Michigan.",
    "Turbo four or twin-turbo V6, four-wheel drive, seven-speed manual on some trims.",
    "Fifties into the nineties.",
    "It was revived in 2021 after a twenty-five-year absence to fight the Wrangler.",
    "Ford's off-roader — not to be confused with the smaller Sport version."
  ]},

{ id:"ford-mustang", make:"Ford", model:"Mustang", body:"coupe", price:"40to55",
  clues:[
    "A two-door coupe or convertible, continuously in production since 1964.",
    "American badge, built in Michigan.",
    "Turbo four or a 5.0-litre V8, rear-wheel drive, manual still available.",
    "Forties for the four-cylinder, seventies and up for the serious V8s.",
    "It is the last traditional pony car still standing with a V8 and a stick.",
    "Ford's pony car — the Dark Horse is its hardest road-going version."
  ]},

{ id:"ford-maverick", make:"Ford", model:"Maverick", body:"truck", price:"30to40",
  clues:[
    "A compact pickup built on a car platform rather than a ladder frame.",
    "American badge, built in Mexico.",
    "Hybrid or turbo four, front-wheel drive standard, all-wheel drive optional.",
    "Low thirties to high forties.",
    "The hybrid version returns fuel economy a truck has no business returning.",
    "Ford's small unibody pickup — the one that sold out instantly."
  ]},

/* ---------- CHEVROLET ---------- */
{ id:"chevrolet-silverado", make:"Chevrolet", model:"Silverado", body:"truck", price:"55to75",
  clues:[
    "A full-size pickup locked in a decades-long fight with one Ford rival.",
    "American badge, built in Indiana, Michigan and Mexico.",
    "V6, V8, diesel or fully electric, four-wheel drive widely available.",
    "Forties to past a hundred for the high trims.",
    "Its diesel inline-six is the quiet favourite among people who tow.",
    "Chevrolet's full-size truck — the GMC Sierra is its corporate twin."
  ]},

{ id:"chevrolet-corvette", make:"Chevrolet", model:"Corvette", body:"coupe", price:"over100",
  clues:[
    "A two-seat sports car that moved its engine behind the driver in 2020.",
    "American badge, built in Kentucky.",
    "Mid-mounted V8, rear or all-wheel drive, no manual transmission offered at all.",
    "Low hundreds, climbing hard from there.",
    "Moving to mid-engine after sixty-seven years as a front-engine car was the whole story.",
    "America's sports car — the hybrid version is called E-Ray."
  ]},

{ id:"chevrolet-equinox", make:"Chevrolet", model:"Equinox", body:"suv", price:"30to40",
  clues:[
    "A compact crossover that is this brand's volume seller in Canada.",
    "American badge, built in Mexico.",
    "Turbo four, available all-wheel drive, with a separate EV version on its own platform.",
    "High twenties to low forties.",
    "The electric version is one of the cheapest ways into a long-range EV here.",
    "Chevrolet's compact SUV — the EV version shares nothing with the gas one."
  ]},

/* ---------- MERCEDES-BENZ ---------- */
{ id:"mercedes-c-class", make:"Mercedes-Benz", model:"C-Class", body:"sedan", price:"55to75",
  clues:[
    "A compact executive sedan and the entry point to a very old German brand.",
    "German badge, built in Germany and elsewhere.",
    "Turbo four with a mild hybrid, rear or all-wheel drive.",
    "Mid-fifties to seventies.",
    "The interior went to a huge portrait screen and almost no physical buttons.",
    "Mercedes' compact sedan — the AMG versions wear 43 and 63 badges."
  ]},

{ id:"mercedes-glc", make:"Mercedes-Benz", model:"GLC", body:"suv", price:"55to75",
  clues:[
    "A compact luxury crossover that is this brand's global best-seller.",
    "German badge.",
    "Turbo four with mild hybrid assistance, all-wheel drive standard here.",
    "High fifties to eighties.",
    "Mechanically it is the C-Class sedan wearing taller boots.",
    "Mercedes' compact SUV — the X3 and Q5's direct rival."
  ]},

{ id:"mercedes-g-wagen", make:"Mercedes-Benz", model:"G-Class", body:"suv", price:"over100",
  clues:[
    "A body-on-frame box that has barely changed shape since 1979.",
    "German badge, hand-assembled in Graz, Austria.",
    "Twin-turbo V8 or straight-six, three locking differentials, permanent four-wheel drive.",
    "Well past two hundred thousand in AMG form.",
    "The door handles still close with a sound engineers were told not to change.",
    "The G-Wagen — and yes, the electric one can turn on the spot."
  ]},

/* ---------- BMW ---------- */
{ id:"bmw-3-series", make:"BMW", model:"3 Series", body:"sedan", price:"55to75",
  clues:[
    "A compact sports sedan that for decades was the benchmark every rival named.",
    "German badge, built in Germany and Mexico.",
    "Turbo four or straight-six, rear or all-wheel drive.",
    "Mid-fifties to eighties.",
    "Its chassis codes — E30, E46, E90 — are shorthand among enthusiasts.",
    "BMW's compact sedan, the car the C-Class and A4 were built to beat."
  ]},

{ id:"bmw-x5", make:"BMW", model:"X5", body:"suv", price:"75to100",
  clues:[
    "A mid-size luxury SUV that largely invented the performance-SUV category in 1999.",
    "German badge, built in South Carolina.",
    "Straight-six or V8, all-wheel drive, plug-in hybrid available.",
    "Eighties into the hundreds.",
    "BMW called it a Sports Activity Vehicle because it refused to say SUV.",
    "BMW's mid-size SUV — the M version is a 600-plus horsepower family car."
  ]},

{ id:"bmw-m3", make:"BMW", model:"M3", body:"sedan", price:"100to150",
  clues:[
    "A compact sedan with fender flares and a motorsport division's badge on the boot.",
    "German badge.",
    "Twin-turbo straight-six, rear or all-wheel drive, manual still offered on one trim.",
    "Well over a hundred thousand.",
    "Over 500 horsepower in the Competition versions, and a grille people still argue about.",
    "BMW's hottest 3 Series — it shares its engine with the two-door M4."
  ]},

/* ---------- AUDI ---------- */
{ id:"audi-q5", make:"Audi", model:"Q5", body:"suv", price:"55to75",
  clues:[
    "A compact luxury crossover and this brand's volume vehicle in most markets.",
    "German badge, built in Mexico.",
    "Turbo four with mild hybrid, all-wheel drive standard.",
    "High fifties to seventies.",
    "The all-wheel drive system has a name older than most of its buyers.",
    "Audi's compact SUV — quattro is standard, as it is on nearly everything they sell."
  ]},

{ id:"audi-rs3", make:"Audi", model:"RS 3", body:"sedan", price:"75to100",
  clues:[
    "A compact sedan with an engine configuration almost nobody else builds any more.",
    "German badge, built in Hungary and Germany.",
    "Turbocharged five-cylinder, all-wheel drive, with a torque-splitting rear differential.",
    "Eighties to nineties.",
    "Five cylinders, 400 horsepower, and an exhaust note that is its entire personality.",
    "Audi's hottest compact — the five-pot is a direct descendant of the Quattro rally car."
  ]},

{ id:"audi-etron-gt", make:"Audi", model:"e-tron GT", body:"sedan", price:"over100",
  clues:[
    "A low four-door electric grand tourer with a very long bonnet for a car with no engine.",
    "German badge, hand-built in Germany.",
    "Dual-motor electric, all-wheel drive, 800-volt architecture, two-speed rear gearbox.",
    "Well past a hundred and thirty thousand.",
    "Underneath, it shares its platform with the Porsche Taycan.",
    "Audi's electric flagship four-door."
  ]},

];

/* ---------------------------------------------------------------------------
   PRICE BAND LABELS — used in clue 4 and in the Garage. Edit freely.
   --------------------------------------------------------------------------- */
const PRICE_BANDS = {
  under30:  "Under $30,000",
  "30to40": "$30,000 – $40,000",
  "40to55": "$40,000 – $55,000",
  "55to75": "$55,000 – $75,000",
  "75to100":"$75,000 – $100,000",
  "100to150":"$100,000 – $150,000",
  over100:  "Over $100,000"
};

/* ---------------------------------------------------------------------------
   CLUE HEADINGS — the little label above each revealed clue.
   --------------------------------------------------------------------------- */
const CLUE_LABELS = ["SEGMENT","ORIGIN","DRIVETRAIN","PRICE","CHARACTER","GIVEAWAY"];

if (typeof module !== "undefined") module.exports = { CARS, PRICE_BANDS, CLUE_LABELS };
