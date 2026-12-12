// Game data: 32 cards, 8 relics, potions, foes, elites, bosses, events, acts.
// Card effects are plain fields the combat engine reads (dmg, block, draw, ember…).
export const CARDS = {
  strike:      { name: 'Ember Strike', type: 'attack', rarity: 'starter', cost: 1, motif: 'sword', dmg: 6, text: 'Deal <b>6</b> damage.' },
  guard:       { name: 'Ashen Guard', type: 'skill', rarity: 'starter', cost: 1, motif: 'shield', block: 5, text: 'Gain <b>5</b> Block.' },
  kindle:      { name: 'Kindle', type: 'skill', rarity: 'starter', cost: 0, motif: 'flame', ember: 3, exhaust: true, text: 'Apply <b>3 Ember</b>. Exhaust.' },
  cleave:      { name: 'Cinder Cleave', type: 'attack', rarity: 'common', cost: 1, motif: 'claw', dmg: 5, aoe: true, text: 'Deal <b>5</b> damage to <b>ALL</b> enemies.' },
  quickjab:    { name: 'Flint Jab', type: 'attack', rarity: 'common', cost: 0, motif: 'bolt', dmg: 4, text: 'Deal <b>4</b> damage.' },
  twin:        { name: 'Twin Brands', type: 'attack', rarity: 'common', cost: 1, motif: 'sword', dmg: 4, hits: 2, text: 'Deal <b>4</b> damage <b>twice</b>.' },
  brace:       { name: 'Stone Brace', type: 'skill', rarity: 'common', cost: 1, motif: 'shield', block: 8, text: 'Gain <b>8</b> Block.' },
  sunder:      { name: 'Sunder', type: 'attack', rarity: 'common', cost: 1, motif: 'hammer', dmg: 7, vuln: 1, text: 'Deal <b>7</b>. Apply <b>1 Vulnerable</b>.' },
  smokescreen: { name: 'Smokescreen', type: 'skill', rarity: 'common', cost: 1, motif: 'moon', block: 4, weakAll: 1, text: 'Gain <b>4</b> Block. <b>ALL</b> enemies gain <b>1 Weak</b>.' },
  ignite:      { name: 'Ignite', type: 'skill', rarity: 'common', cost: 1, motif: 'flame', ember: 6, text: 'Apply <b>6 Ember</b>.' },
  rally:       { name: 'Rally', type: 'skill', rarity: 'common', cost: 1, motif: 'star', draw: 2, text: 'Draw <b>2</b> cards.' },
  pommel:      { name: 'Pommel Blow', type: 'attack', rarity: 'common', cost: 1, motif: 'hammer', dmg: 6, draw: 1, text: 'Deal <b>6</b>. Draw <b>1</b> card.' },
  emberskin:   { name: 'Ember Skin', type: 'skill', rarity: 'common', cost: 1, motif: 'flame', block: 6, emberAll: 2, text: 'Gain <b>6</b> Block. <b>ALL</b> enemies gain <b>2 Ember</b>.' },
  trip:        { name: 'Ash Trip', type: 'attack', rarity: 'common', cost: 1, motif: 'claw', dmg: 5, weak: 2, text: 'Deal <b>5</b>. Apply <b>2 Weak</b>.' },
  heavy:       { name: 'Pyre Hammer', type: 'attack', rarity: 'uncommon', cost: 2, motif: 'hammer', dmg: 16, text: 'Deal <b>16</b> damage.' },
  whirlwind:   { name: 'Firestorm', type: 'attack', rarity: 'uncommon', cost: 2, motif: 'flame', dmg: 9, aoe: true, emberAll: 2, text: 'Deal <b>9</b> to <b>ALL</b>. They gain <b>2 Ember</b>.' },
  bulwark:     { name: 'Bulwark', type: 'skill', rarity: 'uncommon', cost: 2, motif: 'shield', block: 14, text: 'Gain <b>14</b> Block.' },
  surge:       { name: 'Surge', type: 'skill', rarity: 'uncommon', cost: 0, motif: 'bolt', energy: 2, exhaust: true, text: 'Gain <b>2 Energy</b>. Exhaust.' },
  focus:       { name: 'War Focus', type: 'power', rarity: 'uncommon', cost: 1, motif: 'eye', power: 'strength', amt: 2, text: 'Gain <b>2 Strength</b> for this fight.' },
  secondwind:  { name: 'Second Wind', type: 'skill', rarity: 'uncommon', cost: 1, motif: 'heart', heal: 7, exhaust: true, text: 'Heal <b>7</b> HP. Exhaust.' },
  expose:      { name: 'Expose', type: 'skill', rarity: 'uncommon', cost: 1, motif: 'eye', vuln: 3, text: 'Apply <b>3 Vulnerable</b>.' },
  barrage:     { name: 'Spark Barrage', type: 'attack', rarity: 'uncommon', cost: 2, motif: 'bolt', dmg: 3, hits: 4, text: 'Deal <b>3</b> damage <b>4 times</b>.' },
  deepbreath:  { name: 'Deep Breath', type: 'skill', rarity: 'uncommon', cost: 1, motif: 'wave', block: 5, draw: 2, text: 'Gain <b>5</b> Block. Draw <b>2</b>.' },
  bloodprice:  { name: 'Blood Price', type: 'attack', rarity: 'uncommon', cost: 1, motif: 'skull', dmg: 14, selfDmg: 3, text: 'Lose <b>3</b> HP. Deal <b>14</b> damage.' },
  immolate:    { name: 'Immolate', type: 'attack', rarity: 'rare', cost: 2, motif: 'flame', dmg: 18, ember: 6, text: 'Deal <b>18</b>. Apply <b>6 Ember</b>.' },
  aegis:       { name: 'Aegis of Dawn', type: 'power', rarity: 'rare', cost: 2, motif: 'shield', power: 'blockTurn', amt: 5, text: 'At each turn start, gain <b>5</b> Block.' },
  wildfire:    { name: 'Wildfire Heart', type: 'power', rarity: 'rare', cost: 2, motif: 'heart', power: 'emberTurn', amt: 3, text: 'At each turn start, <b>ALL</b> enemies gain <b>3 Ember</b>.' },
  execution:   { name: 'Execution', type: 'attack', rarity: 'rare', cost: 2, motif: 'skull', dmg: 12, bonusLow: 14, text: 'Deal <b>12</b>. If the foe is below half HP, deal <b>14</b> more.' },
  foresight:   { name: 'Foresight', type: 'power', rarity: 'rare', cost: 1, motif: 'moon', power: 'drawTurn', amt: 1, text: 'Draw <b>1</b> extra card each turn.' },
  titan:       { name: 'Titan Grip', type: 'power', rarity: 'rare', cost: 2, motif: 'claw', power: 'strength', amt: 4, text: 'Gain <b>4 Strength</b> for this fight.' },
  phoenix:     { name: 'Phoenix Rising', type: 'skill', rarity: 'rare', cost: 2, motif: 'star', heal: 14, draw: 2, exhaust: true, text: 'Heal <b>14</b> HP. Draw <b>2</b>. Exhaust.' },
  cataclysm:   { name: 'Cataclysm', type: 'attack', rarity: 'rare', cost: 3, motif: 'crown', dmg: 24, aoe: true, text: 'Deal <b>24</b> damage to <b>ALL</b> enemies.' },
};
export const STARTER_DECK = ['strike', 'strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'guard', 'kindle'];
export const RELICS = {
  emberheart: { name: 'Ember Heart', icon: '❤️‍🔥', text: 'Heal 6 HP after every combat.' },
  whetstone:  { name: 'Whetstone', icon: '🪨', text: 'Start each combat with 1 Strength.' },
  lantern:    { name: 'Ash Lantern', icon: '🏮', text: 'Draw 1 extra card on turn 1.' },
  coinpurse:  { name: 'Coin Purse', icon: '👛', text: 'Gain 25% more gold from combat.' },
  ironbark:   { name: 'Ironbark Charm', icon: '🌿', text: 'Start each combat with 8 Block.' },
  bloodvial:  { name: 'Blood Vial', icon: '🩸', text: 'Heal 2 HP at the start of each combat.' },
  crownshard: { name: 'Crown Shard', icon: '👑', text: 'Gain 1 extra Energy on turn 1.' },
  phoenixegg: { name: 'Phoenix Egg', icon: '🥚', text: 'The first time you would die, revive at 30% HP.' },
};
export const POTIONS = {
  fire:   { name: 'Fire Flask', icon: '🧪', text: 'Deal 20 damage to a chosen enemy.' },
  block:  { name: 'Stone Draught', icon: '🍶', text: 'Gain 14 Block.' },
  energy: { name: 'Spark Tonic', icon: '⚡', text: 'Gain 2 Energy and draw 2 cards.' },
  heal:   { name: 'Ember Salve', icon: '💊', text: 'Heal 12 HP.' },
};
// Intent moves: {kind:'attack',dmg,hits} {kind:'block',amt} {kind:'buff',str} {kind:'debuff',weak|vuln} {kind:'ember'}
export const FOES = {
  imp:     { name: 'Cinder Imp', art: 'imp', hp: [24, 30], moves: [{ k: 'attack', dmg: 6 }, { k: 'attack', dmg: 4, hits: 2 }, { k: 'buff', str: 2 }] },
  hound:   { name: 'Ash Hound', art: 'hound', hp: [26, 34], moves: [{ k: 'attack', dmg: 8 }, { k: 'attack', dmg: 5 }, { k: 'debuff', weak: 1 }] },
  cultist: { name: 'Pyre Cultist', art: 'cultist', hp: [30, 38], moves: [{ k: 'buff', str: 3 }, { k: 'attack', dmg: 7 }, { k: 'attack', dmg: 10 }] },
  golem:   { name: 'Slag Golem', art: 'golem', hp: [44, 54], moves: [{ k: 'attack', dmg: 11 }, { k: 'block', amt: 12 }, { k: 'attack', dmg: 7, hits: 2 }] },
  wraith:  { name: 'Drowned Wraith', art: 'wraith', hp: [34, 42], moves: [{ k: 'debuff', vuln: 2 }, { k: 'attack', dmg: 9 }, { k: 'attack', dmg: 6, hits: 2 }] },
  serpent: { name: 'Bog Serpent', art: 'serpent', hp: [40, 50], moves: [{ k: 'attack', dmg: 8 }, { k: 'ember', amt: 3 }, { k: 'attack', dmg: 13 }] },
  witch:   { name: 'Thorn Witch', art: 'witch', hp: [46, 56], moves: [{ k: 'debuff', weak: 2 }, { k: 'attack', dmg: 11 }, { k: 'buff', str: 2 }] },
  brute:   { name: 'Ember Brute', art: 'brute', hp: [58, 70], moves: [{ k: 'attack', dmg: 14 }, { k: 'attack', dmg: 8, hits: 2 }, { k: 'block', amt: 10 }] },
  spider:  { name: 'Glass Spider', art: 'spider', hp: [48, 58], moves: [{ k: 'attack', dmg: 5, hits: 3 }, { k: 'debuff', vuln: 2 }, { k: 'attack', dmg: 12 }] },
  knight:  { name: 'Hollow Knight', art: 'knight', hp: [64, 78], moves: [{ k: 'attack', dmg: 13 }, { k: 'block', amt: 16 }, { k: 'attack', dmg: 9, hits: 2 }] },
};
export const ELITES = {
  sentinel: { name: 'Gate Sentinel', art: 'sentinel', hp: [92, 104], moves: [{ k: 'block', amt: 18 }, { k: 'attack', dmg: 16 }, { k: 'buff', str: 3 }, { k: 'attack', dmg: 10, hits: 2 }] },
  queen:    { name: 'Widow Queen', art: 'queen', hp: [104, 118], moves: [{ k: 'attack', dmg: 7, hits: 3 }, { k: 'debuff', weak: 2 }, { k: 'attack', dmg: 19 }, { k: 'buff', str: 2 }] },
  wyrm:     { name: 'Young Wyrm', art: 'wyrm', hp: [116, 132], moves: [{ k: 'ember', amt: 5 }, { k: 'attack', dmg: 17 }, { k: 'attack', dmg: 9, hits: 2 }, { k: 'block', amt: 14 }] },
};
export const BOSSES = [
  { name: 'The Slag King', art: 'golem', hp: [150, 150], moves: [{ k: 'attack', dmg: 15 }, { k: 'block', amt: 20 }, { k: 'attack', dmg: 9, hits: 2 }, { k: 'buff', str: 3 }] },
  { name: 'Mother of Thorns', art: 'queen', hp: [185, 185], moves: [{ k: 'attack', dmg: 8, hits: 3 }, { k: 'debuff', weak: 2 }, { k: 'attack', dmg: 21 }, { k: 'buff', str: 2 }] },
  { name: 'The Ashen Crown', art: 'crown', hp: [230, 230], moves: [{ k: 'ember', amt: 6 }, { k: 'attack', dmg: 22 }, { k: 'attack', dmg: 11, hits: 2 }, { k: 'block', amt: 24 }, { k: 'buff', str: 3 }] },
];
export const ACTS = [
  { name: 'Act I — The Cinder Fields', foes: [['imp'], ['imp', 'hound'], ['hound', 'imp'], ['cultist'], ['golem'], ['imp', 'imp', 'hound']] },
  { name: 'Act II — The Flooded Hollow', foes: [['wraith', 'serpent'], ['witch'], ['serpent', 'wraith'], ['spider'], ['brute'], ['witch', 'wraith']] },
  { name: 'Act III — The Burning Crown', foes: [['knight'], ['brute', 'imp'], ['knight', 'cultist'], ['spider', 'brute'], ['knight', 'knight'], ['brute', 'witch']] },
];
export const EVENTS = [
  { title: 'The Smouldering Shrine', icon: '⛩️', body: 'A shrine of black glass still glows with old fire. An offering bowl waits, empty.',
    options: [
      { label: 'Offer 40 gold', detail: 'Gain a random relic.', cost: 40, effect: 'relic' },
      { label: 'Pray in the ashes', detail: 'Heal 18 HP.', effect: 'heal18' },
      { label: 'Walk away', detail: 'Nothing happens.', effect: 'none' }] },
  { title: 'The Gambler\'s Cart', icon: '🎲', body: 'A hooded figure rattles bone dice beside a cart of glittering junk. "Double or nothing, ember-bearer."',
    options: [
      { label: 'Bet 50 gold', detail: '50% chance to win 130 gold.', cost: 50, effect: 'gamble' },
      { label: 'Buy a tonic', detail: 'Pay 30 gold, gain a random potion.', cost: 30, effect: 'potion' },
      { label: 'Decline', detail: 'Keep your gold.', effect: 'none' }] },
  { title: 'The Wounded Knight', icon: '🛡️', body: 'A knight of the old order bleeds against a milestone. Her blade is still sharp; her purse is not empty.',
    options: [
      { label: 'Tend her wounds', detail: 'Lose 8 HP. Gain a rare card.', effect: 'rareCard' },
      { label: 'Take her purse', detail: 'Gain 90 gold. Gain 2 Weak next fight… she curses you: lose 6 max HP.', effect: 'curseGold' },
      { label: 'Leave her be', detail: 'Nothing happens.', effect: 'none' }] },
  { title: 'The Ember Spring', icon: '♨️', body: 'Water steams where it meets the ash. Old songs say the spring remembers every name spoken into it.',
    options: [
      { label: 'Drink deep', detail: 'Heal to full, but lose 30 gold to the spring-keeper.', cost: 30, effect: 'fullHeal' },
      { label: 'Forge in the steam', detail: 'Upgrade a random card.', effect: 'upgradeRandom' },
      { label: 'Wash and go', detail: 'Heal 10 HP.', effect: 'heal10' }] },
];
export const NODE_META = {
  combat: { icon: '⚔️', label: 'Combat' }, elite: { icon: '💀', label: 'Elite' },
  rest: { icon: '🔥', label: 'Rest' }, shop: { icon: '🪙', label: 'Shop' },
  event: { icon: '❓', label: 'Event' }, boss: { icon: '👑', label: 'BOSS' },
  start: { icon: '🏕️', label: 'Camp' },
};
export function upgradedCard(base) {
  const c = { ...base, name: base.name + '+', upgraded: true };
  if (c.dmg) c.dmg += Math.max(2, Math.round(c.dmg * 0.45));
  if (c.block) c.block += 4;
  if (c.ember) c.ember += 3;
  if (c.heal) c.heal += 5;
  if (c.amt) c.amt += 1;
  if (c.cost > 0 && !c.dmg && !c.block) c.cost -= 1;
  c.text = c.text.replace(/<b>(\d+)<\/b>/, (m, n) => '<b>' + (Number(n) + 3) + '</b>');
  return c;
}
