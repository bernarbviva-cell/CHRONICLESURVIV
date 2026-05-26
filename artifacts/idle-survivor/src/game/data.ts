import type { NpcTemplate, Skill, Item, Region, Dungeon, Rarity } from "./types";

const FIRST_NAMES = [
  "Ash","Blaze","Caden","Drake","Ember","Fenn","Grim","Haze","Iris","Jax",
  "Kira","Lorne","Mace","Nova","Onyx","Petra","Quinn","Raven","Sable","Thorn",
  "Uma","Vex","Wren","Xen","Yara","Zane","Abel","Beck","Cole","Dusk",
  "Echo","Finn","Gale","Holt","Ivan","Jade","Knox","Luna","Moss","Nyx",
  "Orin","Pax","Reed","Sage","Tide","Ursa","Vale","Wolf","Xara","Yule",
  "Zero","Alder","Birch","Cedar","Dune","Elder","Flint","Grove","Haven","Isle",
  "Jetty","Kelp","Larch","Marsh","Nook","Opal","Pine","Quartz","Ridge","Stone",
  "Tidal","Umber","Vine","Wick","Xenon","Yew","Zinc","Acorn","Brine","Cliff",
  "Dell","Ebb","Frost","Gorge","Heath","Inlet","Kelvin","Ledge","Moor","Notch",
  "Oaken","Pebble","Quarry","Rock","Sand","Tor","Upland","Vale","Wisp","Xeric"
];

const LAST_NAMES = [
  "Ashwood","Blackthorn","Coldwater","Darkstone","Embervale","Frostborn","Grimwald","Holloway",
  "Ironside","Jadewing","Keenvale","Lonehart","Murkhaven","Nightfall","Oakenshield","Peakborn",
  "Quicksilver","Ravenscroft","Stoneheart","Tideborn","Underhill","Veilborn","Wolfcrest","Xerath",
  "Yarrow","Zephyr","Ambervale","Blightwood","Cindervale","Duskmantle","Edgewater","Flameheart",
  "Greywall","Hammerfell","Ironveil","Jackdaw","Knightfall","Lockwood","Moonshadow","Nightvale",
  "Oldwick","Pinewood","Quickthorn","Rustwood","Saltmere","Thornwood","Urstone","Voidborn",
  "Wasteland","Xenoform","Yellowstone","Zeropoint","Ashfall","Bloodstone","Coalfire","Dustcloud",
  "Earthborne","Firewatch","Groundfall","Hardstone","Ironwood","Jawbone","Knuckledown","Larstone",
  "Marshborn","Nettlewood","Oathkeeper","Plainwalker","Quickfall","Riverborn","Swiftwind","Tankborn",
  "Underfell","Voidshard","Wireframe","Xenolith","Yearning","Zealstone","Ashpeak","Bramblewood"
];

const CLASSES = [
  "Warrior","Scout","Medic","Engineer","Mage","Hunter","Rogue","Shaman",
  "Berserker","Sage","Guardian","Assassin","Cleric","Ranger","Warden",
  "Pyromancer","Cryomancer","Electromancer","Shadowblade","Vanguard"
];

const GIFTS = [
  "ration pack","scrap metal","medical supplies","old journal","circuit board",
  "water filter","signal flare","battery pack","rope coil","radiation pill",
  "ancient coin","blueprint","herb bundle","fuel canister","radio part",
  "knife blade","gloves","boots","compass","first aid kit"
];

const NPC_DESCRIPTIONS = [
  "A hardened survivor from the northern wastes.",
  "Former military, now fighting for the living.",
  "Lost everything, but gained resolve.",
  "Wandered the ruins for years before joining.",
  "Carries secrets from before the end.",
  "Quiet and deadly, a ghost from the old world.",
  "Believes the world can be rebuilt.",
  "Has seen horrors no one should witness.",
  "Their laughter keeps morale alive.",
  "A healer who refuses to give up on people.",
  "Grew up in the wasteland, knows no other life.",
  "Searching for lost family across the ruins.",
  "A scholar preserving knowledge of the old world.",
  "Lives by a strict personal code of honor.",
  "Wild and unpredictable, but fiercely loyal.",
];

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return ((s >>> 0) / 0xffffffff);
  };
}

