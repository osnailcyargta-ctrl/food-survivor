// FOOD SURVIVOR - all game data definitions + persistence
import { icon } from './icons.js';

export const PALETTE = {
  ink: '#2A2140', yellow: '#FFD93D', pink: '#FF5E8A', red: '#F43F5E', orange: '#FF9D3C',
  green: '#9BE24B', cyan: '#4CD7E8', purple: '#A56BE8', cream: '#FFF7E8',
};

// ---------------- PRIMARY WEAPONS ----------------
export const WEAPONS = [
  {
    id: 'fries', name: 'FRIES SLICER', type: 'primary', icon: 'fries', color: '#FFD93D',
    desc: 'A razor sword forged from golden fries. Fast slashes at short range.',
    unlock: 'start', tag: 'STARTER',
    stats: { dmg: 9, cd: 0.42, range: 2.8, arc: 1.9, kind: 'melee' },
  },
  {
    id: 'cherry', name: 'CHERRY NADE', type: 'primary', icon: 'cherry', color: '#F43F5E',
    desc: 'A cherry grenade. Lobs to the nearest enemy and detonates HARD, stunning everything in the blast.',
    unlock: 'start', tag: 'STARTER',
    stats: { dmg: 44, cd: 1.25, range: 10.5, aoe: 4.3, stun: 0.5, kind: 'lob' },
  },
  {
    id: 'melon', name: 'MELON MINIGUN', type: 'primary', icon: 'melon', color: '#5CB643',
    desc: 'A machine gun that sprays watermelon seeds in a wide fan. Shreds big crowds.',
    unlock: 'chapter:2', tag: 'CH. 2',
    stats: { dmg: 5.5, cd: 0.13, range: 12, projSpeed: 24, spread: 0.18, kind: 'shoot' },
  },
  {
    id: 'banana', name: 'BANANA LAUNCHER', type: 'primary', icon: 'banana', color: '#FFC93C',
    desc: 'A banana rocket launcher. HOLD to charge — RELEASE to fire. A full charge unleashes a monster blast; an early release barely splats.',
    unlock: 'chapter:5', tag: 'CH. 5',
    stats: { dmg: 118, cd: 2.6, range: 15, aoe: 5.0, charge: 1.5, kind: 'charge' },
  },
  {
    id: 'frosty', name: 'FROSTY SKATER', type: 'primary', icon: 'frosty', color: '#4CD7E8',
    desc: 'Stabs its cone into the ground for icy cracks, then lobs an ice cream that SLAMS down and freezes the area.',
    unlock: 'gacha', tag: 'GACHA',
    stats: { dmg: 7, cd: 0.6, range: 10, aoe: 2.1, patch: 4.2, kind: 'ice' },
  },
  {
    id: 'popcorn', name: 'POPCORN BLASTER', type: 'primary', icon: 'popcorn', color: '#FFF7E8',
    desc: 'A bucket-fed cannon firing kernels that bounce and pop explosively.',
    unlock: 'gacha', tag: 'GACHA',
    stats: { dmg: 11, cd: 1.05, range: 11, projSpeed: 15, aoe: 2.0, bounces: 1, count: 3, kind: 'popcorn' },
  },
  {
    id: 'cheese', name: 'CHEESE CROSSBOW', type: 'primary', icon: 'cheese', color: '#FFC93C',
    desc: 'A crossbow with cheese limbs. Piercing bolts, every 3rd bolt EXPLODES.',
    unlock: 'gacha', tag: 'GACHA',
    stats: { dmg: 38, cd: 1.22, range: 16, projSpeed: 30, pierce: 8, kind: 'pierce' },
  },
  {
    id: 'chili', name: 'CHILI FLAMETHROWER', type: 'primary', icon: 'chili', color: '#F43F5E',
    desc: 'Pepper-tank flamethrower. Melts everything up close with fire.',
    unlock: 'gacha', tag: 'GACHA',
    stats: { dmg: 3.2, cd: 0.11, range: 6.8, arc: 0.62, burnDps: 4, burnDur: 3, kind: 'flame' },
  },
  {
    id: 'pizzaCutter', name: 'PIZZA CUTTER', type: 'primary', icon: 'pizzaCutter', color: '#FF9D3C',
    desc: 'Twin rolling pizza-saws that RICOCHET off the arena walls, grating everything they pass. Aim the rebounds! Only obtainable by crafting its recipe.',
    unlock: 'recipe', tag: 'RECIPE',
    stats: { dmg: 14, cd: 1.35, range: 13, projSpeed: 11, bounces: 6, kind: 'ricochet' },
  },
  {
    id: 'clubpop', name: 'CLUBPOP', type: 'primary', icon: 'clubpop', color: '#FF5E8A',
    desc: 'A giant lollipop club. HOLD to keep spinning it around you, bashing and knocking back everything nearby. Only obtainable by crafting its recipe.',
    unlock: 'recipe', tag: 'RECIPE',
    stats: { dmg: 6, cd: 0.22, range: 3.6, kind: 'spin' },
  },
];
export const PRIMARIES = WEAPONS.filter(w => w.type === 'primary');
export const GACHA_POOL = PRIMARIES.filter(w => w.unlock === 'gacha');
export const GACHA_COST = 50;
export const GACHA_DUPE_REFUND = 30;

