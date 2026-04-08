// ============================================================
// NBACareer.gs  –  NBA Career Sim game engine
// ============================================================

const NBA_SAVE_KEY = 'NBA_CAREER_SAVE';

// ----------------------------------------------------------
// Menu hook (called from Code.gs onOpen)
// ----------------------------------------------------------
function openNBACareer() {
  const html = HtmlService.createHtmlOutputFromFile('NBACareerUI')
    .setWidth(900)
    .setHeight(650)
    .setTitle('🏀 NBA Career Sim');
  SpreadsheetApp.getUi().showModalDialog(html, '🏀 NBA Career Sim');
}

// ----------------------------------------------------------
// Save / Load
// ----------------------------------------------------------
function nbaSaveGame(playerData) {
  PropertiesService.getScriptProperties().setProperty(NBA_SAVE_KEY, JSON.stringify(playerData));
  return true;
}

function nbaLoadGame() {
  const raw = PropertiesService.getScriptProperties().getProperty(NBA_SAVE_KEY);
  return raw ? JSON.parse(raw) : null;
}

function nbaDeleteSave() {
  PropertiesService.getScriptProperties().deleteProperty(NBA_SAVE_KEY);
  return true;
}

// ----------------------------------------------------------
// Teams
// ----------------------------------------------------------
const NBA_TEAMS = [
  { name:"Atlanta Hawks",          abbr:"ATL", ovr:78 },
  { name:"Boston Celtics",         abbr:"BOS", ovr:88 },
  { name:"Brooklyn Nets",          abbr:"BKN", ovr:72 },
  { name:"Charlotte Hornets",      abbr:"CHA", ovr:70 },
  { name:"Chicago Bulls",          abbr:"CHI", ovr:76 },
  { name:"Cleveland Cavaliers",    abbr:"CLE", ovr:85 },
  { name:"Dallas Mavericks",       abbr:"DAL", ovr:82 },
  { name:"Denver Nuggets",         abbr:"DEN", ovr:86 },
  { name:"Detroit Pistons",        abbr:"DET", ovr:68 },
  { name:"Golden State Warriors",  abbr:"GSW", ovr:80 },
  { name:"Houston Rockets",        abbr:"HOU", ovr:74 },
  { name:"Indiana Pacers",         abbr:"IND", ovr:79 },
  { name:"LA Clippers",            abbr:"LAC", ovr:77 },
  { name:"Los Angeles Lakers",     abbr:"LAL", ovr:81 },
  { name:"Memphis Grizzlies",      abbr:"MEM", ovr:78 },
  { name:"Miami Heat",             abbr:"MIA", ovr:80 },
  { name:"Milwaukee Bucks",        abbr:"MIL", ovr:84 },
  { name:"Minnesota Timberwolves", abbr:"MIN", ovr:83 },
  { name:"New Orleans Pelicans",   abbr:"NOP", ovr:75 },
  { name:"New York Knicks",        abbr:"NYK", ovr:82 },
  { name:"Oklahoma City Thunder",  abbr:"OKC", ovr:87 },
  { name:"Orlando Magic",          abbr:"ORL", ovr:76 },
  { name:"Philadelphia 76ers",     abbr:"PHI", ovr:79 },
  { name:"Phoenix Suns",           abbr:"PHX", ovr:78 },
  { name:"Portland Trail Blazers", abbr:"POR", ovr:69 },
  { name:"Sacramento Kings",       abbr:"SAC", ovr:77 },
  { name:"San Antonio Spurs",      abbr:"SAS", ovr:71 },
  { name:"Toronto Raptors",        abbr:"TOR", ovr:73 },
  { name:"Utah Jazz",              abbr:"UTA", ovr:70 },
  { name:"Washington Wizards",     abbr:"WAS", ovr:67 },
];

// ----------------------------------------------------------
// Position attribute defaults
// ----------------------------------------------------------
const NBA_POS_DEFAULTS = {
  PG: { shooting:72, threePoint:70, insideScoring:65, defense:65, athleticism:72, playmaking:78, rebounding:55 },
  SG: { shooting:75, threePoint:73, insideScoring:68, defense:66, athleticism:74, playmaking:70, rebounding:58 },
  SF: { shooting:70, threePoint:68, insideScoring:72, defense:70, athleticism:75, playmaking:65, rebounding:65 },
  PF: { shooting:65, threePoint:60, insideScoring:76, defense:73, athleticism:76, playmaking:60, rebounding:75 },
  C:  { shooting:58, threePoint:50, insideScoring:80, defense:76, athleticism:70, playmaking:55, rebounding:82 },
};

