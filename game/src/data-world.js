// Waters, tackle, baits, commissions, achievements, rivals and modes for Tideledger.
export const WATERS = [
  { id:0, name:'Willowmere Pond', tag:'Reeds, mist and old carp', unlock:0, sky:['#f7c98b','#f2e3c2'], water:['#7fc4b2','#2e6e63'], hill:'#5f8f6a', sun:'#ffdf9e', weatherBias:'Calm', depthMax:3, boat:false },
  { id:1, name:'Larkspur River', tag:'Fast runs and leaping trout', unlock:120, sky:['#a8d8f0','#e8f4e2'], water:['#6fb8d9','#2a5f8a'], hill:'#4f7d5a', sun:'#fff3c4', weatherBias:'Breeze', depthMax:3, boat:false },
  { id:2, name:'Amber Reservoir', tag:'Drowned timber, big bass', unlock:350, sky:['#f2b880','#f7e0b8'], water:['#d9a86e','#7d5a2e'], hill:'#8a6e4a', sun:'#ffd98a', weatherBias:'Calm', depthMax:3, boat:true },
  { id:3, name:'Mangrove Estuary', tag:'Tides, roots and tarpon', unlock:700, sky:['#9ad9c9','#e2f2d8'], water:['#5fb8a0','#22665a'], hill:'#2e6e4f', sun:'#fff0b8', weatherBias:'Rain', depthMax:3, boat:true },
  { id:4, name:'Coral Shallows', tag:'Painted fish over white sand', unlock:1200, sky:['#8fd9f2','#e8fbff'], water:['#5fd4d9','#1e7d9e'], hill:'#e8d8a8', sun:'#ffffff', weatherBias:'Calm', depthMax:3, boat:true },
  { id:5, name:'Storm Coast', tag:'Surf, swell and sea bass', unlock:1900, sky:['#8aa3b8','#cfd8dc'], water:['#4f7d9e','#1e425e'], hill:'#4a5a66', sun:'#e8eef2', weatherBias:'Storm', depthMax:3, boat:true },
  { id:6, name:'Glacier Fjord', tag:'Ice water, ember char', unlock:2800, sky:['#c9e2f2','#f2f8fb'], water:['#8fc4d9','#2e5f7d'], hill:'#e8f2f7', sun:'#ffffff', weatherBias:'Snow', depthMax:3, boat:true },
  { id:7, name:'Abyssal Trench', tag:'Lanterns in the black', unlock:4200, sky:['#1e2a4a','#3d4a7d'], water:['#2e4a7d','#0a1428'], hill:'#141e38', sun:'#ffe89a', weatherBias:'Calm', depthMax:3, boat:true },
];

export const WEATHERS = [
  { name:'Calm', bite:1.0, tension:1.0, icon:'sun' },
  { name:'Breeze', bite:1.12, tension:1.05, icon:'wind' },
  { name:'Rain', bite:1.28, tension:0.95, icon:'rain' },
  { name:'Storm', bite:1.45, tension:1.3, icon:'storm' },
  { name:'Snow', bite:0.82, tension:0.9, icon:'snow' },
  { name:'Golden Hour', bite:1.35, tension:1.0, icon:'sun' },
];

export const BAITS = [
  ['Bread Crumb',0,2,0],['Garden Worm',0,3,1],['Sweet Corn',0,4,1],['Maggot Cluster',0,4,0],
  ['Pond Snail',0,6,2],['Cheese Paste',0,7,2],['Caddis Fly',1,6,0],['Mayfly Dry',1,8,0],
  ['Streamer Fly',1,10,1],['Salmon Egg',1,12,2],['Shad Softbait',2,10,1],['Crawfish Jig',2,12,3],
  ['Topwater Popper',2,14,0],['Spinnerbait',2,13,1],['Live Shrimp',3,12,1],['Crab Chunk',3,14,3],
  ['Mullet Strip',3,16,1],['Squid Strip',4,15,2],['Reef Crab',4,18,3],['Pilchard',5,16,1],
  ['Mackerel Flapper',5,20,2],['Sand Eel',5,15,1],['Herring Chunk',6,18,2],['Krill Cloud',6,22,1],
  ['Glow Squid',7,30,3],['Lantern Lure',7,36,2],['Abyssal Jig',7,42,3],['Ledger Lure',7,60,2],
].map((b,i)=>({ id:i, name:b[0], water:b[1], price:b[2], depth:b[3],
  lure: 0.8 + (i%5)*0.16, rarityBoost: Math.floor(i/7)*0.35 }));

