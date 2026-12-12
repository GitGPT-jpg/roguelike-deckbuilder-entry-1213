// cards.js — the Emberfall Archive card pool: 36 original cards, relics and starter deck.
// Every card is data: cost, type, rarity, art motif and an effect bundle the battle engine reads.
// Upgraded copies (name+) are derived, never duplicated in the pool.

export const RARITY = { starter: '#9aa7b8', common: '#c8d2e0', uncommon: '#57c7e3', rare: '#f2b544', curse: '#b06ee8' };

// fx keys: dmg, hits, block, draw, energy, burn (damage over time), weak, vuln, strength,
// heal, selfDmg, exhaust, retain, aoe, discardDraw, gold, maxHp, thorns, regen
export const CARDS = [
  // ---- starter ----
  { id:'ember-strike', name:'Ember Strike', cost:1, type:'Attack', rarity:'starter', art:'flame', fx:{dmg:7}, text:'Deal 7 damage.' },
  { id:'ash-ward', name:'Ash Ward', cost:1, type:'Skill', rarity:'starter', art:'shield', fx:{block:6}, text:'Gain 6 Block.' },
  { id:'kindle', name:'Kindle', cost:0, type:'Skill', rarity:'starter', art:'spark', fx:{burn:3}, text:'Apply 3 Burn.' },
  // ---- common attacks ----
  { id:'cinder-jab', name:'Cinder Jab', cost:0, type:'Attack', rarity:'common', art:'jab', fx:{dmg:4}, text:'Deal 4 damage.' },
  { id:'tome-slam', name:'Tome Slam', cost:2, type:'Attack', rarity:'common', art:'book', fx:{dmg:16}, text:'Deal 16 damage.' },
  { id:'twin-sparks', name:'Twin Sparks', cost:1, type:'Attack', rarity:'common', art:'twin', fx:{dmg:4,hits:2}, text:'Deal 4 damage twice.' },
  { id:'margin-cut', name:'Margin Cut', cost:1, type:'Attack', rarity:'common', art:'blade', fx:{dmg:6,draw:1}, text:'Deal 6 damage. Draw 1 card.' },
  { id:'searing-index', name:'Searing Index', cost:1, type:'Attack', rarity:'common', art:'index', fx:{dmg:5,burn:2}, text:'Deal 5 damage. Apply 2 Burn.' },
  { id:'paper-storm', name:'Paper Storm', cost:1, type:'Attack', rarity:'common', art:'storm', fx:{dmg:4,aoe:true}, text:'Deal 4 damage to ALL enemies.' },
  { id:'ink-lash', name:'Ink Lash', cost:1, type:'Attack', rarity:'common', art:'ink', fx:{dmg:8,weak:1}, text:'Deal 8 damage. Apply 1 Weak.' },
  { id:'redaction', name:'Redaction', cost:1, type:'Attack', rarity:'common', art:'redact', fx:{dmg:9,vuln:1}, text:'Deal 9 damage. Apply 1 Vulnerable.' },
  // ---- common skills ----
  { id:'shelf-brace', name:'Shelf Brace', cost:1, type:'Skill', rarity:'common', art:'shelf', fx:{block:8}, text:'Gain 8 Block.' },
  { id:'footnote', name:'Footnote', cost:0, type:'Skill', rarity:'common', art:'note', fx:{draw:1}, text:'Draw 1 card.' },
  { id:'cross-reference', name:'Cross-Reference', cost:1, type:'Skill', rarity:'common', art:'xref', fx:{draw:2}, text:'Draw 2 cards.' },
  { id:'dust-veil', name:'Dust Veil', cost:1, type:'Skill', rarity:'common', art:'veil', fx:{block:5,weak:1}, text:'Gain 5 Block. Apply 1 Weak.' },
  { id:'lamplight', name:'Lamplight', cost:1, type:'Skill', rarity:'common', art:'lamp', fx:{energy:1,draw:1}, text:'Gain 1 Energy. Draw 1 card.' },
  { id:'bind-pages', name:'Bind Pages', cost:2, type:'Skill', rarity:'common', art:'bind', fx:{block:14}, text:'Gain 14 Block.' },
  { id:'soot-breath', name:'Soot Breath', cost:1, type:'Skill', rarity:'common', art:'soot', fx:{burn:5}, text:'Apply 5 Burn.' },
  // ---- uncommon ----
  { id:'pyre-verse', name:'Pyre Verse', cost:2, type:'Attack', rarity:'uncommon', art:'pyre', fx:{dmg:10,burn:4}, text:'Deal 10 damage. Apply 4 Burn.' },
  { id:'triple-binding', name:'Triple Binding', cost:2, type:'Attack', rarity:'uncommon', art:'triple', fx:{dmg:5,hits:3}, text:'Deal 5 damage 3 times.' },
  { id:'glass-quill', name:'Glass Quill', cost:1, type:'Attack', rarity:'uncommon', art:'quill', fx:{dmg:12,selfDmg:2}, text:'Deal 12 damage. Lose 2 HP.' },
  { id:'catalogue', name:'Catalogue', cost:1, type:'Skill', rarity:'uncommon', art:'catalog', fx:{draw:3,discardDraw:0}, text:'Draw 3 cards.' },
  { id:'iron-bookmark', name:'Iron Bookmark', cost:1, type:'Skill', rarity:'uncommon', art:'bookmark', fx:{block:7,thorns:3}, text:'Gain 7 Block. Gain 3 Thorns this combat.' },
  { id:'second-reading', name:'Second Reading', cost:1, type:'Skill', rarity:'uncommon', art:'reread', fx:{energy:2,exhaust:true}, text:'Gain 2 Energy. Exhaust.' },
  { id:'margin-notes', name:'Margin Notes', cost:1, type:'Power', rarity:'uncommon', art:'notes', fx:{strength:2}, text:'Gain 2 Strength.' },
  { id:'ember-heart', name:'Ember Heart', cost:1, type:'Power', rarity:'uncommon', art:'heart', fx:{regen:2}, text:'Heal 2 HP at the start of your turn.' },
  { id:'ashen-pact', name:'Ashen Pact', cost:0, type:'Skill', rarity:'uncommon', art:'pact', fx:{energy:1,selfDmg:3}, text:'Gain 1 Energy. Lose 3 HP.' },
  { id:'seal-of-wax', name:'Seal of Wax', cost:2, type:'Skill', rarity:'uncommon', art:'seal', fx:{block:10,draw:1}, text:'Gain 10 Block. Draw 1 card.' },
  { id:'wildfire-chapter', name:'Wildfire Chapter', cost:2, type:'Attack', rarity:'uncommon', art:'wildfire', fx:{dmg:8,aoe:true,burn:2}, text:'Deal 8 damage to ALL. Apply 2 Burn to all.' },
  // ---- rare ----
  { id:'final-edition', name:'Final Edition', cost:3, type:'Attack', rarity:'rare', art:'final', fx:{dmg:30}, text:'Deal 30 damage.' },
  { id:'living-index', name:'The Living Index', cost:2, type:'Power', rarity:'rare', art:'living', fx:{strength:3,draw:1}, text:'Gain 3 Strength. Draw 1 card.' },
  { id:'phoenix-folio', name:'Phoenix Folio', cost:2, type:'Skill', rarity:'rare', art:'phoenix', fx:{heal:12,exhaust:true}, text:'Heal 12 HP. Exhaust.' },
  { id:'inferno-appendix', name:'Inferno Appendix', cost:2, type:'Attack', rarity:'rare', art:'inferno', fx:{dmg:6,hits:4}, text:'Deal 6 damage 4 times.' },
  { id:'vault-door', name:'Vault Door', cost:2, type:'Skill', rarity:'rare', art:'vault', fx:{block:20}, text:'Gain 20 Block.' },
  { id:'first-light', name:'First Light', cost:0, type:'Skill', rarity:'rare', art:'dawn', fx:{energy:1,draw:2,exhaust:true}, text:'Gain 1 Energy. Draw 2 cards. Exhaust.' },
  { id:'burning-library', name:'Burning Library', cost:3, type:'Power', rarity:'rare', art:'library', fx:{strength:2,regen:2,burn:3,aoe:true}, text:'Gain 2 Strength and 2 Regen. Apply 3 Burn to ALL.' },
  { id:'gilded-errata', name:'Gilded Errata', cost:1, type:'Skill', rarity:'rare', art:'gilded', fx:{gold:25,draw:1}, text:'Gain 25 Gold. Draw 1 card.' },
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));
export const REWARD_POOL = CARDS.filter(c => c.rarity !== 'starter');

