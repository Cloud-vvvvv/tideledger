// The 1152 species of Tideledger. Each row: name, home water (0-11), rarity 0 common..4 legend,
// preferred depth band 0 surface..3 abyss, base weight kg, base price in coins, temperament
// (how it fights), body pattern, body colour, fin colour, and the codex note an angler reads.
export const RARITY_NAMES = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legend'];
export const DEPTH_NAMES = ['Surface', 'Shallows', 'Midwater', 'Deep'];
export const TEMPERAMENTS = ['Calm', 'Darter', 'Bruiser', 'Trickster', 'Surger', 'Diver'];

const ROWS = [
  // 0 Willowmere Pond
  ['Pond Gudgeon',0,0,1,0.3,6,'Calm','plain','#9db38a','#6d8560','Nibbles twice, commits on the third.'],
  ['Mirror Carp',0,1,2,2.4,22,'Bruiser','scales','#c9a86a','#8a6a3d','Scales like loose coins in the sun.'],
  ['Reed Perch',0,0,1,0.6,9,'Darter','stripes','#7fae6e','#3f6b4f','Hunts the reed shadows at dawn.'],
  ['Golden Tench',0,2,2,1.8,46,'Calm','plain','#d9b45b','#9a7a2e','Old pond royalty; never hurries.'],
  ['Mud Catfish',0,1,3,3.6,34,'Diver','plain','#6b6f7a','#42454f','Whiskers read the bottom like braille.'],
  ['Dawn Minnow',0,0,0,0.1,4,'Darter','stripe','#cfd8b8','#8fa37a','A silver flicker before the mist lifts.'],
  ['Willow Pike',0,2,1,4.2,58,'Surger','spots','#5f7d4f','#33482c','Ambushes from the drowned willow roots.'],
  ['Pearl Koi',0,3,1,2.9,140,'Trickster','patches','#f2e8d8','#d98a4b','Escaped a garden years ago. Still smug.'],
  ['Old Mossback',0,4,3,11.5,420,'Bruiser','moss','#5c6e52','#39462f','The pond legend. Moss grows on its back.'],
  ['Copper Roach',0,0,0,0.4,7,'Calm','scales','#c98a5e','#8f5a36','Copper flanks, cheerful appetite.'],
  ['Sedge Bream',0,1,2,1.5,18,'Calm','plain','#a8b39a','#71806a','Schooling bream that graze the sedge beds.'],
  // 1 Larkspur River
  ['River Trout',1,1,1,1.1,26,'Darter','spots','#b98d68','#6e4f36','Reads the current better than you do.'],
  ['Rainbow Runner',1,2,0,1.4,44,'Surger','stripe','#7fb6c9','#d97b8f','Leaps twice before it even feels the hook.'],
  ['Stone Loach',1,0,3,0.2,5,'Calm','mottle','#8a7f6e','#5c5344','Lives under one particular stone.'],
  ['Grayling',1,2,1,0.9,52,'Trickster','fin','#9aa7c9','#5d6b96','Its sail fin catches evening light.'],
  ['Chub King',1,1,2,2.2,30,'Bruiser','scales','#a39a7d','#6f6750','Head like a fist, opinions to match.'],
  ['Barbel',1,2,3,3.8,66,'Diver','plain','#b08a5e','#77572f','Four whiskers, zero patience.'],
  ['Dace Flash',1,0,0,0.3,6,'Darter','plain','#d8dee2','#9aa7ad','Gone before the ripple closes.'],
  ['Salmon Herald',1,3,1,5.6,180,'Surger','spots','#c97f6e','#7d4a3d','First up the falls each season.'],
  ['Ghost Eel',1,3,3,2.7,165,'Trickster','plain','#cfd4d8','#8b939c','Pale as river fog, twice as slippery.'],
  ['Crayfish Thief',1,1,2,0.8,20,'Trickster','mottle','#a66a4f','#6e4230','Not a fish. Steals bait anyway.'],
  ['Larkspur Sturgeon',1,4,3,18.0,520,'Bruiser','plates','#7d8894','#4a545e','Armoured, ancient, unimpressed.'],
  // 2 Amber Reservoir
  ['Reservoir Bass',2,1,1,2.0,36,'Surger','stripe','#6e8f5f','#3d5a34','Hits a lure like it owes money.'],
  ['Sunfish',2,0,0,0.5,10,'Darter','patches','#e0a458','#b06a2e','A coin of summer with fins.'],
  ['Walleye',2,2,2,3.1,72,'Diver','mottle','#b3a06e','#77683d','Eyes built for the amber dusk.'],
  ['Bluegill',2,0,1,0.4,8,'Calm','patches','#7d9fc4','#47648c','Bold for its size. Very bold.'],
  ['Muskie',2,3,1,7.4,210,'Surger','stripes','#8a9a6e','#55663d','The fish of ten thousand casts.'],
  ['Channel Cat',2,1,3,4.6,48,'Diver','plain','#7a8a99','#4c5a66','Follows scent trails across the flats.'],
  ['Crappie',2,1,1,0.7,16,'Calm','spots','#b9c2b0','#7d8a72','Paper mouth, gentle take.'],
  ['Amber Gar',2,2,0,3.3,84,'Trickster','plates','#9a8a5e','#66572f','A living fossil with a beak.'],
  ['Golden Shiner',2,0,0,0.2,5,'Darter','plain','#e6d28a','#b39a4a','Baitfish royalty, briefly.'],
  ['Deep Reservoir Carp',2,2,3,6.8,96,'Bruiser','scales','#b3925e','#7d6236','Sulked on the dam wall for a decade.'],
  ['The Amber Leviathan',2,4,2,22.0,640,'Bruiser','moss','#a87f42','#6b4f24','Sonar operators refuse to discuss it.'],
  // 3 Mangrove Estuary
  ['Mangrove Snapper',3,1,1,1.9,42,'Surger','plain','#c46e5e','#8a4234','Roots are its fortress.'],
  ['Mudskipper',3,0,0,0.2,7,'Trickster','spots','#9a8a72','#665a44','Walks. Judges you from the mud.'],
  ['Tarpon',3,3,0,12.5,260,'Surger','scales','#cfd8dc','#8fa3ab','Silver king; jumps like a thrown axe.'],
  ['Snook',3,2,1,4.4,98,'Darter','stripe','#b8c4a8','#77875f','Black lateral line, ambush artist.'],
  ['Archerfish',3,2,0,0.6,64,'Trickster','stripes','#d8cf9a','#8a7d4a','Spits insects off leaves. Show-off.'],
  ['Estuary Cod',3,1,3,3.9,54,'Bruiser','mottle','#8f7d5e','#5e4f36','Mottled patience in the channel.'],
  ['Pinfish',3,0,1,0.3,6,'Calm','stripes','#cfc9a8','#948c66','Spines up, always.'],
  ['Bonefish',3,2,1,2.6,88,'Darter','plain','#dfe6e8','#a8b8bc','Ghost of the flats, speed of a rumour.'],
  ['Mangrove Jack',3,2,2,5.1,110,'Bruiser','plain','#a85e4f','#6e3628','Dirty fighter around the roots.'],
  ['Giant Trevally',3,3,1,14.0,300,'Surger','plain','#9fb2b8','#63787f','Hunts in packs, fears nothing.'],
  ['Mother of Tides',3,4,2,26.0,780,'Surger','scales','#7fb0a8','#3f6e66','The estuary breathes when she passes.'],
  // 4 Coral Shallows
  ['Clown Wrasse',4,0,1,0.8,38,'Trickster','patches','#e08a4f','#b85a2e','Painted by a cheerful vandal.'],
  ['Parrotfish',4,1,1,2.3,46,'Calm','patches','#5fb8a8','#2e7d6e','Eats coral, makes beaches.'],
  ['Blue Tang',4,2,0,0.9,74,'Darter','plain','#4f7fd9','#2e4f96','A shard of deep blue.'],
  ['Grouper',4,2,3,8.6,150,'Diver','mottle','#9a6e52','#63452f','A boulder that occasionally eats.'],
  ['Moorish Idol',4,2,1,0.5,82,'Trickster','stripes','#f0e6c8','#333333','Banner fin, impossible stripes.'],
  ['Coral Trout',4,2,2,3.4,104,'Surger','spots','#d96e5e','#963d2e','Scarlet spots over the bommies.'],
  ['Triggerfish',4,1,2,1.7,40,'Bruiser','patches','#8a9ab8','#55688c','Locks its spine and dares you.'],
  ['Seahorse',4,3,1,0.1,190,'Calm','plates','#e6c46e','#b3923d','A chess piece that swims upright.'],
  ['Reef Shark Pup',4,3,1,6.2,240,'Surger','plain','#a8b8c4','#6e828f','Small shark, big opinions.'],
  ['Napoleon Wrasse',4,3,2,16.0,340,'Bruiser','mottle','#6ea89a','#3f6e5f','Forehead like a green cliff.'],
  ['The Coral Sovereign',4,4,2,30.0,950,'Bruiser','patches','#e07f9a','#96455e','Every reef fish bows, briefly.'],
  // 5 Storm Coast
  ['Mackerel',5,0,0,0.7,14,'Darter','stripes','#6e9ab8','#3d637f','Tigers of the surface shoal.'],
  ['Sea Bass',5,2,1,3.6,92,'Surger','plain','#b8c8d4','#778f9e','Silver hunter of the surf line.'],
  ['Pollack',5,1,2,2.8,44,'Diver','plain','#8a7a52','#5c4f30','Kelp-bed lurker, bronze flank.'],
  ['Conger Eel',5,2,3,9.4,130,'Diver','plain','#6e6e66','#44443d','A muscle with a grudge.'],
  ['Cod',5,1,2,5.2,68,'Bruiser','mottle','#9aa88a','#637055','Beard, bulk, and cold-water calm.'],
  ['Halibut',5,3,3,19.0,380,'Bruiser','mottle','#8f8474','#5c5344','A door that swims. Both eyes up.'],
  ['Garfish',5,1,0,0.9,30,'Darter','plain','#7fb89a','#476e5a','Green bones, needle beak.'],
  ['Storm Ray',5,3,2,11.0,290,'Trickster','spots','#7d8aa8','#4a5670','Flies underwater through the swell.'],
  ['Bluefin Tuna',5,3,1,28.0,460,'Surger','stripe','#4f6e96','#2e425e','Warm-blooded torpedo. Hold on.'],
  ['Wrasse King',5,1,2,1.6,36,'Trickster','patches','#c46e8a','#8a425e','Changes colour, changes sex, changes mind.'],
  ['The Gale Serpent',5,4,1,34.0,1100,'Surger','scales','#5e8aa8','#33566e','Sailors swear it rides the storm front.'],
  // 6 Glacier Fjord
  ['Arctic Char',6,2,2,2.5,96,'Darter','spots','#c98a7d','#8a5245','Ember spots in ice water.'],
  ['Fjord Cod',6,1,2,4.8,62,'Bruiser','mottle','#a8b39a','#6e7a5f','Slow, cold, enormous patience.'],
  ['Ice Pike',6,2,1,5.9,124,'Surger','spots','#9ab8a8','#5f7d6e','Hunts under the shelf ice.'],
  ['Whitefish',6,0,1,1.2,24,'Calm','plain','#dfe4e2','#a8b2ae','Pale as the light it lives in.'],
  ['Atlantic Salmon',6,3,1,7.8,230,'Surger','spots','#c4a89a','#8a6e5f','Leaps the fjord falls for love.'],
  ['Wolffish',6,2,3,8.9,142,'Bruiser','mottle','#7d7a8a','#4f4c5e','Teeth for crushing urchins. And hooks.'],
  ['Capelin',6,0,0,0.1,4,'Darter','plain','#cfd8ce','#93a393','The fjord runs on these.'],
  ['Greenland Shark',6,3,3,42.0,620,'Diver','plain','#8a9296','#565e62','Older than the harbour. Slower, too.'],
  ['Lumpsucker',6,1,2,1.4,34,'Calm','mottle','#b87d8a','#7d4f5a','A suction cup with fins.'],
  ['Fjord Trout',6,1,1,1.8,40,'Darter','spots','#a89a7d','#6e6245','Sea-run and silver-bright.'],
  ['The Glacier Heart',6,4,3,38.0,1250,'Diver','plates','#bfe0ea','#6ea8bc','A fish the colour of deep ice.'],
  // 7 Abyssal Trench
  ['Lanternfish',7,0,1,0.2,58,'Darter','lights','#4f6e8a','#bfe8ff','Carries its own harbour lights.'],
  ['Viperfish',7,2,3,0.6,170,'Surger','lights','#5e5e7d','#c9f2ff','Teeth longer than its skull.'],
  ['Anglerfish',7,3,3,4.2,390,'Trickster','mottle','#4a4258','#ffe89a','The lure is the least of it.'],
  ['Gulper Eel',7,2,3,2.1,210,'Trickster','plain','#6e5e7d','#453a52','Mostly mouth, entirely unbothered.'],
  ['Oarfish',7,3,2,24.0,540,'Darter','stripe','#d8dee6','#c46e5e','The sea-serpent of every old map.'],
  ['Coelacanth',7,3,3,32.0,720,'Bruiser','scales','#5e7d96','#38526b','Extinct, allegedly. Tell that to it.'],
  ['Hatchetfish',7,0,0,0.1,66,'Calm','lights','#9ab8c9','#e8f7ff','Silver blade, belly of stars.'],
  ['Fangtooth',7,2,3,0.8,230,'Bruiser','mottle','#6e4a3d','#453026','Largest teeth for its size on Earth.'],
  ['Barreleye',7,3,3,0.4,430,'Calm','lights','#7da89a','#d8ffe8','Transparent head, eyes like green barrels.'],
  ['Dragonfish',7,2,3,0.5,260,'Surger','lights','#3d4a6e','#ff9ab8','Red light only it can see.'],
  ['The Tideledger',7,4,3,55.0,2000,'Surger','lights','#2e3d5e','#ffe89a','Every catch ever lost, written on its flank.'],
  // Expansion: 19 further species per water (ids 88-239), original 88 keep their ids.
  // 0 Willowmere Pond (expansion)
  ['Three-spined Stickleback',0,0,0,0.1,5,'Darter','plates','#8aa86e','#c46e4f','Armour first, questions later; builds a nest of weeds.'],
  ['Silver Bream',0,0,1,0.7,8,'Calm','scales','#c2c9b8','#8a9480','Flashes pale when the whole shoal turns as one.'],
  ['Crucian Carp',0,0,3,0.9,10,'Calm','plain','#b89a5e','#7d6236','Survives winters that empty lesser ponds.'],
  ['Pond Loach',0,0,3,0.2,6,'Trickster','mottle','#97855c','#63542c','Weather prophet; rises before a storm breaks.'],
  ['Golden Orfe',0,0,0,0.8,9,'Darter','plain','#e0b84f','#a87d2e','A ribbon of sunlight cruising the surface film.'],
  ['Willow Bleak',0,0,0,0.2,4,'Darter','scales','#d8e2cc','#9ab08a','Skims fallen midges from under the willows.'],
  ['Lily Goby',0,0,1,0.3,7,'Trickster','spots','#7d9a72','#4f6e45','Sits on a lily pad like it owns the deed.'],
  ['Rudd',0,1,0,0.8,16,'Calm','scales','#c9b06e','#c45e4f','Red fins, gold flank, summer in fish form.'],
  ['Green Tench',0,1,3,1.6,24,'Diver','plain','#5e7d4f','#3a5230','Olive shadow rooting in the silt.'],
  ['Ide',0,1,1,1.3,20,'Surger','scales','#b8c4b0','#7d8f72','Strong, bright, and fond of a chase.'],
  ['Weatherfish',0,1,3,0.4,18,'Trickster','mottle','#a89a72','#6e6245','Gulps air and forecasts rain better than almanacs.'],
  ['Painted Carp',0,1,2,2.1,28,'Calm','patches','#e8dcc4','#b85a3d','A garden escapee in festival colours.'],
  ['Alder Perch',0,1,1,0.9,19,'Darter','stripes','#8ab87d','#4f7d45','Holds station where alder roots meet the water.'],
  ['Black Carp',0,2,3,6.5,64,'Bruiser','scales','#4f5548','#2e332a','Crushes snails whole; the pond floor fears it.'],
  ['Butterfly Koi',0,2,0,1.9,56,'Trickster','patches','#f4ead2','#e08a5e','Fins like silk sleeves, manners to match.'],
  ['Moonlit Tench',0,2,2,2.6,60,'Calm','plain','#c9d4c2','#8a9a82','Only feeds when the moon clears the willows.'],
  ['Kingfisher Koi',0,3,1,3.2,155,'Darter','patches','#5e9ab8','#e07d3d','Blue and orange, named for the bird that envies it.'],
  ['Silver Eel Matriarch',0,3,3,4.8,170,'Diver','plain','#c9cfd2','#8a9296','Forty years in the pond, bound for the sea at last.'],
  ['The Willowmere Widow',0,4,2,14.0,475,'Bruiser','moss','#4f6e5a','#d9c46e','Widow of a hundred summers; the reeds bow aside.'],
  // 1 Larkspur River (expansion)
  ['Common Minnow',1,0,1,0.1,5,'Darter','stripe','#b8c4a8','#7d8f6e','A thousand strong and still nervous.'],
  ['Bullhead',1,0,3,0.2,6,'Calm','mottle','#7d7260','#524a3d','All head, hiding under the riffle stones.'],
  ['Sand Goby',1,0,3,0.1,5,'Trickster','spots','#c9bd9e','#94865e','Vanishes into sand between heartbeats.'],
  ['River Bleak',1,0,0,0.2,6,'Darter','scales','#dde6e8','#a3b5ba','Surface silver, gone at a shadow.'],
  ['Riffle Loach',1,0,2,0.2,7,'Calm','mottle','#96876a','#665a42','Clings to gravel where the current runs fastest.'],
  ['Torrent Sculpin',1,0,3,0.3,8,'Bruiser','mottle','#6e7d72','#45524a','Faces upstream and refuses to move.'],
  ['Pale Vendace',1,0,1,0.4,9,'Calm','plain','#e2e8e2','#adb8ac','A relic of colder rivers, pale as spring ice.'],
  ['Alder Dace',1,0,0,0.3,7,'Darter','plain','#c4d2bc','#8a9e7d','Darts for flies beneath the alder shade.'],
  ['Brown Trout',1,1,1,1.2,28,'Trickster','spots','#a87d52','#5e4228','Wary, spotted, and older than it looks.'],
  ['Sea Trout',1,1,1,2.4,38,'Surger','spots','#b8c8cc','#7d9296','Silvered by the sea, homesick for the river.'],
  ['Rapids Roach',1,1,2,0.9,22,'Darter','scales','#c9c2a8','#948c6e','Holds in white water that would tumble others.'],
  ['Nase',1,1,3,1.6,26,'Calm','plain','#aeb8a4','#77826c','Grazes algae off stones with a chisel mouth.'],
  ['Asp',1,1,0,3.1,42,'Surger','scales','#cdd8d2','#93a69a','Predator in cyprinid clothing; hits like a pike.'],
  ['Vimba',1,1,2,1.1,24,'Darter','stripe','#b2bfae','#7a8a72','Nose down in the gravel, tail in the current.'],
  ['Marble Trout',1,2,2,3.4,78,'Trickster','mottle','#8a9484','#59634f','Marbled like river stone, twice as stubborn.'],
  ['Huchen',1,2,2,9.6,96,'Bruiser','spots','#9a7d6a','#66503d','Danube salmon; apex of the deep pools.'],
  ['Sea Lamprey',1,2,3,1.8,58,'Trickster','plain','#7d7a68','#524f40','Ancient mouth, older than trees.'],
  ['The Whitewater King',1,3,0,6.8,205,'Surger','fin','#d9e2e4','#5e8aa8','Rules the falls pool; leaps for the joy of it.'],
  ['Old Man Larkspur',1,4,3,24.0,590,'Bruiser','plates','#6e7d84','#3f4a52','Sturgeon patriarch; the river bends around him.'],
  // 2 Amber Reservoir (expansion)
  ['Fathead Minnow',2,0,1,0.1,5,'Calm','plain','#c9bd8e','#948652','Small, blunt, and unbothered by giants.'],
  ['White Perch',2,0,1,0.6,11,'Darter','stripes','#d4dcd8','#97a8a0','Striped schooler of the open flats.'],
  ['Yellow Perch',2,0,1,0.5,10,'Darter','stripes','#d9b85e','#8a6e2e','Golden bars, red fins, endless appetite.'],
  ['Pumpkinseed',2,0,0,0.4,9,'Trickster','patches','#e09a4f','#4f7d8a','Painted like autumn leaves on water.'],
  ['Rock Bass',2,0,2,0.8,12,'Bruiser','spots','#8a7d5e','#5c5036','Red-eyed tenant of the riprap shore.'],
  ['Emerald Shiner',2,0,0,0.1,5,'Darter','scales','#bfe0c9','#7db894','Green fire in a shoal of thousands.'],
  ['Spottail Shiner',2,0,0,0.1,6,'Darter','spots','#dfe4da','#a8b2a0','One dark spot, a thousand silver bodies.'],
  ['Smallmouth Bass',2,1,2,1.8,44,'Surger','stripes','#9a8a52','#66572e','Bronze fighter of the rocky points.'],
  ['Largemouth Bass',2,1,1,2.6,52,'Surger','stripe','#6e8a52','#42582e','Bucket mouth, ambush manners.'],
  ['Northern Pike',2,1,1,4.9,58,'Surger','spots','#7d9a6e','#4f6b3d','Toothy torpedo of the weed beds.'],
  ['White Crappie',2,1,2,0.9,24,'Calm','stripes','#c9d2c4','#8a9682','Bars instead of spots; same paper mouth.'],
  ['Blue Catfish',2,1,3,7.2,66,'Diver','plain','#6e8aa8','#42566e','Slate-blue giant of the old river channel.'],
  ['Freshwater Drum',2,1,3,3.8,40,'Bruiser','plain','#a89e8a','#6e6450','Drums in the deep; you feel it through the hull.'],
  ['Tiger Muskie',2,2,1,8.4,118,'Surger','stripes','#a8945e','#6b5a2e','Hybrid stripes, pure bad temper.'],
  ['Bowfin',2,2,2,3.6,86,'Bruiser','mottle','#5e7d5a','#3a5236','Breathes air, shrugs off drought, bites first.'],
  ['Alligator Gar',2,2,0,11.5,132,'Trickster','plates','#8a9678','#59634a','Armoured gar with a gator grin.'],
  ['Giant Blue Cat',2,3,3,19.0,245,'Bruiser','plain','#55728f','#33465c','Bigger than the boat that found it, allegedly.'],
  ['Paddlefish',2,3,1,14.5,230,'Calm','plain','#9ab0b8','#63787f','Paddle snout reading electric whispers.'],
  ['The Drowned Bellkeeper',2,4,3,28.0,730,'Diver','moss','#7d6e42','#4a3f22','Keeps the sunken church bell; tolls when hooked.'],
  // 3 Mangrove Estuary (expansion)
  ['Glassfish',3,0,1,0.1,8,'Calm','plain','#dfeef0','#a8c9cc','Transparent; only its eyes give it away.'],
  ['Halfbeak',3,0,0,0.2,9,'Darter','stripe','#c9dcd2','#8aada0','Half a beak, whole attitude at the surface.'],
  ['Grey Mullet',3,0,1,1.1,14,'Calm','scales','#b8c2bc','#7d8a82','Leaps for reasons known only to mullet.'],
  ['Fiddler Crab',3,0,0,0.1,7,'Trickster','patches','#c98a5e','#8a5a36','One claw for waving, one for business.'],
  ['Needlefish',3,0,0,0.6,12,'Darter','plain','#a8c9b8','#6e9482','A green needle skimming the tide line.'],
  ['Bay Anchovy',3,0,0,0.1,6,'Darter','scales','#d8e4e0','#9eb8b0','Silver rain for everything with teeth.'],
  ['Estuary Sardine',3,0,1,0.2,8,'Darter','scales','#cfdde2','#93aeb8','Runs the channel in a single shining ribbon.'],
  ['Ladyfish',3,1,0,1.6,46,'Surger','scales','#c9d6d2','#8aa39a','Poor man tarpon; jumps just as hard.'],
  ['Permit',3,1,1,4.2,72,'Trickster','plain','#b8c9c2','#7d968a','Wary, deep-bodied, and worth the stalk.'],
  ['Pompano',3,1,1,1.8,54,'Darter','plain','#e0d9a8','#b3a86e','Golden forked tail over the sand bars.'],
  ['Red Drum',3,1,2,6.4,84,'Bruiser','spots','#b87d5e','#7d4f36','One spot on the tail; drums at dusk.'],
  ['Spotted Seatrout',3,1,1,2.2,58,'Darter','spots','#aebfae','#748a72','Fangs and speckles in the grass flats.'],
  ['Estuary Flounder',3,1,3,2.8,52,'Trickster','mottle','#9a8a6e','#665a42','Both eyes up, buried to the gills in mud.'],
  ['Tripletail',3,1,0,5.6,78,'Calm','mottle','#8a7d72','#5c5045','Floats like driftwood, strikes like a jack.'],
  ['Cobia',3,2,1,12.0,138,'Surger','stripe','#6e6258','#453d33','Brown shark-shaped shadow under the buoys.'],
  ['Barracuda',3,2,0,7.8,124,'Surger','stripes','#a8b8ae','#6e8272','Grinning torpedo; mind your fingers.'],
  ['Threadfin Salmon',3,2,2,5.4,116,'Darter','fin','#c9b88a','#948052','Whisker threads trail like kite strings.'],
  ['Goliath Grouper',3,3,3,38.0,360,'Bruiser','mottle','#8a7a5e','#5a4c36','A wreck-dwelling mountain that inhales prey.'],
  ['The Rootfather',3,4,3,32.0,870,'Bruiser','moss','#5e6e4f','#39452e','Older than the mangroves; the roots grew around him.'],
  // 4 Coral Shallows (expansion)
  ['Damselfish',4,0,1,0.1,34,'Darter','plain','#5e8ad9','#3d5ea8','Tiny, blue, and ready to fight the reef.'],
  ['Blue Chromis',4,0,0,0.1,36,'Darter','plain','#6eb8e0','#4287b3','A cloud of blue sparks over the coral heads.'],
  ['Cardinalfish',4,0,2,0.2,40,'Calm','stripes','#c96e6e','#8a4242','Big eyes for the reef at night.'],
  ['Reef Blenny',4,0,2,0.1,32,'Trickster','mottle','#b89a72','#7d6645','Pops from its hole, judges, retreats.'],
  ['Anemone Goby',4,0,1,0.1,38,'Calm','stripes','#7dd9c2','#45a88a','Lives rent-free among the stinging tentacles.'],
  ['Cleaner Wrasse',4,0,1,0.1,42,'Trickster','stripe','#5e7dd9','#e0e6f0','Runs a cleaning station; sharks queue politely.'],
  ['Firefish',4,0,2,0.2,44,'Darter','patches','#f0e2c9','#d95e3d','White to ember-red, flicking its dorsal flag.'],
  ['Queen Angelfish',4,1,1,1.4,68,'Calm','patches','#4f7dc9','#e0b84f','Crown spot, sapphire flanks, royal drift.'],
  ['Butterflyfish',4,1,1,0.6,58,'Trickster','stripes','#f2e28a','#3d3d3d','Eye stripe decoy; bites coral polyps daintily.'],
  ['Boxfish',4,1,2,1.1,62,'Calm','spots','#e0c95e','#a88f36','A swimming box that cannot hurry.'],
  ['Pufferfish',4,1,2,0.9,66,'Trickster','spots','#c9b88a','#8a7a52','Inflates into an argument nobody wins.'],
  ['Lionfish',4,1,2,1.2,72,'Diver','stripes','#b85e4f','#f0e0d0','Venomous fans; beautiful, invasive, unbothered.'],
  ['Hawkfish',4,1,2,0.5,54,'Darter','patches','#d98a6e','#96573d','Perches on coral like a tiny hawk.'],
  ['Royal Gramma',4,1,2,0.2,60,'Calm','patches','#8a5ec9','#e0c95e','Half violet, half gold, wholly unbothered.'],
  ['Mandarin Fish',4,2,2,0.2,128,'Trickster','patches','#3d8ad9','#e07d3d','Psychedelic paint job on a thumbnail fish.'],
  ['Leafy Seadragon',4,2,1,0.3,176,'Calm','plates','#c9b85e','#8a7a36','Drifting kelp that happens to be a fish.'],
  ['Harlequin Tuskfish',4,2,2,1.6,118,'Bruiser','stripes','#5eb8c9','#e07d5e','Blue tusks, orange bars, reef bruiser.'],
  ['Reef Manta',4,3,0,48.0,420,'Calm','spots','#4f5e6e','#dfe8ec','A flying carpet circling the cleaning station.'],
  ['The Anemone Empress',4,4,2,36.0,1060,'Bruiser','patches','#e08ab8','#9a4f78','Her tentacle garden spans the whole lagoon.'],
  // 5 Storm Coast (expansion)
  ['Sprat',5,0,0,0.1,9,'Darter','scales','#b8cdd4','#7d97a0','Small silver, endless shoals.'],
  ['Sardine',5,0,0,0.2,10,'Darter','scales','#c9d9de','#8aa6ad','The coast runs on sardine time.'],
  ['Herring',5,0,1,0.4,12,'Darter','plain','#aebfc9','#728a96','Scales shed like loose change.'],
  ['Sand Eel',5,0,2,0.1,11,'Diver','plain','#d9c9a3','#a8946e','Burrows tail-first into clean sand.'],
  ['Rock Goby',5,0,2,0.2,13,'Trickster','mottle','#7d8a72','#525e4a','Tide-pool landlord with a suction belly.'],
  ['Shore Crab',5,0,2,0.3,14,'Bruiser','patches','#8a6e52','#5c4530','Not a fish. Steals bait with both claws.'],
  ['Dab',5,0,3,0.6,16,'Calm','mottle','#b3a284','#7a6c52','Translucent flatfish of the sandy shallows.'],
  ['Whiting',5,1,2,0.9,34,'Darter','plain','#c9d2d4','#8f9ea2','Pale hunter following the sprat shoals.'],
  ['Haddock',5,1,3,2.4,52,'Bruiser','stripe','#9aa8a2','#65736a','Thumbprint spot behind the gill, legend says.'],
  ['Hake',5,1,3,3.2,58,'Diver','plain','#8f9aa8','#5c6875','Night feeder with a mouthful of needles.'],
  ['Ling',5,1,3,6.8,74,'Diver','mottle','#7d7460','#524a3a','Long, bearded, and at home in the wrecks.'],
  ['Red Mullet',5,1,2,0.7,48,'Trickster','stripes','#c97d6e','#8f4f3d','Barbels taste the sand for buried shrimp.'],
  ['John Dory',5,1,1,2.1,66,'Trickster','spots','#c9bd7d','#8a7d45','One huge spot, one very flat fish.'],
  ['Turbot',5,2,3,7.6,142,'Bruiser','mottle','#8a7f6a','#5c5240','King of flatfish, studded like a shield.'],
  ['Monkfish',5,2,3,12.5,168,'Trickster','mottle','#6e6250','#453d2e','Mostly mouth, lure on top, patience below.'],
  ['Stargazer',5,2,3,4.4,126,'Trickster','spots','#7a6e7d','#4f4552','Eyes on top, buried to the grin, faintly electric.'],
  ['Brill',5,2,3,5.2,118,'Calm','mottle','#a89a7a','#72654a','Turbot cousin, smooth-scaled and shy.'],
  ['Ocean Sunfish',5,3,0,52.0,520,'Calm','mottle','#a8b2b8','#6e7a82','A drifting head the size of a door.'],
  ['Old Stormfather',5,4,1,40.0,1230,'Surger','scales','#4a6e84','#2c4554','Every gale on this coast is him turning over.'],
  // 6 Glacier Fjord (expansion)
  ['Polar Cod',6,0,1,0.3,18,'Darter','plain','#c9d4cc','#8fa398','Arctic codlet under the shore ice.'],
  ['Sand Lance',6,0,2,0.1,9,'Diver','plain','#d4cbb0','#9e9070','Dives into gravel when the gulls gather.'],
  ['Arctic Sculpin',6,0,3,0.4,16,'Bruiser','mottle','#7d8a8f','#525e63','Spiny head, cold stare, colder water.'],
  ['Glacier Goby',6,0,2,0.2,20,'Trickster','spots','#a8c9c2','#6e948a','Lives where meltwater clouds the fjord green.'],
  ['Fjord Herring',6,0,0,0.4,14,'Darter','scales','#bcd2da','#7fa0ab','Runs silver under the ice edge.'],
  ['Snowy Blenny',6,0,1,0.1,15,'Calm','plain','#eef2f0','#b8c4c0','White as the snowmelt it hides in.'],
  ['Ice Smelt',6,0,0,0.2,12,'Darter','plain','#d9e8e4','#9ebdb4','Smells of cucumber and cold mornings.'],
  ['Tusk',6,1,3,5.4,76,'Diver','plain','#a89a7d','#6e6248','Deepwater cod with a single chin whisker.'],
  ['Redfish',6,1,3,1.9,68,'Calm','plain','#c95e4f','#8a3628','Scarlet, slow-growing, older than the boat.'],
  ['Long Rough Dab',6,1,3,0.8,38,'Calm','mottle','#b8ab90','#7d7057','Rough scales, smooth manners, deep address.'],
  ['Fourbeard Rockling',6,1,2,0.6,36,'Trickster','mottle','#8a7d68','#5a5040','Four barbels, one for each compass point.'],
  ['Norway Pout',6,1,2,0.5,32,'Darter','plain','#c2cdd2','#87969c','Small cod of the fjord slopes.'],
  ['Blue Whiting',6,1,1,0.7,42,'Darter','plain','#7d9ab8','#4f6b87','Blue-backed shoals over the deep basin.'],
  ['Greenland Halibut',6,2,3,14.0,196,'Bruiser','mottle','#6b7a6f','#424f47','Dark side up, deep side down, both enormous.'],
  ['Blue Ling',6,2,3,8.2,158,'Diver','plain','#5e7d96','#3a5266','Steel-blue ling of the fjord trenches.'],
  ['Arctic Skate',6,2,3,9.8,172,'Trickster','spots','#7a8a94','#4e5c63','A grey kite gliding over black mud.'],
  ['Spotted Wolffish',6,2,3,10.6,184,'Bruiser','spots','#8f8a7a','#5f5a4a','Crushes urchins; regards hooks as insults.'],
  ['Basking Shark',6,3,0,58.0,680,'Calm','plain','#6e7a82','#454f57','Filter-feeding giant, mouth agape, harm to none.'],
  ['She Who Sleeps Under Ice',6,4,3,45.0,1390,'Diver','plates','#a8d4e4','#5e96ab','The fjord ice sings when she dreams.'],
  // 7 Abyssal Trench (expansion)
  ['Bristlemouth',7,0,1,0.1,62,'Darter','lights','#5e7d96','#c9f0ff','Commonest vertebrate on Earth, probably.'],
  ['Snailfish',7,0,3,0.3,70,'Calm','plain','#e8c9d4','#b894a3','Gelatinous, pink, and deeper than any other fish.'],
  ['Cusk Eel',7,0,3,0.5,74,'Diver','plain','#8a7d96','#5a5066','Burrows tail-first into trench mud.'],
  ['Deepsea Smelt',7,0,1,0.2,66,'Darter','lights','#7d9ab8','#d9f4ff','Tubular eyes aimed at the last of the light.'],
  ['Pearleye',7,0,2,0.2,72,'Calm','lights','#9ab8a8','#e8ffd9','Pearl organs glow along its belly.'],
  ['Stoplight Loosejaw',7,1,3,0.4,118,'Trickster','lights','#4a3d5e','#ff6e7d','Red headlight, hinged jaw, nightmare fuel.'],
  ['Black Swallower',7,1,3,0.6,126,'Bruiser','plain','#3d3d4a','#23232e','Swallows prey twice its own length.'],
  ['Tripod Fish',7,1,3,0.8,132,'Calm','fin','#c9c2b0','#8f8672','Stands on stilts, facing the current, waiting.'],
  ['Dumbo Octopus',7,1,3,1.2,148,'Calm','plain','#d9a8b8','#a37284','Ear-fins flapping over the abyssal plain.'],
  ['Glass Squid',7,1,2,0.9,138,'Trickster','plain','#d9eef2','#9ec4cc','Transparent but for its eyes and gut.'],
  ['Vampire Squid',7,1,3,0.7,144,'Trickster','lights','#6e3d52','#c96e8a','Cloak of webbing, eyes like blue lamps.'],
  ['Chimaera',7,1,3,2.4,156,'Diver','plain','#a89ab8','#6e6282','Ghost shark with a whip tail and rabbit teeth.'],
  ['Frilled Shark',7,2,3,6.2,288,'Surger','plain','#6e5e52','#453a30','Living fossil with three hundred trident teeth.'],
  ['Goblin Shark',7,2,3,9.4,318,'Trickster','plain','#d9a8a8','#a37272','Jaw slingshots forward like a trap.'],
  ['Cookiecutter Shark',7,2,2,0.5,246,'Darter','lights','#7d6e5e','#ffedb8','Bites perfect plugs from whales and submarines.'],
  ['Sixgill Shark',7,2,3,38.0,356,'Bruiser','plain','#5e6e62','#3a453e','Six gills, green eyes, older than dinosaurs.'],
  ['Giant Squid',7,3,2,28.0,780,'Surger','spots','#b85e5e','#7d3636','Dinner-plate eyes in the permanent dark.'],
  ['Telescope Fish',7,3,3,0.4,462,'Calm','lights','#8ab8c9','#ffe8b8','Barrel eyes on a body of silver foil.'],
  ['The Ink Below',7,4,3,65.0,2320,'Trickster','lights','#232338','#b8f0ff','It writes the ledger the Tideledger only reads.'],
];

