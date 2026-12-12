// enemies.js — the living books of the Emberfall Archive: 10 enemy kinds with intent patterns.
// An intent is what the enemy will do next turn, shown to the player before it happens:
// attack (with hit count), block, buff, debuff or summon. Patterns cycle with seeded variation.

export const ENEMIES = {
  'moth':        { name:'Paper Moth', hp:22, hue:42, scale:0.82, moves:[['attack',6],['attack',8],['block',6]] },
  'sprite':      { name:'Ink Sprite', hp:26, hue:265, scale:0.85, moves:[['attack',7],['debuff-weak',1],['attack',5,2]] },
  'tome':        { name:'Feral Tome', hp:38, hue:18, scale:1.0, moves:[['attack',10],['block',10],['attack',13]] },
  'wraith':      { name:'Margin Wraith', hp:34, hue:190, scale:0.95, moves:[['attack',9],['debuff-vuln',1],['attack',7,2]] },
  'golem':       { name:'Shelf Golem', hp:58, hue:28, scale:1.12, moves:[['block',14],['attack',14],['buff-str',2],['attack',16]] },
  'candle':      { name:'Candle Revenant', hp:42, hue:36, scale:1.0, moves:[['attack',11],['burn-self',0],['attack',8,2]] },
  'archivist':   { name:'Head Archivist', hp:74, hue:330, scale:1.08, elite:true, moves:[['attack',13],['debuff-weak',2],['block',16],['attack',9,3]] },
  'binder':      { name:'The Bookbinder', hp:88, hue:150, scale:1.14, elite:true, moves:[['buff-str',3],['attack',16],['block',18],['attack',12,2]] },
  'pyre-knight': { name:'Pyre Knight', hp:82, hue:8, scale:1.12, elite:true, moves:[['attack',15],['attack',8,3],['block',14]] },
  'first-book':  { name:'The First Book', hp:165, hue:280, scale:1.38, boss:true,
                   moves:[['attack',14],['debuff-weak',1],['attack',10,2],['block',20],['buff-str',2],['attack',20]] },
};
export const NORMAL_POOL = ['moth','sprite','tome','wraith','candle','golem'];
export const ELITE_POOL = ['archivist','binder','pyre-knight'];

/** Build a live enemy instance scaled by floor and difficulty. */
export function spawnEnemy(kind, floor, difficulty, rng) {
  const base = ENEMIES[kind];
  const diffMul = [0.85, 1, 1.2][difficulty] ?? 1;
  const hp = Math.round((base.hp + floor * (base.boss ? 0 : 1.6)) * diffMul * (0.92 + rng() * 0.16));
  return {
    kind, name: base.name, hue: base.hue, scale: base.scale, elite: !!base.elite, boss: !!base.boss,
    hp, maxHp: hp, block: 0, burn: 0, weak: 0, vuln: 0, strength: 0,
    moveIdx: Math.floor(rng() * base.moves.length), moves: base.moves, phase: 1, intent: null, flash: 0,
  };
}
/** Roll the enemy's next intent (what the player sees above its head). */
export function rollIntent(enemy, rng) {
  // Boss second phase below half HP: faster, harder pattern.
  if (enemy.boss && enemy.phase === 1 && enemy.hp <= enemy.maxHp / 2) {
    enemy.phase = 2; enemy.strength += 3;
    enemy.moves = [['attack',12,2],['attack',22],['debuff-vuln',1],['attack',9,3],['block',16]];
    enemy.moveIdx = 0;
  }
  const move = enemy.moves[enemy.moveIdx % enemy.moves.length];
  enemy.moveIdx += 1 + (rng() < 0.18 ? 1 : 0);
  const [type, value, hits] = move;
  enemy.intent = { type, value, hits: hits || 1 };
  return enemy.intent;
}
export function intentLabel(intent, enemy) {
  if (!intent) return '';
  switch (intent.type) {
    case 'attack': {
      const each = Math.max(1, Math.round((intent.value + enemy.strength) * (enemy.weak > 0 ? 0.75 : 1)));
      return intent.hits > 1 ? `${each}×${intent.hits}` : `${each}`;
    }
    case 'block': return `${intent.value}`;
    case 'buff-str': return `+${intent.value} STR`;
    case 'debuff-weak': return 'Weak';
    case 'debuff-vuln': return 'Vuln';
    case 'burn-self': return 'Ignite';
    default: return '';
  }
}
export const INTENT_ICON = { attack:'sword', block:'shield', 'buff-str':'arrow', 'debuff-weak':'droplet', 'debuff-vuln':'crack', 'burn-self':'flame' };
