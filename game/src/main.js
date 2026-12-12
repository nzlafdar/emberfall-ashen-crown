// Emberfall — a complete roguelike deckbuilder: branching map, turn-based card
// combat, relics, potions, rest sites, shops, events, elites and three bosses.
import { makeRng, randomSeedWord } from './rng.js';
import { sfx, toggleMute, isMuted } from './audio.js';
import { scenerySvg, heroSvg, foeSvg, cardArtSvg, emberField } from './art.js';
import { CARDS, STARTER_DECK, RELICS, POTIONS, FOES, ELITES, BOSSES, ACTS, EVENTS, NODE_META, upgradedCard } from './data.js';

const app = document.getElementById('app');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
let uid = 1;
let run = null;          // the current run (null on the title screen)
let screen = 'title';    // title | map | combat | reward | rest | shop | event | pick | end
let combat = null;
let overlay = null;      // 'deck' | 'howto' | null
let pickCtx = null;      // card-picker context (upgrade / remove)
let shopStock = null;
let currentEvent = null;
let eventResult = '';
let rewardCtx = null;
let fx = { shake: false, hero: '', foes: {}, floaters: [], banner: '' };
let titleSeed = (params.get('seed') || randomSeedWord()).toUpperCase();

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const defCache = {};
function cardDef(inst) {
  const key = inst.id + (inst.up ? '+' : '');
  if (!defCache[key]) defCache[key] = inst.up ? upgradedCard(CARDS[inst.id]) : CARDS[inst.id];
  return defCache[key];
}
const newCard = (id, up = false) => ({ id, up, uid: uid++ });
const fmtTime = (ms) => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function announce(msg) { statusEl.textContent = msg; }

/* ============================== run & map ============================== */
function startRun(seedWord) {
  const rng = makeRng(seedWord);
  run = {
    seed: seedWord, rng, act: 1, hp: 72, maxHp: 72, gold: 99,
    deck: STARTER_DECK.map((id) => newCard(id)),
    relics: [], potions: ['fire'], phoenixUsed: false,
    map: null, pos: null, open: [], stats: { kills: 0, floors: 0, cardsPlayed: 0, start: Date.now() },
    won: false,
  };
  run.map = generateMap(rng, 1);
  run.open = run.map[0].map((n) => n.id);
  screen = 'map'; combat = null; overlay = null;
  sfx.power(); render();
}
function generateMap(rng, act) {
  const rows = [];
  const ROWS = 8;
  for (let r = 0; r < ROWS; r++) {
    const count = r === 0 ? 3 : rng.range(3, 4);
    const row = [];
    for (let c = 0; c < count; c++) {
      let type = 'combat';
      const roll = rng.next();
      if (r === ROWS - 1) type = c % 2 ? 'shop' : 'rest';
      else if (r >= 3 && roll < 0.16) type = 'elite';
      else if (r >= 1 && roll < 0.30) type = 'event';
      else if (r >= 2 && roll < 0.42) type = 'rest';
      else if (r >= 2 && roll < 0.52) type = 'shop';
      row.push({ id: r + '-' + c, row: r, col: c, type, x: 0, y: 0, next: [], done: false });
    }
    rows.push(row);
  }
  rows.push([{ id: 'boss', row: ROWS, col: 0, type: 'boss', x: 50, y: 4, next: [], done: false }]);
  // positions: boss at top, row 0 at the bottom
  rows.forEach((row, r) => row.forEach((n, c) => {
    n.x = row.length === 1 ? 50 : 16 + (68 * c) / (row.length - 1) + rng.range(-3, 3);
    n.y = 93 - (r * 89) / ROWS;
  }));
  for (let r = 0; r < ROWS; r++) {
    for (const n of rows[r]) {
      const sorted = [...rows[r + 1]].sort((a, b) => Math.abs(a.x - n.x) - Math.abs(b.x - n.x));
      n.next = [sorted[0].id];
      if (sorted[1] && rng.chance(0.55)) n.next.push(sorted[1].id);
    }
    for (const m of rows[r + 1]) { // no orphan nodes
      if (!rows[r].some((n) => n.next.includes(m.id))) {
        const near = [...rows[r]].sort((a, b) => Math.abs(a.x - m.x) - Math.abs(b.x - m.x))[0];
        near.next.push(m.id);
      }
    }
  }
  return rows;
}
const nodeById = (id) => run.map.flat().find((n) => n.id === id);
function completeNode() {
  const node = nodeById(run.pos);
  if (node) { node.done = true; run.open = node.next; }
  run.stats.floors++;
  screen = 'map'; render();
}
function enterNode(id) {
  if (!run.open.includes(id)) return;
  run.pos = id;
  const node = nodeById(id);
  sfx.click();
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') startCombat(node.type);
  else if (node.type === 'rest') { screen = 'rest'; render(); }
  else if (node.type === 'shop') { openShop(); }
  else if (node.type === 'event') { currentEvent = run.rng.pick(EVENTS); eventResult = ''; screen = 'event'; render(); }
}

