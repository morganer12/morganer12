// ============================================================
// Player.gs  –  Save / load / player-state helpers
// ============================================================

const SAVE_KEY = 'POKEMON_SAVE';

// ----------------------------------------------------------
// Persistence
// ----------------------------------------------------------
function savePlayer(data) {
  PropertiesService.getScriptProperties().setProperty(SAVE_KEY, JSON.stringify(data));
}

function loadPlayer() {
  const raw = PropertiesService.getScriptProperties().getProperty(SAVE_KEY);
  return raw ? JSON.parse(raw) : null;
}

function deletePlayer() {
  PropertiesService.getScriptProperties().deleteProperty(SAVE_KEY);
}

// ----------------------------------------------------------
// Default new-game state
// ----------------------------------------------------------
function getDefaultPlayer(name, starterName) {
  const starter = createPlayerPokemon(starterName, 5);
  return {
    name: name || 'Trainer',
    x: 9,           // map column
    y: 5,           // map row
    party: [starter],
    badges: 0,
    money: 500,
    steps: 0,
    encounterCooldown: 0,
  };
}

// ----------------------------------------------------------
// Build a live Pokemon instance from its species + level
// ----------------------------------------------------------
function createPlayerPokemon(speciesName, level) {
  const species = POKEMON_DATA[speciesName];
  if (!species) throw new Error('Unknown species: ' + speciesName);

  const iv = () => Math.floor(Math.random() * 16); // 0-15 IVs
  const ivs = { hp:iv(), atk:iv(), def:iv(), spatk:iv(), spdef:iv(), spd:iv() };

  const maxHp  = calcStat('hp',  species.base.hp,   ivs.hp,   level);
  const atk    = calcStat('reg', species.base.atk,  ivs.atk,  level);
  const def    = calcStat('reg', species.base.def,  ivs.def,  level);
  const spatk  = calcStat('reg', species.base.spatk,ivs.spatk,level);
  const spdef  = calcStat('reg', species.base.spdef,ivs.spdef,level);
  const spd    = calcStat('reg', species.base.spd,  ivs.spd,  level);

  // Collect all moves learned up to this level
  const moves = [];
  const ls = species.learnset;
  const learnLevels = Object.keys(ls).map(Number).sort((a,b)=>a-b);
  for (const lv of learnLevels) {
    if (lv <= level) {
      for (const m of ls[lv]) {
        if (!moves.includes(m)) moves.push(m);
      }
    }
  }
  // Keep only last 4
  const activeMoves = moves.slice(-4).map(m => ({ name:m, ppLeft:MOVE_DATA[m].pp, ppMax:MOVE_DATA[m].pp }));

  return {
    species: speciesName,
    nickname: speciesName,
    level,
    xp: xpForLevel(level),
    xpNext: xpForLevel(level + 1),
    hp: maxHp,
    maxHp,
    atk, def, spatk, spdef, spd,
    ivs,
    statBoosts: { atk:0, def:0, spatk:0, spdef:0, spd:0 },
    moves: activeMoves,
    status: 'none',   // burn / poison / paralyze / freeze / confuse / none
    statusTurns: 0,
  };
}

// ----------------------------------------------------------
// Stat formula (Gen III style, no EVs)
// ----------------------------------------------------------
function calcStat(type, base, iv, level) {
  if (type === 'hp') {
    return Math.floor(((2 * base + iv) * level) / 100) + level + 10;
  }
  return Math.floor(((2 * base + iv) * level) / 100) + 5;
}

// ----------------------------------------------------------
// Get effective stat (applying in-battle boosts)
// ----------------------------------------------------------
function getEffectiveStat(poke, stat) {
  const base = poke[stat];
  const stage = (poke.statBoosts && poke.statBoosts[stat]) || 0;
  // Multiplier table: stage -6 to +6
  const mult = [2/8, 2/7, 2/6, 2/5, 2/4, 2/3, 1, 3/2, 2, 5/2, 3, 7/2, 4];
  return Math.max(1, Math.floor(base * mult[stage + 6]));
}

