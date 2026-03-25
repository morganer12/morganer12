// ============================================================
// GameData.gs  –  All static game data
// ============================================================

// ----------------------------------------------------------
// MOVES
// ----------------------------------------------------------
const MOVE_DATA = {
  // Normal
  'Tackle':       { type:'Normal',   power:40,  acc:100, pp:35, cat:'Physical', desc:'A basic tackle attack.' },
  'Scratch':      { type:'Normal',   power:40,  acc:100, pp:35, cat:'Physical', desc:'Scratch with sharp claws.' },
  'Pound':        { type:'Normal',   power:40,  acc:100, pp:35, cat:'Physical', desc:'Pounds the foe.' },
  'Growl':        { type:'Normal',   power:0,   acc:100, pp:40, cat:'Status',   effect:'lower_atk',    desc:'Lowers foe ATK by 1.' },
  'Harden':       { type:'Normal',   power:0,   acc:100, pp:30, cat:'Status',   effect:'raise_def',    desc:'Raises own DEF by 1.' },
  'Swords Dance': { type:'Normal',   power:0,   acc:100, pp:20, cat:'Status',   effect:'raise_atk2',   desc:'Sharply raises own ATK.' },
  'Slam':         { type:'Normal',   power:80,  acc:75,  pp:20, cat:'Physical', desc:'A powerful slamming attack.' },
  'Hyper Beam':   { type:'Normal',   power:150, acc:90,  pp:5,  cat:'Special',  desc:'A devastating energy beam.' },

  // Fire
  'Ember':        { type:'Fire',     power:40,  acc:100, pp:25, cat:'Special',  effect:'burn_10',      desc:'10% chance to burn.' },
  'Flame Burst':  { type:'Fire',     power:70,  acc:100, pp:15, cat:'Special',  desc:'A burst of hot flame.' },
  'Flamethrower': { type:'Fire',     power:90,  acc:100, pp:15, cat:'Special',  effect:'burn_10',      desc:'10% chance to burn.' },
  'Fire Blast':   { type:'Fire',     power:110, acc:85,  pp:5,  cat:'Special',  effect:'burn_10',      desc:'A massive fire blast. 10% burn.' },

  // Water
  'Water Gun':    { type:'Water',    power:40,  acc:100, pp:25, cat:'Special',  desc:'Shoots a jet of water.' },
  'Aqua Jet':     { type:'Water',    power:40,  acc:100, pp:20, cat:'Physical', desc:'Priority water tackle.' },
  'Surf':         { type:'Water',    power:90,  acc:100, pp:15, cat:'Special',  desc:'Rides a huge wave.' },
  'Hydro Pump':   { type:'Water',    power:110, acc:80,  pp:5,  cat:'Special',  desc:'A powerful water blast.' },

  // Grass
  'Vine Whip':    { type:'Grass',    power:45,  acc:100, pp:25, cat:'Physical', desc:'Strikes with vines.' },
  'Razor Leaf':   { type:'Grass',    power:55,  acc:95,  pp:25, cat:'Physical', desc:'Sharp leaves slice the foe.' },
  'Solar Beam':   { type:'Grass',    power:120, acc:100, pp:10, cat:'Special',  desc:'Absorbs then fires sunlight.' },

  // Electric
  'Thunder Shock':{ type:'Electric', power:40,  acc:100, pp:30, cat:'Special',  effect:'paralyze_10',  desc:'10% chance to paralyze.' },
  'Thunderbolt':  { type:'Electric', power:90,  acc:100, pp:15, cat:'Special',  effect:'paralyze_10',  desc:'10% chance to paralyze.' },
  'Thunder':      { type:'Electric', power:110, acc:70,  pp:10, cat:'Special',  effect:'paralyze_30',  desc:'30% chance to paralyze.' },

  // Ice
  'Ice Shard':    { type:'Ice',      power:40,  acc:100, pp:30, cat:'Physical', desc:'A shard of ice launched fast.' },
  'Blizzard':     { type:'Ice',      power:110, acc:70,  pp:5,  cat:'Special',  effect:'freeze_10',    desc:'10% chance to freeze.' },

  // Psychic
  'Confusion':    { type:'Psychic',  power:50,  acc:100, pp:25, cat:'Special',  effect:'confuse_10',   desc:'10% chance to confuse.' },
  'Psybeam':      { type:'Psychic',  power:65,  acc:100, pp:20, cat:'Special',  desc:'A strange psychic beam.' },
  'Psychic':      { type:'Psychic',  power:90,  acc:100, pp:10, cat:'Special',  effect:'lower_spdef_10', desc:'May lower foe Sp.Def.' },
  'Agility':      { type:'Psychic',  power:0,   acc:100, pp:30, cat:'Status',   effect:'raise_spd2',   desc:'Sharply raises own Speed.' },

  // Rock / Ground
  'Rock Throw':   { type:'Rock',     power:50,  acc:90,  pp:15, cat:'Physical', desc:'Hurls a rock at the foe.' },
  'Rock Slide':   { type:'Rock',     power:75,  acc:90,  pp:10, cat:'Physical', effect:'flinch_30',    desc:'30% chance to flinch.' },
  'Earthquake':   { type:'Ground',   power:100, acc:100, pp:10, cat:'Physical', desc:'A powerful tremor.' },

  // Ghost / Dark
  'Shadow Ball':  { type:'Ghost',    power:80,  acc:100, pp:15, cat:'Special',  desc:'Hurls a shadowy blob.' },
  'Bite':         { type:'Dark',     power:60,  acc:100, pp:25, cat:'Physical', effect:'flinch_30',    desc:'30% chance to flinch.' },
  'Crunch':       { type:'Dark',     power:80,  acc:100, pp:15, cat:'Physical', effect:'lower_def_20', desc:'May lower foe DEF.' },

  // Poison
  'Poison Sting': { type:'Poison',   power:15,  acc:100, pp:35, cat:'Physical', effect:'poison_30',    desc:'30% chance to poison.' },
  'Sludge Bomb':  { type:'Poison',   power:90,  acc:100, pp:10, cat:'Special',  effect:'poison_30',    desc:'30% chance to poison.' },

  // Fighting
  'Karate Chop':  { type:'Fighting', power:50,  acc:100, pp:25, cat:'Physical', desc:'A sharp chop.' },
  'Close Combat': { type:'Fighting', power:120, acc:100, pp:5,  cat:'Physical', effect:'lower_own_def', desc:'Lowers own DEF/SpDef.' },

  // Dragon
  'Dragon Rage':  { type:'Dragon',   power:40,  acc:100, pp:10, cat:'Special',  desc:'Dragon\'s fury strike.' },
  'Dragon Claw':  { type:'Dragon',   power:80,  acc:100, pp:15, cat:'Physical', desc:'Rakes with dragon claws.' },

  // Healing
  'Recover':      { type:'Normal',   power:0,   acc:100, pp:10, cat:'Status',   effect:'heal_half',    desc:'Restores up to 50% HP.' },
};