/* ============================== combat ============================== */
function makeFoe(template, scale) {
  const hp = Math.round(run.rng.range(template.hp[0], template.hp[1]) * scale);
  return {
    name: template.name, art: template.art, hp, maxHp: hp, block: 0,
    str: 0, weak: 0, vuln: 0, ember: 0, moves: template.moves,
    moveIdx: run.rng.range(0, template.moves.length - 1), dead: false,
  };
}
function startCombat(kind) {
  const scale = 1 + (run.act - 1) * 0.22;
  let foes;
  if (kind === 'boss') foes = [makeFoe(BOSSES[run.act - 1], 1)];
  else if (kind === 'elite') foes = [makeFoe(run.rng.pick(Object.values(ELITES)), scale)];
  else foes = run.rng.pick(ACTS[run.act - 1].foes).map((k) => makeFoe(FOES[k], scale));
  combat = {
    kind, foes, turn: 0, energy: 0, maxEnergy: 3, block: 0, str: 0, weak: 0, vuln: 0, ember: 0,
    powers: { blockTurn: 0, emberTurn: 0, drawTurn: 0 },
    drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [], selected: -1, busy: false, log: [],
  };
  if (run.relics.includes('whetstone')) combat.str += 1;
  if (run.relics.includes('ironbark')) combat.block += 8;
  if (run.relics.includes('bloodvial')) healPlayer(2, true);
  screen = 'combat';
  fx.banner = kind === 'boss' ? '👑 ' + foes[0].name.toUpperCase() : kind === 'elite' ? '💀 ELITE' : '';
  logLine(kind === 'boss' ? foes[0].name + ' rises from the ash!' : 'Enemies approach through the cinders.');
  beginPlayerTurn(true);
}
function logLine(msg) { combat.log.unshift(msg); combat.log = combat.log.slice(0, 6); announce(msg); }
function drawCards(n) {
  for (let i = 0; i < n; i++) {
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) break;
      combat.drawPile = run.rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      logLine('Discard pile reshuffled into the draw pile.');
    }
    if (combat.hand.length < 10) combat.hand.push(combat.drawPile.pop());
  }
  sfx.draw();
}
function beginPlayerTurn(first = false) {
  combat.turn++;
  combat.block = first ? combat.block : 0;
  combat.energy = combat.maxEnergy + (first && run.relics.includes('crownshard') ? 1 : 0);
  if (combat.powers.blockTurn) combat.block += combat.powers.blockTurn;
  if (combat.powers.emberTurn) combat.foes.forEach((f) => { if (!f.dead) f.ember += combat.powers.emberTurn; });
  if (combat.ember > 0) { hurtPlayer(combat.ember, 'Ember'); combat.ember--; if (run.hp <= 0) return; }
  drawCards(5 + combat.powers.drawTurn + (first && run.relics.includes('lantern') ? 1 : 0));
  combat.selected = -1; combat.busy = false;
  render();
}
function needsTarget(d) {
  return !d.aoe && (d.dmg || d.ember || d.vuln || d.weak) && !d.emberAll && !d.weakAll;
}
function aliveFoes() { return combat.foes.filter((f) => !f.dead); }
function tryPlayCard(handIdx) {
  if (!combat || combat.busy) return;
  const inst = combat.hand[handIdx]; if (!inst) return;
  const d = cardDef(inst);
  if (d.cost > combat.energy) { logLine('Not enough Energy for ' + d.name + '.'); sfx.hurt(); render(); return; }
  if (needsTarget(d) && aliveFoes().length > 1) {
    combat.selected = combat.selected === handIdx ? -1 : handIdx;
    sfx.click(); render(); return;
  }
  playCard(handIdx, aliveFoes()[0]);
}
function playCard(handIdx, target) {
  const inst = combat.hand[handIdx];
  const d = cardDef(inst);
  combat.energy -= d.cost;
  combat.hand.splice(handIdx, 1);
  combat.selected = -1;
  run.stats.cardsPlayed++;
  fx.hero = 'lunge';
  if (d.selfDmg) hurtPlayer(d.selfDmg, d.name, true);
  if (d.block) { combat.block += d.block; floater(16, 52, '+' + d.block + ' 🛡️', 'block'); sfx.block(); }
  if (d.heal) healPlayer(d.heal);
  if (d.energy) combat.energy += d.energy;
  if (d.power === 'strength') { combat.str += d.amt; floater(16, 44, '+' + d.amt + ' 💪', 'ember'); sfx.power(); }
  else if (d.power) { combat.powers[d.power] += d.amt; sfx.power(); }
  if (d.weakAll) aliveFoes().forEach((f) => f.weak += d.weakAll);
  if (d.emberAll) aliveFoes().forEach((f) => f.ember += d.emberAll);
  const targets = d.aoe ? aliveFoes() : (target ? [target] : []);
  for (const foe of targets) {
    if (d.ember) foe.ember += d.ember;
    if (d.vuln) foe.vuln += d.vuln;
    if (d.weak) foe.weak += d.weak;
    if (d.dmg) {
      const hits = d.hits || 1;
      for (let h = 0; h < hits && !foe.dead; h++) {
        let dmg = d.dmg + combat.str;
        if (d.bonusLow && foe.hp <= foe.maxHp / 2 && h === 0) dmg += d.bonusLow;
        if (combat.weak > 0) dmg = Math.floor(dmg * 0.75);
        if (foe.vuln > 0) dmg = Math.floor(dmg * 1.5);
        damageFoe(foe, dmg);
      }
      if (d.cost >= 2 || d.rarity === 'rare') sfx.heavy(); else sfx.slash();
    }
  }
  if (d.ember || d.emberAll) sfx.fire();
  if (d.draw) drawCards(d.draw);
  logLine('Played ' + d.name + '.');
  if (d.type === 'power' || d.exhaust) combat.exhaustPile.push(inst);
  else combat.discardPile.push(inst);
  render();
  setTimeout(() => { fx.hero = ''; if (screen === 'combat') render(); }, 380);
  checkCombatEnd();
}
function foeX(foe) {
  const i = combat.foes.indexOf(foe);
  return combat.foes.length === 1 ? 76 : 58 + i * (34 / Math.max(1, combat.foes.length - 1));
}
function floater(x, y, text, cls = '') {
  const id = uid++;
  fx.floaters.push({ id, x, y, text, cls });
  setTimeout(() => { fx.floaters = fx.floaters.filter((f) => f.id !== id); if (screen === 'combat') render(); }, 1080);
}
function damageFoe(foe, dmg) {
  const blocked = Math.min(foe.block, dmg);
  foe.block -= blocked;
  const dealt = dmg - blocked;
  foe.hp -= dealt;
  fx.foes[combat.foes.indexOf(foe)] = 'hitflash lunge-l';
  floater(foeX(foe), 30, dealt > 0 ? '-' + dealt : 'Blocked', dealt > 0 ? '' : 'block');
  if (foe.hp <= 0 && !foe.dead) {
    foe.hp = 0; foe.dead = true; run.stats.kills++;
    fx.foes[combat.foes.indexOf(foe)] = 'dying';
    sfx.death(); logLine(foe.name + ' crumbles to ash!');
  }
  setTimeout(() => { fx.foes = {}; if (screen === 'combat') render(); }, 720);
}
function healPlayer(n, silent = false) {
  run.hp = Math.min(run.maxHp, run.hp + n);
  if (!silent) { floater(16, 40, '+' + n + ' ❤️', 'heal'); sfx.heal(); }
}
function hurtPlayer(dmg, source, ignoreBlock = false) {
  let dealt = dmg;
  if (!ignoreBlock) { const blocked = Math.min(combat ? combat.block : 0, dmg); if (combat) combat.block -= blocked; dealt = dmg - blocked; }
  run.hp -= dealt;
  if (dealt > 0) { fx.shake = true; floater(16, 34, '-' + dealt, ''); sfx.hurt(); }
  else if (combat) floater(16, 34, 'Blocked 🛡️', 'block');
  logLine(source + ' hits you for ' + dealt + (dealt < dmg ? ' (' + (dmg - dealt) + ' blocked)' : '') + '.');
  setTimeout(() => { fx.shake = false; if (screen === 'combat') render(); }, 420);
  if (run.hp <= 0) {
    if (run.relics.includes('phoenixegg') && !run.phoenixUsed) {
      run.phoenixUsed = true;
      run.hp = Math.max(1, Math.round(run.maxHp * 0.3));
      fx.banner = '🥚 PHOENIX RISING!';
      logLine('The Phoenix Egg cracks — you rise from the ash!');
      sfx.victory();
    } else { run.hp = 0; endRun(false); }
  }
}
function checkCombatEnd() {
  if (!combat || aliveFoes().length > 0 || run.hp <= 0) return false;
  combat.busy = true;
  const kind = combat.kind;
  setTimeout(() => {
    if (run.relics.includes('emberheart')) run.hp = Math.min(run.maxHp, run.hp + 6);
    let gold = kind === 'boss' ? 140 : kind === 'elite' ? run.rng.range(55, 80) : run.rng.range(18, 34);
    if (run.relics.includes('coinpurse')) gold = Math.round(gold * 1.25);
    run.gold += gold;
    rewardCtx = {
      kind, gold,
      cards: rollCardChoices(kind === 'boss' ? 1 : 3),
      relic: kind !== 'combat' ? rollRelic() : null,
      potion: run.rng.chance(0.35) && run.potions.length < 3 ? run.rng.pick(Object.keys(POTIONS)) : null,
    };
    if (rewardCtx.potion) run.potions.push(rewardCtx.potion);
    combat = null; screen = 'reward'; sfx.coin(); render();
  }, 750);
  return true;
}
function rollCardChoices(n) {
  const pool = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
  const out = [];
  while (out.length < n) {
    const roll = run.rng.next();
    const want = roll < 0.55 ? 'common' : roll < 0.88 ? 'uncommon' : 'rare';
    const id = run.rng.pick(pool.filter((c) => CARDS[c].rarity === want));
    if (!out.includes(id)) out.push(id);
  }
  return out;
}
function rollRelic() {
  const left = Object.keys(RELICS).filter((r) => !run.relics.includes(r));
  return left.length ? run.rng.pick(left) : null;
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function endTurn() {
  if (!combat || combat.busy) return;
  combat.busy = true; combat.selected = -1;
  combat.discardPile.push(...combat.hand); combat.hand = [];
  if (combat.weak > 0) combat.weak--;
  if (combat.vuln > 0) combat.vuln--;
  render();
  await wait(420);
  for (const foe of combat.foes) {
    if (!combat || run.hp <= 0) return;
    if (foe.dead) continue;
    foe.block = 0;
    if (foe.ember > 0) {
      damageFoe(foe, foe.ember);
      floater(foeX(foe), 22, '🔥' + foe.ember, 'ember');
      foe.ember--; render(); await wait(560);
      if (foe.dead) { if (checkCombatEnd()) return; continue; }
    }
    const move = foe.moves[foe.moveIdx % foe.moves.length];
    foe.moveIdx++;
    fx.foes[combat.foes.indexOf(foe)] = 'lunge-l';
    if (move.k === 'attack') {
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h++) {
        let dmg = move.dmg + foe.str;
        if (foe.weak > 0) dmg = Math.floor(dmg * 0.75);
        if (combat.vuln > 0) dmg = Math.floor(dmg * 1.5);
        hurtPlayer(dmg, foe.name);
        render(); await wait(430);
        if (run.hp <= 0) return;
      }
    } else if (move.k === 'block') { foe.block += move.amt; floater(foeX(foe), 30, '+' + move.amt + ' 🛡️', 'block'); sfx.block(); }
    else if (move.k === 'buff') { foe.str += move.str; floater(foeX(foe), 30, '+' + move.str + ' 💪', 'ember'); sfx.power(); }
    else if (move.k === 'debuff') {
      if (move.weak) combat.weak += move.weak;
      if (move.vuln) combat.vuln += move.vuln;
      floater(16, 30, move.weak ? 'Weak!' : 'Vulnerable!', 'ember'); sfx.hurt();
    } else if (move.k === 'ember') { combat.ember += move.amt; floater(16, 30, '🔥 Ember ' + move.amt, 'ember'); sfx.fire(); }
    logLine(foe.name + ' ' + describeMove(move, foe, true) + '.');
    if (foe.weak > 0) foe.weak--;
    if (foe.vuln > 0) foe.vuln--;
    render(); await wait(520);
    fx.foes = {};
  }
  if (combat && run.hp > 0) beginPlayerTurn();
}
function describeMove(move, foe, past = false) {
  if (move.k === 'attack') return (past ? 'attacks' : '⚔️ ' + (move.dmg + foe.str) + ((move.hits || 1) > 1 ? '×' + move.hits : ''));
  if (move.k === 'block') return past ? 'raises a guard' : '🛡️ Block ' + move.amt;
  if (move.k === 'buff') return past ? 'grows stronger' : '💪 Strength +' + move.str;
  if (move.k === 'debuff') return past ? 'curses you' : (move.weak ? '🌀 Weak ' + move.weak : '🎯 Vulnerable ' + move.vuln);
  return past ? 'sets you smouldering' : '🔥 Ember ' + move.amt;
}
function usePotion(idx) {
  const id = run.potions[idx]; if (!id) return;
  if (id === 'fire') {
    if (!combat || combat.busy) return;
    const target = aliveFoes()[0]; if (!target) return;
    run.potions.splice(idx, 1);
    sfx.fire(); damageFoe(target, 20); logLine('Fire Flask shatters on ' + target.name + '!');
    render(); checkCombatEnd(); return;
  }
  run.potions.splice(idx, 1);
  if (id === 'heal') { run.hp = Math.min(run.maxHp, run.hp + 12); sfx.heal(); }
  if (combat && id === 'block') { combat.block += 14; floater(16, 48, '+14 🛡️', 'block'); sfx.block(); }
  if (combat && id === 'energy') { combat.energy += 2; drawCards(2); sfx.power(); }
  render();
}