// Second wave (ids 240-479): 30 further species per water, appended after the
// original 240 so existing ids/order are untouched. To keep this file (and the
// dossier built from it) manageable, second-wave species are defined compactly:
// each name below is hand-picked for its water and grouped by rarity (0..4),
// with a hand-set depth digit per species in WAVE2_DEPTHS. Weight and price are
// derived deterministically from a per-water/per-rarity base (scaled to match
// the original rows) times a name-hash factor, so stats vary species to species
// rather than cloning. Temperament, pattern, colours and the codex note are
// likewise hash-derived (pattern honours name keywords like Spotted/Striped;
// notes combine a behaviour line, an angler-lore line and the home habitat, a
// pairing that is unique for every one of the 240). Legends get a fixed
// temperament/pattern per water and tighter stat factors so they stay in line
// with the original legends.
const WAVE2_NAMES = [
  // 0 Willowmere Pond: 10 common, 9 uncommon, 5 rare, 4 epic, 2 legend
  [['Bitterling', 'Sunbleak', 'Topmouth Gudgeon', 'Brook Stickleback', 'Ten-spined Stickleback', 'Spined Loach', 'Dojo Loach', 'Marsh Minnow', 'Duckweed Goby', 'Silt Loach'],
   ['Grass Carp', 'Silver Carp', 'Bighead Carp', 'Black Bullhead', 'Brown Bullhead', 'Golden Rudd', 'Blue Orfe', 'Shubunkin', 'Comet Goldfish'],
   ['Wels Catfish', 'Zander', 'Kohaku Koi', 'Sanke Koi', 'Showa Koi'],
   ['Platinum Ogon Koi', 'Ghost Koi', 'Dragon Carp', 'Moon Koi'],
   ['The First Carp', 'Grandmother Willowmere']],
  // 1 Larkspur River
  [['Spirlin', 'Schneider', 'Ruffe', 'White Bream', 'Blue Bream', 'Zope', "Kessler's Gudgeon", 'Whitefin Gudgeon', 'Brook Lamprey', 'Vairone'],
   ['Burbot', 'Ziege', 'Sabrefish', 'Streber', 'Zingel', 'Schraetzer', 'Danube Ruffe', 'Toxostome', 'Vobla'],
   ['Sterlet', 'Russian Sturgeon', 'Ship Sturgeon', 'Siberian Sturgeon', 'Sakhalin Taimen'],
   ['Mongolian Taimen', 'Lenok', 'Beluga Sturgeon', 'Kaluga'],
   ['Mother of Currents', 'The Ninth Bend']],
  // 2 Amber Reservoir
  [['Black Crappie', 'Redear Sunfish', 'Green Sunfish', 'Warmouth', 'Longear Sunfish', 'Redbreast Sunfish', 'Banded Killifish', 'Blackstripe Topminnow', 'Brook Silverside', 'Gizzard Shad'],
   ['Striped Bass', 'White Bass', 'Yellow Bass', 'Sauger', 'Flathead Catfish', 'Yellow Bullhead', 'Chain Pickerel', 'Longnose Gar', 'American Eel'],
   ['Lake Sturgeon', 'Shovelnose Sturgeon', 'Blue Sucker', 'Smallmouth Buffalo', 'Quillback'],
   ['Arapaima', 'Giant Snakehead', 'Mekong Giant Catfish', 'Siamese Giant Carp'],
   ['The Sunken Orchard King', 'The Reservoir That Breathes']],
  // 3 Mangrove Estuary
  [['Banded Archerfish', 'Spotted Scat', 'Silver Moony', 'Green Chromide', 'Orange Chromide', 'Bumblebee Goby', 'Knight Goby', 'Sailfin Molly', 'Four-eyed Fish', 'Climbing Perch'],
   ['Cubera Snapper', 'Mutton Snapper', 'Yellowtail Snapper', 'Black Drum', 'Sheepshead', 'Lookdown', 'Jack Crevalle', 'Atlantic Croaker', 'Weakfish'],
   ['Asian Arowana', 'Golden Arowana', 'Giant Barb', "Jullien's Golden Carp", 'Super Red Arowana'],
   ['Giant Freshwater Stingray', 'Largetooth Sawfish', 'Bull Shark', 'Speartooth Shark'],
   ['The Tide That Walks', 'She Who Holds the Shore']],
  // 4 Coral Shallows: 8 common, 9 uncommon, 6 rare, 5 epic, 2 legend
  [['Ocellaris Clownfish', 'Green Chromis', 'Yellowtail Damsel', 'Azure Damsel', 'Banggai Cardinalfish', 'Yellow Watchman Goby', 'Neon Goby', 'Sixline Wrasse'],
   ['Flame Angelfish', 'Coral Beauty', 'Emperor Angelfish', 'Regal Angelfish', 'French Angelfish', 'Yellow Tang', 'Purple Tang', 'Powder Blue Tang', 'Sailfin Tang'],
   ['Gem Tang', 'Black Tang', 'Peppermint Angelfish', 'Clarion Angelfish', 'Masked Angelfish', 'Bandit Angelfish'],
   ['Humphead Parrotfish', 'Giant Moray', 'Queensland Grouper', 'Whale Shark', 'Giant Oceanic Manta Ray'],
   ['The Living Atoll', 'King of the Lagoon']],
  // 5 Storm Coast
  [['European Anchovy', 'Pilchard', 'Chub Mackerel', 'Horse Mackerel', 'Bogue', 'Salema', 'Sand Smelt', 'Lesser Weever', 'Common Dragonet', 'Tompot Blenny'],
   ['Plaice', 'Dover Sole', 'Lemon Sole', 'Grey Gurnard', 'Red Gurnard', 'Black Seabream', 'Gilthead Bream', 'Red Porgy', 'White Seabream'],
   ['Opah', 'Yellowfin Tuna', 'Wahoo', 'Mahi-mahi', 'Swordfish'],
   ['Great White Shark', 'Shortfin Mako', 'Thresher Shark', 'Great Hammerhead'],
   ['The Ninth Wave', 'She Who Counts the Wrecks']],
  // 6 Glacier Fjord
  [['Saffron Cod', 'Navaga', 'Arctic Cisco', 'Least Cisco', 'Broad Whitefish', 'Round Whitefish', 'Pygmy Whitefish', 'Inconnu', 'Muksun', 'Baikal Omul'],
   ['Dolly Varden', 'Bull Trout', 'Lake Trout', 'Brook Trout', 'Rainbow Trout', 'Sockeye Salmon', 'Chinook Salmon', 'Coho Salmon', 'Pink Salmon'],
   ['Amur Sturgeon', 'Chinese Sturgeon', 'Yangtze Sturgeon', 'Green Sturgeon', 'White Sturgeon'],
   ['Pacific Sleeper Shark', 'Southern Sleeper Shark', 'Portuguese Dogfish', 'Kitefin Shark'],
   ["The Fjord's Deep Bell", "The Aurora's Shadow"]],
  // 7 Abyssal Trench: 7 common, 7 uncommon, 8 rare, 6 epic, 2 legend
  [['Northern Lanternfish', 'Horned Lanternfish', 'Spotted Lanternfish', 'California Headlightfish', 'Pacific Blackdragon', 'Common Blackdragon', 'Barbeled Dragonfish'],
   ['Humpback Anglerfish', 'Black Seadevil', 'Triplewart Seadevil', 'Footballfish', 'Prickly Dreamer', 'Warty Seadevil', 'Fanfin Seadevil'],
   ['Deepsea Lizardfish', 'Spiderfish', 'Saber-tooth Fish', 'Blackmouth Catshark', 'Demon Catshark', 'Broadnose Sevengill Shark', 'Sharpnose Sevengill Shark', 'Megamouth Shark'],
   ['Colossal Squid', 'Humboldt Squid', 'Dana Octopus Squid', 'Magnapinna Squid', 'Seven-arm Octopus', 'North Pacific Giant Octopus'],
   ['The Last Light', 'He Who Reads the Dark']],
];

