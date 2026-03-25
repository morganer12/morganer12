// ============================================================
// World.gs  –  Overworld map rendering and movement
// ============================================================

const MAP_SHEET_NAME = 'World';
const MAP_COLS = 20;
const MAP_ROWS_COUNT = 15;
const CELL_W = 30;   // pixels wide
const CELL_H = 30;   // pixels tall

// ----------------------------------------------------------
// Get or create the world sheet
// ----------------------------------------------------------
function getWorldSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(MAP_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(MAP_SHEET_NAME);
    sheet.setTabColor('#228B22');
  }
  return sheet;
}

// ----------------------------------------------------------
// Full map render (called on new game / load game)
// ----------------------------------------------------------
function renderWorld(player) {
  const sheet = getWorldSheet();
  SpreadsheetApp.getActiveSpreadsheet().setActiveSheet(sheet);

  // Set column widths and row heights
  for (let c = 1; c <= MAP_COLS; c++) sheet.setColumnWidth(c, CELL_W);
  for (let r = 1; r <= MAP_ROWS_COUNT; r++) sheet.setRowHeight(r, CELL_H);

  sheet.clearContents();
  sheet.clearFormats();

  // Freeze header area
  const allRange = sheet.getRange(1, 1, MAP_ROWS_COUNT, MAP_COLS);
  allRange.setFontSize(10).setHorizontalAlignment('center').setVerticalAlignment('middle');

  // Draw map tiles
  for (let r = 0; r < MAP_ROWS_COUNT; r++) {
    const rowStr = MAP_ROWS[r] || '';
    for (let c = 0; c < MAP_COLS; c++) {
      const tileChar = rowStr[c] || 'M';
      const info = TILE_INFO[tileChar] || TILE_INFO['M'];
      const cell = sheet.getRange(r + 1, c + 1);
      cell.setBackground(info.bg)
          .setFontColor(info.fg)
          .setValue(info.icon);
    }
  }

  // Render status bar below map
  renderStatusBar(sheet, player);

  // Place player
  renderPlayer(sheet, player);
}

// ----------------------------------------------------------
// Re-render only the player position (fast update)
// ----------------------------------------------------------
function renderPlayer(sheet, player) {
  // Clear old player cell (just refresh by re-drawing all cells near the player is too slow,
  // so we track previous position in player data)
  if (player.prevX !== undefined && player.prevY !== undefined) {
    const oldTile = (MAP_ROWS[player.prevY] || '')[player.prevX] || 'M';
    const oldInfo = TILE_INFO[oldTile] || TILE_INFO['M'];
    const oldCell = sheet.getRange(player.prevY + 1, player.prevX + 1);
    oldCell.setBackground(oldInfo.bg).setFontColor(oldInfo.fg).setValue(oldInfo.icon);
  }

  // Draw player
  const playerCell = sheet.getRange(player.y + 1, player.x + 1);
  playerCell.setBackground('#FFD700').setFontColor('#000000').setValue('🧍');
}