/* ============================== shop / rest / event ============================== */
function openShop() {
  const price = { common: 55, uncommon: 85, rare: 150 };
  shopStock = {
    cards: rollCardChoices(4).map((id) => ({ id, price: price[CARDS[id].rarity] + run.rng.range(-8, 12), sold: false })),
    relics: [rollRelic(), rollRelic()].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i)
      .map((id) => ({ id, price: run.rng.range(140, 190), sold: false })),
    potion: { id: run.rng.pick(Object.keys(POTIONS)), price: 45, sold: false },
    removePrice: 75, removed: false,
  };
  screen = 'shop'; render();
}
function applyEventEffect(effect) {
  const rng = run.rng;
  if (effect === 'relic') { const r = rollRelic(); if (r) { run.relics.push(r); return 'The shrine exhales. You gain the ' + RELICS[r].name + ' ' + RELICS[r].icon + '!'; } run.gold += 60; return 'The shrine returns 60 gold instead.'; }
  if (effect === 'heal18') { run.hp = Math.min(run.maxHp, run.hp + 18); return 'Warm ash knits your wounds. Heal 18 HP.'; }
  if (effect === 'heal10') { run.hp = Math.min(run.maxHp, run.hp + 10); return 'You wash the road from your skin. Heal 10 HP.'; }
  if (effect === 'fullHeal') { run.hp = run.maxHp; return 'You drink, and every ache goes quiet. HP fully restored.'; }
  if (effect === 'gamble') { if (rng.chance(0.5)) { run.gold += 130; sfx.coin(); return 'The bones love you! You win 130 gold.'; } return 'The bones are cold. Your 50 gold is gone.'; }
  if (effect === 'potion') { if (run.potions.length < 3) { const p = rng.pick(Object.keys(POTIONS)); run.potions.push(p); return 'You gain a ' + POTIONS[p].name + '.'; } return 'Your belt is full — the figure shrugs and keeps the coin.'; }
  if (effect === 'rareCard') { run.hp = Math.max(1, run.hp - 8); const id = rng.pick(Object.keys(CARDS).filter((c) => CARDS[c].rarity === 'rare')); run.deck.push(newCard(id)); return 'She presses ' + CARDS[id].name + ' into your hand. "Finish it."'; }
  if (effect === 'curseGold') { run.gold += 90; run.maxHp = Math.max(30, run.maxHp - 6); run.hp = Math.min(run.hp, run.maxHp); return '90 gold heavier, and something in you feels thinner. Max HP -6.'; }
  if (effect === 'upgradeRandom') { const plain = run.deck.filter((c) => !c.up); if (plain.length) { const c = rng.pick(plain); c.up = true; return 'Steam hisses — ' + CARDS[c.id].name + ' is upgraded!'; } return 'Every card already gleams.'; }
  return 'You walk on. The road keeps its secrets.';
}
function endRun(won) {
  run.won = won; combat = null; screen = 'end';
  if (won) sfx.victory(); else sfx.defeat();
  render();
}
function afterReward() {
  if (rewardCtx.relic) run.relics.push(rewardCtx.relic);
  const kind = rewardCtx.kind; rewardCtx = null;
  if (kind === 'boss') {
    if (run.act >= 3) { run.stats.floors++; endRun(true); return; }
    run.act++;
    run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.35));
    run.map = generateMap(run.rng, run.act);
    run.pos = null; run.open = run.map[0].map((n) => n.id);
    run.stats.floors++;
    screen = 'map'; fx.banner = '';
    announce(ACTS[run.act - 1].name);
    render(); return;
  }
  completeNode();
}