// ---------------- SECONDARY WEAPONS ----------------
export const SECONDARIES = [
  {
    id: 'drone', name: 'GARLIC DRONE', type: 'secondary', icon: 'drone', color: '#FFF7E8',
    desc: 'A flying garlic pal that orbits you and zaps nearby enemies.',
    price: 55, stats: { dmg: 6, cd: 0.8, range: 7.5 },
  },
  {
    id: 'shield', name: 'SODA SHIELD', type: 'secondary', icon: 'shield', color: '#4CD7E8',
    desc: 'Periodically bubbles you up, blocking up to 3 hits.',
    price: 45, stats: { cd: 8, hits: 3, dur: 4 },
  },
  {
    id: 'boomerang', name: 'CHEESE BOOMERANG', type: 'secondary', icon: 'boomerang', color: '#FF9D3C',
    desc: 'A cheesy wedge that flies out, slices through enemies, and returns.',
    price: 50, stats: { dmg: 14, cd: 2.3, range: 8.5, projSpeed: 13 },
  },
  {
    id: 'turret', name: 'MEATBALL TURRET', type: 'secondary', icon: 'turret', color: '#C98A4B',
    desc: 'Deploys a meatball turret that sprays bullets for 8 seconds.',
    price: 60, stats: { dmg: 5, cd: 7.5, range: 8, dur: 8, fireCd: 0.5 },
  },
  {
    id: 'chiliBomb', name: 'CHILI BOMB', type: 'secondary', icon: 'chiliBomb', color: '#F43F5E',
    desc: 'Lobs an explosive chili that leaves a pool of burning sauce.',
    price: 65, stats: { dmg: 22, cd: 5.5, range: 8, aoe: 3.2, groundDur: 4.5, groundDps: 8 },
  },
];

// ---------------- WEAPON UPGRADE / EVOLVE SYSTEM ----------------
// Gems buy levels (max LV5). At LV5 a weapon can EVOLVE (fruits get "RIPE", others "EVOLVED"):
// big stat boost + 1 brand-new unique skill with dedicated high-VFX procs.
export const WEAPON_UP_COSTS = [12, 22, 38, 58];  // gems: lv1->2, lv2->3, lv3->4, lv4->5
export const EVOLVE_COST = 90;                    // gems: evolve at lv5
// Every evolved weapon gets its own LEGENDARY name + bespoke icon drawn for it.
// fruit: true -> tagged RIPE in the UI (still has its legendary name)
export const WEAPON_EVOLUTIONS = {
  fries: {
    fruit: false, name: 'FRIESCALIBUR', icon: 'friesEvo',
    skill: { id: 'goldenCrust', name: 'GOLDEN CRUST EDGE', desc: 'Every 4th slash fires a giant golden crescent wave that flies across the arena, shredding everything it passes.' },
    dmgMul: 1.35, rangeMul: 1.12,
  },
  cherry: {
    fruit: true, name: 'ELDERNADE', icon: 'cherryEvo',
    skill: { id: 'orchardBarrage', name: 'ORCHARD BARRAGE', desc: 'Every 2nd throw calls an orchard strike: 2 extra cherries rain from the sky onto nearby enemies, and blasts fountain juicy red spray.' },
    dmgMul: 1.35, rangeMul: 1.1, aoeMul: 1.2,
  },
  melon: {
    fruit: true, name: 'MELON GATLING', icon: 'melonEvo',
    skill: { id: 'juiceGeyser', name: 'JUICE GEYSER', desc: '25% of hits burst a juice geyser that damages and knocks back everything nearby. Every 12th shot fires a giant piercing seed.' },
    dmgMul: 1.35, rangeMul: 1.1,
  },
  banana: {
    fruit: true, name: 'BANANA BAZOOKA', icon: 'bananaEvo',
    skill: { id: 'monkeyNuke', name: 'MONKEY NUKE', desc: 'Every 3rd full-charge blast triggers a banana rainstorm: 6 mini bananas fall around the impact and each one explodes.' },
    dmgMul: 1.4, aoeMul: 1.25,
  },
  frosty: {
    fruit: false, name: 'ICE CREAM DAGGER', icon: 'frostyEvo',
    skill: { id: 'blizzardCore', name: 'BLIZZARD CORE', desc: 'Every slam spawns a living blizzard that hunts enemies with homing ice shards for 3 seconds and freezes harder.' },
    dmgMul: 1.35, rangeMul: 1.15,
  },
  popcorn: {
    fruit: false, name: 'ROCKORN BLASTER', icon: 'popcornEvo',
    skill: { id: 'kernelApocalypse', name: 'KERNEL APOCALYPSE', desc: 'Every pop detonates TWICE, and every 6th volley loads a MEGA kernel with a monster blast.' },
    dmgMul: 1.35, rangeMul: 1.1, aoeMul: 1.15,
  },
  cheese: {
    fruit: false, name: 'CHEESE BALLISTA', icon: 'cheeseEvo',
    skill: { id: 'lactoseStorm', name: 'SHARD BARRAGE', desc: 'When a bolt expires it bursts into 5 flying cheese shards that rain sharp dairy over the battlefield.' },
    dmgMul: 1.35, rangeMul: 1.12,
  },
  chili: {
    fruit: false, name: "DRAGON'S HELLFIRE", icon: 'chiliEvo',
    skill: { id: 'dragonBreath', name: "DRAGON'S BREATH", desc: 'While firing, spits a FIRE DRAGON every 1.3s that explodes into a burning nova. Burning enemies take +25% damage.' },
    dmgMul: 1.3, rangeMul: 1.2,
  },
};