// ----------------------------------------------------------
// Status bar (row 17-20)
// ----------------------------------------------------------
function renderStatusBar(sheet, player) {
  // Use rows 17+ for status info
  sheet.getRange(17, 1, 4, MAP_COLS).clearContent().clearFormat();

  const lead = player.party[0];
  if (!lead) return;

  const hpPct = Math.max(0, Math.floor((lead.hp / lead.maxHp) * 100));
  const hpBar = buildBar(hpPct, 20);
  const hpColor = hpPct > 50 ? '#00cc00' : hpPct > 25 ? '#ffcc00' : '#cc0000';

  sheet.getRange(17, 1, 1, MAP_COLS)
    .merge()
    .setBackground('#1a1a2e')
    .setFontColor('#ffffff')
    .setFontSize(11)
    .setFontWeight('bold')
    .setValue(`  Trainer: ${player.name}   |   Steps: ${player.steps}   |   Money: $${player.money}`);

  sheet.getRange(18, 1, 1, MAP_COLS)
    .merge()
    .setBackground('#16213e')
    .setFontColor('#ffffff')
    .setFontSize(10)
    .setValue(`  Lead: ${lead.nickname} Lv.${lead.level}  [${POKEMON_DATA[lead.species]?.types?.join('/')}]`);

  sheet.getRange(19, 1, 1, MAP_COLS)
    .merge()
    .setBackground(hpColor)
    .setFontColor('#000000')
    .setFontSize(10)
    .setValue(`  HP: ${lead.hp} / ${lead.maxHp}  ${hpBar}  ${hpPct}%  ${lead.status !== 'none' ? '  Status: ' + lead.status.toUpperCase() : ''}`);

  const moveStr = lead.moves.map(m => `${m.name}(${m.ppLeft}/${m.ppMax})`).join('  |  ');
  sheet.getRange(20, 1, 1, MAP_COLS)
    .merge()
    .setBackground('#0f3460')
    .setFontColor('#e0e0e0')
    .setFontSize(9)
    .setValue(`  Moves: ${moveStr}`);
}

function buildBar(pct, len) {
  const filled = Math.round(pct / 100 * len);
  return '█'.repeat(filled) + '░'.repeat(len - filled);
}

// ----------------------------------------------------------
// Player movement
// ----------------------------------------------------------
function movePlayer(dx, dy) {
  const player = loadPlayer();
  if (!player) {
    SpreadsheetApp.getUi().alert('No save found. Start a new game first!');
    return;
  }

  const newX = player.x + dx;
  const newY = player.y + dy;

  // Bounds check
  if (newX < 0 || newX >= MAP_COLS || newY < 0 || newY >= MAP_ROWS_COUNT) return;

  const tileChar = (MAP_ROWS[newY] || '')[newX] || 'M';
  const info = TILE_INFO[tileChar];

  if (!info || !info.walk) return; // blocked

  // Save previous position for erase
  player.prevX = player.x;
  player.prevY = player.y;
  player.x = newX;
  player.y = newY;
  player.steps += 1;
  player.encounterCooldown = Math.max(0, (player.encounterCooldown || 0) - 1);

  savePlayer(player);

  const sheet = getWorldSheet();
  SpreadsheetApp.getActiveSpreadsheet().setActiveSheet(sheet);
  renderPlayer(sheet, player);
  renderStatusBar(sheet, player);

  // Wild encounter check (tall grass, forest, cave)
  if (info.zone && player.encounterCooldown <= 0) {
    if (Math.random() < 0.15) {
      player.encounterCooldown = 3;
      savePlayer(player);
      triggerWildBattle(info.zone);
    }
  }
}

// ----------------------------------------------------------
// Trigger wild battle dialog
// ----------------------------------------------------------
function triggerWildBattle(zone) {
  const html = HtmlService.createHtmlOutputFromFile('BattleUI')
    .setWidth(520)
    .setHeight(600)
    .setTitle('Wild Battle!');

  // Pass zone via session storage trick: store in props temporarily
  PropertiesService.getScriptProperties().setProperty('PENDING_ZONE', zone);

  SpreadsheetApp.getUi().showModalDialog(html, 'Wild Battle!');
}

// ----------------------------------------------------------
// Called by BattleUI.html on load to kick off the battle
// ----------------------------------------------------------
function initBattle() {
  const zone = PropertiesService.getScriptProperties().getProperty('PENDING_ZONE') || 'route1';
  PropertiesService.getScriptProperties().deleteProperty('PENDING_ZONE');
  return startWildBattle(zone);
}

// ----------------------------------------------------------
// Called after battle ends — refresh world sheet
// ----------------------------------------------------------
function onBattleEnd() {
  const player = loadPlayer();
  if (player) {
    const sheet = getWorldSheet();
    renderStatusBar(sheet, player);
  }
}