// ----------------------------------------------------------
// TYPE CHART  (attacker → defender)
// ----------------------------------------------------------
const TYPE_CHART = {
  Normal:   { Normal:1, Fire:1, Water:1, Grass:1, Electric:1, Ice:1, Fighting:1, Poison:1, Ground:1, Flying:1, Psychic:1, Bug:1, Rock:0.5, Ghost:0, Dragon:1, Dark:1, Steel:0.5, Fairy:1 },
  Fire:     { Normal:1, Fire:0.5, Water:0.5, Grass:2, Electric:1, Ice:2, Fighting:1, Poison:1, Ground:1, Flying:1, Psychic:1, Bug:2, Rock:0.5, Ghost:1, Dragon:0.5, Dark:1, Steel:2, Fairy:1 },
  Water:    { Normal:1, Fire:2, Water:0.5, Grass:0.5, Electric:1, Ice:1, Fighting:1, Poison:1, Ground:2, Flying:1, Psychic:1, Bug:1, Rock:2, Ghost:1, Dragon:0.5, Dark:1, Steel:1, Fairy:1 },
  Grass:    { Normal:1, Fire:0.5, Water:2, Grass:0.5, Electric:1, Ice:1, Fighting:1, Poison:0.5, Ground:2, Flying:0.5, Psychic:1, Bug:0.5, Rock:2, Ghost:1, Dragon:0.5, Dark:1, Steel:0.5, Fairy:1 },
  Electric: { Normal:1, Fire:1, Water:2, Grass:0.5, Electric:0.5, Ice:1, Fighting:1, Poison:1, Ground:0, Flying:2, Psychic:1, Bug:1, Rock:1, Ghost:1, Dragon:0.5, Dark:1, Steel:1, Fairy:1 },
  Ice:      { Normal:1, Fire:0.5, Water:0.5, Grass:2, Electric:1, Ice:0.5, Fighting:1, Poison:1, Ground:2, Flying:2, Psychic:1, Bug:1, Rock:1, Ghost:1, Dragon:2, Dark:1, Steel:0.5, Fairy:1 },
  Fighting: { Normal:2, Fire:1, Water:1, Grass:1, Electric:1, Ice:2, Fighting:1, Poison:0.5, Ground:1, Flying:0.5, Psychic:0.5, Bug:0.5, Rock:2, Ghost:0, Dragon:1, Dark:2, Steel:2, Fairy:0.5 },
  Poison:   { Normal:1, Fire:1, Water:1, Grass:2, Electric:1, Ice:1, Fighting:1, Poison:0.5, Ground:0.5, Flying:1, Psychic:1, Bug:1, Rock:0.5, Ghost:0.5, Dragon:1, Dark:1, Steel:0, Fairy:2 },
  Ground:   { Normal:1, Fire:2, Water:1, Grass:0.5, Electric:2, Ice:1, Fighting:1, Poison:2, Ground:1, Flying:0, Psychic:1, Bug:0.5, Rock:2, Ghost:1, Dragon:1, Dark:1, Steel:2, Fairy:1 },
  Flying:   { Normal:1, Fire:1, Water:1, Grass:2, Electric:0.5, Ice:1, Fighting:2, Poison:1, Ground:1, Flying:1, Psychic:1, Bug:2, Rock:0.5, Ghost:1, Dragon:1, Dark:1, Steel:0.5, Fairy:1 },
  Psychic:  { Normal:1, Fire:1, Water:1, Grass:1, Electric:1, Ice:1, Fighting:2, Poison:2, Ground:1, Flying:1, Psychic:0.5, Bug:1, Rock:1, Ghost:1, Dragon:1, Dark:0, Steel:0.5, Fairy:1 },
  Bug:      { Normal:1, Fire:0.5, Water:1, Grass:2, Electric:1, Ice:1, Fighting:0.5, Poison:0.5, Ground:1, Flying:0.5, Psychic:2, Bug:1, Rock:1, Ghost:0.5, Dragon:1, Dark:2, Steel:0.5, Fairy:0.5 },
  Rock:     { Normal:1, Fire:2, Water:1, Grass:1, Electric:1, Ice:2, Fighting:0.5, Poison:1, Ground:0.5, Flying:2, Psychic:1, Bug:2, Rock:1, Ghost:1, Dragon:1, Dark:1, Steel:0.5, Fairy:1 },
  Ghost:    { Normal:0, Fire:1, Water:1, Grass:1, Electric:1, Ice:1, Fighting:0, Poison:1, Ground:1, Flying:1, Psychic:2, Bug:1, Rock:1, Ghost:2, Dragon:1, Dark:0.5, Steel:1, Fairy:1 },
  Dragon:   { Normal:1, Fire:1, Water:1, Grass:1, Electric:1, Ice:1, Fighting:1, Poison:1, Ground:1, Flying:1, Psychic:1, Bug:1, Rock:1, Ghost:1, Dragon:2, Dark:1, Steel:0.5, Fairy:0 },
  Dark:     { Normal:1, Fire:1, Water:1, Grass:1, Electric:1, Ice:1, Fighting:0.5, Poison:1, Ground:1, Flying:1, Psychic:2, Bug:1, Rock:1, Ghost:2, Dragon:1, Dark:0.5, Steel:1, Fairy:0.5 },
  Steel:    { Normal:1, Fire:0.5, Water:0.5, Grass:1, Electric:0.5, Ice:2, Fighting:1, Poison:0, Ground:1, Flying:1, Psychic:1, Bug:1, Rock:2, Ghost:1, Dragon:1, Dark:1, Steel:0.5, Fairy:2 },
  Fairy:    { Normal:1, Fire:0.5, Water:1, Grass:1, Electric:1, Ice:1, Fighting:2, Poison:0.5, Ground:1, Flying:1, Psychic:1, Bug:1, Rock:1, Ghost:1, Dragon:2, Dark:2, Steel:0.5, Fairy:1 },
};