function getRarity(r: number): Rarity {
  if (r < 0.01) return "legendary";
  if (r < 0.05) return "epic";
  if (r < 0.20) return "rare";
  if (r < 0.50) return "uncommon";
  return "common";
}

function getBaseStats(rarity: Rarity, rand: () => number) {
  const base = { common: 10, uncommon: 15, rare: 25, epic: 40, legendary: 60 }[rarity];
  return {
    baseAtk: Math.floor(base * (0.8 + rand() * 0.4)),
    baseDef: Math.floor(base * (0.8 + rand() * 0.4)),
    baseSpd: Math.floor(base * (0.8 + rand() * 0.4)),
    baseHp: Math.floor(base * 5 * (0.8 + rand() * 0.4)),
  };
}

export const NPC_POOL: NpcTemplate[] = Array.from({ length: 1000 }, (_, i) => {
  const rand = seededRandom(i * 31337 + 42);
  const rarity = getRarity(rand());
  const firstName = FIRST_NAMES[Math.floor(rand() * FIRST_NAMES.length)];
  const lastName = LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)];
  const cls = CLASSES[Math.floor(rand() * CLASSES.length)];
  const gift = GIFTS[Math.floor(rand() * GIFTS.length)];
  const desc = NPC_DESCRIPTIONS[Math.floor(rand() * NPC_DESCRIPTIONS.length)];
  return {
    id: `npc_${i}`,
    name: `${firstName} ${lastName}`,
    class: cls,
    rarity,
    ...getBaseStats(rarity, rand),
    description: desc,
    gift,
  };
});

export const SKILLS: Skill[] = [
  { id: "survivor_instinct", name: "Survivor's Instinct", description: "Your instincts sharpen. +5% chance of passive level-up tick.", unlockLevel: 10, effect: { tickBonus: 0.05 }, icon: "🧠" },
  { id: "scavenger", name: "Scavenger", description: "Better at finding supplies. +10% ticket drop rate.", unlockLevel: 20, effect: { dropBonus: 0.10 }, icon: "🎒" },
  { id: "resilience", name: "Resilience", description: "Harder to kill. -20% boss damage.", unlockLevel: 30, effect: { bossResist: 0.20 }, icon: "🛡️" },
  { id: "luck", name: "Lucky Break", description: "Fortune favors the bold. +15% ticket drop rate.", unlockLevel: 40, effect: { dropBonus: 0.15 }, icon: "🍀" },
  { id: "leadership", name: "Leadership", description: "Allies work harder for you. +25% ally gift rate.", unlockLevel: 50, effect: { allyGiftBonus: 0.25 }, icon: "👑" },
  { id: "momentum", name: "Momentum", description: "Success breeds success. +8% tick bonus.", unlockLevel: 60, effect: { tickBonus: 0.08 }, icon: "⚡" },
  { id: "network", name: "Survivor Network", description: "Word spreads fast. +20% ally gift rate.", unlockLevel: 70, effect: { allyGiftBonus: 0.20 }, icon: "📡" },
  { id: "endurance", name: "Endurance", description: "You can take a beating. -15% more boss resist.", unlockLevel: 80, effect: { bossResist: 0.15 }, icon: "💪" },
  { id: "opportunist", name: "Opportunist", description: "Always ready for a windfall. +20% ticket drop rate.", unlockLevel: 90, effect: { dropBonus: 0.20 }, icon: "🎯" },
  { id: "prestige_mastery", name: "Prestige Mastery", description: "Each rebirth feels less costly. +10% prestige bonus.", unlockLevel: 100, effect: { prestigeBonus: 0.10 }, icon: "♾️" },
  { id: "ghost", name: "Ghost Protocol", description: "Move unseen. +10% tick bonus.", unlockLevel: 110, effect: { tickBonus: 0.10 }, icon: "👻" },
  { id: "pack_rat", name: "Pack Rat", description: "You never throw anything away. +30% ticket drop rate.", unlockLevel: 120, effect: { dropBonus: 0.30 }, icon: "📦" },
  { id: "commander", name: "Field Commander", description: "Your allies respect you deeply. +40% ally gift rate.", unlockLevel: 130, effect: { allyGiftBonus: 0.40 }, icon: "⭐" },
  { id: "iron_will", name: "Iron Will", description: "Nothing breaks you. -25% boss damage.", unlockLevel: 140, effect: { bossResist: 0.25 }, icon: "🔩" },
  { id: "rapid_growth", name: "Rapid Growth", description: "You adapt fast. +15% tick bonus.", unlockLevel: 150, effect: { tickBonus: 0.15 }, icon: "🌱" },
  { id: "fortune", name: "Fortune's Favor", description: "The wasteland provides. +35% ticket drop rate.", unlockLevel: 160, effect: { dropBonus: 0.35 }, icon: "💎" },
  { id: "unity", name: "Unity", description: "Together you are stronger. +50% ally gift rate.", unlockLevel: 170, effect: { allyGiftBonus: 0.50 }, icon: "🤝" },
  { id: "apex", name: "Apex Survivor", description: "You are at the top of the food chain. +20% tick bonus.", unlockLevel: 180, effect: { tickBonus: 0.20 }, icon: "🦅" },
  { id: "legendary_luck", name: "Legendary Luck", description: "Your luck defies reality. +50% ticket drop rate.", unlockLevel: 190, effect: { dropBonus: 0.50 }, icon: "🌟" },
  { id: "transcendence", name: "Transcendence", description: "You have surpassed human limits. +25% tick bonus.", unlockLevel: 200, effect: { tickBonus: 0.25 }, icon: "✨" },
];