// Preferred depth band per second-wave species, flattened in name order above.
const WAVE2_DEPTHS = [
  '1011033013' + '100330011' + '32112' + '1212' + '32',
  '0032213331' + '310333321' + '33332' + '2133' + '23',
  '1112110001' + '112333103' + '33323' + '0132' + '32',
  '0111122001' + '221321121' + '00120' + '3212' + '12',
  '10112212' + '222211111' + '223223' + '13300' + '21',
  '0001110332' + '333222121' + '21002' + '1121' + '02',
  '1211223122' + '123111210' + '33323' + '3333' + '31',
  '0211333' + '3333333' + '33333322' + '323323' + '33',
];

// [base weight kg, base price] per water, by rarity 0..4, matched to the
// original rows' ranges for that water and rarity.
const WAVE2_BASE = [
  [[0.35, 7], [1.3, 24], [3.2, 56], [3.8, 160], [13, 450]],
  [[0.25, 7], [1.7, 30], [5.5, 72], [12, 195], [21, 560]],
  [[0.45, 9], [2.4, 42], [6.5, 100], [14, 235], [25, 690]],
  [[0.35, 10], [3.0, 62], [3.4, 105], [22, 330], [29, 830]],
  [[0.15, 38], [0.9, 56], [0.7, 125], [18, 340], [33, 1010]],
  [[0.35, 12], [2.2, 50], [9, 130], [30, 430], [37, 1170]],
  [[0.7, 15], [3.2, 52], [11, 145], [34, 560], [42, 1320]],
  [[0.25, 66], [0.9, 136], [7, 260], [18, 640], [60, 2160]],
];
const WAVE2_HUES = [95, 150, 42, 162, 192, 212, 202, 258];
const WAVE2_HABITATS = [
  'among the willow roots', 'below the Larkspur falls', 'along the drowned orchard rows',
  'between the mangrove roots', 'over the coral heads', 'in the surf below the cliffs',
  'under the fjord ice', 'in the trench dark',
];
const WAVE2_PATTERNS = [
  ['plain', 'scales', 'spots', 'stripes', 'mottle', 'patches'],
  ['plain', 'scales', 'spots', 'stripes', 'mottle', 'fin'],
  ['plain', 'scales', 'spots', 'stripe', 'mottle', 'patches'],
  ['plain', 'scales', 'spots', 'stripes', 'mottle', 'fin'],
  ['patches', 'stripes', 'spots', 'plain', 'mottle'],
  ['plain', 'stripes', 'mottle', 'spots', 'scales'],
  ['spots', 'plain', 'mottle', 'scales'],
  ['lights', 'lights', 'plain', 'mottle', 'spots'],
];
const WAVE2_LEGEND_TEMP = ['Bruiser', 'Surger', 'Diver', 'Surger', 'Bruiser', 'Surger', 'Diver', 'Trickster'];
const WAVE2_LEGEND_PATTERN = ['moss', 'plates', 'moss', 'scales', 'patches', 'scales', 'plates', 'lights'];