/* ============================== rendering ============================== */
function hudHtml() {
  if (!run) return '';
  const hpPct = Math.max(0, (run.hp / run.maxHp) * 100);
  return `<div class="hud">
    <span class="who">🔥 EMBERFALL</span>
    <span class="hpbar"><b style="width:${hpPct}%"></b><span>❤️ ${run.hp} / ${run.maxHp}</span></span>
    <span class="stat">🪙 ${run.gold}</span>
    <span class="stat">${ACTS[run.act - 1].name.split(' — ')[0]} · Floor ${run.stats.floors + 1}</span>
    <span class="stat">🂠 Deck ${run.deck.length}</span>
    <div class="relics">${run.relics.map((r) => `<span class="relic" data-tip="${esc(RELICS[r].name)} — ${esc(RELICS[r].text)}">${RELICS[r].icon}</span>`).join('')}</div>
    <div class="relics">${run.potions.map((p, i) => `<button class="potion" data-action="potion" data-i="${i}" data-tip="${esc(POTIONS[p].name)} — ${esc(POTIONS[p].text)}" aria-label="Use ${esc(POTIONS[p].name)}">${POTIONS[p].icon}</button>`).join('')}</div>
    <span class="spacer"></span>
    <button class="hudbtn" data-action="deck">🂠 Deck (D)</button>
    <button class="hudbtn" data-action="mute">${isMuted() ? '🔇 Sound' : '🔊 Sound'}</button>
  </div>`;
}
function cardHtml(inst, opts = {}) {
  const d = cardDef(inst);
  const cls = ['card', d.type, d.rarity === 'rare' ? 'rare' : '', opts.cls || ''].join(' ');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const attrs = opts.action ? ` data-action="${opts.action}" data-i="${opts.i}"` : '';
  return `<button class="${cls}"${style}${attrs} aria-label="${esc(d.name)}, cost ${d.cost}. ${esc(d.text.replace(/<[^>]+>/g, ''))}">
    <span class="cost">${d.cost}</span><span class="cname">${esc(d.name)}</span>
    <span class="cart">${cardArtSvg(d.motif, d.type)}</span>
    <span class="ctype">${d.type} · ${d.rarity}</span>
    <span class="ctext">${d.text}</span>
    <span class="rarity">${d.rarity === 'rare' ? '★★★' : d.rarity === 'uncommon' ? '★★' : '★'}</span>
  </button>`;
}
function chipsHtml(u) {
  const chips = [];
  if (u.ember > 0) chips.push(`<span class="chip ember">🔥 Ember ${u.ember}</span>`);
  if (u.str > 0) chips.push(`<span class="chip str">💪 Strength ${u.str}</span>`);
  if (u.weak > 0) chips.push(`<span class="chip weak">🌀 Weak ${u.weak}</span>`);
  if (u.vuln > 0) chips.push(`<span class="chip vuln">🎯 Vulnerable ${u.vuln}</span>`);
  return `<div class="chips">${chips.join('')}</div>`;
}
function sceneHtml(inner, act = run ? run.act : 1) {
  return `<div class="scene${fx.shake ? ' shake' : ''}">
    <div class="bg">${scenerySvg(act, run ? run.seed.length * 13 + run.act : 7)}</div>
    <div class="vignette"></div>${emberField()}
    ${inner}
    ${fx.banner ? `<div class="banner">${esc(fx.banner)}</div>` : ''}
    <div class="floaters">${fx.floaters.map((f) => `<span class="floater ${f.cls}" style="left:${f.x}%;top:${f.y}%">${esc(f.text)}</span>`).join('')}</div>
    ${overlayHtml()}
  </div>`;
}
function overlayHtml() {
  if (overlay === 'howto') return `<div class="overlay"><h2>📜 How to Play</h2>
    <div class="panel howto">
      <p>Climb <b>three acts</b> of branching paths. Each step is a fight, elite, rest, shop or strange event — ending in a <b>boss</b>.</p>
      <p>⚔️ In combat you draw <b>5 cards</b> and spend <b>3 Energy</b> each turn. Click a card, then click a foe if it needs a target. Keys <b>1–9</b> play cards, <b>E</b> ends the turn, <b>D</b> views your deck.</p>
      <p>🛡️ <b>Block</b> absorbs damage for one turn. 🔥 <b>Ember</b> burns at turn start. 🌀 <b>Weak</b> foes deal 25% less; 🎯 <b>Vulnerable</b> foes take 50% more. 💪 <b>Strength</b> adds to every hit.</p>
      <p>🂠 Win fights to draft new cards — a lean deck beats a fat one. Rest to heal or <b>upgrade</b> a card; spend gold in shops; collect <b>relics</b> and <b>potions</b> (click a potion to use it).</p>
      <p>👑 Defeat <b>The Ashen Crown</b> in Act III. Death ends the run — but the seed word lets you retry the exact same climb.</p>
    </div><br><button class="bigbtn" data-action="close-overlay">Back</button></div>`;
  if (overlay === 'deck' && run) return `<div class="overlay"><h2>🂠 Your Deck — ${run.deck.length} cards</h2>
    <div class="deckgrid">${[...run.deck].sort((a, b) => CARDS[a.id].name.localeCompare(CARDS[b.id].name)).map((c) => cardHtml(c, { cls: 'static' })).join('')}</div>
    <button class="bigbtn" data-action="close-overlay">Close (Esc)</button></div>`;
  return '';
}
function titleHtml() {
  return sceneHtml(`<div class="center">
    <div class="title-sub">Relics of the Ashen Crown</div>
    <div class="title-name">EMBERFALL</div>
    <div class="title-hero">${heroSvg()}</div>
    <div class="row">
      <button class="bigbtn" data-action="start">▶ Start Run</button>
      <button class="ghostbtn" data-action="howto">📜 How to Play</button>
      <button class="ghostbtn" data-action="mute">${isMuted() ? '🔇 Sound Off' : '🔊 Sound On'}</button>
    </div>
    <div class="seedline">🌱 Seed <input id="seed-input" value="${esc(titleSeed)}" maxlength="18" aria-label="Run seed"> — same seed, same climb</div>
    <div class="seedline">32 cards · 8 relics · 3 acts · 3 bosses · keyboard + mouse</div>
  </div>`, 3);
}
function mapHtml() {
  const nodes = run.map.flat();
  const edges = nodes.flatMap((n) => n.next.map((id) => {
    const m = nodeById(id);
    const lit = run.pos === n.id && run.open.includes(id);
    return `<line x1="${n.x}" y1="${n.y}" x2="${m.x}" y2="${m.y}" stroke="${lit ? '#f2c14e' : 'rgba(243,229,195,.4)'}" stroke-width="${lit ? 0.7 : 0.45}" stroke-dasharray="1.6 1.2"/>`;
  })).join('');
  return sceneHtml(`${hudHtml()}<div class="mapwrap">
    <div class="map-title">${esc(ACTS[run.act - 1].name)}</div>
    <div class="map-sub">Choose your path — glowing nodes are open. The 👑 boss waits at the top.</div>
    <div class="mapboard">
      <svg class="edges" viewBox="0 0 100 100" preserveAspectRatio="none">${edges}</svg>
      ${nodes.map((n) => `<button class="node ${n.type} ${n.done ? 'done' : ''} ${run.pos === n.id ? 'here' : ''} ${run.open.includes(n.id) ? 'open' : ''}"
        style="left:${n.x}%;top:${n.y}%" data-action="node" data-id="${n.id}" ${run.open.includes(n.id) ? '' : 'disabled'}
        aria-label="${NODE_META[n.type].label}">${NODE_META[n.type].icon}<small>${NODE_META[n.type].label}</small></button>`).join('')}
    </div></div>`);
}
function combatHtml() {
  const c = combat;
  const sel = c.selected >= 0 ? cardDef(c.hand[c.selected]) : null;
  const fan = c.hand.map((inst, i) => {
    const d = cardDef(inst);
    const mid = (c.hand.length - 1) / 2;
    const rot = (i - mid) * 4.5;
    const lift = Math.abs(i - mid) * 7;
    return cardHtml(inst, {
      action: 'card', i,
      cls: (c.selected === i ? 'selected' : '') + (d.cost > c.energy || c.busy ? ' unplayable' : ''),
      style: `transform:rotate(${rot}deg) translateY(${lift}px);z-index:${10 + i}`,
    });
  }).join('');
  return sceneHtml(`${hudHtml()}
  <div class="arena">
    <div class="fighter">
      <div class="figure ${fx.hero}">${heroSvg()}</div><div class="shadow"></div>
      <div class="name">You, the Ember-Bearer</div>
      ${c.block > 0 ? `<div class="blockbadge">🛡️ ${c.block}</div>` : ''}
      ${chipsHtml(c)}
    </div>
    <div class="foes">${c.foes.map((foe, i) => {
      const move = foe.moves[foe.moveIdx % foe.moves.length];
      const intentCls = move.k === 'buff' || move.k === 'debuff' ? 'buff' : move.k === 'block' ? 'def' : '';
      return `<div class="fighter foe ${c.kind === 'boss' ? 'big' : ''} ${sel && !foe.dead ? 'targetable' : ''}" data-action="foe" data-i="${i}" role="button" aria-label="${esc(foe.name)}">
        ${foe.dead ? '' : `<div class="intent ${intentCls}">${esc(describeMove(move, foe))}</div>`}
        <div class="figure ${fx.foes[i] || ''}">${foeSvg(foe.art)}</div><div class="shadow"></div>
        <div class="name">${esc(foe.name)}</div>
        <div class="ehp"><b style="width:${Math.max(0, (foe.hp / foe.maxHp) * 100)}%"></b><span>❤️ ${foe.hp} / ${foe.maxHp}</span></div>
        ${foe.block > 0 ? `<div class="blockbadge">🛡️ ${foe.block}</div>` : ''}
        ${chipsHtml(foe)}
      </div>`;
    }).join('')}</div>
  </div>
  ${sel ? `<div class="hint">🎯 Choose a target for ${esc(sel.name)} — click a foe (Esc to cancel)</div>` : ''}
  <div class="log">${c.log.slice(0, 4).map((l) => `<div>${esc(l)}</div>`).join('')}</div>
  <div class="handbar">
    <div class="pile"><div class="stack">🂠</div><p>Draw ${c.drawPile.length}</p></div>
    <div class="energy"><div><b>${c.energy}/${c.maxEnergy}</b><br><small>ENERGY</small></div></div>
    <div class="hand">${fan || '<p style="font-size:20px;padding-bottom:60px">Hand empty — end your turn.</p>'}</div>
    <button class="endturn" data-action="end-turn" ${c.busy ? 'disabled' : ''}>End Turn ⏭<br><small>(E)</small></button>
    <div class="pile"><div class="stack">♻️</div><p>Discard ${c.discardPile.length}</p></div>
    <div class="pile"><div class="stack">🔥</div><p>Exhaust ${c.exhaustPile.length}</p></div>
  </div>`);
}
function rewardHtml() {
  const r = rewardCtx;
  return sceneHtml(`${hudHtml()}<div class="center">
    <div class="panel"><h2>${r.kind === 'boss' ? '👑 Boss Defeated!' : r.kind === 'elite' ? '💀 Elite Slain!' : '⚔️ Victory!'}</h2>
    <p>You gain <b style="color:var(--gold)">🪙 ${r.gold} gold</b>${r.potion ? ` and a <b>${POTIONS[r.potion].icon} ${POTIONS[r.potion].name}</b>` : ''}.
    ${r.relic ? `<br>Relic claimed: <b style="color:var(--gold)">${RELICS[r.relic].icon} ${RELICS[r.relic].name}</b> — ${esc(RELICS[r.relic].text)}` : ''}
    <br>Choose a card to add to your deck:</p></div>
    <div class="choices">${r.cards.map((id, i) => cardHtml(newCard(id), { cls: 'static', action: 'reward-card', i })).join('')}</div>
    <button class="ghostbtn" data-action="reward-skip">Skip — keep the deck lean</button>
  </div>`);
}
function restHtml() {
  const healAmt = Math.round(run.maxHp * 0.3);
  return sceneHtml(`${hudHtml()}<div class="center">
    <div class="panel"><h2>🔥 Rest Site</h2><p>A sheltered hollow, still warm. The ash here is soft, and for once, nothing is hunting you.</p></div>
    <div class="choices">
      <button class="optbtn" data-action="rest-heal"><span class="oicon">🛏️</span><b>Rest</b>Heal ${healAmt} HP (30% of max).</button>
      <button class="optbtn" data-action="rest-upgrade"><span class="oicon">🔨</span><b>Forge</b>Upgrade a card in your deck.</button>
    </div></div>`);
}
function shopHtml() {
  const s = shopStock;
  const item = (inner, price, action, i, sold) => `<div class="shopitem ${sold ? 'sold' : ''}">${inner}
    <div class="price">${sold ? 'SOLD' : '🪙 ' + price}</div>
    ${sold ? '' : `<button class="ghostbtn" data-action="${action}" data-i="${i}" ${run.gold < price ? 'disabled' : ''}>Buy</button>`}</div>`;
  return sceneHtml(`${hudHtml()}<div class="center" style="justify-content:flex-start;padding-top:8px">
    <div class="panel" style="padding:14px 34px"><h2 style="font-size:36px">🪙 The Ash Merchant</h2>
    <p>"Everything must burn, friend. You have <b style="color:var(--gold)">🪙 ${run.gold}</b>."</p></div>
    <div class="shopgrid">
      ${s.cards.map((c, i) => item(cardHtml(newCard(c.id), { cls: 'static' }), c.price, 'buy-card', i, c.sold)).join('')}
      ${s.relics.map((r, i) => item(`<div class="reliccard"><div class="ricon">${RELICS[r.id].icon}</div><h3>${esc(RELICS[r.id].name)}</h3><p>${esc(RELICS[r.id].text)}</p></div>`, r.price, 'buy-relic', i, r.sold)).join('')}
      ${item(`<div class="reliccard"><div class="ricon">${POTIONS[s.potion.id].icon}</div><h3>${esc(POTIONS[s.potion.id].name)}</h3><p>${esc(POTIONS[s.potion.id].text)}</p></div>`, s.potion.price, 'buy-potion', 0, s.potion.sold)}
    </div>
    <div class="row">
      <button class="optbtn" style="padding:12px 24px" data-action="shop-remove" ${s.removed || run.gold < s.removePrice ? 'disabled' : ''}>🗑️ Remove a card — 🪙 ${s.removePrice}</button>
      <button class="bigbtn" data-action="shop-leave">Leave Shop ▶</button>
    </div></div>`);
}
function eventHtml() {
  const ev = currentEvent;
  return sceneHtml(`${hudHtml()}<div class="center">
    <div class="panel"><h2>${ev.icon} ${esc(ev.title)}</h2><p>${esc(ev.body)}</p>
    ${eventResult ? `<p style="margin-top:14px;color:var(--gold);font-size:22px">${esc(eventResult)}</p>` : ''}</div>
    ${eventResult
      ? '<button class="bigbtn" data-action="event-leave">Continue ▶</button>'
      : `<div class="choices">${ev.options.map((o, i) => `<button class="optbtn" data-action="event-option" data-i="${i}" ${o.cost && run.gold < o.cost ? 'disabled' : ''}>
          <b>${esc(o.label)}</b>${esc(o.detail)}</button>`).join('')}</div>`}
  </div>`);
}
function pickHtml() {
  const cards = run.deck.map((c, i) => ({ c, i })).filter(({ c }) => pickCtx.mode === 'remove' || !c.up);
  return sceneHtml(`${hudHtml()}<div class="center" style="justify-content:flex-start">
    <div class="panel" style="padding:14px 34px"><h2 style="font-size:36px">${pickCtx.mode === 'upgrade' ? '🔨 Choose a card to upgrade' : '🗑️ Choose a card to remove'}</h2></div>
    <div class="deckgrid">${cards.map(({ c, i }) => cardHtml(c, { cls: 'static', action: 'pick-card', i })).join('')}</div>
    <button class="ghostbtn" data-action="pick-cancel">Cancel</button></div>`);
}
function endHtml() {
  const t = fmtTime(Date.now() - run.stats.start);
  return sceneHtml(`<div class="center">
    <div class="title-name" style="font-size:min(84px,10vw)">${run.won ? '👑 CROWN CLAIMED' : '💀 THE ASH TAKES YOU'}</div>
    <div class="panel"><p>${run.won
      ? 'The Ashen Crown cools in your hands. Somewhere below, the cinder fields finally go dark — and quiet.'
      : 'Your embers scatter on the wind. The climb remembers you, though. It always does.'}</p>
    <div class="stats">
      <div><b>${run.act}</b><span>Act reached</span></div>
      <div><b>${run.stats.floors}</b><span>Floors climbed</span></div>
      <div><b>${run.stats.kills}</b><span>Foes slain</span></div>
      <div><b>${run.deck.length}</b><span>Deck size</span></div>
      <div><b>${run.relics.length}</b><span>Relics</span></div>
      <div><b>${t}</b><span>Run time</span></div>
    </div>
    <p>🌱 Seed <b style="color:var(--gold)">${esc(run.seed)}</b> · Cards played ${run.stats.cardsPlayed} · Gold left 🪙 ${run.gold}</p></div>
    <div class="row">
      <button class="bigbtn" data-action="start">▶ New Run</button>
      <button class="ghostbtn" data-action="retry-seed">↻ Retry This Seed</button>
      <button class="ghostbtn" data-action="to-title">Title Screen</button>
    </div></div>`, run.won ? 1 : 3);
}
function render() {
  if (fx.banner) setTimeout(() => { fx.banner = ''; }, 1200);
  app.innerHTML =
    screen === 'title' ? titleHtml() :
    screen === 'map' ? mapHtml() :
    screen === 'combat' ? combatHtml() :
    screen === 'reward' ? rewardHtml() :
    screen === 'rest' ? restHtml() :
    screen === 'shop' ? shopHtml() :
    screen === 'event' ? eventHtml() :
    screen === 'pick' ? pickHtml() : endHtml();
}

