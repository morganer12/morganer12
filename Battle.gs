// ============================================================
// Battle.gs  –  Battle logic (called from BattleUI.html via google.script.run)
// ============================================================

const BATTLE_KEY = 'POKEMON_BATTLE';

// ----------------------------------------------------------
// Start a new wild battle — saves state, returns initial data
// ----------------------------------------------------------
function startWildBattle(zone) {
  const player = loadPlayer();
  if (!player) return { error: 'No save data found.' };

  const lead = player.party.find(p => p.hp > 0);
  if (!lead) return { error: 'All your Pokémon have fainted!' };

  const wild = generateWildPokemon(zone || 'route1');
  if (!wild) return { error: 'No Pokémon found in this area.' };

  // Reset boosts for battle
  lead.statBoosts = { atk:0, def:0, spatk:0, spdef:0, spd:0 };

  const battleState = {
    player: lead,
    enemy: wild,
    playerPartyIndex: player.party.indexOf(lead),
    log: [`A wild ${wild.nickname} appeared!`],
    turn: 1,
    over: false,
    result: null,   // 'win' | 'lose' | 'run'
    pendingXP: [],
  };

  saveBattle(battleState);
  return sanitizeBattleState(battleState);
}

// ----------------------------------------------------------
// Execute one full turn (player move + enemy AI move)
// ----------------------------------------------------------
function executeMove(moveName) {
  const bs = loadBattle();
  if (!bs || bs.over) return { error: 'No active battle.' };

  const player = bs.player;
  const enemy  = bs.enemy;
  const log    = [];

  // ── STATUS EFFECTS before move ──────────────────────────
  if (!canAct(player, log)) {
    // player is fully stopped this turn
  } else {
    // ── PLAYER MOVE ──────────────────────────────────────
    const moveSlot = player.moves.find(m => m.name === moveName);
    if (!moveSlot || moveSlot.ppLeft <= 0) {
      log.push("That move has no PP left!");
    } else {
      moveSlot.ppLeft -= 1;
      const mData = MOVE_DATA[moveName];
      applyMove(player, enemy, moveName, mData, log, 'player');
    }
  }

  // Check if enemy fainted
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    log.push(`${enemy.nickname} fainted!`);
    const xpGain = calcXP(enemy, player.level);
    log.push(...addXP(player, xpGain));
    bs.over = true;
    bs.result = 'win';
    bs.log.push(...log);
    saveBattle(bs);
    // Persist updated player pokemon back to save
    persistPlayerPokemon(bs);
    return sanitizeBattleState(bs);
  }

  // ── ENEMY MOVE ──────────────────────────────────────────
  const enemyMoveName = chooseEnemyMove(enemy);
  if (!canAct(enemy, log)) {
    // enemy can't act
  } else {
    const mData = MOVE_DATA[enemyMoveName];
    applyMove(enemy, player, enemyMoveName, mData, log, 'enemy');
  }

  // Check if player pokemon fainted
  if (player.hp <= 0) {
    player.hp = 0;
    log.push(`${player.nickname} fainted!`);
    const playerData = loadPlayer();
    const anyAlive = playerData.party.some(p => p.hp > 0 && p !== playerData.party[bs.playerPartyIndex]);
    if (!anyAlive) {
      bs.over = true;
      bs.result = 'lose';
      log.push('You have no more Pokémon! You blacked out...');
    } else {
      bs.over = true;
      bs.result = 'switch';
      log.push('Switch to another Pokémon!');
    }
  }

  // End-of-turn status damage
  applyEndOfTurnStatus(player, log);
  applyEndOfTurnStatus(enemy, log);

  bs.turn += 1;
  bs.log.push(...log);
  saveBattle(bs);
  if (bs.over) persistPlayerPokemon(bs);
  return sanitizeBattleState(bs);
}

// ----------------------------------------------------------
// Run from battle (always succeeds for wild battles)
// ----------------------------------------------------------
function runFromBattle() {
  const bs = loadBattle();
  if (!bs) return { error: 'No battle active.' };
  bs.over = true;
  bs.result = 'run';
  bs.log.push('Got away safely!');
  saveBattle(bs);
  persistPlayerPokemon(bs);
  return sanitizeBattleState(bs);
}