// ----------------------------------------------------------
// Add XP and handle level-ups; returns array of event strings
// ----------------------------------------------------------
function addXP(poke, xp) {
  const events = [];
  poke.xp += xp;
  events.push(`${poke.nickname} gained ${xp} XP!`);

  while (poke.xp >= xpForLevel(poke.level + 1) && poke.level < 100) {
    poke.level += 1;
    poke.xpNext = xpForLevel(poke.level + 1);
    const lvlEvents = levelUp(poke);
    events.push(...lvlEvents);
  }
  return events;
}

// ----------------------------------------------------------
// Level-up: recalculate stats, check for new moves & evolutions
// ----------------------------------------------------------
function levelUp(poke) {
  const events = [];
  const species = POKEMON_DATA[poke.species];

  // Recalculate stats
  const oldMaxHp = poke.maxHp;
  poke.maxHp  = calcStat('hp',  species.base.hp,   poke.ivs.hp,   poke.level);
  poke.atk    = calcStat('reg', species.base.atk,  poke.ivs.atk,  poke.level);
  poke.def    = calcStat('reg', species.base.def,  poke.ivs.def,  poke.level);
  poke.spatk  = calcStat('reg', species.base.spatk,poke.ivs.spatk,poke.level);
  poke.spdef  = calcStat('reg', species.base.spdef,poke.ivs.spdef,poke.level);
  poke.spd    = calcStat('reg', species.base.spd,  poke.ivs.spd,  poke.level);
  poke.hp    += (poke.maxHp - oldMaxHp);  // heal by HP difference

  events.push(`${poke.nickname} grew to level ${poke.level}!`);

  // Check for new moves
  const ls = species.learnset;
  if (ls[poke.level]) {
    for (const moveName of ls[poke.level]) {
      const alreadyKnows = poke.moves.some(m => m.name === moveName);
      if (!alreadyKnows) {
        if (poke.moves.length < 4) {
          poke.moves.push({ name:moveName, ppLeft:MOVE_DATA[moveName].pp, ppMax:MOVE_DATA[moveName].pp });
          events.push(`${poke.nickname} learned ${moveName}!`);
        } else {
          // Auto-replace oldest move (slot 0) for simplicity
          const old = poke.moves.shift();
          poke.moves.push({ name:moveName, ppLeft:MOVE_DATA[moveName].pp, ppMax:MOVE_DATA[moveName].pp });
          events.push(`${poke.nickname} forgot ${old.name} and learned ${moveName}!`);
        }
      }
    }
  }

  // Check evolution
  if (species.evo && poke.level >= species.evo.level) {
    const oldName = poke.nickname === poke.species ? species.evo.into : poke.nickname;
    const oldSpecies = poke.species;
    poke.species = species.evo.into;
    if (poke.nickname === oldSpecies) poke.nickname = poke.species;
    events.push(`Congratulations! ${oldSpecies} evolved into ${poke.species}!`);
    // Recalculate stats for new species
    const newSpecies = POKEMON_DATA[poke.species];
    poke.maxHp  = calcStat('hp',  newSpecies.base.hp,   poke.ivs.hp,   poke.level);
    poke.atk    = calcStat('reg', newSpecies.base.atk,  poke.ivs.atk,  poke.level);
    poke.def    = calcStat('reg', newSpecies.base.def,  poke.ivs.def,  poke.level);
    poke.spatk  = calcStat('reg', newSpecies.base.spatk,poke.ivs.spatk,poke.level);
    poke.spdef  = calcStat('reg', newSpecies.base.spdef,poke.ivs.spdef,poke.level);
    poke.spd    = calcStat('reg', newSpecies.base.spd,  poke.ivs.spd,  poke.level);
    poke.hp = Math.min(poke.hp + 10, poke.maxHp);
  }

  return events;
}

// ----------------------------------------------------------
// Restore a fainted Pokemon (after battle / rest)
// ----------------------------------------------------------
function restoreParty(party) {
  for (const p of party) {
    if (p.hp <= 0) {
      p.hp = Math.floor(p.maxHp / 2);
    }
    for (const m of p.moves) {
      m.ppLeft = m.ppMax;
    }
    p.status = 'none';
    p.statBoosts = { atk:0, def:0, spatk:0, spdef:0, spd:0 };
  }
}