// ---------------- WAVE MODIFIER EVENTS (random, non-boss waves) ----------------
export const WAVE_MODIFIERS = [
  { id: 'rushHour', name: 'RUSH HOUR', color: '#FF9D3C', icon: 'bolt',
    desc: 'Enemies are way faster... but every drop is fatter. +30% coins.',
    speedMul: 1.45, coinsMul: 1.3, rateMul: 1.25 },
  { id: 'blackout', name: 'BLACKOUT', color: '#A56BE8', icon: 'eye',
    desc: 'The lights went out. You can barely see past your own shadow. +20% coins.',
    vision: true, coinsMul: 1.2 },
  { id: 'goldRush', name: 'GOLD RUSH', color: '#FFD93D', icon: 'money',
    desc: 'EVERYTHING drops coins. Get rich or die hungry.',
    coinsMul: 2.6 },
];

// ---------------- COOKEX (bestiary / recipe book) ----------------
export const ENEMY_INFO = {
  berry:    { behavior: 'Waddles straight at you, never stops.', tip: 'Anything kills it. Warm up your aim here.' },
  sprout:   { behavior: 'Fast and fragile, always in packs.', tip: 'Wide swings and AoE shred the whole pack.' },
  donut:    { behavior: 'Rolls in close, then EXPLODES on contact.', tip: 'Never let it reach you. Pop it from range.' },
  grapebat: { behavior: 'Zigzag flight, annoying to hit.', tip: 'Lead your shots. Piercing bolts help a lot.' },
  pickle:   { behavior: 'Tanky knight that just keeps walking.', tip: 'Burn and slow melt it down safely.' },
  broccoli: { behavior: 'Slow brute with a nasty ground SLAM.', tip: 'Walk out when it rears up, then punish it.' },
  salsa:    { behavior: 'Very fast spicy sprinter.', tip: 'Freeze it or it will orbit you all wave.' },
  pineapple:{ behavior: 'Charges in a straight line.', tip: 'Sidestep the charge, hit it while it recovers.' },
  jelly:    { behavior: 'Phases in and out of reality.', tip: 'IMMUNE while translucent. Wait for it to solidify.' },
  golden:   { behavior: 'Rich cultist, drops tons of coins.', tip: 'Priority target. Kill on sight for money.' },
  cake:     { behavior: 'Massive cake golem. Extremely tanky.', tip: 'Kite it in circles. Burn stacks melt cake.' },
  meatball: { behavior: 'Tiny minion summoned by the Mega Meatball.', tip: 'Clear them fast, they swarm in packs.' },
  meatballKing:      { behavior: 'BOSS · charges hard and calls meatball minions. 3 phases.', tip: 'Dodge the dash, punish the recovery. Watch phase 3 speed.' },
  pineappleKing:     { behavior: 'BOSS · crown-spin bullet rings, then SPIKE RAIN. 3 phases.', tip: 'Move between ring gaps. During spike rain keep running, do not stand still.' },
  broccoliGeneral:   { behavior: 'BOSS · summons sprout armies to drown you. 3 phases.', tip: 'Farm the summons for XP, burst the boss between waves.' },
  pineappleEmperor:  { behavior: 'BOSS · chained royal dashes across the arena. 3 phases.', tip: 'Bait the dash, strafe diagonally, punish the windup.' },
  bananaKing:        { behavior: 'BOSS · golden minions, barrages and GOLDEN FURY. 3 phases.', tip: 'Save your burst for the final phase. Keep minions between you and the ring.' },
};

// ---------------- WEAPON-SPECIFIC UNIQUE SKILLS (2 per weapon) ----------------
export const WEAPON_UNIQUES = {
  fries: [
    { id: 'tripleImpaler', name: 'TRIPLE IMPALER', icon: 'trident', desc: 'Every 3rd slash becomes a powerful thrust that pierces enemies in a line.' },
    { id: 'fryNado', name: 'FRY-NADO', icon: 'tornado', desc: 'Every 5th slash summons a spinning fry tornado that orbits you for 3s, shredding everything it touches.' },
  ],
  cherry: [
    { id: 'cherryCluster', name: 'CHERRY CLUSTER', icon: 'cherrySplit', desc: 'Explosions split into 5 smaller cherry bomblets.' },
    { id: 'sugarSkyfall', name: 'SUGAR SKYFALL', icon: 'skyFall', desc: 'Every 3rd throw calls 3 cherries raining from the sky around your target.' },
  ],
  melon: [
    { id: 'seedStorm', name: 'SEED STORM', icon: 'seedBurst', desc: 'Every 8th shot fires a huge burst of 12 seeds.' },
    { id: 'melonRoller', name: 'MELON ROLLER', icon: 'melonSlice', desc: 'Every 10th shot rolls a giant watermelon slice through the field, bowling over everything in its path.' },
  ],
  banana: [
    { id: 'bananaOvercharge', name: 'BANANA OVERCHARGE', icon: 'bananaNuke', desc: 'Fully charged shots deal +60% damage in a bigger blast radius.' },
    { id: 'peelMinefield', name: 'PEEL MINEFIELD', icon: 'peel', desc: 'Blasts scatter banana peels on the ground. Enemies that step on one slip and are stunned.' },
  ],
  frosty: [
    { id: 'absoluteZero', name: 'ABSOLUTE ZERO', icon: 'snowflake', desc: 'Frozen enemies stay frozen longer and take +30% damage.' },
    { id: 'glacialWave', name: 'GLACIAL WAVE', icon: 'frostWave', desc: 'Every slam releases an expanding frost shockwave that chills and damages everything it passes.' },
  ],
  popcorn: [
    { id: 'popcornFrenzy', name: 'POPCORN FRENZY', icon: 'kernelPop', desc: 'Pop explosions scatter 2 extra auto-targeting kernels.' },
    { id: 'butterfire', name: 'BUTTERFIRE', icon: 'butterCube', desc: 'Pops splatter melted butter puddles that melt enemies over time and slow them down.' },
  ],
  cheese: [
    { id: 'extraMature', name: 'EXTRA MATURE', icon: 'cheeseShard', desc: 'Bolts pierce infinitely and grow sharper (+25% damage).' },
    { id: 'explosiveArrows', name: 'EXPLOSIVE ARROWS', icon: 'boomArrow', desc: 'Every 3rd bolt is a red explosive arrow: it detonates at max range or when out of pierce, burning everything in the blast.' },
  ],
  chili: [
    { id: 'infernoSauce', name: 'INFERNO SAUCE', icon: 'sauceFire', desc: 'Burning enemies catch nearby enemies on fire.' },
    { id: 'flashpoint', name: 'FLASHPOINT', icon: 'nova', desc: 'Burning enemies that die detonate in a fiery nova, spreading even more fire.' },
  ],
};