const NOTE_A = [
  'It watches the hook for a long moment before deciding.',
  'Old hands swear it can hear a knot being tied.',
  'It feeds in short, suspicious bursts, then vanishes.',
  'A shadow first, a fish second, a story third.',
  'It circles twice before committing to anything.',
  'Nothing about it hurries except the final lunge.',
  'It keeps to the edges where the light gives up.',
  'Small ripples betray it long before the float moves.',
  'It has outwitted better tackle than yours.',
  'It rises only when the surface goes quiet.',
  'Every scar on it is a lesson somebody paid for.',
  'It fights sideways, as if arguing with the current.',
  'It tastes the bait, considers, and usually approves.',
  'Dawn is when it makes its one mistake.',
  'It holds station like it is guarding a door.',
  'The whole shoal parts when it passes.',
  'It is bolder after rain and slyer by noon.',
  'It mouths the hook gently, then bolts for cover.',
  'Generations of anglers have named it and lost it.',
  'It drifts like weed until the moment it does not.',
  'Its patience is longer than most fishing trips.',
  'It turns broadside to flash a warning.',
  'It feeds where two currents argue.',
  'It is never where the last cast landed.',
  'A flicker, a pause, then the line goes tight.',
  'It knows every snag by first name.',
  'It comes up angry and stays that way.',
  'Quiet water is its favourite disguise.',
  'It samples everything and trusts nothing.',
  'The ledger has a page with its name underlined.',
  'It moves like it is late for somewhere better.',
  'Half the battle is convincing it you are not there.',
  'It saves its strength for the last metre.',
  'It has been caught in stories more often than nets.',
  'It sulks deep, then charges without warning.',
  'Even the herons give it a respectful distance.',
];
const NOTE_B = [
  'mark the spot with a bent reed', 'lower their voices without knowing why',
  'check their knots twice', 'tell the story bigger every winter',
  'leave the best bait for it', 'watch the water a minute longer',
  'swear the line sang', 'keep a spare hook ready',
  'argue about its true size', 'come back at first light',
  'hold their breath on the strike', 'count it a good day just to see it',
  'mend nets it has torn before', 'trade rumours at the dock',
  'save it the last of the bait', 'point it out to newcomers',
  'write its name in pencil, never ink', 'listen for its rise',
  'blame the weather when it wins', 'raise a cup when it is landed',
  'follow its shadow from the bank', 'keep the landing net close',
  'remember exactly where it turned', 'promise to return tomorrow',
];