/* ============================== input ============================== */
app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const a = el.dataset.action;
  const i = Number(el.dataset.i);
  if (a === 'mute') { toggleMute(); render(); }
  else if (a === 'howto') { overlay = 'howto'; sfx.click(); render(); }
  else if (a === 'close-overlay') { overlay = null; sfx.click(); render(); }
  else if (a === 'deck') { overlay = 'deck'; sfx.click(); render(); }
  else if (a === 'start') {
    const input = document.getElementById('seed-input');
    startRun(((input && input.value.trim()) || titleSeed || randomSeedWord()).toUpperCase());
  }
  else if (a === 'retry-seed') startRun(run.seed);
  else if (a === 'to-title') { run = null; screen = 'title'; titleSeed = randomSeedWord(); render(); }
  else if (a === 'node') enterNode(el.dataset.id);
  else if (a === 'card') tryPlayCard(i);
  else if (a === 'foe') {
    if (combat && combat.selected >= 0 && !combat.foes[i].dead) playCard(combat.selected, combat.foes[i]);
  }
  else if (a === 'end-turn') endTurn();
  else if (a === 'potion') usePotion(i);
  else if (a === 'reward-card') { run.deck.push(newCard(rewardCtx.cards[i])); sfx.power(); afterReward(); }
  else if (a === 'reward-skip') { sfx.click(); afterReward(); }
  else if (a === 'rest-heal') { run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3)); sfx.heal(); completeNode(); }
  else if (a === 'rest-upgrade') { pickCtx = { mode: 'upgrade', back: 'rest' }; screen = 'pick'; render(); }
  else if (a === 'buy-card') { const c = shopStock.cards[i]; if (run.gold >= c.price) { run.gold -= c.price; c.sold = true; run.deck.push(newCard(c.id)); sfx.coin(); render(); } }
  else if (a === 'buy-relic') { const r = shopStock.relics[i]; if (run.gold >= r.price) { run.gold -= r.price; r.sold = true; run.relics.push(r.id); sfx.power(); render(); } }
  else if (a === 'buy-potion') { const p = shopStock.potion; if (run.gold >= p.price && run.potions.length < 3) { run.gold -= p.price; p.sold = true; run.potions.push(p.id); sfx.coin(); render(); } }
  else if (a === 'shop-remove') { pickCtx = { mode: 'remove', back: 'shop' }; screen = 'pick'; render(); }
  else if (a === 'shop-leave') completeNode();
  else if (a === 'event-option') {
    const o = currentEvent.options[i];
    if (o.cost) run.gold -= o.cost;
    eventResult = applyEventEffect(o.effect);
    sfx.click(); render();
  }
  else if (a === 'event-leave') completeNode();
  else if (a === 'pick-card') {
    if (pickCtx.mode === 'upgrade') { run.deck[i].up = true; sfx.power(); pickCtx = null; completeNode(); }
    else { run.deck.splice(i, 1); run.gold -= shopStock.removePrice; shopStock.removed = true; sfx.coin(); pickCtx = null; screen = 'shop'; render(); }
  }
  else if (a === 'pick-cancel') { screen = pickCtx.back; pickCtx = null; render(); }
});
document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') { if (e.key === 'Enter') startRun(e.target.value.trim().toUpperCase() || titleSeed); return; }
  if (e.key === 'Escape') {
    if (overlay) { overlay = null; render(); }
    else if (combat && combat.selected >= 0) { combat.selected = -1; render(); }
    return;
  }
  if (e.key === 'm' || e.key === 'M') { toggleMute(); render(); return; }
  if ((e.key === 'd' || e.key === 'D') && run) { overlay = overlay === 'deck' ? null : 'deck'; render(); return; }
  if (screen === 'title' && (e.key === 'Enter' || e.key === ' ')) { startRun(titleSeed); return; }
  if (screen === 'combat' && combat && !overlay) {
    if (e.key === 'e' || e.key === 'E' || e.key === 'Enter') endTurn();
    const n = Number(e.key);
    if (n >= 1 && n <= 9) tryPlayCard(n - 1);
  }
});