// ----------------------------------------------------------
// Switch active Pokemon mid-battle
// ----------------------------------------------------------
function switchPokemon(partyIndex) {
  const bs = loadBattle();
  if (!bs) return { error: 'No battle active.' };

  const playerData = loadPlayer();
  const newPoke = playerData.party[partyIndex];
  if (!newPoke || newPoke.hp <= 0) return { error: 'Cannot switch to that Pokémon.' };

  bs.player = newPoke;
  bs.playerPartyIndex = partyIndex;
  bs.player.statBoosts = { atk:0, def:0, spatk:0, spdef:0, spd:0 };
  bs.over = false;
  bs.result = null;
  bs.log.push(`Go, ${newPoke.nickname}!`);
  saveBattle(bs);
  return sanitizeBattleState(bs);
}

// ----------------------------------------------------------
// Apply a move
// ----------------------------------------------------------
function applyMove(attacker, defender, moveName, mData, log, side) {
  const attackerName = attacker.nickname;
  const defenderName = defender.nickname;

  log.push(`${attackerName} used ${moveName}!`);

  if (mData.cat === 'Status') {
    applyStatusEffect(mData.effect, attacker, defender, log);
    return;
  }

  // Accuracy check
  if (Math.random() * 100 > mData.acc) {
    log.push('But it missed!');
    return;
  }

  // Damage calculation
  const damage = calcDamage(attacker, defender, mData);

  // Type effectiveness
  const defTypes = POKEMON_DATA[defender.species].types;
  const eff = getTypeEffectiveness(mData.type, defTypes);

  if (eff === 0) { log.push("It doesn't affect " + defenderName + "..."); return; }
  if (eff >= 2)  log.push("It's super effective!");
  if (eff > 0 && eff < 1) log.push("It's not very effective...");

  const finalDmg = Math.max(1, Math.floor(damage * eff));
  defender.hp = Math.max(0, defender.hp - finalDmg);
  log.push(`${defenderName} took ${finalDmg} damage! (HP: ${defender.hp}/${defender.maxHp})`);

  // Secondary effect
  if (mData.effect) {
    applyStatusEffect(mData.effect, attacker, defender, log);
  }
}

// ----------------------------------------------------------
// Damage formula (simplified Gen I/III)
// ----------------------------------------------------------
function calcDamage(attacker, defender, mData) {
  const level = attacker.level;
  let atkStat, defStat;

  if (mData.cat === 'Physical') {
    atkStat = getEffectiveStat(attacker, 'atk');
    defStat = getEffectiveStat(defender, 'def');
  } else {
    atkStat = getEffectiveStat(attacker, 'spatk');
    defStat = getEffectiveStat(defender, 'spdef');
  }

  // STAB
  const attackerTypes = POKEMON_DATA[attacker.species].types;
  const stab = attackerTypes.includes(mData.type) ? 1.5 : 1;

  // Random factor 0.85–1.00
  const rnd = (Math.floor(Math.random() * 16) + 85) / 100;

  const base = Math.floor(
    (Math.floor((2 * level) / 5 + 2) * mData.power * atkStat / defStat) / 50
  ) + 2;

  return Math.floor(base * stab * rnd);
}

// ----------------------------------------------------------
// Type effectiveness lookup
// ----------------------------------------------------------
function getTypeEffectiveness(attackType, defenseTypes) {
  let mult = 1;
  for (const dt of defenseTypes) {
    const row = TYPE_CHART[attackType];
    if (row && row[dt] !== undefined) {
      mult *= row[dt];
    }
  }
  return mult;
}