function hashName(name) {
  let h = 2166136261;
  for (let i = 0; i < name.length; i++) { h ^= name.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function hslHex(h, s, l) {
  h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
  const rgb = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x]
    : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return '#' + rgb.map(v => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('');
}

const ROWS2 = WAVE2_NAMES.flatMap((groups, w) => {
  let k = 0;
  return groups.flatMap((names, rarity) => names.map(name => {
    const kk = k++;
    const depth = +WAVE2_DEPTHS[w][kk];
    const h = hashName(name), h2 = hashName(name + '#2');
    const [baseWeight, basePrice] = WAVE2_BASE[w][rarity];
    const weightFactor = rarity === 4 ? 0.88 + (h % 27) / 100
      : rarity === 3 ? 0.60 + (h % 106) / 100 : 0.55 + (h % 126) / 100;
    const priceFactor = rarity === 4 ? 0.92 + (h2 % 19) / 100 : 0.82 + (h2 % 41) / 100;
    const weight = Math.max(0.1, Math.round(baseWeight * weightFactor * 10) / 10);
    const price = Math.max(1, Math.round(basePrice * priceFactor));
    const temperament = rarity === 4 ? WAVE2_LEGEND_TEMP[w] : TEMPERAMENTS[(h >>> 4) % TEMPERAMENTS.length];
    const lower = name.toLowerCase();
    const pattern = rarity === 4 ? WAVE2_LEGEND_PATTERN[w]
      : lower.includes('spotted') ? 'spots'
      : lower.includes('striped') || lower.includes('banded') ? 'stripes'
      : lower.includes('golden') || lower.includes('gold') || lower.includes('platinum') || lower.includes('silver') ? 'scales'
      : WAVE2_PATTERNS[w][h % WAVE2_PATTERNS[w].length];
    const hue = WAVE2_HUES[w] + (h % 71) - 35;
    const sat = Math.min(92, Math.max(15,
      [34, 44, 56, 68, 76][rarity] + ((h >>> 3) % 13) - 6 + (w === 4 ? 12 : w === 7 ? -8 : 0)));
    const light = (w === 7 ? 30 : 40) + ((h >>> 5) % 20);
    const body = hslHex(hue, sat, light);
    const fin = hslHex(hue + 45 + ((h >>> 7) % 50), Math.min(95, sat + 12), w === 7 ? 76 : Math.max(22, light - 15));
    // NOTE_A index steps by 13 (coprime with 36), so every species in a water
    // gets a different opening line; the habitat phrase separates waters.
    const flourish = rarity === 4 ? ', and the ledger leaves a blank page after it'
      : rarity === 3 ? ', and the codex margin is crowded with warnings' : '';
    const note = `${NOTE_A[(kk * 13 + w * 5) % NOTE_A.length]} Anglers ${NOTE_B[(kk * 7 + w * 3) % NOTE_B.length]} ${WAVE2_HABITATS[w]}${flourish}.`;
    return [name, w, rarity, depth, weight, price, temperament, pattern, body, fin, note];
  }));
});

// Third wave (ids 480-767): 36 further species per water (2 of them legends),
// appended after the existing 480 so existing ids/order are untouched. Built
// the same compact way as the second wave: hand-picked names grouped by
// rarity, a hand-set depth digit per species, and weight/price/temperament/
// pattern/colours/note derived deterministically from the name hash, with
// bases matched to the earlier rows for that water and rarity. Legend and
// epic weight factors are capped tighter than the second wave so no new fish
// outweighs the existing heaviest species (67.2 kg) and fights stay landable.
// Body colours are probed against every colour already in use (earlier waves
// included), so each third-wave species has a body colour unique in the file.
const WAVE3_NAMES = [
  // 0 Willowmere Pond: 12 common, 10 uncommon, 7 rare, 5 epic, 2 legend
  [['Rosy Barb', 'Zebra Danio', 'Cherry Barb', 'Gold Barb', 'White Cloud Minnow', 'Harlequin Rasbora', 'Neon Tetra', 'Guppy', 'Platy', 'Swordtail', 'Black Molly', 'Bronze Corydoras'],
   ['Dwarf Gourami', 'Honey Gourami', 'Pearl Gourami', 'Blue Gourami', 'Siamese Fighting Fish', 'Paradise Fish', 'Freshwater Angelfish', 'Congo Tetra', 'Boeseman\'s Rainbowfish', 'Turquoise Rainbowfish'],
   ['Asagi Koi', 'Bekko Koi', 'Tancho Koi', 'Chagoi Koi', 'Ochiba Koi', 'Goshiki Koi', 'Ginrin Koi'],
   ['Kujaku Koi', 'Doitsu Koi', 'Kumonryu Koi', 'Kikokuryu Koi', 'Hi Utsuri Koi'],
   ['The Lily-Pad King', 'The Pond That Remembers']],
  // 1 Larkspur River: 12/10/7/5/2
  [['Common Dace', 'European Perch', 'Common Roach', 'Common Bream', 'Common Tench', 'Amur Pike', 'European Eel', 'Allis Shad', 'Twaite Shad', 'European Smelt', 'River Lamprey', 'Stone Moroko'],
   ['Volga Pikeperch', 'Balon Ruffe', 'Striped Ruffe', 'European Mudminnow', 'Amur Catfish', 'Siberian Dace', 'Japanese Dace', 'Dark Chub', 'Pale Chub', 'Oikawa'],
   ['Atlantic Sturgeon', 'Adriatic Sturgeon', 'Persian Sturgeon', 'Starry Sturgeon', 'Bastard Sturgeon', 'Dabry\'s Sturgeon', 'Pallid Sturgeon'],
   ['Goonch Catfish', 'Giant Pangasius', 'Freshwater Sawfish', 'Ganges River Shark', 'Irrawaddy River Shark'],
   ['She Who Carries the Flood', 'The King of Two Currents']],
  // 2 Amber Reservoir: 12/10/7/5/2
  [['Red Shiner', 'Sand Shiner', 'Bluntnose Minnow', 'Creek Chub', 'Fallfish', 'White Sucker', 'Northern Hog Sucker', 'Golden Redhorse', 'Silver Redhorse', 'Shorthead Redhorse', 'River Carpsucker', 'Highfin Carpsucker'],
   ['Spotted Bass', 'Shoal Bass', 'Guadalupe Bass', 'Redeye Bass', 'Suwannee Bass', 'Choctaw Bass', 'Alabama Bass', 'Bartram\'s Bass', 'Shadow Bass', 'Roanoke Bass'],
   ['Spotted Gar', 'Shortnose Gar', 'Cuban Gar', 'Tropical Gar', 'Florida Gar', 'Alabama Shad', 'Skipjack Herring'],
   ['Nile Perch', 'Barramundi', 'Murray Cod', 'Golden Mahseer', 'Chinese Paddlefish'],
   ['The King Below the Dam', 'The Reservoir Moon']],
  // 3 Mangrove Estuary: 11 common, 10 uncommon, 8 rare, 5 epic, 2 legend
  [['Mangrove Killifish', 'Mummichog', 'Sheepshead Minnow', 'Gulf Killifish', 'Rainwater Killifish', 'Inland Silverside', 'Atlantic Silverside', 'Tidewater Silverside', 'Striped Mullet', 'White Mullet', 'Mountain Mullet'],
   ['Lane Snapper', 'Schoolmaster Snapper', 'Dog Snapper', 'Mahogany Snapper', 'Hogfish', 'Pigfish', 'White Grunt', 'Bluestriped Grunt', 'French Grunt', 'Sailor\'s Choice'],
   ['Striped Snakehead', 'Blotched Snakehead', 'Emperor Snakehead', 'Rainbow Snakehead', 'Dwarf Snakehead', 'Barca Snakehead', 'Ocellated Snakehead', 'Forest Snakehead'],
   ['Broad Cowtail Stingray', 'Mangrove Whipray', 'Honeycomb Whipray', 'Porcupine Ray', 'Southern Stingray'],
   ['The Estuary\'s Green Heart', 'King of the Mudflats']],
  // 4 Coral Shallows: 9 common, 10 uncommon, 8 rare, 7 epic, 2 legend
  [['Domino Damsel', 'Three-stripe Damsel', 'Blue Devil Damsel', 'Yellowtail Blue Damsel', 'Talbot\'s Damsel', 'Rolland\'s Damsel', 'Springer\'s Damsel', 'Fiji Blue Devil Damsel', 'Sapphire Damsel'],
   ['Naso Tang', 'Blonde Naso Tang', 'Vlamingi Tang', 'Desjardini Sailfin Tang', 'Kole Tang', 'Tomini Tang', 'Chevron Tang', 'Achilles Tang', 'Goldrim Tang', 'Lavender Tang'],
   ['Copperband Butterflyfish', 'Longnose Butterflyfish', 'Raccoon Butterflyfish', 'Auriga Butterflyfish', 'Saddleback Butterflyfish', 'Teardrop Butterflyfish', 'Merten\'s Butterflyfish', 'Klein\'s Butterflyfish'],
   ['Leopard Coral Grouper', 'Malabar Grouper', 'Potato Grouper', 'Blacktip Reef Shark', 'Whitetip Reef Shark', 'Grey Reef Shark', 'Zebra Shark'],
   ['The Reef That Dreams', 'Queen of the Sunken Garden']],
  // 5 Storm Coast: 11 common, 11 uncommon, 7 rare, 5 epic, 2 legend
  [['Atlantic Mackerel', 'Cero Mackerel', 'Atlantic Menhaden', 'Gulf Menhaden', 'Striped Anchovy', 'Silver Anchovy', 'Rough Silverside', 'Scaled Sardine', 'Spanish Sardine', 'Round Sardinella', 'Madeiran Sardinella'],
   ['Bluefish', 'Spanish Mackerel', 'King Mackerel', 'Atlantic Bonito', 'Little Tunny', 'Blackfin Tuna', 'Skipjack Tuna', 'Albacore Tuna', 'Bigeye Tuna', 'Southern Bluefin Tuna', 'Pacific Bluefin Tuna'],
   ['Atlantic Blue Marlin', 'Black Marlin', 'Striped Marlin', 'White Marlin', 'Atlantic Sailfish', 'Longbill Spearfish', 'Shortbill Spearfish'],
   ['Tiger Shark', 'Oceanic Whitetip Shark', 'Blue Shark', 'Porbeagle Shark', 'Salmon Shark'],
   ['The Wreck-King', 'The Storm\'s Own Hound']],
  // 6 Glacier Fjord: 11 common, 10 uncommon, 8 rare, 5 epic, 2 legend
  [['Arctic Alligatorfish', 'Atlantic Hookear Sculpin', 'Twohorn Sculpin', 'Fourhorn Sculpin', 'Shorthorn Sculpin', 'Longhorn Sculpin', 'Arctic Staghorn Sculpin', 'Spatulate Sculpin', 'Belligerent Sculpin', 'Rough Hookear Sculpin', 'Bigeye Sculpin'],
   ['Chum Salmon', 'Masu Salmon', 'Amago Salmon', 'Biwa Salmon', 'Golden Trout', 'Apache Trout', 'Gila Trout', 'Cutthroat Trout', 'Westslope Cutthroat Trout', 'Lahontan Cutthroat Trout'],
   ['Taranets Char', 'Levanidov\'s Char', 'Stone Char', 'Whitespotted Char', 'Southern Dolly Varden', 'Northern Dolly Varden', 'Humpback Whitefish', 'Siberian Whitefish'],
   ['Velvet Belly Lanternshark', 'Great Lanternshark', 'Iceland Catshark', 'Mouse Catshark', 'Nursehound'],
   ['The Ice That Breathes', 'King of the Long Night']],
  // 7 Abyssal Trench: 8 common, 8 uncommon, 10 rare, 8 epic, 2 legend
  [['Jewel Lanternfish', 'Warming\'s Lanternfish', 'Kroyer\'s Lanternfish', 'Moonlight Lanternfish', 'Slender Lanternfish', 'Spiny Lanternfish', 'Diogenes Lanternfish', 'Bolin\'s Lanternfish'],
   ['Blacktail Seadevil', 'Spiny Seadevil', 'Murray\'s Abyssal Seadevil', 'Trapjaw Anglerfish', 'Regan\'s Seadevil', 'Johnson\'s Abyssal Seadevil', 'Leftvent Seadevil', 'Wolftrap Anglerfish'],
   ['Rabbitfish', 'Deepwater Chimaera', 'Pale Chimaera', 'Silver Chimaera', 'Cockfish', 'Dark Ghostshark', 'Giant Chimaera', 'Pointynose Blue Chimaera', 'Black Ghostshark', 'Brown Chimaera'],
   ['Bigfin Squid', 'Glass Octopus', 'Flapjack Octopus', 'Umbrella Octopus', 'Telescope Octopus', 'Blanket Octopus', 'Mimic Octopus', 'Wonderpus Octopus'],
   ['She Who Swallowed the Sun', 'The Abyss Remembers']],
];

// Preferred depth band per third-wave species, flattened in name order above.
const WAVE3_DEPTHS = [
  '101110111011' + '1112111011' + '0110110' + '10110' + '32',
  '111221300332' + '2332311110' + '3333333' + '32222' + '23',
  '001112222222' + '1211112111' + '0010010' + '21212' + '32',
  '00000000011' + '1122122222' + '11112111' + '32223' + '12',
  '101111011' + '1111111111' + '11111111' + '2331112' + '21',
  '00100010001' + '00000101211' + '0001011' + '11121' + '01',
  '33333233323' + '1111111111' + '22222112' + '33333' + '31',
  '22222222' + '33333333' + '3333333333' + '33332333' + '33',
];

// [base weight kg, base price] per water, by rarity 0..4, matched to the
// earlier rows' ranges for that water and rarity.
const WAVE3_BASE = [
  [[0.3, 7], [1.2, 22], [2.8, 54], [3.6, 165], [13.5, 470]],
  [[0.3, 7], [1.6, 32], [6.0, 78], [11, 205], [22, 575]],
  [[0.5, 9], [2.2, 44], [5.5, 95], [15, 250], [26, 705]],
  [[0.3, 10], [2.8, 60], [3.2, 110], [24, 345], [30, 850]],
  [[0.15, 36], [1.0, 58], [0.8, 120], [20, 355], [34, 1030]],
  [[0.4, 12], [3.5, 55], [14, 150], [32, 445], [38, 1190]],
  [[0.5, 16], [2.8, 50], [4.5, 130], [12, 520], [43, 1340]],
  [[0.25, 64], [0.8, 140], [3.5, 270], [16, 660], [58, 2180]],
];

const NOTE3_A = [
  'It keeps a ledger of every bait it has refused.',
  'The first tug is a question, not a promise.',
  'It shadows the float like a small, patient moon.',
  'Old scars map the seasons it has survived.',
  'It feeds best when nobody is watching the water.',
  'A slow turn, a bright flank, then nothing.',
  'It knows the difference between food and theatre.',
  'Its rise leaves rings that outlast the cast.',
  'It holds where the light bends and breaks.',
  'It is quickest in the second before you blink.',
  'Every angler here has a theory about it.',
  'It mouths the hook as if reading braille.',
  'The water goes strangely quiet around it.',
  'It darts, stalls, and darts again for spite.',
  'It has bent more hooks than the dock has nails.',
  'It drifts downstream pretending to be debris.',
  'Its shadow arrives before it does.',
  'It saves one last surge for the net.',
  'It circles the bait like a judge circling a verdict.',
  'It is boldest in water the colour of tea.',
  'A flick of tail, and the shoal rearranges itself.',
  'It watches from cover with one bright eye.',
  'It takes the bait only on its own terms.',
  'The line hums a low note when it turns.',
  'It has outlived three landing nets and counting.',
  'It rises at dusk like a rumour becoming true.',
  'It fights in spirals, never in straight lines.',
  'Its patience would shame a heron.',
  'It samples the current before trusting it.',
  'It vanishes into glare at the worst moment.',
  'It carries the smell of deep water with it.',
  'The float dips, hesitates, then commits.',
  'It is a regular here, and it knows it.',
  'It keeps to the seam between shadow and sun.',
  'One glimpse is usually all it allows.',
  'It leaves the hook polished and empty.',
];
const NOTE3_B = [
  'lower their rods and wait', 'check the drag one more time',
  'save their best cast for it', 'tell the tale with wider arms each year',
  'mark the bank with a white stone', 'keep the net folded until the last second',
  'argue over the right bait', 'return before the mist lifts',
  'hold the line slack and hope', 'count the rings it leaves',
  'swear it looked back at them', 'mend the line it frayed',
  'trade sightings like currency', 'watch the shadow, not the float',
  'keep a spare leader ready', 'name the spot after it in pencil',
  'listen for the first splash', 'blame their knots when it escapes',
  'raise a quiet cheer when it lands', 'follow its wake from the bank',
  'guard the secret of its lie', 'promise it a rematch tomorrow',
  'measure it against their forearm', 'write the date in the ledger margin',
];

const usedBodyColours = new Set([...ROWS, ...ROWS2].map(r => r[8]));
const ROWS3 = WAVE3_NAMES.flatMap((groups, w) => {
  let k = 0;
  return groups.flatMap((names, rarity) => names.map(name => {
    const kk = k++;
    const depth = +WAVE3_DEPTHS[w][kk];
    const h = hashName(name), h2 = hashName(name + '#3');
    const [baseWeight, basePrice] = WAVE3_BASE[w][rarity];
    const weightFactor = rarity === 4 ? 0.85 + (h % 21) / 100
      : rarity === 3 ? 0.55 + (h % 91) / 100 : 0.55 + (h % 126) / 100;
    const priceFactor = rarity === 4 ? 0.90 + (h2 % 16) / 100 : 0.82 + (h2 % 41) / 100;
    const weight = Math.min(65, Math.max(0.1, Math.round(baseWeight * weightFactor * 10) / 10));
    const price = Math.max(1, Math.round(basePrice * priceFactor));
    const temperament = rarity === 4 ? WAVE2_LEGEND_TEMP[w] : TEMPERAMENTS[(h >>> 4) % TEMPERAMENTS.length];
    const lower = name.toLowerCase();
    const pattern = rarity === 4 ? WAVE2_LEGEND_PATTERN[w]
      : lower.includes('spotted') ? 'spots'
      : lower.includes('striped') || lower.includes('banded') ? 'stripes'
      : lower.includes('koi') ? 'patches'
      : lower.includes('golden') || lower.includes('gold') || lower.includes('silver') ? 'scales'
      : WAVE2_PATTERNS[w][h % WAVE2_PATTERNS[w].length];
    const hue = WAVE2_HUES[w] + (h % 71) - 35;
    const sat = Math.min(92, Math.max(15,
      [34, 44, 56, 68, 76][rarity] + ((h >>> 3) % 13) - 6 + (w === 4 ? 12 : w === 7 ? -8 : 0)));
    const light = (w === 7 ? 30 : 40) + ((h >>> 5) % 20);
    // Probe hue/lightness until the body colour is new to the whole file.
    let body = hslHex(hue, sat, light);
    for (let probe = 1; usedBodyColours.has(body); probe++) {
      body = hslHex(hue + probe * 7, sat, Math.min(68, Math.max(18, light + (probe % 5) - 2)));
    }
    usedBodyColours.add(body);
    const fin = hslHex(hue + 45 + ((h >>> 7) % 50), Math.min(95, sat + 12), w === 7 ? 76 : Math.max(22, light - 15));
    // NOTE3_A index is a permutation of the 36 slots in a water and NOTE3_B
    // separates waters, so every third-wave note pairing is unique; the
    // wording differs from the second wave's notes, so none collide with those.
    const flourish = rarity === 4 ? ', and the ledger leaves a blank page after it'
      : rarity === 3 ? ', and the codex margin is crowded with warnings' : '';
    const note = `${NOTE3_A[(kk * 5) % NOTE3_A.length]} Anglers ${NOTE3_B[(kk * 7 + w * 5) % NOTE3_B.length]} ${WAVE2_HABITATS[w]}${flourish}.`;
    return [name, w, rarity, depth, weight, price, temperament, pattern, body, fin, note];
  }));
});

// Fourth wave (ids 768-1151): the four new waters (8 Moonpool Cenote,
// 9 Sargasso Drift, 10 Ember Vent Field, 11 The Ninth Sea), 96 species each
// with 6 legends, appended after the existing 768 so old ids/order/traits are
// untouched. Built the same compact way as waves 2-3: hand-picked names
// grouped by rarity, a hand-set depth digit per species, deterministic
// hash-derived weight/price/temperament/pattern/colours/note. Bases continue
// the price gradient past the Abyssal Trench; weights are capped at 64 kg so
// the heaviest legend in the ledger stays the Trench's 67.2 kg Last Light and
// top tackle plus charms can still land every new legend. Body AND fin
// colours are probed against every colour already in use, so each fourth-wave
// species is colour-unique in the file. NOTE4_A (32) steps by 5 and NOTE4_B
// (24) by 7, a combined period of 96, so every note pairing in a water is
// unique; the habitat phrase separates the four waters.
const WAVE4_NAMES = [
  // 8 Moonpool Cenote: 28/26/22/14/6
  [['Mexican Tetra', 'Cave Molly', 'Yucatan Gambusia', 'Southern Cavefish', 'Northern Cavefish', 'Spring Cavefish', 'Ozark Cavefish', 'Alabama Cavefish', 'Cuban Cusk-eel', 'Cuban Blind Brotula', 'Mexican Blind Brotula', 'Yucatan Blind Eel', 'Mayan Cichlid', 'Firemouth Cichlid', 'Convict Cichlid', 'Texas Cichlid', 'Jack Dempsey Cichlid', 'Jaguar Cichlid', 'Wolf Cichlid', 'Pachon Cave Tetra', 'Tinaja Cave Tetra', 'Chica Cave Tetra', 'Molino Cave Tetra', 'Subterraneo Cave Tetra', 'Blind Swamp Eel', 'Blind Cave Loach', 'Golden Cave Barb', 'Cenote Goby'],
   ['Sulphur Molly', 'Wide-mouth Gambusia', 'Eyeless Golden-Line Fish', 'Horned Golden-Line Fish', 'Dianchi Golden-Line Fish', 'Namib Cave Catfish', 'Kerala Cave Catfish', 'Krone Cave Catfish', 'Cave Armoured Catfish', 'Sao Vicente Cave Catfish', 'Copionodon Cave Catfish', 'Glaphyropoma Cave Catfish', 'Itacarambi Cave Catfish', 'Moonpool Knifefish', 'Guatemalan Pale Catfish', 'Khasia Cave Eel', 'Congo Cave Spiny Eel', 'Iran Cave Barb', 'Blind Cave Garra', 'Triplophysa Cave Loach', 'Oreonectes Cave Loach', 'Xiuren Cave Catfish', 'Stygian Tetra', 'Bahamian Cave Brotula', 'Galapagos Cave Brotula', 'Moonpool Goby'],
   ['Cenote Pearl Tetra', 'Moonmilk Cavefish', 'Stalactite Goby', 'Echo Cave Eel', 'Blind Albino Tetra', 'Pink Cave Tetra', 'Crystal Cave Barb', 'Cave Arowana', 'Moonpool Cichlid', 'Cenote Jack', 'Limestone Catfish', 'Aquifer Loach', 'Sinkhole Molly', 'Underground River Tetra', 'Moonpool Gourami', 'Ghost Cave Knifefish', 'Cenote Stingray', 'Moonpool Ray', 'Cathedral Cavefish', 'Bell Chamber Tetra', 'Drowned Stair Goby', 'Moonpool Silver Tetra'],
   ['Giant Cave Catfish', 'Giant Blind Cave Eel', 'Moonpool Arapaima', 'Cenote Giant Cichlid', 'Albino Cave Sturgeon', 'Crystal Cave Gar', 'Moonmilk Giant Loach', 'Aquifer Giant Barb', 'Cathedral Cave Eel', 'Echo Chamber Catfish', 'Subterranean Giant Tetra', 'Limestone Giant Goby', 'Blind Cave Arowana', 'Moonpool Giant Ray'],
   ['She Who Drinks the Moon', 'The Cenote Heart', 'The Blind Moon', 'Keeper of the Drowned Bell', 'The Moonpool Sovereign', 'The First Darkness']],
  // 9 Sargasso Drift: 26/26/24/14/6
  [['Atlantic Flying Fish', 'California Flying Fish', 'Tropical Two-wing Flying Fish', 'Bandwing Flying Fish', 'Sailfin Flying Fish', 'Mirrorwing Flying Fish', 'Fourwing Flying Fish', 'Oceanic Two-wing Flying Fish', 'Balao Halfbeak', 'Ballyhoo Halfbeak', 'Hardhead Halfbeak', 'Longfin Halfbeak', 'Houndfish', 'Keeltail Needlefish', 'Redfin Needlefish', 'Flat Needlefish', 'Pacific Saury', 'Atlantic Saury', 'Sargassum Pipefish', 'Sargassum Fish', 'Planehead Filefish', 'Fringed Filefish', 'Orange Filefish', 'Pygmy Filefish', 'Slender Filefish', 'Unicorn Filefish'],
   ['Bullet Tuna', 'Frigate Tuna', 'Kawakawa', 'Plain Bonito', 'Striped Bonito', 'Oriental Bonito', 'Australian Bonito', 'Leaping Bonito', 'Pacific Bonito', 'Blue Mackerel', 'Serra Spanish Mackerel', 'Pompano Dolphinfish', 'Louvar', 'Escolar', 'Oilfish', 'Snake Mackerel', 'Black Snake Mackerel', 'Gemfish', 'Frostfish', 'Silver Gemfish', 'Roudi Escolar', 'Royal Escolar', 'Atlantic Cutlassfish', 'Largehead Hairtail', 'Silver Scabbardfish', 'Black Scabbardfish'],
   ['Bumphead Sunfish', 'Slender Sunfish', 'Sharptail Mola', 'Hoodwinker Sunfish', 'Longnose Lancetfish', 'Shortnose Lancetfish', 'King of Herrings', 'Dealfish', 'Tapertail Ribbonfish', 'Polka-dot Ribbonfish', 'Scalloped Ribbonfish', 'Red Bandfish', 'Streamer Fish', 'Unicorn Crestfish', 'Tapertail Crestfish', 'Tube-eye Fish', 'Redmouth Whalefish', 'Flabby Whalefish', 'Velvet Whalefish', 'Gibberfish', 'Sailfin Fanfish', 'Bigeye Ridgehead', 'Tapetail Fish', 'Bignose Fish'],
   ['Giant Devil Ray', 'Chilean Devil Ray', 'Spinetail Devil Ray', 'Reef Manta Ray', 'Dogtooth Tuna', 'Smalleye Opah', 'Southern Opah', 'Pelagic Thresher Shark', 'Bigeye Thresher Shark', 'Sargasso Giant Filefish', 'Drift Raft Giant Ray', 'Golden Sargasso Sunfish', 'Weedline Giant Bonito', 'Open Ocean Giant Lancetfish'],
   ['The Raft That Sails Itself', 'Mother of the Drift', 'The Sargasso Sovereign', 'She Who Weaves the Weed', 'The Drifting Island', 'The Golden Raft King']],
  // 10 Ember Vent Field: 24/25/25/16/6
  [['Roughhead Grenadier', 'Roundnose Grenadier', 'Softhead Grenadier', 'Abyssal Grenadier', 'Giant Grenadier', 'Pacific Grenadier', 'Popeye Grenadier', 'Onion-eye Grenadier', 'Bigeye Grenadier', 'Longfin Grenadier', 'Serrulate Grenadier', 'Filamented Grenadier', 'Vent Eelpout', 'Vent Fish', 'Abyssal Eelpout', 'Deepsea Eelpout', 'Black Eelpout', 'Pale Eelpout', 'Vent Brotula', 'Deepsea Brotula', 'Abyssal Brotula', 'Vent Cusk-eel', 'Abyssal Cusk-eel', 'Deepsea Cusk-eel'],
   ['Marbled Snailfish', 'Hadal Snailfish', 'Mariana Snailfish', 'Ethereal Snailfish', 'Pink Snailfish', 'Black Snailfish', 'Gelatinous Snailfish', 'Vent Snailfish', 'Abyssal Snailfish', 'Deepsea Snailfish', 'Baird\'s Slickhead', 'Bluntsnout Slickhead', 'Large-scale Slickhead', 'Abyssal Halosaur', 'Deepsea Halosaur', 'Spiny Halosaur', 'Deepsea Spiny Eel', 'Abyssal Spiny Eel', 'Deepsea Sole', 'Abyssal Sole', 'Vent Sole', 'Deepsea Tripod Fish', 'Abyssal Tripod Fish', 'Vent Tripod Fish', 'Blackfin Tripod Fish'],
   ['Birdbeak Dogfish', 'Roughskin Dogfish', 'Shortspine Spurdog', 'Longnose Spurdog', 'Ghost Catshark', 'White Ghost Catshark', 'Broadfin Shark', 'Lined Lanternshark', 'Roughskin Lanternshark', 'Dwarf Lanternshark', 'Pygmy Shark', 'Smalleye Pygmy Shark', 'Spined Pygmy Shark', 'Taillight Shark', 'Pocket Shark', 'American Pocket Shark', 'Roughskin Spurdog', 'Gulper Shark', 'Leafscale Gulper Shark', 'Dumb Gulper Shark', 'Blackfin Gulper Shark', 'Little Gulper Shark', 'Lowfin Gulper Shark', 'Ember Vent Shark', 'Black Smoker Shark'],
   ['Giant Vent Eelpout', 'Ember Giant Grenadier', 'Black Smoker Giant Brotula', 'Vent Giant Snailfish', 'Abyssal Giant Cusk-eel', 'Magma Giant Eel', 'Hydrothermal Giant Ray', 'Vent Field Giant Shark', 'Ember Giant Slickhead', 'Sulphur Giant Halosaur', 'Chimney Giant Tripod Fish', 'Vent Giant Sole', 'Deep Vent Giant Catshark', 'Ember Giant Lanternshark', 'Smoker Giant Grenadier', 'Caldera Giant Eelpout'],
   ['The Ember Heart', 'Mother of Black Smokers', 'The Vent Sovereign', 'The First Flame Below', 'Keeper of the Chimneys', 'The Magma King']],
  // 11 The Ninth Sea: 22/24/26/18/6
  [['Pygmy Seahorse', 'Bargibant\'s Pygmy Seahorse', 'Denise\'s Pygmy Seahorse', 'Pontoh\'s Pygmy Seahorse', 'Satomi\'s Pygmy Seahorse', 'Coleman\'s Pygmy Seahorse', 'Severn\'s Pygmy Seahorse', 'Walea Pygmy Seahorse', 'Japanese Pygmy Seahorse', 'Big-belly Seahorse', 'Pot-bellied Seahorse', 'Lined Seahorse', 'Longsnout Seahorse', 'Slender Seahorse', 'Dwarf Seahorse', 'Tiger Tail Seahorse', 'Zebra Seahorse', 'Hedgehog Seahorse', 'Giraffe Seahorse', 'Knysna Seahorse', 'West Australian Seahorse', 'Short-snouted Seahorse'],
   ['Alligator Pipefish', 'Banded Pipefish', 'Broadnosed Pipefish', 'Double-ended Pipefish', 'Robust Ghost Pipefish', 'Ornate Ghost Pipefish', 'Halimeda Ghost Pipefish', 'Roughsnout Ghost Pipefish', 'Delicate Ghost Pipefish', 'Blue-finned Ghost Pipefish', 'Mandarin Dragonet', 'Spotted Mandarin Dragonet', 'Red Scooter Dragonet', 'Ocellated Dragonet', 'Fingered Dragonet', 'Lancer Dragonet', 'Blue Dragonet', 'Starry Dragonet', 'Painted Dragonet', 'Reticulated Dragonet', 'Southern Dragonet', 'Western Dragonet', 'Northern Dragonet', 'Hairy Frogfish'],
   ['Painted Frogfish', 'Giant Frogfish', 'Clown Frogfish', 'Warty Frogfish', 'Psychedelic Frogfish', 'Striated Frogfish', 'Bandfin Frogfish', 'Shaggy Frogfish', 'Spotfin Frogfish', 'Golden Seadragon', 'Weedy Seadragon', 'Ruby Seadragon', 'Ribbon Eel', 'Blue Ribbon Eel', 'Black Ribbon Eel', 'White Ribbon Eel', 'Leaf Scorpionfish', 'Devil Scorpionfish', 'Reef Stonefish', 'Estuarine Stonefish', 'Indian Stonefish', 'Bearded Ghoul', 'Demon Stinger', 'Northern Stargazer', 'Southern Stargazer', 'Whitemargin Stargazer'],
   ['Giant Leafy Seadragon', 'Golden Ribbon Eel', 'Starfall Stonefish', 'Ledger Giant Frogfish', 'Ninth Sea Giant Dragonet', 'Pearl Giant Pipefish', 'Moonlit Giant Seahorse', 'Abyssal Ribbon Eel', 'Crystal Stargazer', 'Opal Scorpionfish', 'Sapphire Seadragon', 'Emerald Seadragon', 'Diamond Dragonet', 'Platinum Frogfish', 'Obsidian Stonefish', 'Aurora Ribbon Eel', 'Celestial Dragonet', 'Eternal Seahorse'],
   ['She Who Writes the Ledger', 'The Last Page', 'Keeper of the Ninth Tide', 'The Starfall King', 'Mother of All Waters', 'The Ninth Sovereign']],
];
const WAVE4_DEPTHS = [
  '0233123123023312312302331231' + '33123123023312312302331231' + '3312312302331231230233' + '23023312312302' + '312302',
  '01200130120120013012012001' + '01200130120120013012012001' + '012001301201200130120120' + '12012001301201' + '301201',
  '123333023333312333331233' + '3312333302333331233333123' + '3331233330233333123333312' + '3333123333023333' + '023333',
  '1231230230123123023012' + '023012312302301231230230' + '23023012312302301231230230' + '230230123123023012' + '023012',
];
// [base weight kg, base price] per new water, by rarity 0..4.
const WAVE4_BASE = [
  [[0.3, 80], [1.4, 170], [3.5, 340], [14, 810], [34, 2700]],   // 8 cenote
  [[0.4, 90], [3.8, 190], [10, 375], [30, 880], [42, 2900]],    // 9 sargasso
  [[0.8, 92], [2.5, 190], [8, 390], [26, 920], [48, 2950]],     // 10 vent field
  [[0.2, 100], [0.9, 210], [3.5, 420], [18, 990], [52, 3150]], // 11 ninth sea
];
const WAVE4_HUES = [190, 45, 18, 275];
const WAVE4_HABITATS = [
  'under the moonpool shaft', 'along the golden weed line',
  'between the black smoker chimneys', 'where the ninth tide turns',
];
const WAVE4_PATTERNS = [
  ['plain', 'mottle', 'spots', 'scales', 'patches'],
  ['stripes', 'spots', 'mottle', 'plain', 'patches'],
  ['lights', 'mottle', 'plain', 'spots', 'plates'],
  ['patches', 'stripes', 'spots', 'fin', 'scales'],
];
const WAVE4_LEGEND_TEMP = ['Trickster', 'Surger', 'Bruiser', 'Trickster'];
const WAVE4_LEGEND_PATTERN = ['plain', 'scales', 'lights', 'patches'];
const NOTE4_A = [
  'It has never seen the sun and does not miss it.',
  'The first sign is the water changing its mind.',
  'It feeds where the map gives up and guesses.',
  'Old anglers lower their voices before naming it.',
  'It circles the bait like a moon around a planet.',
  'Nothing here is in a hurry except the strike.',
  'It keeps to water the colour of bottled dusk.',
  'A slow shadow, then the line remembers weight.',
  'It has refused better baits than yours, politely.',
  'It rises only when the surface forgets itself.',
  'Every mark on it reads like a ledger entry.',
  'It fights in long, patient spirals.',
  'It tastes first, judges second, commits third.',
  'The best hour for it is the one nobody keeps.',
  'It holds station as if guarding a locked door.',
  'Smaller fish make room without being asked.',
  'It is boldest when the weather turns strange.',
  'It mouths the hook, then bolts for the deep.',
  'Three generations have named it and lost it.',
  'It drifts like a rumour until the moment it does not.',
  'Its patience outlasts most fishing trips.',
  'It turns broadside and flashes a warning.',
  'It feeds where two currents settle an argument.',
  'It is never twice in the same shadow.',
  'A flicker, a pause, then everything tightens.',
  'It knows every snag and chimney by name.',
  'It comes up angry and stays that way.',
  'Quiet water is its favourite disguise.',
  'It samples everything and trusts nothing.',
  'The codex margin beside it is crowded.',
  'It moves like it is late for somewhere better.',
  'Half the battle is being believed by it.',
];
const NOTE4_B = [
  'mark the spot and say nothing', 'check their knots in silence',
  'save their finest bait for it', 'tell it bigger every winter',
  'leave an offering of good bait', 'watch the water one minute more',
  'swear the line hummed', 'keep a spare hook ready',
  'argue about its true weight', 'come back before first light',
  'hold their breath on the strike', 'count a sighting a good day',
  'mend what it tore last season', 'trade rumours at the dock',
  'save it the last of the bait', 'point it out to newcomers',
  'write its name in pencil only', 'listen for its rise',
  'blame the weather when it wins', 'raise a cup when it lands',
  'follow its shadow from the bank', 'keep the landing net close',
  'remember exactly where it turned', 'promise it a rematch',
];
const usedFinColours = new Set([...ROWS, ...ROWS2, ...ROWS3].map(r => r[9]));
const ROWS4 = WAVE4_NAMES.flatMap((groups, wi) => {
  const w = wi + 8;
  let k = 0;
  return groups.flatMap((names, rarity) => names.map(name => {
    const kk = k++;
    const depth = +WAVE4_DEPTHS[wi][kk];
    const h = hashName(name), h2 = hashName(name + '#4');
    const [baseWeight, basePrice] = WAVE4_BASE[wi][rarity];
    const weightFactor = rarity === 4 ? 0.85 + (h % 21) / 100
      : rarity === 3 ? 0.55 + (h % 91) / 100 : 0.55 + (h % 126) / 100;
    const priceFactor = rarity === 4 ? 0.90 + (h2 % 16) / 100 : 0.82 + (h2 % 41) / 100;
    const weight = Math.min(64, Math.max(0.1, Math.round(baseWeight * weightFactor * 10) / 10));
    const price = Math.max(1, Math.round(basePrice * priceFactor));
    const temperament = rarity === 4 ? WAVE4_LEGEND_TEMP[wi] : TEMPERAMENTS[(h >>> 4) % TEMPERAMENTS.length];
    const lower = name.toLowerCase();
    const pattern = rarity === 4 ? WAVE4_LEGEND_PATTERN[wi]
      : lower.includes('spotted') ? 'spots'
      : lower.includes('striped') || lower.includes('banded') || lower.includes('lined') ? 'stripes'
      : lower.includes('golden') || lower.includes('gold') || lower.includes('silver') || lower.includes('pearl') ? 'scales'
      : WAVE4_PATTERNS[wi][h % WAVE4_PATTERNS[wi].length];
    const hue = WAVE4_HUES[wi] + (h % 71) - 35;
    const sat = Math.min(92, Math.max(12,
      [34, 44, 56, 68, 76][rarity] + ((h >>> 3) % 13) - 6
      + (wi === 0 ? -12 : wi === 2 ? -6 : wi === 3 ? 10 : 4)));
    const light = (wi === 0 ? 48 : wi === 2 ? 32 : 42) + ((h >>> 5) % 20);
    let body = hslHex(hue, sat, light);
    for (let probe = 1; usedBodyColours.has(body); probe++) {
      body = hslHex(hue + probe * 7, sat, Math.min(70, Math.max(16, light + (probe % 5) - 2)));
    }
    usedBodyColours.add(body);
    let fin = hslHex(hue + 45 + ((h >>> 7) % 50), Math.min(95, sat + 12), wi === 2 ? 72 : Math.max(22, light - 15));
    for (let probe = 1; usedFinColours.has(fin); probe++) {
      fin = hslHex(hue + 45 + probe * 11, Math.min(95, sat + 12), Math.min(82, Math.max(18, (wi === 2 ? 72 : light - 15) + (probe % 5) - 2)));
    }
    usedFinColours.add(fin);
    const flourish = rarity === 4 ? ', and the ledger leaves a blank page after it'
      : rarity === 3 ? ', and the codex margin is crowded with warnings' : '';
    const note = `${NOTE4_A[(kk * 5 + wi * 3) % NOTE4_A.length]} Anglers ${NOTE4_B[(kk * 7 + wi * 5) % NOTE4_B.length]} ${WAVE4_HABITATS[wi]}${flourish}.`;
    return [name, w, rarity, depth, weight, price, temperament, pattern, body, fin, note];
  }));
});

const ALL_ROWS = [...ROWS, ...ROWS2, ...ROWS3, ...ROWS4];

// Individual traits: every species carries one, bending how hard it fights
// (fightMul on strength/stamina) and what it fetches (priceMul on sale price).
export const TRAITS = [
  { name:'Sun-Chaser', desc:'Rises to warm surface light; fights soft, sells bright.', fightMul:0.92, priceMul:1.05 },
  { name:'Bottom-Hugger', desc:'Glues itself to the bed and makes you lift every inch.', fightMul:1.08, priceMul:1.10 },
  { name:'Line-Shy', desc:'Has seen hooks before and bolts at the first pressure.', fightMul:1.12, priceMul:1.18 },
  { name:'Bait-Thief', desc:'Nips bait off hooks for sport; scrawny, low value.', fightMul:1.05, priceMul:0.95 },
  { name:'Bulldog', desc:'Clamps down and pulls like it is towing the bank.', fightMul:1.30, priceMul:1.25 },
  { name:'Glass-Jawed', desc:'Comes in almost apologetically once hooked.', fightMul:0.82, priceMul:0.92 },
  { name:'Marathoner', desc:'Never surges, never stops; outlasts careless anglers.', fightMul:1.22, priceMul:1.15 },
  { name:'Sprinter', desc:'One blistering first run, then the tank is empty.', fightMul:1.15, priceMul:1.08 },
  { name:'Ghost-Pale', desc:'A washed-out oddity collectors bid up at the dock.', fightMul:1.00, priceMul:1.45 },
  { name:'Gold-Flecked', desc:'Gold dust in the scales; the market loses its mind.', fightMul:0.98, priceMul:1.60 },
  { name:'Scarred Veteran', desc:'Carries old hook scars and fights like it remembers each.', fightMul:1.28, priceMul:1.35 },
  { name:'Moon-Fed', desc:'Feeds only by moonlight; plump, silvery, prized.', fightMul:1.06, priceMul:1.28 },
  { name:'Storm-Born', desc:'Hatched in a gale and fights like weather, not fish.', fightMul:1.20, priceMul:1.22 },
  { name:'Ice-Blooded', desc:'Cold, slow, immovable; thaws only in the creel.', fightMul:1.10, priceMul:1.12 },
  { name:'Reed-Wise', desc:'Knows every root and snag and heads straight for them.', fightMul:1.14, priceMul:1.06 },
  { name:'Deep-Dreamer', desc:'Drifts up from the dark half-asleep and half-legend.', fightMul:1.18, priceMul:1.40 },
  { name:'Show-Off', desc:'Leaps, tail-walks and poses; crowds pay for the act.', fightMul:1.09, priceMul:1.20 },
  { name:'Sulker', desc:'Sits on the bottom in a mood, heavy and uncooperative.', fightMul:1.16, priceMul:0.98 },
  { name:'Curious', desc:'Swims up to inspect the hook, then regrets it mildly.', fightMul:0.88, priceMul:1.02 },
  { name:'Wary Elder', desc:'Old, huge-eyed and cunning; a trophy if you land it.', fightMul:1.24, priceMul:1.38 },
  { name:'Featherweight', desc:'All fin and no mass; barely bends the rod.', fightMul:0.85, priceMul:0.90 },
  { name:'Heavy-Boned', desc:'Dense as a brick; every kilo argues on the way up.', fightMul:1.26, priceMul:1.18 },
  { name:'Silk-Finned', desc:'Fins like wet silk; ornamental buyers pay handsomely.', fightMul:0.94, priceMul:1.32 },
  { name:'Tide-Touched', desc:'Marked by the tide itself; the ledger seems to favour it.', fightMul:1.13, priceMul:1.50 },
  { name:'Dawn-Riser', desc:'Feeds in the first grey light and is gone by breakfast.', fightMul:0.90, priceMul:1.08 },
  { name:'Dusk-Hunter', desc:'Waits for the light to fail, then hunts in earnest.', fightMul:1.07, priceMul:1.14 },
  { name:'Current-Rider', desc:'Uses the flow as a second muscle on every run.', fightMul:1.18, priceMul:1.10 },
  { name:'Eddy-Dweller', desc:'Lives in slack water and resents being moved from it.', fightMul:0.96, priceMul:1.04 },
  { name:'Snag-Runner', desc:'First move on the hook is always for the nearest snag.', fightMul:1.21, priceMul:1.16 },
  { name:'Deep-Sleeper', desc:'Wakes slowly from the cold dark, rare and heavy-eyed.', fightMul:1.04, priceMul:1.30 },
  { name:'Surface-Skimmer', desc:'Skips across the top film; light, quick, poor eating.', fightMul:0.87, priceMul:0.90 },
  { name:'Mud-Rooter', desc:'Head down in the silt, muddy-flavoured and stubborn.', fightMul:1.11, priceMul:0.94 },
  { name:'Kelp-Hider', desc:'Vanishes into weed beds and has to be hauled out strand by strand.', fightMul:1.09, priceMul:1.12 },
  { name:'Reef-Dancer', desc:'Weaves through coral like it is showing off for an audience.', fightMul:0.93, priceMul:1.24 },
  { name:'Ice-Edge', desc:'Patrols the melt line where cold water meets colder.', fightMul:1.15, priceMul:1.26 },
  { name:'Tide-Rider', desc:'Arrives and leaves with the tide, fighting with its pull.', fightMul:1.17, priceMul:1.20 },
  { name:'Starlit', desc:'Speckled like a night sky; collectors pay for the pattern.', fightMul:0.95, priceMul:1.42 },
  { name:'Ember-Eyed', desc:'Eyes glow dull red in lamplight, and it fights awake.', fightMul:1.13, priceMul:1.34 },
  { name:'Pearl-Scaled', desc:'Scales with a pearl sheen that dockside buyers chase.', fightMul:0.91, priceMul:1.52 },
  { name:'Iron-Jawed', desc:'Jaw like a trap; hooks bend before it lets go.', fightMul:1.32, priceMul:1.28 },
  { name:'Velvet-Finned', desc:'Fins soft as velvet, prized by ornamental keepers.', fightMul:0.89, priceMul:1.36 },
  { name:'Thorn-Backed', desc:'A ridge of spines makes every handling a negotiation.', fightMul:1.25, priceMul:1.18 },
  { name:'Swift-Tailed', desc:'All tail and acceleration; gone in one bright rush.', fightMul:1.16, priceMul:1.06 },
  { name:'Piebald', desc:'Black-and-white patched oddity, one in ten thousand.', fightMul:0.99, priceMul:1.48 },
  { name:'Calico', desc:'Mottled orange, black and white like a festival banner.', fightMul:0.97, priceMul:1.44 },
  { name:'Platinum', desc:'Near-white metallic morph; the market bids before it lands.', fightMul:0.94, priceMul:1.60 },
  { name:'Copper-Backed', desc:'A copper sheen along the spine that buyers notice first.', fightMul:1.02, priceMul:1.22 },
  { name:'Opal-Eyed', desc:'Milky opal eyes and a gentle fight; a cabinet specimen.', fightMul:0.82, priceMul:1.38 },
  { name:'Rain-Singer', desc:'Feeds through summer rain, soft-mouthed and silvery.', fightMul:0.94, priceMul:1.18 },
  { name:'Mist-Walker', desc:'Appears with the mist and fights like it is half elsewhere.', fightMul:1.08, priceMul:1.26 },
  { name:'Thunder-Tailed', desc:'Tail beats like distant thunder on every run.', fightMul:1.24, priceMul:1.14 },
  { name:'Moon-Chaser', desc:'Follows the moon path across the water; a gentle trophy.', fightMul:0.90, priceMul:1.30 },
  { name:'Iron-Scaled', desc:'Scales like riveted plate; hauling it is honest work.', fightMul:1.28, priceMul:1.20 },
  { name:'Glass-Finned', desc:'Fins clear as glass; ornamental buyers queue for it.', fightMul:0.84, priceMul:1.40 },
  { name:'Sand-Burrower', desc:'Buried to the eyes in sand, gritty and reluctant.', fightMul:1.10, priceMul:0.96 },
  { name:'Current-Breaker', desc:'Turns broadside to the flow and dares you to move it.', fightMul:1.22, priceMul:1.16 },
  { name:'Frost-Bitten', desc:'Nipped by first frost; cold, firm and prized at market.', fightMul:1.12, priceMul:1.24 },
  { name:'Sun-Blessed', desc:'Golden in any light; comes in easy, sells dear.', fightMul:0.88, priceMul:1.34 },
  { name:'Shadow-Scaled', desc:'Scales the colour of deep shade; collectors notice.', fightMul:1.06, priceMul:1.38 },
  { name:'Lantern-Bearer', desc:'Carries a soft glow along its flank, worth a premium.', fightMul:0.96, priceMul:1.46 },
  { name:'Coral-Crowned', desc:'A coral-pink crest like a crown; reef royalty pricing.', fightMul:0.92, priceMul:1.52 },
  { name:'Mangrove-Bound', desc:'Never leaves the roots and fights for every inch of them.', fightMul:1.14, priceMul:1.12 },
  { name:'Willow-Shaded', desc:'Pond-pale from a life under willows; barely resists.', fightMul:0.86, priceMul:1.10 },
  { name:'Glacier-Born', desc:'Hatched in meltwater; dense, cold and stubborn.', fightMul:1.18, priceMul:1.28 },
  { name:'Storm-Chaser', desc:'Runs toward bad weather and fights like it brought some.', fightMul:1.26, priceMul:1.22 },
  { name:'Ember-Backed', desc:'An ember-red saddle along its back that buyers spot first.', fightMul:1.04, priceMul:1.32 },
  { name:'Pearl-Diver', desc:'Dives deep and comes up gleaming; a cabinet favourite.', fightMul:0.98, priceMul:1.48 },
  { name:'Reef-Keeper', desc:'Guards its coral head like a landlord collecting rent.', fightMul:1.16, priceMul:1.24 },
  { name:'Abyss-Touched', desc:'Marked by the trench dark; the ledger seems to favour it.', fightMul:1.20, priceMul:1.56 },
  { name:'Light-Boned', desc:'Hollow-boned and buoyant; hardly bends the rod at all.', fightMul:0.82, priceMul:0.92 },
  { name:'Heavy-Tailed', desc:'Half its weight is tail, and the tail has opinions.', fightMul:1.30, priceMul:1.18 },
  { name:'Tide-Born', desc:'Born on a spring tide; strong pull, brighter price.', fightMul:1.09, priceMul:1.42 },  { name:'Moonpool-Pale', desc:'Bleached by a life without sun; collectors pay for the ghostliness.', fightMul:0.90, priceMul:1.42 },
  { name:'Echo-Caller', desc:'Clicks in the dark and fights toward the sound of the line.', fightMul:1.12, priceMul:1.24 },
  { name:'Limestone-Hider', desc:'Vanishes against pale rock and has to be coaxed out inch by inch.', fightMul:1.10, priceMul:1.16 },
  { name:'Aquifer-Drifter', desc:'Rides underground water nobody has ever mapped.', fightMul:1.04, priceMul:1.30 },
  { name:'Bell-Chamber', desc:'Lives where the cave bells toll; calm, heavy, resonant.', fightMul:1.08, priceMul:1.36 },
  { name:'Drowned-Light', desc:'Carries a faint glow from water that never sees dawn.', fightMul:0.96, priceMul:1.48 },
  { name:'Sargasso-Rider', desc:'Lives its whole life in one travelling raft of weed.', fightMul:1.02, priceMul:1.22 },
  { name:'Weedline-Hunter', desc:'Patrols the weed edge and strikes out of golden cover.', fightMul:1.18, priceMul:1.18 },
  { name:'Driftwood-Ghost', desc:'Hangs under driftwood, pale as a drowned branch.', fightMul:0.94, priceMul:1.28 },
  { name:'Open-Water-Runner', desc:'Built for the blue desert; one long run, then another.', fightMul:1.24, priceMul:1.14 },
  { name:'Raft-Keeper', desc:'Defends its patch of weed like a landlord with teeth.', fightMul:1.16, priceMul:1.20 },
  { name:'Sun-Raft', desc:'Basks in the warm raft shallows, golden and unhurried.', fightMul:0.92, priceMul:1.32 },
  { name:'Vent-Warmed', desc:'Blood warm from the chimneys; fights hot and fast.', fightMul:1.22, priceMul:1.26 },
  { name:'Ember-Finned', desc:'Fin edges glow ember-red in the vent dark.', fightMul:1.06, priceMul:1.44 },
  { name:'Sulphur-Touched', desc:'Yellowed by sulphur water; the market calls it vent gold.', fightMul:1.00, priceMul:1.38 },
  { name:'Chimney-Keeper', desc:'Guards one black smoker and everything that grazes it.', fightMul:1.20, priceMul:1.24 },
  { name:'Black-Smoker', desc:'Soots itself in the plume and vanishes against the dark.', fightMul:1.14, priceMul:1.34 },
  { name:'Magma-Blooded', desc:'Hot-blooded by vent standards; never cools, never quits.', fightMul:1.28, priceMul:1.30 },
  { name:'Ninth-Tide', desc:'Arrives only on a tide no chart admits to.', fightMul:1.13, priceMul:1.52 },
  { name:'Starfall-Marked', desc:'Speckled like a meteor shower frozen mid-fall.', fightMul:0.97, priceMul:1.56 },
  { name:'Ledger-Bound', desc:'Its name seems already written in the ledger margin.', fightMul:1.09, priceMul:1.58 },
  { name:'Ink-Finned', desc:'Fins edged in ink-black, as if signed by the sea.', fightMul:1.03, priceMul:1.40 },
  { name:'Margin-Dweller', desc:'Lives in the margins of the map and the ledger alike.', fightMul:0.95, priceMul:1.46 },
  { name:'Oracle-Eyed', desc:'Eyes like polished stones that seem to know your bait.', fightMul:1.11, priceMul:1.50 },
];

export const FISH = ALL_ROWS.map((r, i) => ({
  id: i, name: r[0], water: r[1], rarity: r[2], depth: r[3], weight: r[4],
  price: r[5], temperament: r[6], pattern: r[7], body: r[8], fin: r[9], note: r[10],
  // Deterministic trait from row data. The original 240 keep their exact
  // original trait (modulo the original 24) and the second wave keeps its
  // trait from when there were 48 (modulo 48, not TRAITS.length, so growing
  // TRAITS never re-traits an existing species); the third wave keeps its
  // modulo 72 and the fourth spreads across all 96 traits, so every trait
  // is carried by some species.
  trait: TRAITS[i < 240
    ? (i * 5 + r[1] * 7 + r[2] * 11 + r[3] * 3 + r[0].length) % 24
    : i < 480
      ? ((i - 240) * 7 + r[1] * 3 + r[2] * 5 + r[3] + r[0].length) % 48
      : i < 768
        ? ((i - 480) * 5 + r[1] * 3 + r[2] * 7 + r[3] * 2 + r[0].length * 3) % 72
        : ((i - 768) * 7 + r[1] * 5 + r[2] * 3 + r[3] + r[0].length * 3) % TRAITS.length].name,
  strength: Math.round(18 + r[4] * 2.6 + r[2] * 16),
  stamina: Math.round(40 + r[4] * 3.2 + r[2] * 22),
  speed: 0.6 + (i % 7) * 0.13 + r[2] * 0.08,
}));

export function fishInWater(waterId) { return FISH.filter(f => f.water === waterId); }
export function fishById(id) { return FISH[id] || FISH[0]; }