// ---------------- GENERAL UNIQUE SKILLS ----------------
export const GENERAL_UNIQUES = [
  { id: 'vampiric', name: 'VAMPIRIC APPETITE', icon: 'fang', desc: 'Heal for 3% of all damage you deal.', rarity: 'epic' },
  { id: 'companion', name: 'FOOD COMPANION', icon: 'pizzaPet', desc: 'Summons a loyal pizza slice that fights by your side.', rarity: 'epic' },
  { id: 'berserk', name: 'BERSERK MODE', icon: 'rageFist', desc: 'Below 25% HP: +40% attack speed and +20% damage.', rarity: 'rare' },
  { id: 'lastStand', name: 'LAST STAND', icon: 'fortShield', desc: 'When 4+ enemies surround you: take 30% less damage.', rarity: 'rare' },
  { id: 'adrenaline', name: 'ADRENALINE RUSH', icon: 'adrenSyringe', desc: 'Killing an elite grants +40% move speed for 4 seconds.', rarity: 'rare' },
];

// ---------------- STAT UPGRADES ----------------
export const STAT_UPGRADES = [
  { id: 'strongArm', name: 'STRONG ARM', icon: 'armStrong', desc: 'Weapon damage', value: 0.15, fmt: '+15%', rarity: 'common', stat: 'dmg' },
  { id: 'swiftHands', name: 'SWIFT HANDS', icon: 'swiftHands', desc: 'Attack speed', value: 0.12, fmt: '+12%', rarity: 'common', stat: 'atkSpeed' },
  { id: 'ironStomach', name: 'IRON STOMACH', icon: 'ironBelly', desc: 'Max HP', value: 20, fmt: '+20', rarity: 'common', stat: 'maxHp' },
  { id: 'naturalRecovery', name: 'NATURAL RECOVERY', icon: 'regenLeaf', desc: 'HP regeneration', value: 1.2, fmt: '+1.2/s', rarity: 'common', stat: 'regen' },
  { id: 'quickFeet', name: 'QUICK FEET', icon: 'wingShoe', desc: 'Move speed', value: 0.08, fmt: '+8%', rarity: 'common', stat: 'speed' },
  { id: 'sharpInstincts', name: 'SHARP INSTINCTS', icon: 'critEye', desc: 'Crit chance', value: 0.06, fmt: '+6%', rarity: 'rare', stat: 'crit' },
  { id: 'luckyAppetite', name: 'LUCKY APPETITE', icon: 'xpStar', desc: 'XP gain', value: 0.15, fmt: '+15%', rarity: 'common', stat: 'xpGain' },
  { id: 'extendedReach', name: 'EXTENDED REACH', icon: 'rangeScope', desc: 'Weapon range', value: 0.1, fmt: '+10%', rarity: 'common', stat: 'range' },
  { id: 'thickSkin', name: 'THICK SKIN', icon: 'armorPlate', desc: 'Armor', value: 2, fmt: '+2', rarity: 'rare', stat: 'armor' },
  { id: 'greedyAppetite', name: 'GREEDY APPETITE', icon: 'moneyBag', desc: 'Coins from kills', value: 0.15, fmt: '+15%', rarity: 'common', stat: 'moneyGain' },
];

// ---------------- WEAPON RECIPES (inventory crafting) ----------------
// Every weapon EXCEPT chapter weapons has its own recipe named after the FOOD it is made of.
// Bosses from chapter 3+ drop 3 random recipes; 5 copies of one recipe craft the weapon.
export const RECIPES_NEEDED = 5;      // recipe copies to craft 1 weapon
export const RECIPES_PER_BOSS = 3;    // random recipes dropped per boss kill (chapter 3+)
export const RECIPE_MIN_CHAPTER = 3;  // first chapter whose bosses drop recipes
export const RECIPES = {
  fries:       { id: 'fries',       name: 'CRISPY FRIES RECIPE',  weapon: 'fries',       icon: 'fries',   color: '#FFD93D' },
  cherry:      { id: 'cherry',      name: 'CHERRY JAM RECIPE',    weapon: 'cherry',      icon: 'cherry',  color: '#F43F5E' },
  frosty:      { id: 'frosty',      name: 'ICE CREAM RECIPE',     weapon: 'frosty',      icon: 'frosty',  color: '#4CD7E8' },
  popcorn:     { id: 'popcorn',     name: 'POPCORN RECIPE',       weapon: 'popcorn',     icon: 'popcorn', color: '#FFF7E8' },
  cheese:      { id: 'cheese',      name: 'AGED CHEESE RECIPE',   weapon: 'cheese',      icon: 'cheese',  color: '#FFC93C' },
  chili:       { id: 'chili',       name: 'CHILI SAUCE RECIPE',   weapon: 'chili',       icon: 'chili',   color: '#F43F5E' },
  drone:       { id: 'drone',       name: 'GARLIC PASTE RECIPE',  weapon: 'drone',       icon: 'drone',   color: '#FFF7E8' },
  shield:      { id: 'shield',      name: 'SODA SYRUP RECIPE',    weapon: 'shield',      icon: 'shield',  color: '#4CD7E8' },
  boomerang:   { id: 'boomerang',   name: 'CHEESE WEDGE RECIPE',  weapon: 'boomerang',   icon: 'boomerang', color: '#FF9D3C' },
  turret:      { id: 'turret',      name: 'MEATBALL RECIPE',      weapon: 'turret',      icon: 'turret',  color: '#C98A4B' },
  chiliBomb:   { id: 'chiliBomb',   name: 'SPICY SALSA RECIPE',   weapon: 'chiliBomb',   icon: 'chiliBomb', color: '#F43F5E' },
  pizzaCutter: { id: 'pizzaCutter', name: 'PIZZA RECIPE',         weapon: 'pizzaCutter', icon: 'pizzaCutter', color: '#FF9D3C' },
  clubpop:     { id: 'clubpop',     name: 'LOLLIPOP RECIPE',      weapon: 'clubpop',     icon: 'clubpop', color: '#FF5E8A' },
};

