// ============================================================
// Code.gs  –  Entry point, menu, game flow
// ============================================================

// ----------------------------------------------------------
// Menu setup on spreadsheet open
// ----------------------------------------------------------
function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu('🎮 PokéScript')
    .addItem('🌟 New Game',    'startNewGame')
    .addItem('▶️  Continue',    'continueGame')
    .addSeparator()
    .addSubMenu(
      ui.createMenu('⬆️⬇️⬅️➡️ Move')
        .addItem('⬆️  Up',    'moveUp')
        .addItem('⬇️  Down',  'moveDown')
        .addItem('⬅️  Left',  'moveLeft')
        .addItem('➡️  Right', 'moveRight')
    )
    .addSeparator()
    .addItem('📋 Party / Status', 'showParty')
    .addItem('🔋 Rest (Heal Party)', 'healParty')
    .addItem('💾 Save Game',    'manualSave')
    .addSeparator()
    .addItem('❌ Reset Game',   'resetGame')
    .addToUi();

  ui.createMenu('🏀 NBA Career Sim')
    .addItem('🏀 Launch Game', 'openNBACareer')
    .addToUi();
}

// ----------------------------------------------------------
// New Game
// ----------------------------------------------------------
function startNewGame() {
  const existing = loadPlayer();
  if (existing) {
    const ui = SpreadsheetApp.getUi();
    const res = ui.alert(
      'New Game',
      'A save already exists. Starting a new game will erase it. Continue?',
      ui.ButtonSet.YES_NO
    );
    if (res !== ui.Button.YES) return;
  }
  deletePlayer();
  clearBattle();

  // Show starter selection dialog
  const html = HtmlService.createHtmlOutputFromFile('StarterUI')
    .setWidth(680)
    .setHeight(500)
    .setTitle('Choose Your Starter!');
  SpreadsheetApp.getUi().showModalDialog(html, 'Choose Your Starter!');
}

// Called by StarterUI.html when the player picks a starter
function beginGame(trainerName, starterName) {
  const player = getDefaultPlayer(trainerName, starterName);
  savePlayer(player);
  renderWorld(player);
  SpreadsheetApp.getUi().alert(
    `Welcome, ${trainerName}!`,
    `You received ${starterName}!\n\nUse the 🎮 PokéScript menu → Move to walk around.\nStep into tall grass 🌿 to find wild Pokémon!\n\nGood luck!`,
    SpreadsheetApp.getUi().ButtonSet.OK
  );
}

// ----------------------------------------------------------
// Continue saved game
// ----------------------------------------------------------
function continueGame() {
  const player = loadPlayer();
  if (!player) {
    SpreadsheetApp.getUi().alert('No save data found. Start a New Game first!');
    return;
  }
  renderWorld(player);
}

// ----------------------------------------------------------
// Movement
// ----------------------------------------------------------
function moveUp()    { movePlayer(0,  -1); }
function moveDown()  { movePlayer(0,   1); }
function moveLeft()  { movePlayer(-1,  0); }
function moveRight() { movePlayer( 1,  0); }

// ----------------------------------------------------------
// Party viewer
// ----------------------------------------------------------
function showParty() {
  const player = loadPlayer();
  if (!player) { SpreadsheetApp.getUi().alert('No save data found.'); return; }

  const html = HtmlService.createHtmlOutputFromFile('PartyUI')
    .setWidth(600)
    .setHeight(500)
    .setTitle('Your Party');
  SpreadsheetApp.getUi().showModalDialog(html, 'Your Party');
}

// Called by PartyUI.html
function getPartyData() {
  const player = loadPlayer();
  if (!player) return null;
  return {
    name:  player.name,
    money: player.money,
    steps: player.steps,
    party: player.party.map(p => ({
      nickname: p.nickname,
      species:  p.species,
      level:    p.level,
      hp:       p.hp,
      maxHp:    p.maxHp,
      xp:       p.xp,
      xpNext:   p.xpNext,
      status:   p.status,
      moves:    p.moves,
      sprite:   POKEMON_DATA[p.species]?.sprite || '?',
      types:    POKEMON_DATA[p.species]?.types || [],
    })),
  };
}

// ----------------------------------------------------------
// Heal party at a rest point
// ----------------------------------------------------------
function healParty() {
  const player = loadPlayer();
  if (!player) return;
  restoreParty(player.party);
  savePlayer(player);
  const sheet = getWorldSheet();
  renderStatusBar(sheet, player);
  SpreadsheetApp.getUi().alert('Your Pokémon have been healed!');
}

// ----------------------------------------------------------
// Manual save
// ----------------------------------------------------------
function manualSave() {
  const player = loadPlayer();
  if (!player) { SpreadsheetApp.getUi().alert('Nothing to save.'); return; }
  savePlayer(player);
  SpreadsheetApp.getUi().alert('Game saved!');
}

// ----------------------------------------------------------
// Reset / delete save
// ----------------------------------------------------------
function resetGame() {
  const ui = SpreadsheetApp.getUi();
  const res = ui.alert('Reset Game', 'This will delete all your progress. Are you sure?', ui.ButtonSet.YES_NO);
  if (res !== ui.Button.YES) return;
  deletePlayer();
  clearBattle();
  // Clear the world sheet
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(MAP_SHEET_NAME);
  if (sheet) sheet.clear();
  ui.alert('Game reset. Start a New Game to play again!');
}