export const RODS = [
  ['Bamboo Pole',0,1.0,1.0],['Willow Rod',80,1.15,1.1],['Carbon Flick',240,1.3,1.25],
  ['Tournament Blade',560,1.5,1.45],['Deepwater Winch Rod',1100,1.75,1.7],['Tideledger Rod',2200,2.05,2.0],
].map((r,i)=>({ id:i, name:r[0], price:r[1], power:r[2], cast:r[3], kind:'rod' }));
export const REELS = [
  ['Tin Reel',0,1.0],['Brass Reel',90,1.18],['Sealed Drag Reel',280,1.38],
  ['Tournament Drag',640,1.62],['Abyss Winch',1250,1.9],['Ledger Reel',2400,2.25],
].map((r,i)=>({ id:i, name:r[0], price:r[1], drag:r[2], kind:'reel' }));
export const LINES = [
  ['Cotton Line',0,46],['Nylon 8lb',70,62],['Braid 20lb',230,84],
  ['Fluorocarbon 40lb',540,112],['Kevlar Deep Line',1050,148],['Ledger Line',2100,196],
].map((r,i)=>({ id:i, name:r[0], price:r[1], strength:r[2], kind:'line' }));
export const GEAR = [...RODS, ...REELS, ...LINES];

export const MODES = [
  { id:'career', name:'Career Season', tag:'12 days, earn 6,000 coins, unlock every water', days:12, goal:6000 },
  { id:'tournament', name:'Tournament', tag:'5 minutes against 7 rival anglers', days:1, goal:0 },
  { id:'expedition', name:'Deep Expedition', tag:'8 depth bands, one oxygen tank: descend, or surface with the haul', days:1, goal:0 },
  { id:'zen', name:'Daily Zen', tag:'Seeded calm water, no clock, full log', days:1, goal:0 },
];

export const RIVALS = [
  ['Marla Venn',0.82],['Old Tomas',0.68],['Priya Lark',0.91],['Jun-ho Bae',0.77],
  ['Sister Agnes',0.6],['Captain Rook',0.97],['Little Fen',0.55],
].map((r,i)=>({ id:i, name:r[0], skill:r[1] }));

const QUEST_ROWS = [
  ['First Light','Catch 3 fish in one day','catch',3,40],['Pond Regular','Catch 8 fish in one day','catch',8,90],
  ['Heavy Basket','Land 10 kg in one day','weight',10,110],['Coin Counter','Earn 200 coins in one day','coins',200,120],
  ['Rare Air','Catch a Rare or better fish','rarity',2,90],['Epic Tale','Catch an Epic or better fish','rarity',3,220],
  ['Legend Hunter','Catch a Legend','rarity',4,600],['Species Scout','Log 6 different species','species',6,140],
  ['Codex Keeper','Log 15 different species','species',15,320],['Half the Ledger','Log 44 different species','species',44,900],
  ['Full Ledger','Log all 88 species','species',88,2500],['Clean Hands','Release 5 fish','release',5,80],
  ['Gentle Giant','Release a fish over 10 kg','releaseBig',1,200],['Perfect Hook','Hook 5 fish in the perfect window','perfect',5,130],
  ['Golden Band','Hold golden tension for 20 s total','golden',20,150],['Read the Tell','Counter 10 surges the right way','counter',10,160],
  ['No Breaks','Land 6 fish without a snapped line','streak',6,170],['Dawn Patrol','Catch 4 fish before 09:00','dawn',4,100],
  ['Dusk Magic','Catch 4 fish after 17:00','dusk',4,100],['Rain Dancer','Catch 5 fish in the rain','rain',5,130],
  ['Storm Chaser','Catch 3 fish in a storm','storm',3,190],['Deep Reader','Catch 5 fish in deep water','deep',5,140],
  ['Surface Skimmer','Catch 5 fish at the surface','surface',5,110],['Tackle Up','Own 6 pieces of gear','gear',6,200],
  ['Full Kit','Own 12 pieces of gear','gear',12,450],['Bait Master','Use 8 different baits','baits',8,150],
  ['Water Walker','Fish in 4 different waters','waters',4,180],['Every Shore','Fish in all 8 waters','waters',8,500],
  ['Tournament Nerves','Win a tournament','tournament',1,400],['Podium','Finish top 3 in a tournament','podium',1,180],
  ['Expeditioner','Reach the Abyssal Trench','abyss',1,350],['Season Pro','Earn 3,000 career coins','careerCoins',3000,500],
  ['Season Champion','Earn 6,000 career coins','careerCoins',6000,1200],['Big Game','Land a fish over 20 kg','big',20,300],
  ['Monster','Land a fish over 40 kg','big',40,700],['Combo Tide','Catch 3 fish within 90 seconds','combo',3,160],
  ['Patient One','Wait 60 s for one bite, then land it','patient',1,120],['Shopkeeper','Sell 25 fish','sell',25,140],
  ['Market Day','Sell 1,000 coins of fish','sellCoins',1000,350],['Ledger Legend','Complete 25 commissions','quests',25,800],
];
export const COMMISSIONS = QUEST_ROWS.map((q,i)=>({ id:i, name:q[0], desc:q[1], kind:q[2], target:q[3], reward:q[4] }));