/* ============================== screenshot hooks ============================== */
// ?shot=cover|map|shop|boss jumps to a representative mid-run state built with the
// real game code, so screenshots show the game at its most complete.
function buildShotState(shot) {
  startRun((params.get('seed') || 'EMBER-417').toUpperCase());
  run.act = shot === 'boss' ? 3 : shot === 'map' ? 2 : 1;
  run.hp = 54; run.maxHp = 72; run.gold = 236;
  run.relics = ['emberheart', 'whetstone', 'lantern', 'ironbark'];
  run.potions = ['fire', 'energy', 'heal'];
  run.deck = ['strike', 'strike', 'guard', 'guard', 'kindle', 'cleave', 'twin', 'ignite', 'heavy', 'bulwark', 'focus', 'immolate', 'rally', 'sunder']
    .map((id, i) => newCard(id, i === 8));
  run.stats = { kills: 14, floors: shot === 'boss' ? 17 : 6, cardsPlayed: 41, start: Date.now() - 612000 };
  run.map = generateMap(run.rng, run.act);
  if (shot === 'map') {
    for (let r = 0; r < 4; r++) run.map[r].forEach((n, c) => { if (c === 1) n.done = true; });
    run.pos = run.map[3][1].id;
    run.open = run.map[3][1].next;
    screen = 'map'; render(); return;
  }
  if (shot === 'shop') { run.pos = run.map[4][0].id; openShop(); return; }
  // combat shots: cover = a rich mid-fight, boss = Act III finale
  run.pos = shot === 'boss' ? 'boss' : run.map[3][1].id;
  startCombat(shot === 'boss' ? 'boss' : 'elite');
  combat.hand = ['immolate', 'twin', 'bulwark', 'ignite', 'rally'].map((id) => newCard(id));
  combat.energy = 3; combat.block = 9; combat.str = 2; combat.turn = 4;
  combat.discardPile = [newCard('strike'), newCard('guard'), newCard('kindle')];
  combat.exhaustPile = [newCard('surge')];
  if (shot === 'cover') {
    combat.foes = [makeFoe(FOES.cultist, 1), makeFoe(ELITES.sentinel, 1), makeFoe(FOES.imp, 1)];
    combat.foes[0].hp = 22; combat.foes[0].ember = 4; combat.foes[0].vuln = 2;
    combat.foes[1].hp = 71; combat.foes[1].block = 12; combat.foes[1].str = 2;
    combat.foes[2].hp = 18; combat.foes[2].weak = 1;
    fx.banner = '';
  } else {
    combat.foes[0].hp = 164; combat.foes[0].ember = 6; combat.foes[0].vuln = 1; combat.foes[0].str = 3;
    fx.banner = '';
  }
  logLine('Turn 4 — the ash thickens. Choose well.');
  render();
}
if (params.get('shot')) buildShotState(params.get('shot'));
else render();