// ----------------------------------------------------------
// POKEMON DATA
// ----------------------------------------------------------
const POKEMON_DATA = {
  // ── STARTERS ──────────────────────────────────────────
  'Flameling': {
    id:1, name:'Flameling', types:['Fire'],
    base:{ hp:39, atk:52, def:43, spatk:60, spdef:50, spd:65 },
    learnset:{ 1:['Scratch','Growl'], 7:['Ember'], 13:['Flame Burst'], 20:['Agility'], 28:['Flamethrower'], 46:['Fire Blast'] },
    evo:{ level:16, into:'Flameon' }, catchRate:45, xpYield:62, sprite:'🦎🔥',
    desc:'A small fire lizard that radiates warmth.'
  },
  'Flameon': {
    id:2, name:'Flameon', types:['Fire'],
    base:{ hp:58, atk:64, def:58, spatk:80, spdef:65, spd:80 },
    learnset:{ 1:['Scratch','Ember'], 16:['Flame Burst'], 23:['Agility'], 31:['Flamethrower'], 39:['Fire Blast'], 50:['Hyper Beam'] },
    evo:{ level:36, into:'Blazeking' }, catchRate:45, xpYield:142, sprite:'🦖🔥',
    desc:'A fierce fire reptile with growing flames.'
  },
  'Blazeking': {
    id:3, name:'Blazeking', types:['Fire','Flying'],
    base:{ hp:78, atk:84, def:78, spatk:109, spdef:85, spd:100 },
    learnset:{ 1:['Scratch','Flamethrower'], 46:['Fire Blast'], 56:['Hyper Beam'] },
    catchRate:45, xpYield:240, sprite:'🐉🔥',
    desc:'A blazing dragon that soars through the sky.'
  },

  'Aquapup': {
    id:4, name:'Aquapup', types:['Water'],
    base:{ hp:44, atk:48, def:65, spatk:50, spdef:64, spd:43 },
    learnset:{ 1:['Tackle','Growl'], 7:['Water Gun'], 13:['Aqua Jet'], 22:['Surf'], 28:['Harden'], 38:['Hydro Pump'], 46:['Hyper Beam'] },
    evo:{ level:16, into:'Aquafox' }, catchRate:45, xpYield:63, sprite:'🐶💧',
    desc:'A water-loving puppy with a shell on its back.'
  },
  'Aquafox': {
    id:5, name:'Aquafox', types:['Water'],
    base:{ hp:59, atk:63, def:80, spatk:65, spdef:80, spd:58 },
    learnset:{ 1:['Tackle','Water Gun'], 16:['Aqua Jet'], 22:['Surf'], 30:['Harden'], 40:['Hydro Pump'], 52:['Hyper Beam'] },
    evo:{ level:36, into:'Tidalwolf' }, catchRate:45, xpYield:142, sprite:'🦊💧',
    desc:'A clever fox that commands ocean currents.'
  },
  'Tidalwolf': {
    id:6, name:'Tidalwolf', types:['Water'],
    base:{ hp:79, atk:83, def:100, spatk:85, spdef:105, spd:78 },
    learnset:{ 1:['Tackle','Surf'], 46:['Hydro Pump'], 56:['Hyper Beam'] },
    catchRate:45, xpYield:239, sprite:'🐺💧',
    desc:'A mighty wolf that can part seas with a howl.'
  },

  'Sproutling': {
    id:7, name:'Sproutling', types:['Grass','Poison'],
    base:{ hp:45, atk:49, def:49, spatk:65, spdef:65, spd:45 },
    learnset:{ 1:['Tackle','Growl'], 7:['Vine Whip'], 13:['Poison Sting'], 22:['Razor Leaf'], 30:['Swords Dance'], 38:['Sludge Bomb'], 46:['Solar Beam'] },
    evo:{ level:16, into:'Bloomfox' }, catchRate:45, xpYield:64, sprite:'🌱',
    desc:'A tiny sprout with a toxic scent.'
  },
  'Bloomfox': {
    id:8, name:'Bloomfox', types:['Grass','Poison'],
    base:{ hp:60, atk:62, def:63, spatk:80, spdef:80, spd:60 },
    learnset:{ 1:['Vine Whip','Poison Sting'], 16:['Razor Leaf'], 24:['Swords Dance'], 32:['Sludge Bomb'], 42:['Solar Beam'], 54:['Hyper Beam'] },
    evo:{ level:32, into:'Floradrake' }, catchRate:45, xpYield:141, sprite:'🌸',
    desc:'A blooming fox cloaked in pollen and poison.'
  },
  'Floradrake': {
    id:9, name:'Floradrake', types:['Grass','Poison'],
    base:{ hp:80, atk:82, def:83, spatk:100, spdef:100, spd:80 },
    learnset:{ 1:['Razor Leaf','Sludge Bomb'], 42:['Solar Beam'], 52:['Hyper Beam'] },
    catchRate:45, xpYield:236, sprite:'🐲🌿',
    desc:'An ancient dragon wreathed in toxic vines.'
  },

  // ── WILD POKEMON ──────────────────────────────────────
  'Normrat': {
    id:10, name:'Normrat', types:['Normal'],
    base:{ hp:30, atk:56, def:35, spatk:25, spdef:35, spd:72 },
    learnset:{ 1:['Tackle','Growl'], 7:['Bite'], 14:['Slam'] },
    evo:{ level:20, into:'Bigratt' }, catchRate:255, xpYield:51, sprite:'🐀',
    desc:'A common rat found on every route.'
  },
  'Bigratt': {
    id:11, name:'Bigratt', types:['Normal'],
    base:{ hp:55, atk:81, def:60, spatk:50, spdef:70, spd:97 },
    learnset:{ 1:['Tackle','Bite'], 20:['Slam'], 30:['Crunch'], 40:['Hyper Beam'] },
    catchRate:127, xpYield:145, sprite:'🐀🐀',
    desc:'A large rat with sharp fangs.'
  },

  'Flappie': {
    id:12, name:'Flappie', types:['Normal','Flying'],
    base:{ hp:40, atk:45, def:40, spatk:35, spdef:35, spd:56 },
    learnset:{ 1:['Tackle','Growl'], 9:['Karate Chop'], 15:['Agility'] },
    evo:{ level:18, into:'Eaglewing' }, catchRate:255, xpYield:55, sprite:'🐦',
    desc:'A small bird that flaps nervously.'
  },
  'Eaglewing': {
    id:13, name:'Eaglewing', types:['Normal','Flying'],
    base:{ hp:83, atk:80, def:75, spatk:70, spdef:70, spd:91 },
    learnset:{ 1:['Tackle','Agility'], 18:['Slam'], 28:['Karate Chop'], 38:['Hyper Beam'] },
    catchRate:45, xpYield:185, sprite:'🦅',
    desc:'A majestic eagle with razor-sharp talons.'
  },

  'Sparkmouse': {
    id:14, name:'Sparkmouse', types:['Electric'],
    base:{ hp:35, atk:55, def:30, spatk:50, spdef:40, spd:90 },
    learnset:{ 1:['Tackle','Growl'], 6:['Thunder Shock'], 13:['Agility'], 20:['Thunderbolt'], 33:['Thunder'] },
    evo:{ level:20, into:'Thunderat' }, catchRate:190, xpYield:82, sprite:'🐭⚡',
    desc:'A mouse crackling with electric static.'
  },
  'Thunderat': {
    id:15, name:'Thunderat', types:['Electric'],
    base:{ hp:60, atk:90, def:55, spatk:90, spdef:80, spd:110 },
    learnset:{ 1:['Thunder Shock','Agility'], 20:['Thunderbolt'], 33:['Thunder'], 45:['Hyper Beam'] },
    catchRate:75, xpYield:218, sprite:'⚡🐭⚡',
    desc:'A powerful electric rodent with a thunderous tail.'
  },

  'Poisonbug': {
    id:16, name:'Poisonbug', types:['Bug','Poison'],
    base:{ hp:40, atk:35, def:30, spatk:20, spdef:20, spd:50 },
    learnset:{ 1:['Tackle','Poison Sting'], 9:['Bite'] },
    evo:{ level:7, into:'Venombee' }, catchRate:255, xpYield:52, sprite:'🐛',
    desc:'A small caterpillar dripping with venom.'
  },
  'Venombee': {
    id:17, name:'Venombee', types:['Bug','Poison'],
    base:{ hp:60, atk:45, def:50, spatk:40, spdef:50, spd:45 },
    learnset:{ 1:['Poison Sting','Bite'], 15:['Sludge Bomb'], 25:['Agility'] },
    catchRate:120, xpYield:122, sprite:'🐝',
    desc:'A venomous bee with a toxic stinger.'
  },

  'Rockpup': {
    id:18, name:'Rockpup', types:['Rock','Ground'],
    base:{ hp:50, atk:80, def:100, spatk:30, spdef:30, spd:20 },
    learnset:{ 1:['Tackle','Harden'], 11:['Rock Throw'], 19:['Rock Slide'], 29:['Earthquake'], 39:['Hyper Beam'] },
    evo:{ level:25, into:'Boulderhound' }, catchRate:120, xpYield:89, sprite:'🪨🐕',
    desc:'A puppy made of living rock.'
  },
  'Boulderhound': {
    id:19, name:'Boulderhound', types:['Rock','Ground'],
    base:{ hp:80, atk:110, def:130, spatk:55, spdef:65, spd:45 },
    learnset:{ 1:['Rock Throw','Harden'], 25:['Rock Slide'], 35:['Earthquake'], 45:['Hyper Beam'] },
    catchRate:45, xpYield:196, sprite:'🪨🐕🐕',
    desc:'A colossal hound of solid granite.'
  },

  'Psychkit': {
    id:20, name:'Psychkit', types:['Psychic'],
    base:{ hp:40, atk:45, def:35, spatk:65, spdef:55, spd:70 },
    learnset:{ 1:['Pound','Growl'], 9:['Confusion'], 17:['Psybeam'], 27:['Psychic'], 38:['Agility'] },
    evo:{ level:22, into:'Psymind' }, catchRate:75, xpYield:78, sprite:'🔮',
    desc:'A mystical kitten that reads minds.'
  },
  'Psymind': {
    id:21, name:'Psymind', types:['Psychic'],
    base:{ hp:60, atk:65, def:65, spatk:120, spdef:85, spd:90 },
    learnset:{ 1:['Confusion','Psybeam'], 22:['Psychic'], 32:['Agility'], 42:['Recover'], 52:['Hyper Beam'] },
    catchRate:45, xpYield:186, sprite:'🧠✨',
    desc:'A telekinetic beast of pure mental energy.'
  },

  'Ghostling': {
    id:22, name:'Ghostling', types:['Ghost','Poison'],
    base:{ hp:30, atk:35, def:30, spatk:100, spdef:35, spd:80 },
    learnset:{ 1:['Pound','Growl'], 5:['Shadow Ball'], 14:['Confusion'], 23:['Sludge Bomb'] },
    evo:{ level:25, into:'Spectrion' }, catchRate:190, xpYield:95, sprite:'👻',
    desc:'A mischievous ghost that haunts old roads.'
  },
  'Spectrion': {
    id:23, name:'Spectrion', types:['Ghost','Poison'],
    base:{ hp:60, atk:65, def:60, spatk:130, spdef:75, spd:110 },
    learnset:{ 1:['Shadow Ball','Confusion'], 25:['Sludge Bomb'], 35:['Psychic'], 45:['Hyper Beam'] },
    catchRate:90, xpYield:190, sprite:'👻💜',
    desc:'A terrifying phantom shrouded in toxic mist.'
  },

  'Icekit': {
    id:24, name:'Icekit', types:['Ice'],
    base:{ hp:45, atk:50, def:45, spatk:45, spdef:55, spd:55 },
    learnset:{ 1:['Pound','Growl'], 8:['Ice Shard'], 20:['Blizzard'], 30:['Recover'] },
    evo:{ level:22, into:'Frostpaw' }, catchRate:120, xpYield:60, sprite:'❄️🐱',
    desc:'A tiny kitten with an icy cold touch.'
  },
  'Frostpaw': {
    id:25, name:'Frostpaw', types:['Ice','Water'],
    base:{ hp:75, atk:80, def:70, spatk:75, spdef:70, spd:75 },
    learnset:{ 1:['Ice Shard','Aqua Jet'], 22:['Blizzard'], 32:['Surf'], 42:['Recover'], 50:['Hyper Beam'] },
    catchRate:60, xpYield:175, sprite:'❄️🐺',
    desc:'A glacial wolf that can freeze rivers.'
  },

  'Darkpup': {
    id:26, name:'Darkpup', types:['Dark'],
    base:{ hp:45, atk:70, def:40, spatk:35, spdef:40, spd:60 },
    learnset:{ 1:['Bite','Growl'], 9:['Crunch'], 20:['Shadow Ball'], 30:['Swords Dance'] },
    evo:{ level:20, into:'Shadowhound' }, catchRate:120, xpYield:66, sprite:'🐕‍🦺',
    desc:'A shifty pup that lurks in the shadows.'
  },
  'Shadowhound': {
    id:27, name:'Shadowhound', types:['Dark'],
    base:{ hp:75, atk:115, def:70, spatk:65, spdef:70, spd:90 },
    learnset:{ 1:['Bite','Crunch'], 20:['Shadow Ball'], 30:['Swords Dance'], 45:['Hyper Beam'] },
    catchRate:60, xpYield:174, sprite:'🐕🌑',
    desc:'A fearsome hound born from pure darkness.'
  },

  'Draglet': {
    id:28, name:'Draglet', types:['Dragon'],
    base:{ hp:41, atk:64, def:45, spatk:50, spdef:50, spd:50 },
    learnset:{ 1:['Scratch','Growl'], 10:['Dragon Rage'], 20:['Dragon Claw'], 35:['Agility'] },
    evo:{ level:30, into:'Dragonwing' }, catchRate:45, xpYield:60, sprite:'🐉',
    desc:'A rare baby dragon with untamed power.'
  },
  'Dragonwing': {
    id:29, name:'Dragonwing', types:['Dragon','Flying'],
    base:{ hp:91, atk:134, def:95, spatk:100, spdef:100, spd:80 },
    learnset:{ 1:['Dragon Claw','Agility'], 30:['Dragon Rage'], 40:['Hyper Beam'] },
    catchRate:45, xpYield:270, sprite:'🐲',
    desc:'A legendary dragon said to split mountains.'
  },
};