// ---------------- DAILY MENU (daily missions + streak) ----------------
// 3 missions reroll every day. Claim each for gems; claiming ALL 3 extends your
// streak — every 7th streak day pays a big bonus.
export const DAILY_BONUS_ALL = 20;       // extra gems for clearing all 3
export const DAILY_STREAK_STEP = 7;      // streak days per big bonus
export const DAILY_STREAK_BONUS = 100;   // gems on every 7th day
export const DAILY_MISSIONS = [
  { id: 'kill300',  name: 'LEFTOVER SWEEPER',   desc: 'Defeat 300 enemies',        track: 'kills',  target: 300, reward: 15, icon: 'skull' },
  { id: 'wave12',   name: 'BUSY KITCHEN',       desc: 'Clear 12 waves',            track: 'waves',  target: 12,  reward: 20, icon: 'wave' },
  { id: 'elite10',  name: 'CROWN COLLECTOR',    desc: 'Defeat 10 elite enemies',   track: 'elites', target: 10,  reward: 20, icon: 'crown' },
  { id: 'boss1',    name: 'BOSSBUFFET',         desc: 'Defeat 1 boss',             track: 'bosses', target: 1,   reward: 25, icon: 'crown' },
  { id: 'coins500', name: 'BIG TIPPER',         desc: 'Collect 500 coins',         track: 'coins',  target: 500, reward: 15, icon: 'coin' },
  { id: 'level8',   name: 'STAR CHEF',          desc: 'Reach LV 8 in one run',     track: 'level',  target: 8,   reward: 15, icon: 'star' },
];

// ---------------- CHARACTERS ----------------
export const CHARACTERS = [
  { id: 'chefEgg', name: 'CHEF EGG', color: '#FFD93D', icon: 'eggChef', unlock: 'start', tag: 'STARTER',
    desc: 'The golden classic. Balanced and dependable.', mods: { dmg: 0.10 }, blurb: '+10% DAMAGE' },
  { id: 'tofuTank', name: 'TOFU TANK', color: '#FFF7E8', icon: 'tofu', unlock: 'chapter:2', tag: 'CH. 2',
    desc: 'A sturdy block of pure willpower.', mods: { maxHp: 50, armor: 3, speed: -0.10 }, blurb: '+50 HP  +3 ARMOR' },
  { id: 'ninjaRoll', name: 'NINJA ROLL', color: '#9BE24B', icon: 'sushiRoll', unlock: 'chapter:3', tag: 'CH. 3',
    desc: 'Sushi-grade speed. Slippery when chased.', mods: { speed: 0.25, maxHp: -15 }, blurb: '+25% SPEED' },
  { id: 'macaron', name: 'LUCKY MACARON', color: '#FF5E8A', icon: 'macaron', unlock: 'chapter:5', tag: 'CH. 5',
    desc: 'Sweet, pastel and suspiciously lucky.', mods: { xpGain: 0.25, moneyGain: 0.15 }, blurb: '+25% XP  +15% COINS' },
];

// ---------------- ENEMIES ----------------
export const ENEMIES = {
  berry:    { id: 'berry', name: 'BERRY BLOB', hp: 18, speed: 2.3, dmg: 7, xp: 1, coins: 1, scale: 1, ai: 'chase' },
  sprout:   { id: 'sprout', name: 'SPROUT', hp: 9, speed: 3.6, dmg: 5, xp: 1, coins: 1, scale: 0.85, ai: 'chase' },
  donut:    { id: 'donut', name: 'DONUT ROLLER', hp: 26, speed: 2.2, dmg: 10, xp: 2, coins: 2, scale: 1, ai: 'charge' },
  grapebat: { id: 'grapebat', name: 'GRAPE BAT', hp: 14, speed: 3.9, dmg: 6, xp: 2, coins: 1, scale: 0.95, ai: 'zigzag' },
  pickle:   { id: 'pickle', name: 'PICKLE KNIGHT', hp: 54, speed: 1.7, dmg: 11, xp: 3, coins: 3, scale: 1.1, ai: 'chase' },
  broccoli: { id: 'broccoli', name: 'BROCCOLI BRUTE', hp: 95, speed: 1.35, dmg: 14, xp: 5, coins: 5, scale: 1.35, ai: 'brute' },
  salsa:    { id: 'salsa', name: 'SALSA IMP', hp: 17, speed: 4.3, dmg: 6, xp: 3, coins: 2, scale: 0.9, ai: 'chase' },
  pineapple:{ id: 'pineapple', name: 'PINEAPPLE BRUISER', hp: 75, speed: 1.9, dmg: 12, xp: 5, coins: 5, scale: 1.2, ai: 'charge' },
  jelly:    { id: 'jelly', name: 'JELLY WRAITH', hp: 32, speed: 2.5, dmg: 8, xp: 4, coins: 4, scale: 1.05, ai: 'phase' },
  golden:   { id: 'golden', name: 'GOLDEN CULTIST', hp: 48, speed: 2.9, dmg: 8, xp: 4, coins: 12, scale: 1, ai: 'chase' },
  cake:     { id: 'cake', name: 'CAKE GOLEM', hp: 170, speed: 1.15, dmg: 18, xp: 8, coins: 9, scale: 1.5, ai: 'brute' },
  meatball: { id: 'meatball', name: 'MEATBALL MINI', hp: 18, speed: 3.2, dmg: 5, xp: 1, coins: 1, scale: 0.8, ai: 'chase' },
};