// Every badge states its exact condition and why an angler would brag about it.
const ACH_ROWS = [
  ['First Cast','Make your first cast. Every legend starts with a wet line.'],
  ['First Catch','Land your first fish and get it counted in the Day Log.'],
  ['Ten in the Log','Log 10 different species in the codex.'],
  ['Fifty in the Log','Log 50 different species — over half the ledger.'],
  ['Century Club','Land 100 fish in total, kept or released.'],
  ['Rare Find','Catch a Rare (blue) fish or better.'],
  ['Epic Find','Catch an Epic (purple) fish or better.'],
  ['Legendary','Catch a Legend — one hides in every water.'],
  ['Perfect Hook','Hook a fish in the perfect ring window.'],
  ['Golden Hands','Hold golden tension for 20 seconds in total.'],
  ['Tell Reader','Counter 10 surges by leaning the other way.'],
  ['Line Saver','Land 6 fish in a row without a snapped line.'],
  ['Rain Fisher','Catch a fish in the rain, when the bite runs hot.'],
  ['Storm Fisher','Catch a fish in a storm. Nerve, rewarded.'],
  ['Dawn Fisher','Catch a fish before 09:00, in the dawn rise.'],
  ['Dusk Fisher','Catch a fish after 17:00, in the evening rise.'],
  ['Deep Fisher','Catch a deep-band fish from the bottom layer.'],
  ['Surface Fisher','Catch a surface fish off the top of the water.'],
  ['Pond Master','Log 6 Willowmere Pond species.'],
  ['River Master','Log 6 Larkspur River species.'],
  ['Reservoir Master','Log 6 Amber Reservoir species.'],
  ['Estuary Master','Log 6 Mangrove Estuary species.'],
  ['Reef Master','Log 6 Coral Shallows species.'],
  ['Coast Master','Log 6 Storm Coast species through surf and swell.'],
  ['Fjord Master','Log 6 Glacier Fjord species.'],
  ['Abyss Master','Log 6 Abyssal Trench species, lanterns and all.'],
  ['Gear Collector','Own 6 pieces of rods, reels and lines.'],
  ['Bait Collector','Fish with 8 different baits. Match water and depth.'],
  ['Coin Hoarder','Hold 2,000 coins in your purse at once.'],
  ['Big Spender','Own 12 pieces of tackle. The shop knows your name.'],
  ['Tournament Winner','Beat all 7 rival anglers in a Tournament.'],
  ['Expedition Complete','Surface from a Deep Expedition with a Trench catch aboard.'],
  ['Zen Master','Catch 5 fish in Daily Zen. No clock, no rivals.'],
  ['Release Artist','Release 5 fish for codex credit and karma.'],
  ['Heavy Haul','Land a single fish of 30 kg or more.'],
  ['Tideledger','Log all 88 species. The ledger is complete.'],
];
export const ACHIEVEMENTS = ACH_ROWS.map((row,i)=>({ id:i, name:row[0], desc:row[1] }));

// Deep Expedition: 8 depth bands, one per water, one oxygen tank for the whole descent.
// Deeper bands pay a haul multiplier, but pressure tightens the safe tension limit and
// every cast, fight and descent burns oxygen. Surface to bank the haul; run dry and it is lost.
export const EXPEDITION_BANDS = [
  { band:0, depthM:4, pressure:1.0, castOxygen:2, descendOxygen:0, haulBonus:1.00 },
  { band:1, depthM:18, pressure:1.4, castOxygen:2, descendOxygen:5, haulBonus:1.15 },
  { band:2, depthM:35, pressure:1.9, castOxygen:3, descendOxygen:6, haulBonus:1.30 },
  { band:3, depthM:60, pressure:2.6, castOxygen:3, descendOxygen:7, haulBonus:1.45 },
  { band:4, depthM:90, pressure:3.4, castOxygen:4, descendOxygen:8, haulBonus:1.60 },
  { band:5, depthM:130, pressure:4.4, castOxygen:4, descendOxygen:9, haulBonus:1.80 },
  { band:6, depthM:185, pressure:5.6, castOxygen:5, descendOxygen:10, haulBonus:2.00 },
  { band:7, depthM:260, pressure:7.0, castOxygen:6, descendOxygen:12, haulBonus:2.40 },
];

export const DAY_PHASES = [
  { name:'Dawn', from:5, bite:1.3 }, { name:'Morning', from:8, bite:1.05 },
  { name:'Midday', from:11, bite:0.8 }, { name:'Afternoon', from:14, bite:1.0 },
  { name:'Golden Hour', from:17, bite:1.4 }, { name:'Dusk', from:19, bite:1.2 },
];
export function phaseForHour(hour) {
  let phase = DAY_PHASES[0];
  for (const p of DAY_PHASES) if (hour >= p.from) phase = p;
  return phase;
}