/** A deck entry: {id, up} — upgraded copies get +numbers and a cheaper or stronger profile. */
export function cardView(entry) {
  const base = CARD_BY_ID[entry.id];
  if (!entry.up) return { ...base, fx: { ...base.fx }, up: false };
  const fx = { ...base.fx };
  if (fx.dmg) fx.dmg += fx.hits ? 2 : 4;
  if (fx.block) fx.block += 4;
  if (fx.burn) fx.burn += 2;
  if (fx.draw) fx.draw += 1;
  if (fx.heal) fx.heal += 6;
  if (fx.strength) fx.strength += 1;
  if (fx.regen) fx.regen += 1;
  if (fx.thorns) fx.thorns += 2;
  if (fx.gold) fx.gold += 15;
  const cost = base.cost >= 2 && !fx.dmg && !fx.block ? base.cost - 1 : base.cost;
  return { ...base, name: base.name + '+', cost, fx, up: true, text: describeFx(fx) };
}
export function describeFx(fx) {
  const parts = [];
  if (fx.dmg) parts.push(`Deal ${fx.dmg} damage${fx.hits ? ` ${fx.hits} times` : ''}${fx.aoe ? ' to ALL enemies' : ''}.`);
  if (fx.block) parts.push(`Gain ${fx.block} Block.`);
  if (fx.burn) parts.push(`Apply ${fx.burn} Burn${fx.aoe && !fx.dmg ? ' to ALL' : ''}.`);
  if (fx.weak) parts.push(`Apply ${fx.weak} Weak.`);
  if (fx.vuln) parts.push(`Apply ${fx.vuln} Vulnerable.`);
  if (fx.strength) parts.push(`Gain ${fx.strength} Strength.`);
  if (fx.regen) parts.push(`Heal ${fx.regen} HP each turn.`);
  if (fx.thorns) parts.push(`Gain ${fx.thorns} Thorns.`);
  if (fx.energy) parts.push(`Gain ${fx.energy} Energy.`);
  if (fx.draw) parts.push(`Draw ${fx.draw} card${fx.draw > 1 ? 's' : ''}.`);
  if (fx.heal) parts.push(`Heal ${fx.heal} HP.`);
  if (fx.gold) parts.push(`Gain ${fx.gold} Gold.`);
  if (fx.selfDmg) parts.push(`Lose ${fx.selfDmg} HP.`);
  if (fx.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}
export function starterDeck() {
  return [
    ...Array.from({ length: 5 }, () => ({ id: 'ember-strike', up: false })),
    ...Array.from({ length: 4 }, () => ({ id: 'ash-ward', up: false })),
    { id: 'kindle', up: false },
  ];
}
export const RELICS = [
  { id:'brass-lamp', name:'Brass Night-Lamp', art:'lamp', text:'Start each combat with 6 Block.' },
  { id:'wax-seal-ring', name:'Wax-Seal Ring', art:'seal', text:'Your first Attack each combat deals +4.' },
  { id:'moth-wing', name:'Moth Wing Bookmark', art:'bookmark', text:'Draw 1 extra card on turn 1.' },
  { id:'ember-vial', name:'Ember Vial', art:'flame', text:'Enemies start combat with 2 Burn.' },
  { id:'iron-spectacles', name:'Iron Spectacles', art:'index', text:'Gain 1 Strength at combat start.' },
  { id:'gilded-key', name:'Gilded Stack Key', art:'gilded', text:'Gain 30% more Gold.' },
  { id:'phoenix-feather', name:'Phoenix Feather', art:'phoenix', text:'Heal 6 HP after each combat.' },
  { id:'ashen-cloak', name:'Ashen Cloak', art:'veil', text:'Take 1 less damage from every hit.' },
  { id:'clockwork-owl', name:'Clockwork Owl', art:'catalog', text:'Every 3rd turn, gain 1 Energy.' },
  { id:'heart-of-ink', name:'Heart of Ink', art:'heart', text:'+12 Max HP.' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map(r => [r.id, r]));
