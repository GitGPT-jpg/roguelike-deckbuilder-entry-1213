// main.js — Emberfall Archive: state machine, map generation, battle engine and rendering.
// You are the night-keeper of a library whose books have woken hungry. Climb 13 floors of
// branching rooms, build a deck from 36 cards and 10 relics, read enemy intents, and seal
// The First Book. Seeded runs (?seed=N); deterministic screenshot states (?shot=battle etc).

import { CARDS, CARD_BY_ID, REWARD_POOL, RELICS, RELIC_BY_ID, RARITY, cardView, starterDeck } from './cards.js';
import { ENEMIES, NORMAL_POOL, ELITE_POOL, spawnEnemy, rollIntent, intentLabel, INTENT_ICON } from './enemies.js';
import { motif, icon, enemyFigure, keeperFigure } from './art.js';
import { sfx, setMuted, isMuted } from './audio.js';

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
let seed = parseInt(params.get('seed') || '0', 10) || (SHOT ? 7 : Math.floor(Math.random() * 1e9));
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
let rng = mulberry32(seed);
const ri = (lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
const pick = arr => arr[Math.floor(rng() * arr.length)];
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

const app = document.getElementById('app');
const stage = document.getElementById('stage');
// backdrop: shelves + rising embers
document.getElementById('bg').innerHTML =
  [86, 232, 378].map(y => `<div class="shelf" style="top:${y}px"></div>`).join('') +
  Array.from({ length: 26 }, (_, i) => `<div class="ember" style="left:${(i * 173) % 1260 + 8}px;bottom:${(i * 67) % 190}px;width:${3 + i % 4}px;height:${3 + i % 4}px;animation-duration:${7 + i % 6}s;animation-delay:${-i * 0.7}s"></div>`).join('');
function fitStage() { const s = Math.min(innerWidth / 1280, innerHeight / 800); stage.style.transform = `scale(${s})`; }
addEventListener('resize', fitStage); fitStage();

const DIFFS = ['Candlelit (easy)', 'Emberlit (normal)', 'Inferno (hard)'];
let G = null; // run state
let screen = 'title', difficulty = 1, overlay = null, selectedCard = -1, battleBusy = false, logMsg = '';

function newRun(diff) {
  rng = mulberry32(seed);
  G = {
    diff, hp: [86, 76, 68][diff], maxHp: [86, 76, 68][diff], gold: 60, floor: 0,
    deck: starterDeck(), relics: [], map: genMap(), node: null, battle: null,
    kills: 0, turns: 0, cardsPlayed: 0, startedAt: Date.now(),
  };
  screen = 'map'; overlay = null; logMsg = '';
}
const NODE_META = {
  battle: { icon: 'sword', label: 'Battle' }, elite: { icon: 'elite', label: 'Elite' },
  event: { icon: 'question', label: 'Event' }, shop: { icon: 'shop', label: 'Shop' },
  rest: { icon: 'camp', label: 'Hearth' }, treasure: { icon: 'chest', label: 'Vault' },
  boss: { icon: 'skull', label: 'The First Book' },
};
function genMap() {
  const floors = [];
  for (let f = 0; f < 13; f++) {
    if (f === 12) { floors.push([{ type: 'boss', x: 0.5, next: [] }]); continue; }
    const count = f === 0 ? 3 : ri(3, 4);
    const nodes = [];
    for (let i = 0; i < count; i++) {
      let type = 'battle';
      const r = rng();
      if (f === 0) type = 'battle';
      else if (f === 11) type = i % 2 ? 'rest' : 'shop';
      else if (r < 0.42) type = 'battle';
      else if (r < 0.55 && f >= 3) type = 'elite';
      else if (r < 0.70) type = 'event';
      else if (r < 0.81) type = 'shop';
      else if (r < 0.92) type = 'rest';
      else type = 'treasure';
      const slots = count === 3 ? [0.25, 0.5, 0.75] : [0.18, 0.39, 0.61, 0.82];
      nodes.push({ type, x: slots[i] + (f % 2 ? 0.035 : -0.035) + (rng() - 0.5) * 0.03, next: [], done: false });
    }
    floors.push(nodes);
  }
  for (let f = 0; f < 12; f++) {
    const cur = floors[f], nxt = floors[f + 1];
    cur.forEach((n, i) => {
      const targets = new Set();
      nxt.forEach((m, j) => { if (Math.abs(m.x - n.x) < 0.34) targets.add(j); });
      if (!targets.size) targets.add(Math.min(nxt.length - 1, Math.max(0, Math.round(n.x * (nxt.length - 1)))));
      // guarantee every next node reachable from somewhere
      n.next = [...targets];
    });
    nxt.forEach((m, j) => {
      if (!cur.some(n => n.next.includes(j))) {
        let best = 0; cur.forEach((n, i) => { if (Math.abs(n.x - m.x) < Math.abs(cur[best].x - m.x)) best = i; });
        cur[best].next.push(j);
      }
    });
  }
  return floors;
}
const hasRelic = id => G.relics.includes(id);
function gainRelic(id) {
  if (hasRelic(id)) { G.gold += 40; return; }
  G.relics.push(id);
  if (id === 'heart-of-ink') { G.maxHp += 12; G.hp += 12; }
}
function randomRelic() { const left = RELICS.filter(r => !hasRelic(r.id)); return left.length ? pick(left).id : null; }
function randomRewardCards(n, rareBoost = 0) {
  const out = [], seen = new Set();
  while (out.length < n) {
    const r = rng() + rareBoost;
    const rarity = r > 0.94 ? 'rare' : r > 0.68 ? 'uncommon' : 'common';
    const pool = REWARD_POOL.filter(c => c.rarity === rarity && !seen.has(c.id));
    const c = pool.length ? pick(pool) : pick(REWARD_POOL);
    seen.add(c.id); out.push({ id: c.id, up: rng() < 0.12 });
  }
  return out;
}

// ---------------- battle engine ----------------
function startBattle(nodeType) {
  const f = G.floor;
  let kinds;
  if (nodeType === 'boss') kinds = ['first-book'];
  else if (nodeType === 'elite') kinds = [pick(ELITE_POOL)];
  else {
    const count = f < 2 ? ri(1, 2) : f < 7 ? ri(2, 3) : ri(2, 3);
    kinds = Array.from({ length: count }, () => pick(NORMAL_POOL.slice(0, f < 3 ? 4 : 6)));
    if (count === 3 && kinds.filter(k => k === 'golem').length > 1) kinds[2] = 'moth';
  }
  const enemies = kinds.map(k => spawnEnemy(k, f, G.diff, rng));
  G.battle = {
    nodeType, enemies, turn: 0, energy: 3, maxEnergy: 3, block: 0, strength: 0, regen: 0, thorns: 0,
    weak: 0, vuln: 0, drawPile: shuffle(G.deck.map(c => ({ ...c }))), hand: [], discard: [], exhaust: [],
    firstAttack: true, over: false,
  };
  if (hasRelic('brass-lamp')) G.battle.block += 6;
  if (hasRelic('iron-spectacles')) G.battle.strength += 1;
  if (hasRelic('ember-vial')) enemies.forEach(e => e.burn += 2);
  enemies.forEach(e => rollIntent(e, rng));
  screen = 'battle'; selectedCard = -1;
  beginPlayerTurn(true);
}
function drawCards(n) {
  const B = G.battle;
  for (let i = 0; i < n; i++) {
    if (!B.drawPile.length) { if (!B.discard.length) break; B.drawPile = shuffle(B.discard); B.discard = []; }
    if (B.hand.length < 10) B.hand.push(B.drawPile.pop()); else B.discard.push(B.drawPile.pop());
  }
  if (n > 0) sfx.draw();
}
function beginPlayerTurn(first = false) {
  const B = G.battle;
  B.turn++; G.turns++;
  if (!first) B.block = 0;
  B.energy = B.maxEnergy + (hasRelic('clockwork-owl') && B.turn % 3 === 0 ? 1 : 0);
  if (B.regen) { G.hp = Math.min(G.maxHp, G.hp + B.regen); floatAt(210, 300, `+${B.regen}`, '#8fe3c0'); }
  drawCards(5 + (first && hasRelic('moth-wing') ? 1 : 0));
  logMsg = B.turn === 1 ? 'The books stir. Read their intents, keeper.' : `Turn ${B.turn} — your move.`;
  battleBusy = false;
  render();
}
function needsTarget(view) {
  const fx = view.fx;
  return !fx.aoe && (fx.dmg || fx.burn || fx.weak || fx.vuln) && G.battle.enemies.filter(e => e.hp > 0).length > 1;
}
function playCard(handIdx, targetIdx = -1) {
  const B = G.battle;
  if (!B || B.over || battleBusy) return;
  const entry = B.hand[handIdx]; if (!entry) return;
  const view = cardView(entry);
  if (view.cost > B.energy) { logMsg = 'Not enough Energy.'; render(); return; }
  const alive = B.enemies.map((e, i) => [e, i]).filter(([e]) => e.hp > 0);
  if (needsTarget(view) && targetIdx < 0) { selectedCard = handIdx; logMsg = `Choose a target for ${view.name}.`; render(); return; }
  const target = targetIdx >= 0 ? B.enemies[targetIdx] : alive[0]?.[0];
  B.energy -= view.cost;
  B.hand.splice(handIdx, 1);
  selectedCard = -1; G.cardsPlayed++;
  const fx = view.fx;
  sfx.play();
  if (fx.block) { B.block += fx.block; sfx.block(); floatAt(210, 280, `+${fx.block} Block`, '#bfe3ff'); }
  if (fx.strength) { B.strength += fx.strength; sfx.power(); }
  if (fx.regen) B.regen += fx.regen;
  if (fx.thorns) B.thorns += fx.thorns;
  if (fx.energy) B.energy += fx.energy;
  if (fx.heal) { G.hp = Math.min(G.maxHp, G.hp + fx.heal); sfx.heal(); floatAt(210, 260, `+${fx.heal} HP`, '#8fe3c0'); }
  if (fx.gold) { G.gold += fx.gold; sfx.coin(); }
  if (fx.selfDmg) { G.hp -= fx.selfDmg; floatAt(210, 300, `-${fx.selfDmg}`, '#ff9db0'); }
  const targets = fx.aoe ? B.enemies.filter(e => e.hp > 0) : (target && target.hp > 0 ? [target] : []);
  for (const e of targets) {
    if (fx.burn) { e.burn += fx.burn; sfx.burn(); }
    if (fx.weak) e.weak += fx.weak;
    if (fx.vuln) e.vuln += fx.vuln;
    if (fx.dmg) {
      const hits = fx.hits || 1;
      for (let h = 0; h < hits && e.hp > 0; h++) {
        let dmg = fx.dmg + B.strength + (B.firstAttack && hasRelic('wax-seal-ring') ? 4 : 0);
        if (B.weak > 0) dmg = Math.floor(dmg * 0.75);
        if (e.vuln > 0) dmg = Math.floor(dmg * 1.5);
        damageEnemy(e, dmg);
      }
      if (view.type === 'Attack') B.firstAttack = false;
    }
  }
  if (fx.draw) drawCards(fx.draw);
  (fx.exhaust ? B.exhaust : B.discard).push(entry);
  if (checkBattleEnd()) return;
  if (G.hp <= 0) return gameOver(false);
  render();
}
function damageEnemy(e, dmg) {
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked; dmg -= blocked;
  e.hp -= dmg; e.flash = Date.now();
  const idx = G.battle.enemies.indexOf(e);
  const pos = enemyPos(idx, G.battle.enemies.length);
  floatAt(pos, 250, blocked && !dmg ? 'Blocked' : `-${dmg}`, dmg >= 18 ? '#ff8a5c' : '#ffd98a', dmg >= 18 ? 44 : 34);
  if (dmg >= 18) sfx.bigHit(); else sfx.hit();
  if (e.hp <= 0) { G.kills++; logMsg = `${e.name} is sealed back onto its shelf.`; }
}
function damagePlayer(dmg) {
  const B = G.battle;
  if (hasRelic('ashen-cloak')) dmg = Math.max(0, dmg - 1);
  if (B.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(B.block, dmg);
  B.block -= blocked; dmg -= blocked;
  G.hp -= dmg;
  floatAt(210, 270, blocked && !dmg ? 'Blocked' : `-${dmg}`, '#ff9db0', 36);
  if (dmg > 0) sfx.hurt(); else sfx.block();
  return dmg;
}
function endTurn() {
  const B = G.battle;
  if (!B || B.over || battleBusy) return;
  battleBusy = true; selectedCard = -1;
  B.discard.push(...B.hand); B.hand = [];
  if (B.weak > 0) B.weak--; if (B.vuln > 0) B.vuln--;
  sfx.turn(); logMsg = 'The archive answers…';
  render();
  const actors = B.enemies.filter(e => e.hp > 0);
  let i = 0;
  const step = () => {
    if (G.hp <= 0) return gameOver(false);
    if (i >= actors.length) {
      B.enemies.forEach(e => { if (e.hp > 0) { if (e.weak > 0) e.weak--; if (e.vuln > 0) e.vuln--; rollIntent(e, rng); } });
      if (checkBattleEnd()) return;
      beginPlayerTurn();
      return;
    }
    const e = actors[i++];
    if (e.hp <= 0) return step();
    e.block = 0;
    if (e.burn > 0) { e.hp -= e.burn; floatAt(enemyPos(B.enemies.indexOf(e), B.enemies.length), 240, `Burn -${e.burn}`, '#ffb84d'); sfx.burn(); e.burn--; if (e.hp <= 0) { G.kills++; render(); return setTimeout(step, 420); } }
    const it = e.intent;
    if (it.type === 'attack') {
      let landed = 0;
      for (let h = 0; h < it.hits; h++) landed += damagePlayer(Math.max(1, Math.round((it.value + e.strength) * (e.weak > 0 ? 0.75 : 1))));
      if (B.thorns && landed > 0) damageEnemy(e, B.thorns);
      logMsg = `${e.name} strikes for ${intentLabel(it, e)}.`;
    } else if (it.type === 'block') { e.block += it.value; logMsg = `${e.name} braces behind its cover.`; sfx.block(); }
    else if (it.type === 'buff-str') { e.strength += it.value; logMsg = `${e.name} grows bolder (+${it.value} Strength).`; sfx.power(); }
    else if (it.type === 'debuff-weak') { B.weak += it.value; logMsg = `${e.name} dims your lamp — you are Weak.`; }
    else if (it.type === 'debuff-vuln') { B.vuln += it.value; logMsg = `${e.name} marks your page — you are Vulnerable.`; }
    else if (it.type === 'burn-self') { e.strength += 2; e.hp -= 4; logMsg = `${e.name} ignites itself (+2 Strength).`; sfx.burn(); }
    render();
    setTimeout(step, 560);
  };
  setTimeout(step, 420);
}
function checkBattleEnd() {
  const B = G.battle;
  if (!B || B.over) return false;
  if (B.enemies.every(e => e.hp <= 0)) {
    B.over = true;
    const isBoss = B.nodeType === 'boss', isElite = B.nodeType === 'elite';
    let gold = Math.round(ri(isElite ? 45 : 18, isElite ? 70 : 38) * (hasRelic('gilded-key') ? 1.3 : 1));
    G.gold += gold;
    if (hasRelic('phoenix-feather')) G.hp = Math.min(G.maxHp, G.hp + 6);
    sfx.victory(); sfx.coin();
    if (isBoss) return gameOver(true), true;
    G.reward = { gold, cards: randomRewardCards(3, isElite ? 0.08 : 0), relic: isElite ? randomRelic() : null, elite: isElite };
    screen = 'reward'; render();
    return true;
  }
  return false;
}
function gameOver(won) {
  screen = 'end'; G.won = won; overlay = null;
  if (won) sfx.victory(); else sfx.defeat();
  render();
}
function score() {
  return Math.max(0, G.floor * 120 + G.kills * 45 + G.deck.length * 12 + G.relics.length * 90 + G.gold + (G.won ? 1500 + G.hp * 8 : 0) - G.turns * 2);
}

// ---------------- rooms ----------------
function enterNode(floor, idx) {
  G.floor = floor; G.node = idx;
  const node = G.map[floor][idx];
  node.done = true;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startBattle(node.type);
  else if (node.type === 'shop') {
    G.shop = { cards: randomRewardCards(3).map(c => ({ ...c, price: ri(45, 95) })), relic: randomRelic(), relicPrice: 150, removed: false };
    screen = 'shop'; render();
  } else if (node.type === 'rest') { screen = 'rest'; render(); }
  else if (node.type === 'treasure') {
    G.treasure = { relic: randomRelic(), gold: ri(40, 80) }; G.gold += G.treasure.gold;
    if (G.treasure.relic) gainRelic(G.treasure.relic);
    sfx.coin(); screen = 'treasure'; render();
  } else if (node.type === 'event') { G.event = pick(EVENTS); G.eventDone = null; screen = 'event'; render(); }
}
const EVENTS = [
  { title: 'The Whispering Stack', art: 'veil', text: 'A shelf of blank books whispers your name in your own handwriting. One page is already turning.',
    choices: [
      { label: 'Read the turning page', hint: 'Lose 8 HP, gain a rare card', fn: () => { G.hp -= 8; const c = pick(REWARD_POOL.filter(x => x.rarity === 'rare')); G.deck.push({ id: c.id, up: false }); return `The page burns its words into you: ${c.name} joins your deck.`; } },
      { label: 'Shelve it and walk on', hint: 'Heal 10 HP', fn: () => { G.hp = Math.min(G.maxHp, G.hp + 10); return 'Silence, then lamplight. You feel steadier.'; } } ] },
  { title: 'A Moth the Size of a Dog', art: 'spark', text: 'It guards a nest of gilded bookmarks and regards you with enormous, dusty eyes.',
    choices: [
      { label: 'Trade it a story', hint: 'Gain 70 Gold', fn: () => { G.gold += 70; sfx.coin(); return 'It pays in bookmarks. They are, somehow, legal tender.'; } },
      { label: 'Offer your blood', hint: 'Lose 6 HP, gain a relic', fn: () => { G.hp -= 6; const r = randomRelic(); if (r) gainRelic(r); return r ? `It leaves you the ${RELIC_BY_ID[r].name}.` : 'It leaves you 40 Gold.'; } } ] },
  { title: 'The Flooded Reading Room', art: 'ink', text: 'Black water laps at the shelves. Something golden glints beneath the surface, guarded by drifting ink.',
    choices: [
      { label: 'Wade in', hint: 'Lose 10 HP, gain 110 Gold', fn: () => { G.hp -= 10; G.gold += 110; sfx.coin(); return 'Cold, biting, worth it.'; } },
      { label: 'Skim the surface', hint: 'Upgrade a random card', fn: () => { const c = pick(G.deck.filter(x => !x.up)) || pick(G.deck); c.up = true; return `${CARD_BY_ID[c.id].name} dries stronger than before.`; } } ] },
  { title: 'The Last Librarian', art: 'lamp', text: 'A translucent librarian stamps a due-date card. "One service, keeper. Choose wisely."',
    choices: [
      { label: 'Remove a card from my deck', hint: 'Thin your deck', fn: () => { const i = G.deck.findIndex(c => c.id === 'ember-strike') >= 0 ? G.deck.findIndex(c => c.id === 'ember-strike') : 0; const [gone] = G.deck.splice(i, 1); return `${CARD_BY_ID[gone.id].name} is struck from the catalogue.`; } },
      { label: 'Bless my lamp', hint: '+8 Max HP', fn: () => { G.maxHp += 8; G.hp += 8; return 'The flame stands taller.'; } } ] },
];

// ---------------- rendering ----------------
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function cardHTML(entry, opts = {}) {
  const v = cardView(entry);
  const col = RARITY[v.rarity];
  return `<div class="card ${opts.cls || ''}" style="border-color:${col};${opts.style || ''}" ${opts.attrs || ''} title="${esc(v.name)} — ${esc(v.text)}">
    <div class="cost">${v.cost}</div><div class="rarity-gem" style="background:${col}"></div>
    <div class="art">${motif(v.art, 66, col)}</div>
    <div class="cname">${esc(v.name)}</div><div class="ctype">${v.type} · ${v.rarity}</div>
    <div class="ctext">${esc(v.text)}</div>
    ${opts.key ? `<div class="keyhint">[${opts.key}]</div>` : ''}
  </div>`;
}
function topbarHTML() {
  if (!G) return '';
  return `<div id="topbar">
    <span class="brand">Emberfall Archive</span>
    <span class="stat">${icon('heartSmall', 18, '#f0566e')}<span id="hpbar"><span id="hpfill" style="display:block;width:${Math.max(0, G.hp / G.maxHp * 100)}%"></span><span id="hptext">${Math.max(0, G.hp)} / ${G.maxHp} HP</span></span></span>
    <span class="stat">${icon('coin', 18, '#ffd98a')} <b>${G.gold}</b> Gold</span>
    <span class="stat">${icon('map', 18, '#8a6fd6')} Floor <b>${Math.min(G.floor + 1, 13)} / 13</b></span>
    <button class="topbtn" data-act="deck">${icon('deck', 16)} Deck (${G.deck.length})</button>
    <span class="stat">${G.relics.map(id => `<span class="relic-chip" title="${esc(RELIC_BY_ID[id].name)} — ${esc(RELIC_BY_ID[id].text)}">${icon(RELIC_BY_ID[id].art, 16, '#ffd98a')}${esc(RELIC_BY_ID[id].name.split(' ').slice(-1)[0])}</span>`).join('')}</span>
    <span class="spacer"></span>
    <span class="hint">seed ${seed}</span>
    <button class="topbtn" data-act="mute">${isMuted() ? 'Unmute [M]' : 'Mute [M]'}</button>
  </div>`;
}
function enemyPos(i, n) { return n === 1 ? 905 : n === 2 ? [745, 1035][i] : [625, 880, 1115][i]; }
function chipsHTML(e) {
  const chips = [];
  if (e.burn > 0) chips.push(`<span class="chip burn">Burn ${e.burn}</span>`);
  if (e.weak > 0) chips.push(`<span class="chip weak">Weak ${e.weak}</span>`);
  if (e.vuln > 0) chips.push(`<span class="chip vuln">Vulnerable ${e.vuln}</span>`);
  if (e.strength > 0) chips.push(`<span class="chip str">Strength +${e.strength}</span>`);
  return `<div class="chips">${chips.join('')}</div>`;
}
function renderBattle() {
  const B = G.battle;
  const enemies = B.enemies.map((e, i) => {
    if (e.hp <= 0) return '';
    const it = e.intent, safe = it && it.type !== 'attack';
    const shake = Date.now() - e.flash < 400 ? ' shake' : '';
    return `<div class="combatant enemy ${selectedCard >= 0 ? 'targetable' : ''}${shake}" data-enemy="${i}" style="left:${enemyPos(i, B.enemies.length) - 130}px;width:260px">
      ${it ? `<div><span class="intent ${safe ? 'safe' : ''}">${icon(INTENT_ICON[it.type], 20)} ${esc(intentLabel(it, e))}</span></div>` : ''}
      ${enemyFigure(e.kind, e.hue, e.scale)}
      <div class="cname2">${esc(e.name)}${e.boss && e.phase === 2 ? ' — Unbound' : ''}</div>
      <div class="hpwrap">${e.block ? `<span class="blockbadge">${e.block}</span>` : ''}<div class="hpfill2" style="width:${e.hp / e.maxHp * 100}%"></div><div class="hpnum">${e.hp} / ${e.maxHp}</div></div>
      ${chipsHTML(e)}
    </div>`;
  }).join('');
  const pChips = [];
  if (B.strength) pChips.push(`<span class="chip str">Strength +${B.strength}</span>`);
  if (B.regen) pChips.push(`<span class="chip regen">Regen ${B.regen}</span>`);
  if (B.thorns) pChips.push(`<span class="chip thorns">Thorns ${B.thorns}</span>`);
  if (B.weak) pChips.push(`<span class="chip weak">Weak ${B.weak}</span>`);
  if (B.vuln) pChips.push(`<span class="chip vuln">Vulnerable ${B.vuln}</span>`);
  const n = B.hand.length;
  const hand = B.hand.map((entry, i) => {
    const v = cardView(entry);
    const rot = n > 1 ? (i - (n - 1) / 2) * 4.2 : 0;
    const lift = Math.abs(i - (n - 1) / 2) * 7;
    return cardHTML(entry, {
      key: i + 1, attrs: `data-hand="${i}"`,
      cls: `${v.cost <= B.energy ? 'playable' : 'unaffordable'} ${selectedCard === i ? 'selected' : ''}`,
      style: `transform:rotate(${rot}deg) translateY(${lift}px) scale(.93);z-index:${10 + i}`,
    });
  }).join('');
  return `${topbarHTML()}
  <div id="battlelog">${esc(logMsg)}</div>
  <div id="battlefield">
    <div class="combatant" style="left:80px;width:260px">
      <div style="height:38px"></div>${keeperFigure()}
      <div class="cname2">The Night-Keeper</div>
      <div class="hpwrap">${B.block ? `<span class="blockbadge">${B.block}</span>` : ''}<div class="hpfill2" style="width:${Math.max(0, G.hp / G.maxHp * 100)}%"></div><div class="hpnum">${Math.max(0, G.hp)} / ${G.maxHp}</div></div>
      <div class="chips">${pChips.join('')}</div>
    </div>
    ${enemies}
  </div>
  <div id="energy"><span class="enum">${B.energy}/${B.maxEnergy}</span><span class="elabel">Energy</span></div>
  <div class="pile" id="drawpile">${icon('deck', 26)}<div class="pnum">${B.drawPile.length}</div><div class="plabel">Draw Pile</div></div>
  <div class="pile" id="discardpile">${icon('deck', 26)}<div class="pnum">${B.discard.length}</div><div class="plabel">Discard</div></div>
  <div id="hand">${hand || '<div class="hint" style="padding-bottom:90px">No cards in hand — end your turn.</div>'}</div>
  <button class="btn" id="endturn" data-act="endturn" ${battleBusy ? 'disabled' : ''}>End Turn [Space]</button>`;
}
function renderMap() {
  const W = 1280, top = 102, rowH = 42;
  let lines = '', nodes = '';
  G.map.forEach((floor, f) => {
    const y = top + (12 - f) * rowH;
    floor.forEach((node, i) => {
      node.next.forEach(j => {
        const m = G.map[f + 1][j];
        const active = G.node !== null && G.floor === f && G.node === i;
        lines += `<line x1="${node.x * W}" y1="${y}" x2="${m.x * W}" y2="${y - rowH}" stroke="${active ? '#ffd98a' : '#6b549e'}" stroke-width="${active ? 3.5 : 2}" stroke-dasharray="6 5" opacity="${active ? 1 : 0.55}"/>`;
      });
      const available = (G.node === null && f === 0) || (G.floor === f - 1 && G.node !== null && G.map[f - 1][G.node].next.includes(i));
      const current = G.floor === f && G.node === i;
      const meta = NODE_META[node.type];
      const big = node.type === 'boss';
      nodes += `<div class="mapnode ${available ? 'available' : ''} ${node.done && !current ? 'done' : ''} ${current ? 'current' : ''}"
        ${available ? `data-node="${f}:${i}"` : ''} style="left:${node.x * W}px;top:${y}px;${big ? 'width:84px;height:84px;margin:-42px 0 0 -42px;border-color:#f0566e' : ''}"
        title="${meta.label}">${icon(meta.icon, big ? 42 : 30, node.type === 'elite' || big ? '#ffd98a' : '#e6dcff')}
        ${(available || big) ? `<span class="nlabel">${meta.label}</span>` : ''}</div>`;
    });
  });
  return `${topbarHTML()}<div class="screen">
    <div style="text-align:center;padding-top:14px"><span style="font-size:30px;color:#ffd98a;font-variant:small-caps;letter-spacing:2px">The Stacks — choose your next room</span>
    <div class="hint">Glowing rooms are reachable. The First Book waits at the top, floor 13.</div></div>
    <svg style="position:absolute;inset:0" width="1280" height="746">${lines}</svg>${nodes}
    <div style="position:absolute;left:26px;bottom:16px" class="hint">${Object.values(NODE_META).slice(0, 6).map(m => `${icon(m.icon, 15)} ${m.label}`).join(' &nbsp; ')}</div>
  </div>`;
}
function renderTitle() {
  return `<div class="screen" style="inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px">
    <div>${motif('flame', 84, '#ffb84d')}</div>
    <h1 class="title">Emberfall Archive</h1>
    <div class="subtitle">The books have woken hungry. You are the night-keeper — seal them, floor by floor.</div>
    <div class="panel" style="max-width:760px;text-align:center;font-size:17.5px;line-height:1.55">
      A roguelike deckbuilder: climb <b style="color:#ffd98a">13 floors</b> of branching rooms — battles, elites, hearths, shops and vaults.
      Build your deck from <b style="color:#ffd98a">36 cards</b> and <b style="color:#ffd98a">10 relics</b>, read each enemy's <b style="color:#ffb3c0">intent</b> before it strikes,
      and spend <b style="color:#ffd98a">3 Energy</b> a turn wisely. At the top waits <b style="color:#ffb3c0">The First Book</b>.
      <div style="margin-top:12px" class="hint">Click cards or press <kbd>1</kbd>–<kbd>9</kbd> · <kbd>Space</kbd> end turn · <kbd>D</kbd> deck · <kbd>M</kbd> mute · <kbd>Esc</kbd> pause</div>
    </div>
    <div style="display:flex;gap:14px">${DIFFS.map((d, i) => `<button class="btn alt diffbtn ${difficulty === i ? 'sel' : ''}" data-diff="${i}">${d}</button>`).join('')}</div>
    <button class="btn" data-act="start" style="font-size:25px;padding:15px 58px">Begin the Night Shift</button>
    <div class="hint">Seed ${seed} — add ?seed=N to the address for a repeatable run. Fully offline.</div>
  </div>`;
}
function renderReward() {
  const R = G.reward;
  return `${topbarHTML()}<div class="screen" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px">
    <div style="font-size:42px;color:#ffd98a;font-variant:small-caps;letter-spacing:2px">${R.elite ? 'Elite Sealed!' : 'Victory!'}</div>
    <div class="subtitle">You gain <b style="color:#ffd98a">${R.gold} Gold</b>${R.relic ? ` and the <b style="color:#ffd98a">${esc(RELIC_BY_ID[R.relic].name)}</b> — ${esc(RELIC_BY_ID[R.relic].text)}` : ''}. Choose a card for your deck:</div>
    <div class="choice-row">${R.cards.map((c, i) => cardHTML(c, { attrs: `data-reward="${i}"`, key: i + 1 })).join('')}</div>
    <button class="btn alt" data-act="skip-reward">Skip — keep the deck lean</button>
  </div>`;
}
function renderShop() {
  const S = G.shop;
  return `${topbarHTML()}<div class="screen" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px">
    <div style="font-size:40px;color:#ffd98a;font-variant:small-caps">The Dust-Merchant's Stall</div>
    <div class="subtitle">"Fresh pages, keeper. No refunds, no questions." &nbsp; You hold <b style="color:#ffd98a">${G.gold} Gold</b>.</div>
    <div class="choice-row">${S.cards.map((c, i) => c ? `<div class="shopitem">${cardHTML(c, { attrs: `data-shop="${i}"`, cls: G.gold < c.price ? 'unaffordable' : 'playable' })}<div class="price">${icon('coin', 17, '#ffd98a')} ${c.price} Gold</div></div>` : '<div style="width:168px"></div>').join('')}
      ${S.relic ? `<div class="shopitem"><div class="panel" style="width:200px;height:238px;text-align:center;cursor:pointer" data-shop-relic="1">${motif(RELIC_BY_ID[S.relic].art, 64, '#ffd98a')}<div style="font-size:19px;color:#fff;margin:8px 0">${esc(RELIC_BY_ID[S.relic].name)}</div><div class="hint">${esc(RELIC_BY_ID[S.relic].text)}</div></div><div class="price">${icon('coin', 17, '#ffd98a')} ${S.relicPrice} Gold</div></div>` : ''}
    </div>
    <div style="display:flex;gap:14px">
      <button class="btn alt" data-act="shop-remove" ${S.removed || G.gold < 75 ? 'disabled' : ''}>Burn a card from your deck — 75 Gold</button>
      <button class="btn" data-act="leave">Leave the stall</button>
    </div>
  </div>`;
}
function renderRest() {
  const heal = Math.round(G.maxHp * 0.3);
  return `${topbarHTML()}<div class="screen" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px">
    <div>${motif('camp', 90, '#ffb84d')}</div>
    <div style="font-size:40px;color:#ffd98a;font-variant:small-caps">A Hearth Between the Shelves</div>
    <div class="subtitle">Warmth, quiet, and one decision. You are at ${G.hp} / ${G.maxHp} HP.</div>
    <div style="display:flex;gap:18px">
      <button class="btn" data-act="rest-heal">Rest — heal ${heal} HP</button>
      <button class="btn alt" data-act="rest-upgrade">Study — upgrade a card</button>
    </div>
  </div>`;
}
function renderUpgradePick() {
  const upgradable = G.deck.map((c, i) => [c, i]).filter(([c]) => !c.up);
  return `${topbarHTML()}<div class="screen" style="padding:26px 60px;overflow:hidden">
    <div style="text-align:center;font-size:34px;color:#ffd98a;font-variant:small-caps;margin-bottom:16px">Choose a card to upgrade</div>
    <div style="display:flex;flex-wrap:wrap;gap:16px;justify-content:center">${upgradable.slice(0, 14).map(([c, i]) => cardHTML(c, { attrs: `data-upgrade="${i}"`, style: 'transform:scale(.86);margin:-16px -10px' })).join('') || '<div class="subtitle">Every card is already upgraded.</div>'}</div>
  </div>`;
}
function renderEvent() {
  const E = G.event;
  return `${topbarHTML()}<div class="screen" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px">
    <div>${motif(E.art, 84, '#c9a8ff')}</div>
    <div style="font-size:40px;color:#ffd98a;font-variant:small-caps">${esc(E.title)}</div>
    <div class="panel" style="max-width:680px;text-align:center;font-size:19px;line-height:1.55">${esc(G.eventDone || E.text)}</div>
    ${G.eventDone
      ? '<button class="btn" data-act="leave">Continue up the stacks</button>'
      : `<div style="display:flex;gap:16px">${E.choices.map((c, i) => `<button class="btn ${i ? 'alt' : ''}" data-event="${i}">${esc(c.label)}<div style="font-size:14px;opacity:.85">${esc(c.hint)}</div></button>`).join('')}</div>`}
  </div>`;
}
function renderTreasure() {
  const T = G.treasure;
  return `${topbarHTML()}<div class="screen" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px">
    <div>${motif('chest', 96, '#ffd98a')}</div>
    <div style="font-size:40px;color:#ffd98a;font-variant:small-caps">A Forgotten Vault</div>
    <div class="subtitle">Inside: <b style="color:#ffd98a">${T.gold} Gold</b>${T.relic ? ` and the <b style="color:#ffd98a">${esc(RELIC_BY_ID[T.relic].name)}</b> — ${esc(RELIC_BY_ID[T.relic].text)}` : ''}.</div>
    <button class="btn" data-act="leave">Pocket it and climb</button>
  </div>`;
}
function renderEnd() {
  const mins = Math.max(1, Math.round((Date.now() - G.startedAt) / 60000));
  return `${topbarHTML()}<div class="screen" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px">
    <div>${motif(G.won ? 'dawn' : 'skull', 92, G.won ? '#ffd98a' : '#b06ee8')}</div>
    <div style="font-size:54px;color:${G.won ? '#ffd98a' : '#ff9db0'};font-variant:small-caps;letter-spacing:2px">${G.won ? 'The Archive Sleeps' : 'The Books Claim Another'}</div>
    <div class="subtitle">${G.won ? 'The First Book closes with a sigh. Dawn finds every shelf in order.' : `You fell on floor ${G.floor + 1}. The stacks rearrange themselves for the next keeper.`}</div>
    <div class="panel statgrid">
      <span>Result</span><b>${G.won ? 'Victory — Boss sealed' : 'Defeat'}</b>
      <span>Floors climbed</span><b>${G.floor + 1} / 13</b>
      <span>Enemies sealed</span><b>${G.kills}</b>
      <span>Final deck</span><b>${G.deck.length} cards</b>
      <span>Relics held</span><b>${G.relics.length}</b>
      <span>Cards played</span><b>${G.cardsPlayed}</b>
      <span>Battle turns</span><b>${G.turns}</b>
      <span>Time</span><b>${mins} min</b>
      <span>Score</span><b>${score()}</b>
    </div>
    <button class="btn" data-act="again" style="font-size:22px">Start a New Night (new seed)</button>
  </div>`;
}
function overlayHTML() {
  if (!overlay) return '';
  if (overlay === 'deck') {
    const sorted = [...G.deck].sort((a, b) => CARD_BY_ID[a.id].name.localeCompare(CARD_BY_ID[b.id].name));
    return `<div class="overlay" data-act="close-overlay"><div class="panel" style="width:1080px;max-height:700px;overflow:hidden" >
      <div style="text-align:center;font-size:30px;color:#ffd98a;font-variant:small-caps;margin-bottom:12px">Your Deck — ${G.deck.length} cards</div>
      <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center">${sorted.slice(0, 24).map(c => cardHTML(c, { style: 'transform:scale(.72);margin:-32px -22px' })).join('')}</div>
      <div class="hint" style="text-align:center;margin-top:10px">Click anywhere or press Esc to close${sorted.length > 24 ? ` · showing 24 of ${sorted.length}` : ''}</div></div></div>`;
  }
  if (overlay === 'pause') {
    return `<div class="overlay"><div class="panel" style="text-align:center">
      <div style="font-size:36px;color:#ffd98a;font-variant:small-caps;margin-bottom:14px">Paused</div>
      <div class="hint" style="margin-bottom:18px">Cards: click or <kbd>1</kbd>–<kbd>9</kbd> · End turn: <kbd>Space</kbd> · Deck: <kbd>D</kbd> · Mute: <kbd>M</kbd></div>
      <div style="display:flex;gap:14px;justify-content:center">
        <button class="btn" data-act="close-overlay">Resume</button>
        <button class="btn alt" data-act="quit">Abandon run</button>
      </div></div></div>`;
  }
  if (overlay === 'remove') {
    return `<div class="overlay"><div class="panel" style="width:1080px;max-height:700px;overflow:hidden">
      <div style="text-align:center;font-size:30px;color:#ffd98a;font-variant:small-caps;margin-bottom:12px">Choose a card to burn away</div>
      <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center">${G.deck.slice(0, 24).map((c, i) => cardHTML(c, { attrs: `data-remove="${i}"`, style: 'transform:scale(.72);margin:-32px -22px' })).join('')}</div></div></div>`;
  }
  return '';
}
function render() {
  const views = { title: renderTitle, map: renderMap, battle: renderBattle, reward: renderReward, shop: renderShop,
    rest: renderRest, upgrade: renderUpgradePick, event: renderEvent, treasure: renderTreasure, end: renderEnd };
  app.innerHTML = (views[screen] || renderTitle)() + overlayHTML();
}
function floatAt(x, y, text, color = '#ffd98a', size = 34) {
  requestAnimationFrame(() => {
    const el = document.createElement('div');
    el.className = 'floatnum'; el.textContent = text;
    el.style.cssText = `left:${x - 40}px;top:${y}px;color:${color};font-size:${size}px;width:160px;text-align:center`;
    stage.appendChild(el); setTimeout(() => el.remove(), 1100);
  });
}

// ---------------- input ----------------
app.addEventListener('click', ev => {
  const t = ev.target.closest('[data-act],[data-hand],[data-enemy],[data-node],[data-diff],[data-reward],[data-shop],[data-shop-relic],[data-event],[data-upgrade],[data-remove]');
  if (!t) return;
  const d = t.dataset;
  if (d.diff !== undefined) { difficulty = +d.diff; sfx.click(); return render(); }
  if (d.hand !== undefined) return playCard(+d.hand);
  if (d.enemy !== undefined && selectedCard >= 0) return playCard(selectedCard, +d.enemy);
  if (d.node) { const [f, i] = d.node.split(':').map(Number); sfx.click(); return enterNode(f, i); }
  if (d.reward !== undefined) {
    const c = G.reward.cards[+d.reward];
    if (G.reward.relic) gainRelic(G.reward.relic);
    G.deck.push({ id: c.id, up: c.up }); sfx.power(); screen = 'map'; return render();
  }
  if (d.shop !== undefined) {
    const item = G.shop.cards[+d.shop];
    if (item && G.gold >= item.price) { G.gold -= item.price; G.deck.push({ id: item.id, up: item.up }); G.shop.cards[+d.shop] = null; sfx.coin(); }
    return render();
  }
  if (d.shopRelic !== undefined) {
    if (G.shop.relic && G.gold >= G.shop.relicPrice) { G.gold -= G.shop.relicPrice; gainRelic(G.shop.relic); G.shop.relic = null; sfx.power(); }
    return render();
  }
  if (d.event !== undefined) {
    G.eventDone = G.event.choices[+d.event].fn();
    if (G.hp <= 0) return gameOver(false);
    return render();
  }
  if (d.upgrade !== undefined) { G.deck[+d.upgrade].up = true; sfx.power(); screen = 'map'; return render(); }
  if (d.remove !== undefined) { G.deck.splice(+d.remove, 1); overlay = null; sfx.burn(); return render(); }
  switch (d.act) {
    case 'start': seed = parseInt(params.get('seed') || '0', 10) || seed; newRun(difficulty); sfx.power(); render(); break;
    case 'again': seed = Math.floor(Math.random() * 1e9); screen = 'title'; G = null; render(); break;
    case 'quit': screen = 'title'; G = null; overlay = null; render(); break;
    case 'endturn': endTurn(); break;
    case 'deck': overlay = 'deck'; render(); break;
    case 'mute': setMuted(!isMuted()); render(); break;
    case 'close-overlay': overlay = null; render(); break;
    case 'skip-reward': if (G.reward.relic) gainRelic(G.reward.relic); screen = 'map'; render(); break;
    case 'leave': screen = 'map'; render(); break;
    case 'shop-remove': if (G.gold >= 75 && !G.shop.removed) { G.gold -= 75; G.shop.removed = true; overlay = 'remove'; } render(); break;
    case 'rest-heal': G.hp = Math.min(G.maxHp, G.hp + Math.round(G.maxHp * 0.3)); sfx.heal(); screen = 'map'; render(); break;
    case 'rest-upgrade': screen = 'upgrade'; render(); break;
  }
});
addEventListener('keydown', ev => {
  const k = ev.key.toLowerCase();
  if (k === 'm') { setMuted(!isMuted()); return render(); }
  if (k === 'escape') {
    if (overlay) overlay = null;
    else if (selectedCard >= 0) selectedCard = -1;
    else if (G && screen !== 'title') overlay = 'pause';
    return render();
  }
  if (overlay) return;
  if (k === 'd' && G) { overlay = 'deck'; return render(); }
  if (screen === 'battle') {
    if (k === ' ' || k === 'e') { ev.preventDefault(); return endTurn(); }
    const n = parseInt(k, 10);
    if (n >= 1 && n <= 9) return playCard(n - 1);
  }
  if (screen === 'reward') { const n = parseInt(k, 10); if (n >= 1 && n <= 3) app.querySelector(`[data-reward="${n - 1}"]`)?.click(); }
  if (k === 'enter' && screen === 'title') { newRun(difficulty); render(); }
});

// ---------------- deterministic screenshot states ----------------
function setupShot(kind) {
  difficulty = 1;
  if (kind === 'start') { screen = 'title'; render(); return; }
  newRun(1);
  // a mid-run keeper: richer deck, relics, some wounds, gold
  G.deck.push({ id: 'twin-sparks', up: false }, { id: 'pyre-verse', up: true }, { id: 'cross-reference', up: false },
    { id: 'margin-notes', up: false }, { id: 'paper-storm', up: false }, { id: 'seal-of-wax', up: false }, { id: 'ink-lash', up: true });
  gainRelic('brass-lamp'); gainRelic('ember-vial'); gainRelic('moth-wing');
  G.gold = 143; G.hp = 58;
  if (kind === 'map') {
    G.floor = 5; G.node = 1;
    for (let f = 0; f <= 5; f++) G.map[f].forEach((n, i) => { n.done = f < 5 || i === 1; });
    screen = 'map'; render(); return;
  }
  if (kind === 'reward') {
    G.floor = 4; G.node = 0;
    G.reward = { gold: 34, cards: [{ id: 'inferno-appendix', up: false }, { id: 'vault-door', up: false }, { id: 'wildfire-chapter', up: true }], relic: 'clockwork-owl', elite: true };
    screen = 'reward'; render(); return;
  }
  if (kind === 'end') {
    G.floor = 12; G.node = 0; G.kills = 31; G.turns = 64; G.cardsPlayed = 118; G.hp = 41; G.won = true;
    gainRelic('phoenix-feather'); gainRelic('iron-spectacles');
    screen = 'end'; render(); return;
  }
  // battle: floor 6, three living books, a juicy hand
  G.floor = 6; G.node = 1;
  startBattle('battle');
  const B = G.battle;
  B.enemies = [spawnEnemy('tome', 6, 1, rng), spawnEnemy('candle', 6, 1, rng), spawnEnemy('sprite', 6, 1, rng)];
  B.enemies[0].hp = 29; B.enemies[0].burn = 4; B.enemies[0].vuln = 1;
  B.enemies[1].hp = 38; B.enemies[1].strength = 2;
  B.enemies[2].hp = 17; B.enemies[2].weak = 1; B.enemies[2].block = 6;
  B.enemies.forEach(e => rollIntent(e, rng));
  B.enemies[0].intent = { type: 'attack', value: 13, hits: 1 };
  B.enemies[1].intent = { type: 'attack', value: 8, hits: 2 };
  B.enemies[2].intent = { type: 'debuff-weak', value: 1, hits: 1 };
  B.turn = 3; B.energy = 3; B.block = 9; B.strength = 2;
  B.hand = [{ id: 'pyre-verse', up: true }, { id: 'ember-strike', up: false }, { id: 'seal-of-wax', up: false },
    { id: 'twin-sparks', up: false }, { id: 'kindle', up: false }];
  B.drawPile = B.drawPile.slice(0, 8); B.discard = G.deck.slice(0, 4).map(c => ({ ...c }));
  logMsg = 'Turn 3 — the Candle Revenant winds up a double strike. Block, or burn it down?';
  render();
}
if (SHOT) setupShot(SHOT); else render();