// ----------------------------------------------------------
// Badges
// ----------------------------------------------------------
const NBA_BADGES = [
  { id:"sharpshooter",  name:"Sharpshooter",   desc:"Elite three-point shooting",     stat:"threePoint",    threshold:[78,85,92,97] },
  { id:"slasher",       name:"Slasher",         desc:"Dominant inside scoring",        stat:"insideScoring", threshold:[78,85,92,97] },
  { id:"playmaker",     name:"Playmaker",       desc:"Elite court vision and passing", stat:"playmaking",    threshold:[78,85,92,97] },
  { id:"rim_protector", name:"Rim Protector",   desc:"Dominant shot blocker",          stat:"defense",       threshold:[78,85,92,97] },
  { id:"glass_cleaner", name:"Glass Cleaner",   desc:"Elite rebounder",               stat:"rebounding",    threshold:[78,85,92,97] },
  { id:"iron_man",      name:"Iron Man",        desc:"Play every game in a season",   type:"games",         threshold:[41,62,72,82] },
  { id:"scorer",        name:"Bucket Getter",   desc:"High scoring average",          type:"ppg",           threshold:[15,20,25,30] },
  { id:"facilitator",   name:"Dime Dropper",    desc:"High assist average",           type:"apg",           threshold:[5,7,9,11] },
  { id:"clutch",        name:"Clutch Gene",     desc:"Win close playoff games",       type:"special",       threshold:[1,3,5,8] },
];
const NBA_BADGE_TIERS = ["Bronze","Silver","Gold","Hall of Fame"];

// ----------------------------------------------------------
// Data getters for UI
// ----------------------------------------------------------
function nbaGetTeams()       { return NBA_TEAMS; }
function nbaGetPositions()   { return NBA_POS_DEFAULTS; }
function nbaGetBadgesInfo()  { return { badges:NBA_BADGES, tiers:NBA_BADGE_TIERS }; }

// ----------------------------------------------------------
// Player creation
// ----------------------------------------------------------
function nbaCreatePlayer(name, position, teamIndex) {
  const defaults = NBA_POS_DEFAULTS[position];
  const team = NBA_TEAMS[teamIndex];
  const attrs = {};
  for (const key in defaults) {
    attrs[key] = defaults[key] + Math.floor(Math.random() * 7) - 3;
  }
  return {
    name:            name,
    position:        position,
    team:            team,
    teamIndex:       teamIndex,
    attributes:      attrs,
    ovr:             nbaCalcOVR(attrs),
    vc:              0,
    season:          1,
    gamesPlayed:     0,
    seasonStats:     { points:0, rebounds:0, assists:0, steals:0, blocks:0, fgm:0, fga:0, tpm:0, tpa:0 },
    careerStats:     { points:0, rebounds:0, assists:0, steals:0, blocks:0, gamesPlayed:0 },
    gameLog:         [],
    badges:          {},
    awards:          [],
    seasonRecord:    { wins:0, losses:0 },
    playoffRound:    0,
    playoffResults:  [],
    isRookie:        true,
    allSeasonAverages: [],
    clutchWins:      0,
    championships:   0,
  };
}

function nbaCalcOVR(attrs) {
  let total = 0, count = 0;
  for (const key in attrs) { total += attrs[key]; count++; }
  return Math.round(total / count);
}