// ----------------------------------------------------------
// WILD ENCOUNTER TABLES  [name, minLv, maxLv, weight]
// ----------------------------------------------------------
const WILD_ENCOUNTERS = {
  route1: [ ['Normrat',2,4,50], ['Flappie',2,5,40], ['Poisonbug',2,4,30] ],
  route2: [ ['Normrat',3,7,40], ['Flappie',3,7,30], ['Sparkmouse',3,5,20], ['Poisonbug',3,6,20] ],
  route3: [ ['Flappie',6,10,30], ['Sparkmouse',5,8,30], ['Rockpup',5,8,20], ['Ghostling',5,8,10] ],
  forest: [ ['Poisonbug',3,7,40], ['Venombee',5,10,20], ['Ghostling',5,10,15], ['Darkpup',7,12,10] ],
  cave:   [ ['Rockpup',8,15,40], ['Ghostling',8,14,30], ['Psychkit',10,16,15], ['Icekit',10,16,10] ],
  water:  [ ['Aquapup',5,10,40], ['Icekit',15,20,15], ['Frostpaw',25,35,10], ['Draglet',15,20,5] ],
};

// ----------------------------------------------------------
// WORLD MAP  (20 cols × 15 rows)
// W=water  G=open grass  T=tall grass  M=mountain
// H=house  R=road/path   F=forest      C=cave
// ----------------------------------------------------------
const MAP_ROWS = [
  'MMMMMMMMMMMMMMMMMMMM',
  'MHHHRRRRRRRRRHHHHHM',
  'MHHHRRRRRRRRRHHHHHM',
  'MRRRTTTTRRRTTTTTRRM',
  'MRRRTTTTRRRTTTTTRRM',
  'MRRRRRRRRRRRRRRRRRM',
  'MTTTRRRRRHHHHRRTTM',
  'MTTTRRRRRHHHHRRTTM',
  'MRRRFFFFFRRRRRRRRM',
  'MRRRFFFFFCCCCCRRRM',
  'MRRRRRRRRCCCCCRRRRM',
  'MWWWWWWRRRRRRRRRRRM',
  'MWWWWWWRRRRRRRRRRRM',
  'MHHHHHRRRRRRHHHHHRM',
  'MMMMMMMMMMMMMMMMMMMM',
];