// ----------------------------------------------------------
// Status effects
// ----------------------------------------------------------
function applyStatusEffect(effect, attacker, defender, log) {
  if (!effect) return;

  // Healing
  if (effect === 'heal_half') {
    const heal = Math.floor(attacker.maxHp / 2);
    attacker.hp = Math.min(attacker.maxHp, attacker.hp + heal);
    log.push(`${attacker.nickname} restored ${heal} HP!`);
    return;
  }

  // Stat changes on self
  if (effect === 'raise_def')   { applyBoost(attacker, 'def',   1, log); return; }
  if (effect === 'raise_atk2')  { applyBoost(attacker, 'atk',   2, log); return; }
  if (effect === 'raise_spd2')  { applyBoost(attacker, 'spd',   2, log); return; }
  if (effect === 'lower_own_def') { applyBoost(attacker, 'def', -1, log); applyBoost(attacker, 'spdef', -1, log); return; }

  // Stat changes on foe
  if (effect === 'lower_atk')      { applyBoost(defender, 'atk',   -1, log); return; }
  if (effect === 'lower_def_20')   { if (Math.random() < 0.2) applyBoost(defender, 'def', -1, log); return; }
  if (effect === 'lower_spdef_10') { if (Math.random() < 0.1) applyBoost(defender, 'spdef', -1, log); return; }
  if (effect === 'flinch_30')      { return; } // flinch skipped (complex to model simply)

  // Status conditions on foe
  const [cond, pctStr] = effect.split('_');
  const pct = parseInt(pctStr) / 100;
  if (defender.status !== 'none') return; // can't stack
  if (Math.random() < pct) {
    switch (cond) {
      case 'burn':     defender.status = 'burn';     log.push(`${defender.nickname} was burned!`); break;
      case 'poison':   defender.status = 'poison';   log.push(`${defender.nickname} was poisoned!`); break;
      case 'paralyze': defender.status = 'paralyze'; log.push(`${defender.nickname} was paralyzed!`); break;
      case 'freeze':   defender.status = 'freeze';   log.push(`${defender.nickname} was frozen solid!`); break;
      case 'confuse':  defender.status = 'confuse';  defender.statusTurns = 2 + Math.floor(Math.random() * 3); log.push(`${defender.nickname} became confused!`); break;
    }
  }
}

function applyBoost(poke, stat, stages, log) {
  if (!poke.statBoosts) poke.statBoosts = { atk:0, def:0, spatk:0, spdef:0, spd:0 };
  poke.statBoosts[stat] = Math.max(-6, Math.min(6, (poke.statBoosts[stat] || 0) + stages));
  const dir = stages > 0 ? 'rose' : 'fell';
  const mag = Math.abs(stages) === 2 ? ' sharply' : '';
  log.push(`${poke.nickname}'s ${stat.toUpperCase()}${mag} ${dir}!`);
}

// ----------------------------------------------------------
// Check if a pokemon can act (status effects)
// Returns true if it can act, false otherwise
// ----------------------------------------------------------
function canAct(poke, log) {
  if (poke.status === 'freeze') {
    if (Math.random() < 0.2) {
      poke.status = 'none';
      log.push(`${poke.nickname} thawed out!`);
      return true;
    }
    log.push(`${poke.nickname} is frozen solid and can't move!`);
    return false;
  }
  if (poke.status === 'paralyze') {
    if (Math.random() < 0.25) {
      log.push(`${poke.nickname} is paralyzed and can't move!`);
      return false;
    }
  }
  if (poke.status === 'confuse') {
    poke.statusTurns -= 1;
    if (poke.statusTurns <= 0) {
      poke.status = 'none';
      log.push(`${poke.nickname} snapped out of confusion!`);
    } else if (Math.random() < 0.33) {
      const selfDmg = Math.floor(poke.maxHp / 8);
      poke.hp = Math.max(0, poke.hp - selfDmg);
      log.push(`${poke.nickname} is confused! It hurt itself! (${selfDmg} dmg)`);
      return false;
    }
  }
  return true;
}