// ----------------------------------------------------------
// Game simulation
// ----------------------------------------------------------
function nbaSimGame(player, isPlayoff) {
  const attrs = player.attributes;
  const teamOvr = player.team.ovr;

  // Pick random opponent
  let oppIdx = Math.floor(Math.random() * NBA_TEAMS.length);
  while (oppIdx === player.teamIndex) oppIdx = Math.floor(Math.random() * NBA_TEAMS.length);
  const opponent = NBA_TEAMS[oppIdx];

  const minutes = 28 + Math.floor(Math.random() * 12);
  const minF = minutes / 36;

  // Field goals
  const fga = Math.floor((8 + Math.random() * 14) * minF);
  let fgPct = (attrs.shooting + attrs.insideScoring) / 200 * 0.55 + Math.random() * 0.12 - 0.06;
  fgPct = Math.max(0.25, Math.min(0.70, fgPct));
  const fgm = Math.round(fga * fgPct);

  // Three pointers
  const tpa = Math.floor((1 + Math.random() * 8) * minF * (attrs.threePoint / 80));
  let tpPct = attrs.threePoint / 100 * 0.45 + Math.random() * 0.15 - 0.075;
  tpPct = Math.max(0.15, Math.min(0.60, tpPct));
  let tpm = Math.round(tpa * tpPct);
  tpm = Math.min(tpm, fgm);

  // Free throws
  const fta = Math.floor((2 + Math.random() * 8) * minF * (attrs.athleticism / 80));
  let ftPct = 0.65 + (attrs.shooting / 100) * 0.25 + Math.random() * 0.1 - 0.05;
  ftPct = Math.max(0.50, Math.min(0.95, ftPct));
  const ftm = Math.round(fta * ftPct);

  const points   = (fgm - tpm) * 2 + tpm * 3 + ftm;
  const rebounds  = Math.round((2 + Math.random() * 10) * minF * (attrs.rebounding / 75));
  const assists   = Math.round((1 + Math.random() * 10) * minF * (attrs.playmaking / 75));
  const steals    = Math.round((Math.random() * 4) * minF * (attrs.defense / 80));
  const blocks    = Math.round((Math.random() * 4) * minF * (attrs.defense / 85));

  // Win/loss
  const impact   = (points + rebounds * 0.8 + assists * 1.2 + steals * 1.5 + blocks * 1.5) / 40;
  const teamAdv  = (teamOvr - opponent.ovr) / 20;
  let winChance  = 0.5 + teamAdv * 0.15 + impact * 0.08 + (Math.random() * 0.2 - 0.1);
  winChance = Math.max(0.15, Math.min(0.85, winChance));
  const won = Math.random() < winChance;

  let teamScore = 95 + Math.floor(Math.random() * 25);
  let oppScore  = won ? teamScore - 1 - Math.floor(Math.random() * 20)
                      : teamScore + 1 + Math.floor(Math.random() * 20);

  const isClutch = won && Math.abs(teamScore - oppScore) <= 5 && isPlayoff;
  const vcEarned = Math.floor(50 + points * 5 + rebounds * 3 + assists * 4 + steals * 6 + blocks * 6 + (won ? 100 : 0) + (isPlayoff ? 75 : 0));

  return {
    opponent, won, teamScore, oppScore, isClutch, vcEarned,
    isPlayoff: isPlayoff || false,
    stats: { points, rebounds, assists, steals, blocks, minutes, fgm, fga, tpm, tpa, ftm, fta },
  };
}

// ----------------------------------------------------------
// Play a game and update player state
// ----------------------------------------------------------
function nbaPlayGame(playerData, isPlayoff) {
  const p = playerData;
  const r = nbaSimGame(p, isPlayoff);
  const s = r.stats;

  // Season stats
  p.seasonStats.points   += s.points;
  p.seasonStats.rebounds  += s.rebounds;
  p.seasonStats.assists   += s.assists;
  p.seasonStats.steals    += s.steals;
  p.seasonStats.blocks    += s.blocks;
  p.seasonStats.fgm       += s.fgm;
  p.seasonStats.fga       += s.fga;
  p.seasonStats.tpm       += s.tpm;
  p.seasonStats.tpa       += s.tpa;

  // Career stats
  p.careerStats.points     += s.points;
  p.careerStats.rebounds    += s.rebounds;
  p.careerStats.assists     += s.assists;
  p.careerStats.steals      += s.steals;
  p.careerStats.blocks      += s.blocks;
  p.careerStats.gamesPlayed += 1;

  p.gamesPlayed += 1;
  p.vc          += r.vcEarned;
  if (r.won) p.seasonRecord.wins++; else p.seasonRecord.losses++;
  if (r.isClutch) p.clutchWins = (p.clutchWins || 0) + 1;

  // Game log (keep last 20)
  p.gameLog.unshift(r);
  if (p.gameLog.length > 20) p.gameLog = p.gameLog.slice(0, 20);

  p.badges = nbaCheckBadges(p);
  return { player: p, result: r };
}

// ----------------------------------------------------------
// Sim multiple games
// ----------------------------------------------------------
function nbaSimMultiple(playerData, count, isPlayoff) {
  const results = [];
  for (let i = 0; i < count; i++) {
    if (!isPlayoff && playerData.gamesPlayed >= 82) break;
    const out = nbaPlayGame(playerData, isPlayoff);
    playerData = out.player;
    results.push(out.result);
  }
  return { player: playerData, results };
}

// ----------------------------------------------------------
// Playoffs
// ----------------------------------------------------------
function nbaSimPlayoffs(playerData) {
  const rounds = ["First Round","Conference Semis","Conference Finals","NBA Finals"];
  const allResults = [];

  for (let r = 0; r < rounds.length; r++) {
    let rW = 0, rL = 0;
    const games = [];
    for (let g = 0; g < 7; g++) {
      const out = nbaPlayGame(playerData, true);
      playerData = out.player;
      games.push(out.result);
      if (out.result.won) rW++; else rL++;
      if (rW === 4 || rL === 4) break;
    }
    const won = rW === 4;
    allResults.push({ round:rounds[r], wins:rW, losses:rL, won, games });
    playerData.playoffRound = r + 1;
    if (!won) break;
  }

  if (allResults.length === 4 && allResults[3].won) {
    playerData.championships = (playerData.championships || 0) + 1;
    playerData.awards.push("NBA Champion (Season " + playerData.season + ")");
    playerData.awards.push("Finals MVP (Season " + playerData.season + ")");
  }
  playerData.playoffResults = allResults;
  return { player: playerData, results: allResults };
}