export const ITEMS: Item[] = [
  { id: "xp_small", name: "Small EXP Shard", description: "Grants +5 levels instantly.", type: "level_up", rarity: "common", value: 5 },
  { id: "xp_medium", name: "EXP Crystal", description: "Grants +20 levels instantly.", type: "level_up", rarity: "uncommon", value: 20 },
  { id: "xp_large", name: "EXP Prism", description: "Grants +50 levels instantly.", type: "level_up", rarity: "rare", value: 50 },
  { id: "xp_epic", name: "EXP Nexus", description: "Grants +150 levels instantly.", type: "level_up", rarity: "epic", value: 150 },
  { id: "xp_leg", name: "EXP Singularity", description: "Grants +500 levels instantly.", type: "level_up", rarity: "legendary", value: 500 },
  { id: "tick_boost", name: "Adrenaline Shot", description: "+10% passive tick rate for this run.", type: "xp_boost", rarity: "uncommon", value: 0.10 },
  { id: "tick_boost2", name: "Combat Stim", description: "+25% passive tick rate for this run.", type: "xp_boost", rarity: "rare", value: 0.25 },
  { id: "drop_boost", name: "Lucky Charm", description: "+20% ticket drop rate.", type: "skill_boost", rarity: "common", value: 0.20 },
  { id: "new_skill_1", name: "Skill Scroll: Toughness", description: "Unlocks a new skill: Iron Skin.", type: "new_skill", rarity: "rare", value: 0 },

  { id: "helm_scrap", name: "Scrap Helmet", description: "Crude but effective protection.", type: "equipment", rarity: "common", value: 0, slot: "head", stats: { def: 5, hp: 20 } },
  { id: "helm_iron", name: "Iron Mask", description: "Salvaged military headgear.", type: "equipment", rarity: "uncommon", value: 0, slot: "head", stats: { def: 12, hp: 50 } },
  { id: "helm_tactical", name: "Tactical Helm", description: "High-end protective gear.", type: "equipment", rarity: "rare", value: 0, slot: "head", stats: { def: 25, hp: 100, spd: 3 } },
  { id: "helm_void", name: "Void Crown", description: "Of unknown origin.", type: "equipment", rarity: "epic", value: 0, slot: "head", stats: { def: 50, hp: 200, spd: 8 } },
  { id: "helm_apex", name: "Apex Helm", description: "Worn by the last standing.", type: "equipment", rarity: "legendary", value: 0, slot: "head", stats: { def: 100, hp: 500, spd: 15 } },

  { id: "body_rags", name: "Tattered Rags", description: "Better than nothing.", type: "equipment", rarity: "common", value: 0, slot: "body", stats: { def: 3, hp: 15 } },
  { id: "body_leather", name: "Leather Vest", description: "Repurposed biker gear.", type: "equipment", rarity: "uncommon", value: 0, slot: "body", stats: { def: 18, hp: 80 } },
  { id: "body_armor", name: "Combat Armor", description: "Military-grade protection.", type: "equipment", rarity: "rare", value: 0, slot: "body", stats: { def: 40, hp: 180 } },
  { id: "body_power", name: "Power Suit", description: "Augmented battle armor.", type: "equipment", rarity: "epic", value: 0, slot: "body", stats: { def: 75, hp: 350, atk: 10 } },
  { id: "body_legend", name: "Survivor's Aegis", description: "The armor of a legend.", type: "equipment", rarity: "legendary", value: 0, slot: "body", stats: { def: 150, hp: 800, atk: 20 } },

  { id: "weap_knife", name: "Rusty Knife", description: "A blade from the old world.", type: "equipment", rarity: "common", value: 0, slot: "weapon", stats: { atk: 8, spd: 5 } },
  { id: "weap_bat", name: "Spiked Bat", description: "Crude but brutal.", type: "equipment", rarity: "uncommon", value: 0, slot: "weapon", stats: { atk: 20, spd: 3 } },
  { id: "weap_sword", name: "Combat Blade", description: "Military-issue short sword.", type: "equipment", rarity: "rare", value: 0, slot: "weapon", stats: { atk: 45, spd: 8 } },
  { id: "weap_rifle", name: "Void Rifle", description: "Fires compressed energy bolts.", type: "equipment", rarity: "epic", value: 0, slot: "weapon", stats: { atk: 90, spd: 15 } },
  { id: "weap_blade", name: "Blade of the End", description: "The weapon that ended an age.", type: "equipment", rarity: "legendary", value: 0, slot: "weapon", stats: { atk: 200, spd: 30 } },

  { id: "acc_ring", name: "Plain Ring", description: "A simple keepsake.", type: "equipment", rarity: "common", value: 0, slot: "accessory", stats: { hp: 25 } },
  { id: "acc_amulet", name: "Lucky Amulet", description: "Feels warm to the touch.", type: "equipment", rarity: "uncommon", value: 0, slot: "accessory", stats: { hp: 60, spd: 4 } },
  { id: "acc_talisman", name: "Survivor's Talisman", description: "Radiates with old-world energy.", type: "equipment", rarity: "rare", value: 0, slot: "accessory", stats: { hp: 120, atk: 8, def: 8 } },
  { id: "acc_core", name: "Power Core", description: "Pulses with raw energy.", type: "equipment", rarity: "epic", value: 0, slot: "accessory", stats: { hp: 250, atk: 20, def: 15, spd: 10 } },
  { id: "acc_relic", name: "World's End Relic", description: "The last hope of the old world.", type: "equipment", rarity: "legendary", value: 0, slot: "accessory", stats: { hp: 600, atk: 40, def: 40, spd: 25 } },
];

