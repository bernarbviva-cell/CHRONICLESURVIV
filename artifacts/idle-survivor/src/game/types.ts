export type Rarity = "common" | "uncommon" | "rare" | "epic" | "legendary";

export interface NpcTemplate {
  id: string;
  name: string;
  class: string;
  rarity: Rarity;
  baseAtk: number;
  baseDef: number;
  baseSpd: number;
  baseHp: number;
  description: string;
  gift: string;
}

export interface OwnedNpc {
  templateId: string;
  level: number;
  copies: number;
  lastGiftTime: number;
  isDeployed: boolean;
  apartmentMood: string;
}

export interface Skill {
  id: string;
  name: string;
  description: string;
  unlockLevel: number;
  effect: {
    tickBonus?: number;
    dropBonus?: number;
    expBonus?: number;
    prestigeBonus?: number;
    allyGiftBonus?: number;
    bossResist?: number;
  };
  icon: string;
}

export type ItemType = "xp_boost" | "skill_boost" | "equipment" | "new_skill" | "level_up";

export interface Item {
  id: string;
  name: string;
  description: string;
  type: ItemType;
  rarity: Rarity;
  value: number;
  slot?: "head" | "body" | "weapon" | "accessory";
  stats?: {
    atk?: number;
    def?: number;
    spd?: number;
    hp?: number;
  };
}

export interface EquippedItem extends Item {
  acquiredAt: number;
}

export interface Region {
  id: string;
  name: string;
  description: string;
  unlockLevel: number;
  biome: string;
  dangerLevel: number;
  bgColor: string;
  icon: string;
}

export interface Dungeon {
  id: string;
  name: string;
  description: string;
  regionId: string;
  requiredAllies: number;
  duration: number;
  rewards: { gold: number; tickets: number; xpMult: number };
  minLevel: number;
}

export interface ActiveRaid {
  dungeonId: string;
  allyIds: string[];
  startTime: number;
  endTime: number;
}

export interface RaidResult {
  dungeonId: string;
  completedAt: number;
  gold: number;
  tickets: number;
  success: boolean;
}

export interface Boss {
  id: string;
  name: string;
  level: number;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  spd: number;
  canBecomeAlly: boolean;
  allyChance: number;
  npcTemplateId?: string;
  spawnedAt: number;
}

export interface GameEvent {
  id: string;
  title: string;
  description: string;
  duration: number;
  startedAt: number;
  rewards: { gold?: number; tickets?: number; levels?: number };
  icon: string;
}

export interface PrestigeBonus {
  multiplier: number;
  tickBonus: number;
  startingGold: number;
  startingTickets: number;
  startingEquipment: string[];
}

export interface RunUpgrades {
  survivorEdge: number;   // 0-3: passive tick speed +2% per tier
  scavengerPack: number;  // 0-3: scavenge rewards +20% per tier, -5s cooldown per tier
  lookoutPost: number;    // 0-3: item drop rate +5% per tier
}

export interface GameState {
  level: number;
  tickets: number;
  gold: number;
  prestige: number;
  prestigeBonus: PrestigeBonus;

  unlockedSkillIds: string[];

  equipment: { [slot: string]: EquippedItem | null };
  inventory: Item[];

  ownedNpcs: { [templateId: string]: OwnedNpc };
  bossAllyIds: string[];

  currentRegionIdx: number;

  activeRaid: ActiveRaid | null;
  lastRaidResult: RaidResult | null;

  activeBoss: Boss | null;
  lastBossResult: { won: boolean; levelsLost: number; becameAlly: boolean } | null;

  activeEvent: GameEvent | null;
  eventHistory: string[];

  recentLog: string[];

  lastTickTime: number;
  lastScavengeTime: number;
  upgrades: RunUpgrades;
  totalLevelGained: number;
  totalGachaPulls: number;

  initialized: boolean;
}