// ----------------------------------------------------------
// End season / awards
// ----------------------------------------------------------
function nbaEndSeason(playerData) {
  const p = playerData;
  const gp = p.gamesPlayed;
  if (gp === 0) return { player: p, awards: [], seasonAvg: null };

  const ppg = p.seasonStats.points / gp;
  const rpg = p.seasonStats.rebounds / gp;
  const apg = p.seasonStats.assists / gp;
  const spg = p.seasonStats.steals / gp;
  const bpg = p.seasonStats.blocks / gp;

  const seasonAvg = {
    season: p.season, gp,
    ppg: Math.round(ppg * 10) / 10,
    rpg: Math.round(rpg * 10) / 10,
    apg: Math.round(apg * 10) / 10,
    spg: Math.round(spg * 10) / 10,
    bpg: Math.round(bpg * 10) / 10,
    record: p.seasonRecord.wins + "-" + p.seasonRecord.losses,
  };
  p.allSeasonAverages.push(seasonAvg);

  // Awards
  const aw = [];
  if (p.isRookie && ppg >= 12 && gp >= 40) {
    if (ppg >= 15 || Math.random() < ppg / 30) aw.push("Rookie of the Year (Season " + p.season + ")");
  }
  if (ppg >= 15 && gp >= 40) {
    if (ppg >= 18 || Math.random() < (ppg - 12) / 20) aw.push("All-Star (Season " + p.season + ")");
  }
  if (ppg >= 22 && gp >= 55) aw.push("All-NBA Team (Season " + p.season + ")");
  if (ppg >= 24 && gp >= 60 && p.seasonRecord.wins >= 45) {
    if (ppg >= 27 && p.seasonRecord.wins >= 50 || Math.random() < (ppg - 20) / 25) aw.push("MVP (Season " + p.season + ")");
  }
  if ((spg + bpg) >= 4 && gp >= 60) aw.push("Defensive Player of the Year (Season " + p.season + ")");
  p.awards = p.awards.concat(aw);

  // Prepare next season
  p.season++;
  p.gamesPlayed = 0;
  p.seasonStats = { points:0, rebounds:0, assists:0, steals:0, blocks:0, fgm:0, fga:0, tpm:0, tpa:0 };
  p.seasonRecord = { wins:0, losses:0 };
  p.gameLog = [];
  p.isRookie = false;
  p.playoffRound = 0;
  p.playoffResults = [];

  // Natural attribute growth (diminishing)
  const growthCap = Math.max(0, 4 - p.season * 0.3);
  for (const key in p.attributes) {
    p.attributes[key] = Math.min(99, p.attributes[key] + Math.floor(Math.random() * growthCap));
  }
  p.ovr = nbaCalcOVR(p.attributes);

  return { player: p, awards: aw, seasonAvg };
}

// ----------------------------------------------------------
// Upgrades
// ----------------------------------------------------------
function nbaGetUpgradeCost(val) {
  if (val < 70) return 200;
  if (val < 80) return 500;
  if (val < 85) return 1000;
  if (val < 90) return 2000;
  if (val < 95) return 4000;
  return 8000;
}

function nbaUpgradeAttribute(playerData, attribute) {
  const p = playerData;
  const cur = p.attributes[attribute];
  if (cur >= 99) return { player: p, success: false, message: "Already maxed out!" };
  const cost = nbaGetUpgradeCost(cur);
  if (p.vc < cost) return { player: p, success: false, message: "Not enough VC! Need " + cost };
  p.vc -= cost;
  p.attributes[attribute] += 1;
  p.ovr = nbaCalcOVR(p.attributes);
  p.badges = nbaCheckBadges(p);
  return { player: p, success: true, message: attribute + " upgraded to " + p.attributes[attribute] + "!" };
}

// ----------------------------------------------------------
// Badge checking
// ----------------------------------------------------------
function nbaCheckBadges(player) {
  const badges = player.badges || {};
  const gp = Math.max(1, player.gamesPlayed);

  for (const badge of NBA_BADGES) {
    let value = 0;
    if (badge.stat)               value = player.attributes[badge.stat];
    else if (badge.type === "games")   value = player.gamesPlayed;
    else if (badge.type === "ppg")     value = player.seasonStats.points / gp;
    else if (badge.type === "apg")     value = player.seasonStats.assists / gp;
    else if (badge.type === "special") value = player.clutchWins || 0;

    const cur = badges[badge.id] !== undefined ? badges[badge.id] : -1;
    for (let t = 0; t < badge.threshold.length; t++) {
      if (value >= badge.threshold[t] && t > cur) badges[badge.id] = t;
    }
  }
  return badges;
}