const TILE_INFO = {
  M: { bg:'#7f7f7f', fg:'#ffffff', icon:'⛰️', walk:false, zone:null },
  H: { bg:'#8B4513', fg:'#ffffff', icon:'🏠', walk:false, zone:null },
  R: { bg:'#D2B48C', fg:'#000000', icon:'  ', walk:true,  zone:null },
  T: { bg:'#228B22', fg:'#ffffff', icon:'🌿', walk:true,  zone:'route1' },
  G: { bg:'#90EE90', fg:'#000000', icon:'  ', walk:true,  zone:null },
  F: { bg:'#006400', fg:'#ffffff', icon:'🌲', walk:true,  zone:'forest' },
  C: { bg:'#696969', fg:'#ffffff', icon:'🕳️', walk:true,  zone:'cave' },
  W: { bg:'#1E90FF', fg:'#ffffff', icon:'🌊', walk:false, zone:'water' },
};

// ----------------------------------------------------------
// XP THRESHOLDS  (medium-fast group formula)
// ----------------------------------------------------------
function xpForLevel(lvl) {
  return Math.floor(Math.pow(lvl, 3) * 0.8);
}

// ----------------------------------------------------------
// STATUS COLORS
// ----------------------------------------------------------
const STATUS_COLOR = {
  burn:    '#FF4500',
  poison:  '#9B59B6',
  paralyze:'#F1C40F',
  freeze:  '#AED6F1',
  confuse: '#F0E68C',
  none:    '#FFFFFF',
};