// BOSS DESIGN RULES (real boss fights):
// - every boss MOVES (stalk/orbit base AI) + has signature attacks
// - abilities[] per phase: 'teleport' = royal blink behind/at you, 'leap' = high jump + ground slam with warning ring
// - bosses are IMMUNE to freeze and 70% resistant to slows (status-immune kings)
// - HP tuned per chapter weapon DPS so fights are dynamic, not HP-sponge marathons
export const BOSSES = {
  meatballKing:      { id: 'meatballKing', name: 'MEGA MEATBALL', hp: 700, speed: 2.0, dmg: 18, xp: 40, coins: 40, scale: 2.4, boss: true, ai: 'bossCharge', summon: 'meatball', color: '#8A5A2B',
    abilities: { teleport: [999, 999, 999], leap: [14, 11, 8.5] },   // rolls everywhere; learns a slam leap later
    phases: [
      { hpAbove: 0.66, label: 'ROLLING PIN', spIv: 8, speedMul: 1 },
      { hpAbove: 0.33, label: 'BUTCHER RUSH', spIv: 6.5, extra: ['summon'], speedMul: 1.15 },
      { hpAbove: 0, label: 'MEAT GRINDER', spIv: 5, extra: ['summon', 'ring'], speedMul: 1.3 },
    ] },
  pineappleKing:     { id: 'pineappleKing', name: 'KING PINEAPPLE', hp: 1000, speed: 1.8, dmg: 20, xp: 60, coins: 60, scale: 2.6, boss: true, ai: 'bossRing', color: '#E8A33C',
    abilities: { teleport: [11, 8.5, 6.5], leap: [999, 10.5, 8] },   // royal blink + crown slam
    phases: [
      { hpAbove: 0.66, label: 'CROWN SPIN', spIv: 4.5, speedMul: 1 },
      { hpAbove: 0.33, label: 'SPIKE RAIN', spIv: 3.6, extra: ['rain'], speedMul: 1.12 },
      { hpAbove: 0, label: 'ENRAGED', spIv: 2.8, extra: ['rain', 'spiral'], speedMul: 1.3 },
    ] },
  broccoliGeneral:   { id: 'broccoliGeneral', name: 'GENERAL BROCCOLI', hp: 1450, speed: 1.7, dmg: 22, xp: 90, coins: 80, scale: 2.8, boss: true, ai: 'bossSummon', summon: 'sprout', color: '#4E9B3D',
    abilities: { teleport: [999, 999, 999], leap: [10, 8.5, 7] },     // ground-pound machine
    phases: [
      { hpAbove: 0.66, label: 'GARDEN GUARD', spIv: 8, extra: ['summon'], speedMul: 1 },
      { hpAbove: 0.33, label: 'SEED BARRAGE', spIv: 6.5, extra: ['summon', 'ring'], speedMul: 1.12 },
      { hpAbove: 0, label: 'OVERGROWTH', spIv: 5, extra: ['summon', 'spiral'], speedMul: 1.25 },
    ] },
  pineappleEmperor:  { id: 'pineappleEmperor', name: 'EMPEROR PINEAPPLE', hp: 2000, speed: 2.1, dmg: 24, xp: 120, coins: 100, scale: 2.8, boss: true, ai: 'bossDash', color: '#FF9D3C',
    abilities: { teleport: [999, 12, 9], leap: [999, 999, 10] },      // chained royal dashes + surprise blink in P2+
    phases: [
      { hpAbove: 0.66, label: 'ROYAL DASH', spIv: 9, speedMul: 1 },
      { hpAbove: 0.33, label: 'STORM DASH', spIv: 7, extra: ['ring'], speedMul: 1.15 },
      { hpAbove: 0, label: "EMPEROR'S WRATH", spIv: 5.5, extra: ['ring', 'rain'], speedMul: 1.3 },
    ] },
  bananaKing:        { id: 'bananaKing', name: 'GOLDEN BANANA KING', hp: 2750, speed: 2.3, dmg: 26, xp: 160, coins: 130, scale: 2.9, boss: true, ai: 'bossRage', summon: 'golden', color: '#FFD93D',
    abilities: { teleport: [12, 9, 7], leap: [13.5, 10.5, 8] },       // golden blink + divine slam
    phases: [
      { hpAbove: 0.66, label: 'GOLDEN GUARD', spIv: 6, extra: ['summon'], speedMul: 1 },
      { hpAbove: 0.33, label: 'BANANA BARRAGE', spIv: 5, extra: ['summon', 'rain'], speedMul: 1.15 },
      { hpAbove: 0, label: 'GOLDEN FURY', spIv: 3.6, extra: ['summon', 'rain', 'spiral'], speedMul: 1.3 },
    ] },
};