export const REGIONS: Region[] = [
  { id: "r0", name: "The Ruins", description: "A crumbling city, once bustling. Now silent.", unlockLevel: 0, biome: "Urban", dangerLevel: 1, bgColor: "from-gray-800 to-gray-900", icon: "🏚️" },
  { id: "r1", name: "Ashfields", description: "Scorched plains where nothing should grow. Yet something does.", unlockLevel: 1000, biome: "Wasteland", dangerLevel: 2, bgColor: "from-orange-900 to-gray-900", icon: "🔥" },
  { id: "r2", name: "The Blight", description: "A zone warped by unknown radiation.", unlockLevel: 2000, biome: "Irradiated", dangerLevel: 3, bgColor: "from-green-900 to-gray-900", icon: "☢️" },
  { id: "r3", name: "Frozen Reaches", description: "Ice has taken everything. Survivors whisper of something beneath.", unlockLevel: 3000, biome: "Arctic", dangerLevel: 4, bgColor: "from-blue-900 to-gray-900", icon: "❄️" },
  { id: "r4", name: "The Storm Belt", description: "Endless electromagnetic storms. Compasses don't work here.", unlockLevel: 4000, biome: "Storm", dangerLevel: 5, bgColor: "from-purple-900 to-gray-900", icon: "⚡" },
  { id: "r5", name: "The Abyss", description: "A fissure opened in the earth. What's down there?", unlockLevel: 5000, biome: "Underground", dangerLevel: 6, bgColor: "from-slate-900 to-black", icon: "🕳️" },
  { id: "r6", name: "The Canopy", description: "Mutant jungle reclaims the land. Thriving and deadly.", unlockLevel: 6000, biome: "Jungle", dangerLevel: 7, bgColor: "from-green-800 to-green-900", icon: "🌿" },
  { id: "r7", name: "The Void Shore", description: "Where land meets a sea that shouldn't exist.", unlockLevel: 7000, biome: "Coastal", dangerLevel: 8, bgColor: "from-teal-900 to-blue-900", icon: "🌊" },
  { id: "r8", name: "Skybreaker Peak", description: "The highest point. Home to the rarest things.", unlockLevel: 8000, biome: "Mountain", dangerLevel: 9, bgColor: "from-sky-900 to-slate-900", icon: "🏔️" },
  { id: "r9", name: "The End", description: "Where it all began. Where it may end again.", unlockLevel: 9000, biome: "Unknown", dangerLevel: 10, bgColor: "from-black to-red-950", icon: "🌑" },
];