// ----------------------------------------------------------
// End-of-turn status damage (burn/poison)
// ----------------------------------------------------------
function applyEndOfTurnStatus(poke, log) {
  if (poke.status === 'burn') {
    const dmg = Math.max(1, Math.floor(poke.maxHp / 8));
    poke.hp = Math.max(0, poke.hp - dmg);
    log.push(`${poke.nickname} is hurt by its burn! (${dmg} dmg)`);
  }
  if (poke.status === 'poison') {
    const dmg = Math.max(1, Math.floor(poke.maxHp / 8));
    poke.hp = Math.max(0, poke.hp - dmg);
    log.push(`${poke.nickname} is hurt by poison! (${dmg} dmg)`);
  }
}

// ----------------------------------------------------------
// Enemy AI – pick best move (simple: highest power that has PP)
// ----------------------------------------------------------
function chooseEnemyMove(enemy) {
  const available = enemy.moves.filter(m => m.ppLeft > 0);
  if (available.length === 0) return 'Tackle'; // fallback (Struggle)

  // Sort by effective power
  available.sort((a, b) => {
    const pa = MOVE_DATA[a.name]?.power || 0;
    const pb = MOVE_DATA[b.name]?.power || 0;
    return pb - pa;
  });
  // 70% chance to pick strongest, 30% random
  if (Math.random() < 0.7) return available[0].name;
  return available[Math.floor(Math.random() * available.length)].name;
}

// ----------------------------------------------------------
// Generate a wild pokemon for the given zone
// ----------------------------------------------------------
function generateWildPokemon(zone) {
  const table = WILD_ENCOUNTERS[zone];
  if (!table) return null;

  // Weighted random selection
  const totalWeight = table.reduce((s, e) => s + e[3], 0);
  let roll = Math.random() * totalWeight;
  let chosen;
  for (const entry of table) {
    roll -= entry[3];
    if (roll <= 0) { chosen = entry; break; }
  }
  if (!chosen) chosen = table[0];

  const [name, minLv, maxLv] = chosen;
  const level = minLv + Math.floor(Math.random() * (maxLv - minLv + 1));
  return createPlayerPokemon(name, level);
}

// ----------------------------------------------------------
// XP calculation (Gen V formula, wild)
// ----------------------------------------------------------
function calcXP(fainted, winnerLevel) {
  const species = POKEMON_DATA[fainted.species];
  return Math.max(1, Math.floor((species.xpYield * fainted.level) / 7));
}

// ----------------------------------------------------------
// Battle state helpers
// ----------------------------------------------------------
function saveBattle(state) {
  PropertiesService.getScriptProperties().setProperty(BATTLE_KEY, JSON.stringify(state));
}

function loadBattle() {
  const raw = PropertiesService.getScriptProperties().getProperty(BATTLE_KEY);
  return raw ? JSON.parse(raw) : null;
}

function clearBattle() {
  PropertiesService.getScriptProperties().deleteProperty(BATTLE_KEY);
}

// Strip data not needed by the UI
function sanitizeBattleState(bs) {
  return {
    player: {
      nickname: bs.player.nickname,
      species:  bs.player.species,
      level:    bs.player.level,
      hp:       bs.player.hp,
      maxHp:    bs.player.maxHp,
      status:   bs.player.status,
      moves:    bs.player.moves,
      xp:       bs.player.xp,
      xpNext:   bs.player.xpNext,
      sprite:   POKEMON_DATA[bs.player.species]?.sprite || '?',
    },
    enemy: {
      nickname: bs.enemy.nickname,
      species:  bs.enemy.species,
      level:    bs.enemy.level,
      hp:       bs.enemy.hp,
      maxHp:    bs.enemy.maxHp,
      status:   bs.enemy.status,
      sprite:   POKEMON_DATA[bs.enemy.species]?.sprite || '?',
    },
    log:    bs.log.slice(-8),  // last 8 lines
    turn:   bs.turn,
    over:   bs.over,
    result: bs.result,
  };
}

// Write updated player pokemon back to save file after battle
function persistPlayerPokemon(bs) {
  const playerData = loadPlayer();
  if (!playerData) return;
  playerData.party[bs.playerPartyIndex] = bs.player;
  // If player blacked out, restore party to half HP
  if (bs.result === 'lose') restoreParty(playerData.party);
  savePlayer(playerData);
  clearBattle();
}