// ---------------- WAVE TYPES ----------------
export const WAVE_TYPES = [
  { id: 'knifeTrial', name: 'KNIFE TRIAL', color: '#FFD93D', icon: 'sword', difficulty: 1,
    desc: 'Armed kitchen foes. Moderate fight, moderate pay.',
    risk: 'Balanced enemies', duration: 30, coins: 15, xpBonus: 0, hpMul: 1.1, dmgMul: 1.1,
    pool: ['berry', 'pickle', 'sprout'], rate: 1.05, rateMax: 14 },
  { id: 'abyssCleaver', name: 'ABYSS CLEAVER', color: '#F43F5E', icon: 'skull', difficulty: 3,
    desc: 'Nightmare cooks wielding abyss cleavers. High risk, high pay.',
    risk: 'Tough + hard hitting', duration: 35, coins: 35, xpBonus: 12, hpMul: 1.8, dmgMul: 1.6,
    pool: ['pickle', 'broccoli', 'grapebat'], rate: 1.2, rateMax: 14 },
  { id: 'swarm', name: 'SWARM', color: '#FFD93D', icon: 'ghost', difficulty: 2,
    desc: 'MORE ENEMIES. Endless blobs of hungry food. Great XP.',
    risk: 'Huge crowd', duration: 35, coins: 10, xpBonus: 20, hpMul: 0.7, dmgMul: 0.9,
    pool: ['berry', 'sprout', 'meatball', 'grapebat'], rate: 4.4, rateMax: 44 },
  { id: 'eliteHunt', name: 'ELITE HUNT', color: '#A56BE8', icon: 'crown', difficulty: 3,
    desc: 'Crowned elites guard the feast. Kill them for riches.',
    risk: 'Elites + minions', duration: 30, coins: 25, xpBonus: 8, hpMul: 1.25, dmgMul: 1.3,
    pool: ['pickle', 'pineapple', 'broccoli'], rate: 1.1, rateMax: 12, elites: 4 },
  { id: 'treasureRush', name: 'TREASURE RUSH', color: '#FF9D3C', icon: 'money', difficulty: 2,
    desc: 'Enemies carry extra coin... and extra attitude.',
    risk: 'Stronger enemies', duration: 30, coins: 48, xpBonus: 5, hpMul: 1.4, dmgMul: 1.25,
    pool: ['golden', 'donut', 'pickle'], rate: 1.5, rateMax: 15, coinsMul: 2.2 },
  { id: 'bomberBuffet', name: 'BOMBER BUFFET', color: '#FF5E8A', icon: 'chiliBomb', difficulty: 2,
    desc: 'Rolling donut bombs everywhere. Dodge or be dessert.',
    risk: 'Exploders', duration: 30, coins: 22, xpBonus: 8, hpMul: 0.95, dmgMul: 1.4,
    pool: ['donut', 'berry', 'salsa'], rate: 1.9, rateMax: 18 },
  { id: 'frozenAisle', name: 'FROZEN AISLE', color: '#4CD7E8', icon: 'frosty', difficulty: 2,
    desc: 'Fast frozen treats hunt you down in packs.',
    risk: 'Very fast enemies', duration: 30, coins: 26, xpBonus: 10, hpMul: 0.9, dmgMul: 1.2, speedMul: 1.5,
    pool: ['salsa', 'grapebat', 'jelly'], rate: 2.0, rateMax: 19 },
  { id: 'ghostFeast', name: 'GHOST FEAST', color: '#A56BE8', icon: 'eye', difficulty: 3,
    desc: 'Phasing jellies flicker in and out of reality.',
    risk: 'Untouchable phases', duration: 32, coins: 30, xpBonus: 18, hpMul: 1.3, dmgMul: 1.35,
    pool: ['jelly', 'grapebat', 'golden'], rate: 1.4, rateMax: 15 },
];

// ---------------- CHAPTERS ----------------
export const CHAPTERS = [
  { id: 1, name: 'BEGINNING', color: '#9BE24B', icon: 'burger',
    desc: 'Basic bites. Learn the kitchen.', waves: 4, boss: 'meatballKing',
    gemReward: 20, unlockWeapon: null, unlockChar: null,
    pool: ['berry', 'sprout', 'donut'], hpMul: 1.2, dmgMul: 1.15 },
  { id: 2, name: 'NEW GROWTH', color: '#5CB643', icon: 'leaf',
    desc: 'The garden fights back. Unlocks MELON MINIGUN.', waves: 5, boss: 'pineappleKing',
    gemReward: 30, unlockWeapon: 'melon', unlockChar: 'tofuTank',
    pool: ['berry', 'sprout', 'grapebat', 'pickle'], hpMul: 1.85, dmgMul: 1.35 },
  { id: 3, name: 'RISING THREAT', color: '#4CD7E8', icon: 'wave',
    desc: 'Brutes and imps join the menu. Unlocks NINJA ROLL.', waves: 6, boss: 'broccoliGeneral',
    gemReward: 40, unlockWeapon: null, unlockChar: 'ninjaRoll',
    pool: ['berry', 'grapebat', 'pickle', 'broccoli', 'salsa'], hpMul: 2.45, dmgMul: 1.55 },
  { id: 4, name: 'DANGEROUS FEAST', color: '#A56BE8', icon: 'crown',
    desc: 'Elites crash the dinner party.', waves: 7, boss: 'pineappleEmperor',
    gemReward: 50, unlockWeapon: null, unlockChar: null,
    pool: ['grapebat', 'pickle', 'broccoli', 'salsa', 'pineapple', 'jelly'], hpMul: 3.2, dmgMul: 1.75, eliteChance: 0.2 },
  { id: 5, name: 'THE GOLDEN BANANA', color: '#FFD93D', icon: 'banana',
    desc: 'The cult of the Golden Banana. Unlocks BANANA LAUNCHER + LUCKY MACARON.', waves: 8, boss: 'bananaKing',
    gemReward: 60, unlockWeapon: 'banana', unlockChar: 'macaron',
    pool: ['pickle', 'broccoli', 'pineapple', 'jelly', 'golden', 'cake'], hpMul: 4.1, dmgMul: 1.95, eliteChance: 0.25 },
  { id: 6, name: 'ENDLESS MODE', color: '#F43F5E', icon: 'fire', endless: true,
    desc: 'No final wave. No mercy. Boss every 10 waves, milestone rewards.', waves: 9999, boss: null,
    gemReward: 0, unlockWeapon: null, unlockChar: null,
    pool: ['berry', 'sprout', 'donut', 'grapebat', 'pickle', 'broccoli', 'salsa', 'pineapple', 'jelly', 'golden', 'cake'],
    hpMul: 1.95, dmgMul: 1.4, eliteChance: 0.16 },
];