export const DUNGEONS: Dungeon[] = [
  { id: "d1", name: "Scavenger's Run", description: "Quick sweep of a collapsed mall.", regionId: "r0", requiredAllies: 1, duration: 60000, rewards: { gold: 30, tickets: 1, xpMult: 1 }, minLevel: 1 },
  { id: "d2", name: "Market Ruins", description: "Old trading post. Danger lurks.", regionId: "r0", requiredAllies: 2, duration: 120000, rewards: { gold: 80, tickets: 2, xpMult: 1.1 }, minLevel: 10 },
  { id: "d3", name: "Ash Crawler Run", description: "Fast crawl through the ashfields.", regionId: "r1", requiredAllies: 2, duration: 180000, rewards: { gold: 150, tickets: 3, xpMult: 1.2 }, minLevel: 50 },
  { id: "d4", name: "Ember Sanctum", description: "A buried temple, still burning.", regionId: "r1", requiredAllies: 3, duration: 300000, rewards: { gold: 300, tickets: 5, xpMult: 1.3 }, minLevel: 100 },
  { id: "d5", name: "Rad Zone Sweep", description: "In and out before the radiation gets you.", regionId: "r2", requiredAllies: 3, duration: 240000, rewards: { gold: 400, tickets: 6, xpMult: 1.4 }, minLevel: 200 },
  { id: "d6", name: "Frozen Vault", description: "Ancient bunker sealed in ice.", regionId: "r3", requiredAllies: 4, duration: 360000, rewards: { gold: 600, tickets: 8, xpMult: 1.5 }, minLevel: 300 },
  { id: "d7", name: "Storm Core", description: "The eye of the endless storm.", regionId: "r4", requiredAllies: 4, duration: 480000, rewards: { gold: 900, tickets: 10, xpMult: 1.6 }, minLevel: 500 },
  { id: "d8", name: "Abyss Dive", description: "Into the darkness below.", regionId: "r5", requiredAllies: 5, duration: 600000, rewards: { gold: 1500, tickets: 15, xpMult: 1.8 }, minLevel: 750 },
  { id: "d9", name: "Canopy Nest", description: "The mutant hive at the heart of the jungle.", regionId: "r6", requiredAllies: 5, duration: 720000, rewards: { gold: 2000, tickets: 20, xpMult: 2.0 }, minLevel: 1000 },
  { id: "d10", name: "End Trial", description: "The final test of survival.", regionId: "r9", requiredAllies: 5, duration: 900000, rewards: { gold: 5000, tickets: 30, xpMult: 2.5 }, minLevel: 2000 },
];