// ---------------- SHOP EXTRA ITEMS ----------------
export const SHOP_ITEMS = [
  { id: 'burger', name: 'MEGA BURGER', icon: 'burger', color: '#FF9D3C', desc: 'Heal 40% of max HP instantly.', price: 24, kind: 'heal40' },
  { id: 'juice', name: 'JUICE BOX', icon: 'juiceBox', color: '#4CD7E8', desc: 'Fully restore HP.', price: 55, kind: 'healFull' },
  { id: 'shake', name: 'PROTEIN SHAKE', icon: 'shakeBottle', color: '#FFD93D', desc: '+15% damage for this run.', price: 42, kind: 'stat', stat: 'dmg', value: 0.15, fmt: '+15% DMG' },
  { id: 'espresso', name: 'ESPRESSO', icon: 'espresso', color: '#F43F5E', desc: '+12% attack speed for this run.', price: 42, kind: 'stat', stat: 'atkSpeed', value: 0.12, fmt: '+12% SPD' },
  { id: 'magnet', name: 'SNACK MAGNET', icon: 'magnet', color: '#F43F5E', desc: '+60% pickup range for this run.', price: 30, kind: 'stat', stat: 'magnet', value: 0.6, fmt: '+60% MAGNET' },
  { id: 'clover', name: 'LUCKY CLOVER', icon: 'clover', color: '#9BE24B', desc: '+10% crit chance for this run.', price: 38, kind: 'stat', stat: 'crit', value: 0.10, fmt: '+10% CRIT' },
];

// ---------------- PERSISTENCE ----------------
const KEY = 'food_survivor_save_v1';
const DEFAULT_SAVE = {
  gems: 40,                     // starter gems so gacha is reachable early
  unlockedWeapons: ['fries', 'cherry'],
  unlockedChars: ['chefEgg'],
  chaptersCleared: 0,           // highest chapter id cleared
  bestEndless: 0,
  totalKills: 0,
  weaponLevels: {},             // weaponId -> level 1..5
  evolved: [],                  // weaponIds that have evolved/ripened
  bestiary: {},                 // enemyId -> { k: kills, f: discovered }
  recipes: {},                  // recipeId -> copies owned (inventory crafting)
  daily: null,                  // { date, mids[], prog{}, claimed[], streak }
  sound: true, music: true,
  touchUI: false,               // on-screen touch controls (joystick + buttons) — toggled in SETTINGS, default off
};
export const store = {
  data: null,
  load() {
    if (this.data) return this.data;
    try { this.data = { ...DEFAULT_SAVE, ...(JSON.parse(localStorage.getItem(KEY)) || {}) }; }
    catch (e) { this.data = { ...DEFAULT_SAVE }; }
    return this.data;
  },
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) {} },
};

export function weaponUnlocked(w) { return store.load().unlockedWeapons.includes(w.id); }
export function charUnlocked(c) { return store.load().unlockedChars.includes(c.id); }
export function chapterUnlocked(ch) { return ch.id <= store.load().chaptersCleared + 1; }

// ---------------- DAILY MENU STATE ----------------
export function todayStr() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
// Returns today's daily state, rolling over missions when the date changed.
// Streak survives a rollover ONLY if all 3 missions were claimed yesterday.
export function getDaily() {
  const s = store.load();
  const today = todayStr();
  if (!s.daily || s.daily.date !== today) {
    const keptStreak = (s.daily && s.daily.claimed && s.daily.mids
      && s.daily.claimed.length >= s.daily.mids.length) ? s.daily.streak : 0;
    const pool = shuffle(DAILY_MISSIONS).slice(0, 3);
    s.daily = { date: today, mids: pool.map(m => m.id), prog: {}, claimed: [], streak: keptStreak, allBonus: false };
    store.save();
  }
  return s.daily;
}

// XP curve (slightly steeper so levels must be earned)
export function xpNeeded(level) { return Math.floor(7 + level * 4 + level * level * 0.62); }

// weighted random helpers
export function pickWeighted(items, weightFn) {
  const total = items.reduce((s, it) => s + weightFn(it), 0);
  let r = Math.random() * total;
  for (const it of items) { r -= weightFn(it); if (r <= 0) return it; }
  return items[items.length - 1];
}
export function shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
export function wIcon(w, size) { return icon(w.icon, size); }