export const BOSS_NAMES = [
  "The Hollow King","Blight Reaper","Ash Wraith","Void Stalker","Ember Tyrant",
  "The Last General","Radiation Drake","Ice Phantom","Storm Colossus","Abyss Walker",
  "Jungle Horror","Tide Leviathan","Peak Guardian","End Harbinger","The Forsaken",
  "Ruin Crawler","Death March","Scrap Golem","Necrotic Shade","Apex Predator",
  "The Dread","Vile Construct","Chaos Engine","Doom Patrol","Null Entity",
];

export const EVENT_TEMPLATES = [
  { id: "ev1", title: "Supply Drop", description: "A crate falls from the sky. Could be anything...", duration: 30000, rewards: { tickets: 3, gold: 50 }, icon: "📦" },
  { id: "ev2", title: "Caravan Arrival", description: "Traders pass through. They have goods.", duration: 45000, rewards: { gold: 150, tickets: 1 }, icon: "🚚" },
  { id: "ev3", title: "Miracle Find", description: "An untouched cache from before the end.", duration: 20000, rewards: { tickets: 10, gold: 0 }, icon: "✨" },
  { id: "ev4", title: "Lucky Strike", description: "Your foot kicks something valuable.", duration: 15000, rewards: { gold: 300, tickets: 0 }, icon: "⚡" },
  { id: "ev5", title: "Survivor's Gift", description: "A passing stranger leaves a gift.", duration: 25000, rewards: { tickets: 5, gold: 75 }, icon: "🎁" },
  { id: "ev6", title: "Old World Signal", description: "A transmission from before the end leads to supplies.", duration: 60000, rewards: { tickets: 8, gold: 200 }, icon: "📡" },
  { id: "ev7", title: "Rain of Fortune", description: "The acid rain washes down... and brings something with it.", duration: 35000, rewards: { gold: 500, tickets: 2 }, icon: "🌧️" },
  { id: "ev8", title: "Level Rush", description: "A surge of adrenaline and clarity. +10 levels!", duration: 10000, rewards: { levels: 10, gold: 0, tickets: 0 }, icon: "⬆️" },
  { id: "ev9", title: "Ally Tip-off", description: "One of your allies heard about a stash.", duration: 40000, rewards: { tickets: 6, gold: 100 }, icon: "👥" },
  { id: "ev10", title: "Wasteland Lottery", description: "Against all odds, you won something.", duration: 20000, rewards: { tickets: 15, gold: 500 }, icon: "🎰" },
];

export const APARTMENT_ACTIVITIES = [
  "is sharpening their blade by the window.",
  "is cooking something that smells surprisingly good.",
  "is reading an old paperback, dog-eared and worn.",
  "is doing push-ups in the corner.",
  "is staring at a photo from before the end.",
  "is tuning a broken radio, trying to catch a signal.",
  "is sleeping soundly for once.",
  "is patching up their gear with scavenged materials.",
  "is sketching a map of somewhere they want to go.",
  "is laughing softly at a memory.",
  "is sitting in silence, watching the door.",
  "is cleaning their equipment meticulously.",
  "is writing something in a worn journal.",
  "is practicing hand signals in the mirror.",
  "is humming an old song under their breath.",
];

export const RARITY_COLORS: Record<string, string> = {
  common: "text-gray-300",
  uncommon: "text-green-400",
  rare: "text-blue-400",
  epic: "text-purple-400",
  legendary: "text-yellow-400",
};

export const RARITY_BG: Record<string, string> = {
  common: "bg-gray-800 border-gray-600",
  uncommon: "bg-green-950 border-green-700",
  rare: "bg-blue-950 border-blue-700",
  epic: "bg-purple-950 border-purple-700",
  legendary: "bg-yellow-950 border-yellow-700",
};

export const RARITY_MULTIPLIER: Record<string, number> = {
  common: 1,
  uncommon: 2,
  rare: 4,
  epic: 8,
  legendary: 16,
};
